import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Swal from "sweetalert2";
import { OfferEditor, type OfferData } from "./OfferEditor";

export default function EditOffer() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [offer, setOffer] = useState<OfferData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("offers").select("*").eq("id", id!).single().then(({ data }) => {
      if (data) {
        setOffer(data as OfferData);
      } else {
        Swal.fire({ icon: "error", title: "Offer not found" });
        navigate("/admin/offers");
      }
      setLoading(false);
    });
  }, [id]);

  if (loading) {
    return <div className="flex items-center justify-center py-20"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>;
  }

  return <OfferEditor offerToEdit={offer} onDone={() => navigate("/admin/offers")} />;
}
