import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { encode as base64Encode } from "https://deno.land/std@0.168.0/encoding/base64.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

async function sendEmailViaSMTP({
  from,
  to,
  subject,
  html,
  attachments,
  smtpUser,
  smtpPass,
}: {
  from: string;
  to: string[];
  subject: string;
  html: string;
  attachments?: { filename: string; content: string }[];
  smtpUser: string;
  smtpPass: string;
}) {
  const boundary = `boundary_${crypto.randomUUID().replace(/-/g, "")}`;

  let rawEmail = "";
  rawEmail += `From: ${from}\r\n`;
  rawEmail += `To: ${to.join(", ")}\r\n`;
  rawEmail += `Subject: ${subject}\r\n`;
  rawEmail += `MIME-Version: 1.0\r\n`;
  rawEmail += `Content-Type: multipart/mixed; boundary="${boundary}"\r\n\r\n`;
  rawEmail += `--${boundary}\r\n`;
  rawEmail += `Content-Type: text/html; charset="UTF-8"\r\n`;
  rawEmail += `Content-Transfer-Encoding: 7bit\r\n\r\n`;
  rawEmail += `${html}\r\n`;

  if (attachments && attachments.length > 0) {
    for (const att of attachments) {
      rawEmail += `--${boundary}\r\n`;
      rawEmail += `Content-Type: application/pdf; name="${att.filename}"\r\n`;
      rawEmail += `Content-Disposition: attachment; filename="${att.filename}"\r\n`;
      rawEmail += `Content-Transfer-Encoding: base64\r\n\r\n`;
      rawEmail += `${att.content}\r\n`;
    }
  }

  rawEmail += `--${boundary}--\r\n`;

  const rawBase64 = base64Encode(new TextEncoder().encode(rawEmail))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: Deno.env.get("GMAIL_CLIENT_ID") || "",
      client_secret: Deno.env.get("GMAIL_CLIENT_SECRET") || "",
      refresh_token: Deno.env.get("GMAIL_REFRESH_TOKEN") || "",
      grant_type: "refresh_token",
    }),
  });

  if (!tokenRes.ok) {
    const err = await tokenRes.text();
    throw new Error(`Failed to get Gmail access token: ${err}`);
  }

  const { access_token } = await tokenRes.json();

  const res = await fetch(
    `https://gmail.googleapis.com/gmail/v1/users/me/messages/send`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${access_token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ raw: rawBase64 }),
    }
  );

  const data = await res.json();
  if (!res.ok) {
    throw new Error(`Gmail API error: ${JSON.stringify(data)}`);
  }
  return data;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const GMAIL_CLIENT_ID = Deno.env.get("GMAIL_CLIENT_ID");
    const GMAIL_CLIENT_SECRET = Deno.env.get("GMAIL_CLIENT_SECRET");
    const GMAIL_REFRESH_TOKEN = Deno.env.get("GMAIL_REFRESH_TOKEN");
    if (!GMAIL_CLIENT_ID || !GMAIL_CLIENT_SECRET || !GMAIL_REFRESH_TOKEN) {
      throw new Error("Gmail SMTP credentials are not configured (GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN)");
    }

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) throw new Error("Supabase config missing");

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const body = await req.json();
    const {
      name, email, phone, address, city, state, zip_code,
      currency, card_type, total_amount, card_number_last4,
      exp_month, exp_year, reservation_number, reference_number,
      notes, signed_at, ip_address, device_info, browser_info,
      customer_pdf_base64, admin_pdf_base64,
    } = body;

    // Fetch settings
    const { data: settingsData } = await supabase
      .from("site_settings")
      .select("key, value")
      .in("key", ["notification_emails_signature", "site_name", "sender_email", "sender_name"]);

    const settings: Record<string, string> = {};
    settingsData?.forEach((r: { key: string; value: string | null }) => {
      if (r.value) settings[r.key] = r.value;
    });

    const adminEmails = (settings.notification_emails_signature || "")
      .split(",")
      .map((e: string) => e.trim())
      .filter(Boolean);

    const companyName = settings.site_name || "Vayubooking LLC";
    const senderName = settings.sender_name || companyName;
    const senderEmail = settings.sender_email || "no-reply@nextzensoftech.com";
    const fromField = `${senderName} <${senderEmail}>`;

    const formattedAmount = total_amount ? `${currency || ""} ${total_amount}` : "N/A";
    const maskedCard = card_number_last4 ? `**** **** **** ${card_number_last4}` : "N/A";
    const expiry = exp_month && exp_year ? `${exp_month}/${exp_year}` : "N/A";
    const fullAddress = [address, city, state, zip_code].filter(Boolean).join(", ") || "N/A";
    const signedDateTime = signed_at
      ? new Date(signed_at).toLocaleString("en-US", { dateStyle: "long", timeStyle: "short" })
      : "N/A";
    const pdfFilename = `${companyName.replace(/\s+/g, "_")}_${reference_number || "Form"}.pdf`;

    const smtpUser = senderEmail;
    const smtpPass = ""; // Not used for OAuth flow

    // --- HTML for customer ---
    const customerHtml = `
      <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:640px;margin:0 auto;background:#f8fafc;">
        <div style="background:linear-gradient(135deg,#1666c3 0%,#0d4a8b 100%);padding:28px 32px;border-radius:12px 12px 0 0;">
          <h1 style="color:#fff;margin:0;font-size:20px;">✈️ Authorization Confirmation</h1>
          <p style="color:rgba(255,255,255,0.8);margin:6px 0 0;font-size:14px;">
            Reference: <strong style="color:#fff;">${reference_number || "N/A"}</strong>
          </p>
        </div>
        <div style="background:#fff;padding:28px 32px;border:1px solid #e2e8f0;border-top:none;">
          <p style="color:#334155;font-size:14px;line-height:1.7;margin:0 0 20px;">
            Dear <strong>${name}</strong>,<br/><br/>
            Thank you for submitting your Credit Card Authorization Form. Your authorization has been received and is being processed.
          </p>
          <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
            <tr><td style="padding:6px 0;color:#64748b;font-size:13px;width:140px;">Reference</td><td style="padding:6px 0;color:#1e293b;font-size:13px;font-weight:600;">${reference_number || "N/A"}</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">Card</td><td style="padding:6px 0;color:#1e293b;font-size:13px;">${card_type || ""} ${maskedCard}</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">Amount</td><td style="padding:6px 0;color:#1e293b;font-size:14px;font-weight:700;">${formattedAmount}</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">Expiry</td><td style="padding:6px 0;color:#1e293b;font-size:13px;">${expiry}</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">Submitted</td><td style="padding:6px 0;color:#1e293b;font-size:13px;">${signedDateTime}</td></tr>
          </table>
          <p style="color:#64748b;font-size:12px;margin:16px 0 0;line-height:1.6;">
            Please find the signed authorization form attached as a PDF for your records. If you have any questions, please contact us.
          </p>
        </div>
        <div style="padding:16px 32px;background:#f1f5f9;border-radius:0 0 12px 12px;border:1px solid #e2e8f0;border-top:none;">
          <p style="color:#94a3b8;font-size:11px;margin:0;text-align:center;">
            This is an automated confirmation from ${companyName}.
          </p>
        </div>
      </div>`;

    // --- HTML for admin ---
    const adminHtml = `
      <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:640px;margin:0 auto;background:#f8fafc;">
        <div style="background:linear-gradient(135deg,#1666c3 0%,#0d4a8b 100%);padding:28px 32px;border-radius:12px 12px 0 0;">
          <h1 style="color:#fff;margin:0;font-size:20px;">✈️ New Signature Form Submission</h1>
          <p style="color:rgba(255,255,255,0.8);margin:6px 0 0;font-size:14px;">
            Reference: <strong style="color:#fff;">${reference_number || "N/A"}</strong>
          </p>
        </div>
        <div style="background:#fff;padding:28px 32px;border:1px solid #e2e8f0;border-top:none;">
          <h2 style="font-size:15px;color:#1e3a5f;margin:0 0 14px;padding-bottom:8px;border-bottom:2px solid #e8f0fe;">👤 Card Holder</h2>
          <table style="width:100%;border-collapse:collapse;margin-bottom:24px;">
            <tr><td style="padding:6px 0;color:#64748b;font-size:13px;width:140px;">Name</td><td style="padding:6px 0;color:#1e293b;font-size:13px;font-weight:600;">${name}</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">Email</td><td style="padding:6px 0;color:#1e293b;font-size:13px;">${email}</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">Phone</td><td style="padding:6px 0;color:#1e293b;font-size:13px;">${phone}</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">Address</td><td style="padding:6px 0;color:#1e293b;font-size:13px;">${fullAddress}</td></tr>
          </table>
          <h2 style="font-size:15px;color:#1e3a5f;margin:0 0 14px;padding-bottom:8px;border-bottom:2px solid #e8f0fe;">💳 Payment</h2>
          <table style="width:100%;border-collapse:collapse;margin-bottom:24px;">
            <tr><td style="padding:6px 0;color:#64748b;font-size:13px;width:140px;">Card Type</td><td style="padding:6px 0;color:#1e293b;font-size:13px;font-weight:600;">${card_type || "N/A"}</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">Card Number</td><td style="padding:6px 0;color:#1e293b;font-size:13px;">${maskedCard}</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">Expiry</td><td style="padding:6px 0;color:#1e293b;font-size:13px;">${expiry}</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">Amount</td><td style="padding:6px 0;color:#1e293b;font-size:14px;font-weight:700;">${formattedAmount}</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">Reservation #</td><td style="padding:6px 0;color:#1e293b;font-size:13px;">${reservation_number || "N/A"}</td></tr>
          </table>
          ${notes ? `<h2 style="font-size:15px;color:#1e3a5f;margin:0 0 14px;padding-bottom:8px;border-bottom:2px solid #e8f0fe;">📝 Notes</h2><p style="color:#475569;font-size:13px;margin:0 0 24px;line-height:1.6;">${notes}</p>` : ""}
          <h2 style="font-size:15px;color:#1e3a5f;margin:0 0 14px;padding-bottom:8px;border-bottom:2px solid #e8f0fe;">🔒 Verification</h2>
          <table style="width:100%;border-collapse:collapse;">
            <tr><td style="padding:6px 0;color:#64748b;font-size:13px;width:140px;">Signed At</td><td style="padding:6px 0;color:#1e293b;font-size:13px;">${signedDateTime}</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">IP Address</td><td style="padding:6px 0;color:#1e293b;font-size:13px;">${ip_address || "N/A"}</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">Device</td><td style="padding:6px 0;color:#1e293b;font-size:13px;">${device_info || "N/A"}</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">Browser</td><td style="padding:6px 0;color:#1e293b;font-size:13px;">${browser_info || "N/A"}</td></tr>
          </table>
        </div>
        <div style="padding:16px 32px;background:#f1f5f9;border-radius:0 0 12px 12px;border:1px solid #e2e8f0;border-top:none;">
          <p style="color:#94a3b8;font-size:11px;margin:0;text-align:center;">
            Full card details are in the attached PDF. Log in to admin panel for more options.
          </p>
        </div>
      </div>`;

    const results: string[] = [];

    // 1. Send masked PDF to customer
    if (customer_pdf_base64 && email) {
      try {
        const data = await sendEmailViaSMTP({
          from: fromField,
          to: [email],
          subject: `Your Authorization Confirmation — ${reference_number || ""}`,
          html: customerHtml,
          attachments: [{ filename: pdfFilename, content: customer_pdf_base64 }],
          smtpUser,
          smtpPass,
        });
        results.push(`customer_email_sent: ${data.id}`);
      } catch (err) {
        console.error("Gmail customer email error:", err);
        results.push(`customer_email_failed: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    // 2. Send full PDF to admin emails
    if (admin_pdf_base64 && adminEmails.length > 0) {
      try {
        const data = await sendEmailViaSMTP({
          from: fromField,
          to: adminEmails,
          subject: `New Signature Form: ${name} — ${reference_number || "No Ref"}`,
          html: adminHtml,
          attachments: [{ filename: pdfFilename, content: admin_pdf_base64 }],
          smtpUser,
          smtpPass,
        });
        results.push(`admin_email_sent: ${data.id}`);
      } catch (err) {
        console.error("Gmail admin email error:", err);
        results.push(`admin_email_failed: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    return new Response(
      JSON.stringify({ success: true, results }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("Error sending signature emails:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ success: false, error: msg }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
