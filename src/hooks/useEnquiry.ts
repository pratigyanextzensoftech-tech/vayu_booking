import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

type EnquiryType = "flight" | "holiday" | "visa" | "hotel" | "contact";

interface EnquiryData {
  type: EnquiryType;
  name: string;
  email: string;
  phone?: string | null;
  subject?: string | null;
  message?: string | null;
  trip_type?: string | null;
  from_city?: string | null;
  to_city?: string | null;
  departure_date?: string | null;
  return_date?: string | null;
  adults?: number | null;
  children?: number | null;
  infants?: number | null;
  cabin_class?: string | null;
  destination?: string | null;
  travel_date?: string | null;
  num_travelers?: number | null;
  nationality?: string | null;
  city?: string | null;
  check_in?: string | null;
  check_out?: string | null;
  guests?: number | null;
}

export function useEnquirySubmit() {
  const [loading, setLoading] = useState(false);

  const submit = async (data: EnquiryData) => {
    setLoading(true);
    try {
      const { error } = await supabase.from("enquiries").insert([data]);
      if (error) throw error;

      // Send email notifications (fire-and-forget)
      supabase.functions.invoke("send-lead-email", { body: data }).catch((err) => {
        console.error("Failed to send lead email:", err);
      });

      // Send to external CRM (fire-and-forget)
      fetch("https://crm.vayubooking.com/api/save_enquiries.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
        .then((res) => console.log("CRM enquiry response:", res.status))
        .catch((err) => console.error("CRM enquiry error:", err));

      toast({
        title: "Enquiry submitted successfully!",
        description: "Our team will contact you within 24 hours.",
      });
      return true;
    } catch (err) {
      toast({
        title: "Failed to submit enquiry",
        description: "Please try again or call us directly.",
        variant: "destructive",
      });
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { submit, loading };
}
