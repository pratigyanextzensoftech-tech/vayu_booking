import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    if (!RESEND_API_KEY) throw new Error("RESEND_API_KEY is not configured");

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
    } = body;

    // Fetch notification emails from site_settings
    const { data: settingsData } = await supabase
      .from("site_settings")
      .select("key, value")
      .in("key", ["notification_emails_signature", "site_name", "sender_email", "sender_name"]);

    const settings: Record<string, string> = {};
    settingsData?.forEach((r: { key: string; value: string | null }) => {
      if (r.value) settings[r.key] = r.value;
    });

    const recipientEmails = (settings.notification_emails_signature || "")
      .split(",")
      .map((e: string) => e.trim())
      .filter(Boolean);

    if (recipientEmails.length === 0) {
      return new Response(
        JSON.stringify({ success: false, error: "No notification emails configured" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const companyName = settings.site_name || "Vayubooking LLC";
    const senderName = settings.sender_name || companyName;
    const senderEmail = settings.sender_email || "onboarding@resend.dev";
    const formattedAmount = total_amount ? `${currency || ""} ${total_amount}` : "N/A";
    const maskedCard = card_number_last4 ? `**** **** **** ${card_number_last4}` : "N/A";
    const expiry = exp_month && exp_year ? `${exp_month}/${exp_year}` : "N/A";
    const fullAddress = [address, city, state, zip_code].filter(Boolean).join(", ") || "N/A";
    const signedDateTime = signed_at
      ? new Date(signed_at).toLocaleString("en-US", { dateStyle: "long", timeStyle: "short" })
      : "N/A";

    const htmlBody = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 640px; margin: 0 auto; background: #f8fafc; padding: 0;">
        <!-- Header -->
        <div style="background: linear-gradient(135deg, #1666c3 0%, #0d4a8b 100%); padding: 28px 32px; border-radius: 12px 12px 0 0;">
          <h1 style="color: #ffffff; margin: 0; font-size: 20px; font-weight: 700;">
            ✈️ New Signature Form Submission
          </h1>
          <p style="color: rgba(255,255,255,0.8); margin: 6px 0 0; font-size: 14px;">
            Reference: <strong style="color: #fff;">${reference_number || "N/A"}</strong>
          </p>
        </div>

        <!-- Body -->
        <div style="background: #ffffff; padding: 28px 32px; border: 1px solid #e2e8f0; border-top: none;">
          
          <!-- Card Holder Info -->
          <h2 style="font-size: 15px; color: #1e3a5f; margin: 0 0 14px; padding-bottom: 8px; border-bottom: 2px solid #e8f0fe;">
            👤 Card Holder Information
          </h2>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
            <tr>
              <td style="padding: 6px 0; color: #64748b; font-size: 13px; width: 140px;">Name</td>
              <td style="padding: 6px 0; color: #1e293b; font-size: 13px; font-weight: 600;">${name}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #64748b; font-size: 13px;">Email</td>
              <td style="padding: 6px 0; color: #1e293b; font-size: 13px;">${email}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #64748b; font-size: 13px;">Phone</td>
              <td style="padding: 6px 0; color: #1e293b; font-size: 13px;">${phone}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #64748b; font-size: 13px;">Address</td>
              <td style="padding: 6px 0; color: #1e293b; font-size: 13px;">${fullAddress}</td>
            </tr>
          </table>

          <!-- Payment Details -->
          <h2 style="font-size: 15px; color: #1e3a5f; margin: 0 0 14px; padding-bottom: 8px; border-bottom: 2px solid #e8f0fe;">
            💳 Payment Details
          </h2>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
            <tr>
              <td style="padding: 6px 0; color: #64748b; font-size: 13px; width: 140px;">Card Type</td>
              <td style="padding: 6px 0; color: #1e293b; font-size: 13px; font-weight: 600;">${card_type || "N/A"}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #64748b; font-size: 13px;">Card Number</td>
              <td style="padding: 6px 0; color: #1e293b; font-size: 13px;">${maskedCard}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #64748b; font-size: 13px;">Expiry</td>
              <td style="padding: 6px 0; color: #1e293b; font-size: 13px;">${expiry}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #64748b; font-size: 13px;">Amount</td>
              <td style="padding: 6px 0; color: #1e293b; font-size: 14px; font-weight: 700;">${formattedAmount}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #64748b; font-size: 13px;">Reservation #</td>
              <td style="padding: 6px 0; color: #1e293b; font-size: 13px;">${reservation_number || "N/A"}</td>
            </tr>
          </table>

          ${notes ? `
          <!-- Notes -->
          <h2 style="font-size: 15px; color: #1e3a5f; margin: 0 0 14px; padding-bottom: 8px; border-bottom: 2px solid #e8f0fe;">
            📝 Notes
          </h2>
          <p style="color: #475569; font-size: 13px; margin: 0 0 24px; line-height: 1.6;">${notes}</p>
          ` : ""}

          <!-- Audit Info -->
          <h2 style="font-size: 15px; color: #1e3a5f; margin: 0 0 14px; padding-bottom: 8px; border-bottom: 2px solid #e8f0fe;">
            🔒 Verification Details
          </h2>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px;">
            <tr>
              <td style="padding: 6px 0; color: #64748b; font-size: 13px; width: 140px;">Signed At</td>
              <td style="padding: 6px 0; color: #1e293b; font-size: 13px;">${signedDateTime}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #64748b; font-size: 13px;">IP Address</td>
              <td style="padding: 6px 0; color: #1e293b; font-size: 13px;">${ip_address || "N/A"}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #64748b; font-size: 13px;">Device</td>
              <td style="padding: 6px 0; color: #1e293b; font-size: 13px;">${device_info || "N/A"}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #64748b; font-size: 13px;">Browser</td>
              <td style="padding: 6px 0; color: #1e293b; font-size: 13px;">${browser_info || "N/A"}</td>
            </tr>
          </table>
        </div>

        <!-- Footer -->
        <div style="padding: 16px 32px; background: #f1f5f9; border-radius: 0 0 12px 12px; border: 1px solid #e2e8f0; border-top: none;">
          <p style="color: #94a3b8; font-size: 11px; margin: 0; text-align: center;">
            This is an automated notification from ${companyName}. Please log in to the admin panel to download the full PDF with complete card details.
          </p>
        </div>
      </div>
    `;

    // Send email via Resend
    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: `${senderName} <${senderEmail}>`,
        to: recipientEmails,
        subject: `New Signature Form: ${name} — ${reference_number || "No Ref"}`,
        html: htmlBody,
      }),
    });

    const resendData = await resendRes.json();

    if (!resendRes.ok) {
      console.error("Resend API error:", resendData);
      throw new Error(`Resend API failed [${resendRes.status}]: ${JSON.stringify(resendData)}`);
    }

    return new Response(
      JSON.stringify({ success: true, emailId: resendData.id }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("Error sending signature email:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ success: false, error: msg }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
