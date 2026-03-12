import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SmtpClient } from "https://deno.land/x/smtp@v0.7.0/mod.ts";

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

async function sendEmail({
  from,
  to,
  subject,
  html,
  smtp,
}: {
  from: string;
  to: string[];
  subject: string;
  html: string;
  smtp: SmtpConfig;
}) {
  const client = new SmtpClient();

  if (smtp.encryption === "tls") {
    await client.connectTLS({
      hostname: smtp.host,
      port: smtp.port,
      username: smtp.username,
      password: smtp.password,
    });
  } else {
    await client.connect({
      hostname: smtp.host,
      port: smtp.port,
      username: smtp.username,
      password: smtp.password,
    });
  }

  await client.send({
    from,
    to: to.join(","),
    subject,
    content: html,
    html: true,
  });

  await client.close();
}

function formatDate(d: string | null) {
  if (!d) return "N/A";
  try {
    return new Date(d).toLocaleDateString("en-US", { dateStyle: "medium" });
  } catch {
    return d;
  }
}

function capitalise(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function buildAdminHtml(data: Record<string, unknown>, companyName: string): string {
  const type = String(data.type || "enquiry");
  const name = String(data.name || "");
  const email = String(data.email || "");
  const phone = String(data.phone || "N/A");

  let detailsRows = "";

  if (type === "flight") {
    detailsRows = `
      <tr><td style="padding:6px 0;color:#64748b;font-size:13px;width:140px;">Trip Type</td><td style="padding:6px 0;color:#1e293b;font-size:13px;">${capitalise(String(data.trip_type || "N/A"))}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">From</td><td style="padding:6px 0;color:#1e293b;font-size:13px;font-weight:600;">${data.from_city || "N/A"}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">To</td><td style="padding:6px 0;color:#1e293b;font-size:13px;font-weight:600;">${data.to_city || "N/A"}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">Departure</td><td style="padding:6px 0;color:#1e293b;font-size:13px;">${formatDate(data.departure_date as string)}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">Return</td><td style="padding:6px 0;color:#1e293b;font-size:13px;">${formatDate(data.return_date as string)}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">Passengers</td><td style="padding:6px 0;color:#1e293b;font-size:13px;">${data.adults || 0} Adults, ${data.children || 0} Children, ${data.infants || 0} Infants</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">Cabin Class</td><td style="padding:6px 0;color:#1e293b;font-size:13px;">${data.cabin_class || "N/A"}</td></tr>`;
  } else if (type === "holiday") {
    detailsRows = `
      <tr><td style="padding:6px 0;color:#64748b;font-size:13px;width:140px;">Destination</td><td style="padding:6px 0;color:#1e293b;font-size:13px;font-weight:600;">${data.destination || "N/A"}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">Travel Date</td><td style="padding:6px 0;color:#1e293b;font-size:13px;">${formatDate(data.travel_date as string)}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">Travelers</td><td style="padding:6px 0;color:#1e293b;font-size:13px;">${data.num_travelers || "N/A"}</td></tr>`;
  } else if (type === "visa") {
    detailsRows = `
      <tr><td style="padding:6px 0;color:#64748b;font-size:13px;width:140px;">Nationality</td><td style="padding:6px 0;color:#1e293b;font-size:13px;">${data.nationality || "N/A"}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">Destination</td><td style="padding:6px 0;color:#1e293b;font-size:13px;font-weight:600;">${data.destination || "N/A"}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">Travel Date</td><td style="padding:6px 0;color:#1e293b;font-size:13px;">${formatDate(data.travel_date as string)}</td></tr>`;
  } else if (type === "hotel") {
    detailsRows = `
      <tr><td style="padding:6px 0;color:#64748b;font-size:13px;width:140px;">City</td><td style="padding:6px 0;color:#1e293b;font-size:13px;font-weight:600;">${data.city || "N/A"}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">Check-in</td><td style="padding:6px 0;color:#1e293b;font-size:13px;">${formatDate(data.check_in as string)}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">Check-out</td><td style="padding:6px 0;color:#1e293b;font-size:13px;">${formatDate(data.check_out as string)}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">Guests</td><td style="padding:6px 0;color:#1e293b;font-size:13px;">${data.guests || "N/A"}</td></tr>`;
  } else if (type === "contact") {
    detailsRows = `
      <tr><td style="padding:6px 0;color:#64748b;font-size:13px;width:140px;">Subject</td><td style="padding:6px 0;color:#1e293b;font-size:13px;font-weight:600;">${data.subject || "N/A"}</td></tr>`;
    if (data.message) {
      detailsRows += `<tr><td style="padding:6px 0;color:#64748b;font-size:13px;">Message</td><td style="padding:6px 0;color:#1e293b;font-size:13px;">${data.message}</td></tr>`;
    }
  }

  const iconMap: Record<string, string> = {
    flight: "✈️",
    holiday: "🏖️",
    visa: "🛂",
    hotel: "🏨",
    contact: "📨",
  };

  const icon = iconMap[type] || "📋";
  const title = `${icon} New ${capitalise(type)} Enquiry`;

  return `
    <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:640px;margin:0 auto;background:#f8fafc;">
      <div style="background:linear-gradient(135deg,#1666c3 0%,#0d4a8b 100%);padding:28px 32px;border-radius:12px 12px 0 0;">
        <h1 style="color:#fff;margin:0;font-size:20px;">${title}</h1>
        <p style="color:rgba(255,255,255,0.8);margin:6px 0 0;font-size:14px;">
          Submitted: ${new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}
        </p>
      </div>
      <div style="background:#fff;padding:28px 32px;border:1px solid #e2e8f0;border-top:none;">
        <h2 style="font-size:15px;color:#1e3a5f;margin:0 0 14px;padding-bottom:8px;border-bottom:2px solid #e8f0fe;">👤 Contact Info</h2>
        <table style="width:100%;border-collapse:collapse;margin-bottom:24px;">
          <tr><td style="padding:6px 0;color:#64748b;font-size:13px;width:140px;">Name</td><td style="padding:6px 0;color:#1e293b;font-size:13px;font-weight:600;">${name}</td></tr>
          <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">Email</td><td style="padding:6px 0;color:#1e293b;font-size:13px;">${email}</td></tr>
          <tr><td style="padding:6px 0;color:#64748b;font-size:13px;">Phone</td><td style="padding:6px 0;color:#1e293b;font-size:13px;">${phone}</td></tr>
        </table>
        ${detailsRows ? `
          <h2 style="font-size:15px;color:#1e3a5f;margin:0 0 14px;padding-bottom:8px;border-bottom:2px solid #e8f0fe;">📋 Details</h2>
          <table style="width:100%;border-collapse:collapse;margin-bottom:24px;">${detailsRows}</table>
        ` : ""}
      </div>
      <div style="padding:16px 32px;background:#f1f5f9;border-radius:0 0 12px 12px;border:1px solid #e2e8f0;border-top:none;">
        <p style="color:#94a3b8;font-size:11px;margin:0;text-align:center;">
          This notification was sent automatically from ${companyName}.
        </p>
      </div>
    </div>`;
}

function buildCustomerHtml(data: Record<string, unknown>, companyName: string): string {
  const type = String(data.type || "enquiry");
  const name = String(data.name || "");

  const iconMap: Record<string, string> = {
    flight: "✈️",
    holiday: "🏖️",
    visa: "🛂",
    hotel: "🏨",
    contact: "📨",
  };
  const icon = iconMap[type] || "📋";

  return `
    <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:640px;margin:0 auto;background:#f8fafc;">
      <div style="background:linear-gradient(135deg,#1666c3 0%,#0d4a8b 100%);padding:28px 32px;border-radius:12px 12px 0 0;">
        <h1 style="color:#fff;margin:0;font-size:20px;">${icon} Enquiry Received</h1>
      </div>
      <div style="background:#fff;padding:28px 32px;border:1px solid #e2e8f0;border-top:none;">
        <p style="color:#334155;font-size:14px;line-height:1.7;margin:0 0 20px;">
          Dear <strong>${name}</strong>,<br/><br/>
          Thank you for your ${type} enquiry. We have received your request and our team will get back to you within 24 hours.
        </p>
        <p style="color:#64748b;font-size:13px;line-height:1.6;">
          If you have any urgent questions, please don't hesitate to contact us directly.
        </p>
      </div>
      <div style="padding:16px 32px;background:#f1f5f9;border-radius:0 0 12px 12px;border:1px solid #e2e8f0;border-top:none;">
        <p style="color:#94a3b8;font-size:11px;margin:0;text-align:center;">
          This is an automated confirmation from ${companyName}.
        </p>
      </div>
    </div>`;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) throw new Error("Supabase config missing");

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const data = await req.json();

    // Fetch settings
    const { data: settingsData } = await supabase
      .from("site_settings")
      .select("key, value")
      .in("key", [
        "notification_emails_leads", "site_name", "sender_email", "sender_name",
        "smtp_host", "smtp_port", "smtp_username", "smtp_password", "smtp_encryption",
      ]);

    const settings: Record<string, string> = {};
    settingsData?.forEach((r: { key: string; value: string | null }) => {
      if (r.value) settings[r.key] = r.value;
    });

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

    const adminEmails = (settings.notification_emails_leads || "")
      .split(",")
      .map((e: string) => e.trim())
      .filter(Boolean);

    const companyName = settings.site_name || "Vayubooking LLC";
    const senderName = settings.sender_name || companyName;
    const senderEmail = settings.sender_email || smtpConfig.username;
    const fromField = `${senderName} <${senderEmail}>`;

    const type = String(data.type || "enquiry");
    const results: string[] = [];

    // 1. Send confirmation to customer
    if (data.email) {
      try {
        await sendEmail({
          from: fromField,
          to: [data.email],
          subject: `Your ${capitalise(type)} Enquiry Has Been Received — ${companyName}`,
          html: buildCustomerHtml(data, companyName),
          smtp: smtpConfig,
        });
        results.push("customer_email_sent");
      } catch (err) {
        console.error("SMTP customer email error:", err);
        results.push(`customer_email_failed: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    // 2. Send notification to admin emails
    if (adminEmails.length > 0) {
      try {
        await sendEmail({
          from: fromField,
          to: adminEmails,
          subject: `New ${capitalise(type)} Enquiry: ${data.name || "Unknown"}`,
          html: buildAdminHtml(data, companyName),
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
    console.error("Error sending lead emails:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ success: false, error: msg }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
