import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import nodemailer from "npm:nodemailer@6.9.10";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface SmtpConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  encryption: string;
}

async function sendEmailViaSMTP({
  from,
  to,
  subject,
  html,
  attachments,
  smtp,
}: {
  from: string;
  to: string[];
  subject: string;
  html: string;
  attachments?: { filename: string; content: string }[];
  smtp: SmtpConfig;
}) {
  const transporter = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.port === 465,
    auth: {
      user: smtp.username,
      pass: smtp.password,
    },
  });

  const mailAttachments = attachments?.map((att) => ({
    filename: att.filename,
    content: att.content,
    encoding: "base64",
    contentType: "application/pdf",
  }));

  await transporter.sendMail({
    from,
    to: to.join(","),
    subject,
    html,
    ...(mailAttachments && mailAttachments.length > 0
      ? { attachments: mailAttachments }
      : {}),
  });

  return { success: true };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY");
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY || !SUPABASE_ANON_KEY) throw new Error("Supabase config missing");

    // --- Authentication check ---
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(
        JSON.stringify({ success: false, error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const authClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    });

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await authClient.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      return new Response(
        JSON.stringify({ success: false, error: "Invalid token" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    // --- End authentication check ---

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const body = await req.json();
    const {
      name, email, phone, address, city, state, zip_code,
      currency, card_type, total_amount, card_number_last4,
      exp_month, exp_year, reservation_number, reference_number,
      notes, signed_at, ip_address, device_info, browser_info,
      customer_pdf_base64, admin_pdf_base64,
    } = body;

    // --- Input validation ---
    if (!name || typeof name !== "string" || name.length > 200) {
      return new Response(JSON.stringify({ success: false, error: "Invalid name" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    if (!email || typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return new Response(JSON.stringify({ success: false, error: "Invalid email" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Fetch settings including SMTP config
    const { data: settingsData } = await supabase
      .from("site_settings")
      .select("key, value")
      .in("key", [
        "notification_emails_signature", "site_name", "sender_email", "sender_name",
        "smtp_host", "smtp_port", "smtp_username", "smtp_password", "smtp_encryption",
      ]);

    const settings: Record<string, string> = {};
    settingsData?.forEach((r: { key: string; value: string | null }) => {
      if (r.value) settings[r.key] = r.value;
    });

    // Build SMTP config from DB settings, fallback to env vars
    const smtpConfig: SmtpConfig = {
      host: settings.smtp_host || "smtp.gmail.com",
      port: parseInt(settings.smtp_port || "465", 10),
      username: settings.smtp_username || Deno.env.get("GMAIL_USER") || "",
      password: settings.smtp_password || Deno.env.get("GMAIL_APP_PASSWORD") || "",
      encryption: settings.smtp_encryption || "tls",
    };

    if (!smtpConfig.username || !smtpConfig.password) {
      throw new Error("SMTP credentials are not configured. Please set them in Settings → Email Notifications.");
    }

    const adminEmails = (settings.notification_emails_signature || "")
      .split(",")
      .map((e: string) => e.trim())
      .filter(Boolean);

    const companyName = settings.site_name || "Vayubooking LLC";
    const senderName = settings.sender_name || companyName;
    const senderEmail = settings.sender_email || smtpConfig.username;
    const fromField = `${senderName} <${senderEmail}>`;

    const formattedAmount = total_amount ? `${currency || ""} ${total_amount}` : "N/A";
    const maskedCard = card_number_last4 ? `**** **** **** ${card_number_last4}` : "N/A";
    const expiry = exp_month && exp_year ? `${exp_month}/${exp_year}` : "N/A";
    const fullAddress = [address, city, state, zip_code].filter(Boolean).join(", ") || "N/A";
    const signedDateTime = signed_at
      ? new Date(signed_at).toLocaleString("en-US", { dateStyle: "long", timeStyle: "short" })
      : "N/A";
    const pdfFilename = `${companyName.replace(/\s+/g, "_")}_${reference_number || "Form"}.pdf`;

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
        await sendEmailViaSMTP({
          from: fromField,
          to: [email],
          subject: `Your Authorization Confirmation — ${reference_number || ""}`,
          html: customerHtml,
          attachments: [{ filename: pdfFilename, content: customer_pdf_base64 }],
          smtp: smtpConfig,
        });
        results.push("customer_email_sent");
      } catch (err) {
        console.error("SMTP customer email error:", err);
        results.push(`customer_email_failed: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    // 2. Send full PDF to admin emails
    if (admin_pdf_base64 && adminEmails.length > 0) {
      try {
        await sendEmailViaSMTP({
          from: fromField,
          to: adminEmails,
          subject: `New Signature Form: ${name} — ${reference_number || "No Ref"}`,
          html: adminHtml,
          attachments: [{ filename: pdfFilename, content: admin_pdf_base64 }],
          smtp: smtpConfig,
        });
        results.push("admin_email_sent");
      } catch (err) {
        console.error("SMTP admin email error:", err);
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
