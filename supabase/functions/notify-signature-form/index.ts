import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { name, email, travel_type, signature } = await req.json();

    // Use Lovable AI gateway to compose the email body (non-blocking helper)
    // For now, log the submission — integrate Resend or SMTP here
    console.log(`📋 New Signature Form Submission`);
    console.log(`Name: ${name}`);
    console.log(`Email: ${email}`);
    console.log(`Travel Type: ${travel_type}`);
    console.log(`Signature received: ${signature ? "Yes" : "No"}`);

    // TODO: To enable email notifications, add RESEND_API_KEY secret
    // and uncomment the block below:
    //
    // const res = await fetch("https://api.resend.com/emails", {
    //   method: "POST",
    //   headers: {
    //     "Authorization": `Bearer ${Deno.env.get("RESEND_API_KEY")}`,
    //     "Content-Type": "application/json",
    //   },
    //   body: JSON.stringify({
    //     from: "noreply@vayutravels.in",
    //     to: ["admin@vayutravels.in"],
    //     subject: `New Booking Authorization from ${name}`,
    //     html: `
    //       <h2>New Booking Authorization Form</h2>
    //       <p><b>Name:</b> ${name}</p>
    //       <p><b>Email:</b> ${email}</p>
    //       <p><b>Travel Type:</b> ${travel_type}</p>
    //       <h3>Digital Signature</h3>
    //       <img src="${signature}" style="max-width:400px;border:1px solid #eee;padding:10px;" />
    //     `,
    //   }),
    // });

    return new Response(
      JSON.stringify({ success: true }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("notify-signature-form error:", err);
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
