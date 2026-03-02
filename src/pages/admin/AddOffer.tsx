import { useNavigate } from "react-router-dom";
import { OfferEditor } from "./OfferEditor";

export default function AddOffer() {
  const navigate = useNavigate();
  return <OfferEditor onDone={() => navigate("/admin/offers")} />;
}
