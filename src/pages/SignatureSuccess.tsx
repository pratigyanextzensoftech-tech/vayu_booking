import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { jsPDF } from "jspdf";
import Layout from "@/components/Layout";
import { CheckCircle, Download, Plane, Mail, Phone, Globe, MapPin, Calendar, Users, FileText } from "lucide-react";

interface Submission {
  name: string;
  email: string;
  phone: string;
  nationality: string;
  travel_type: string;
  origin: string;
  destination: string;
  departure_date: string;
  return_date?: string;
  num_travelers: string;
  signature_image: string;
  submitted_at: string;
}

export default function SignatureSuccess() {
  const navigate = useNavigate();
  const dataRef = useRef<Submission | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem("sig_submission");
    if (!raw) { navigate("/signature"); return; }
    dataRef.current = JSON.parse(raw);
  }, [navigate]);

  const data = dataRef.current ?? ({} as Submission);

  const handleDownloadPdf = () => {
    const d = dataRef.current;
    if (!d) return;

    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const W = doc.internal.pageSize.getWidth();

    // Header bar
    doc.setFillColor(30, 115, 210);
    doc.rect(0, 0, W, 30, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text("Booking Authorization Form", W / 2, 13, { align: "center" });
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Vayubooking — we for vayu!", W / 2, 21, { align: "center" });

    // Reset text
    doc.setTextColor(30, 30, 30);
    let y = 42;

    const section = (title: string) => {
      doc.setFillColor(240, 246, 255);
      doc.rect(14, y - 5, W - 28, 9, "F");
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(30, 115, 210);
      doc.text(title, 16, y);
      doc.setTextColor(30, 30, 30);
      y += 7;
    };

    const row = (label: string, value: string) => {
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.text(label + ":", 16, y);
      doc.setFont("helvetica", "normal");
      doc.text(value || "—", 70, y);
      y += 7;
    };

    section("Personal Details");
    row("Full Name", d.name);
    row("Email", d.email);
    row("Phone", d.phone);
    row("Nationality", d.nationality);
    y += 3;

    section("Travel Details");
    row("Travel Type", d.travel_type?.toUpperCase());
    row("From", d.origin);
    row("To", d.destination);
    row("Departure Date", d.departure_date);
    if (d.return_date) row("Return Date", d.return_date);
    row("No. of Travelers", d.num_travelers + " Traveler(s)");
    y += 3;

    section("Declaration");
    doc.setFontSize(9);
    doc.setFont("helvetica", "italic");
    doc.setTextColor(80, 80, 80);
    const decl = "I confirm that the above information is correct and I authorize the booking and related processes.";
    const lines = doc.splitTextToSize(decl, W - 32);
    doc.text(lines, 16, y);
    y += lines.length * 5 + 5;

    // Signature
    doc.setTextColor(30, 30, 30);
    section("Digital Signature");
    if (d.signature_image) {
      try {
        doc.addImage(d.signature_image, "PNG", 16, y, 80, 30);
        y += 35;
      } catch {}
    }
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(120, 120, 120);
    doc.text("Submitted on: " + d.submitted_at, 16, y);

    // Footer
    const pageH = doc.internal.pageSize.getHeight();
    doc.setFillColor(30, 115, 210);
    doc.rect(0, pageH - 15, W, 15, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.text("Vayubooking | we for vayu! | www.vayubooking.com", W / 2, pageH - 6, { align: "center" });

    doc.save(`VayuBooking_Authorization_${d.name.replace(/\s+/g, "_")}.pdf`);
  };

  return (
    <Layout
      title="Booking Confirmed | Vayu Travels"
      description="Your booking authorization has been submitted successfully."
    >
      {/* Hero */}
      <section className="bg-brand-gradient pt-28 pb-10">
        <div className="container-site text-center">
          <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-9 h-9 text-white" />
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-white mb-2">
            You're All Set! Your Journey Begins Now! ✈️
          </h1>
          <p className="text-white/75 text-base">Authorization form submitted successfully</p>
        </div>
      </section>

      {/* Main card — mirrors the screenshot layout */}
      <section className="section-pad bg-muted/40">
        <div className="container-site max-w-3xl">
          <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">

            {/* Blue info banner */}
            <div className="bg-primary/10 border-l-4 border-primary px-6 py-5">
              <p className="text-foreground/90 text-sm leading-relaxed">
                Thank you for submitting your booking authorization form! Our team is now processing your booking with exclusive deals and unbeatable fares.
                Get ready to experience hassle-free travel with 24/7 support, and customized itineraries just for you!
              </p>
            </div>

            {/* Body */}
            <div className="px-6 py-6 space-y-4">
              <p className="text-sm text-foreground/80 flex items-start gap-2">
                <span className="text-lg leading-none">🔥</span>
                <span>Want to save even more? Refer a friend and earn up to ₹5,000 in travel credits! Just share your unique referral link and start collecting rewards.</span>
              </p>
              <p className="text-sm text-foreground/80 flex items-start gap-2">
                <Mail className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                <span>Check your email for confirmation, and feel free to chat with us anytime. We're here to make your journey smooth and exciting!</span>
              </p>

              {/* Submission summary */}
              <div className="mt-6 rounded-xl bg-muted border border-border overflow-hidden">
                <div className="px-4 py-3 border-b border-border bg-primary/5 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" />
                  <span className="text-sm font-semibold text-foreground">Submission Summary</span>
                </div>
                <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  {[
                    { icon: Users, label: "Name", value: data.name },
                    { icon: Mail, label: "Email", value: data.email },
                    { icon: Phone, label: "Phone", value: data.phone },
                    { icon: Globe, label: "Nationality", value: data.nationality },
                    { icon: Plane, label: "Travel Type", value: data.travel_type?.charAt(0).toUpperCase() + data.travel_type?.slice(1) },
                    { icon: MapPin, label: "Route", value: data.origin && data.destination ? `${data.origin} → ${data.destination}` : "" },
                    { icon: Calendar, label: "Departure", value: data.departure_date },
                    { icon: Users, label: "Travelers", value: data.num_travelers ? `${data.num_travelers} Traveler(s)` : "" },
                  ].map(({ icon: Icon, label, value }) => (
                    <div key={label} className="flex items-start gap-2">
                      <Icon className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" />
                      <div>
                        <span className="text-muted-foreground text-xs">{label}</span>
                        <p className="font-medium text-foreground text-xs mt-0.5">{value || "—"}</p>
                      </div>
                    </div>
                  ))}
                </div>
                {/* Signature preview */}
                {data.signature_image && (
                  <div className="border-t border-border px-4 py-3">
                    <p className="text-xs text-muted-foreground mb-2 font-medium">Digital Signature</p>
                    <img src={data.signature_image} alt="Signature" className="h-14 object-contain rounded border border-border bg-white p-1" />
                  </div>
                )}
              </div>

              {/* Submitted at */}
              {data.submitted_at && (
                <p className="text-xs text-muted-foreground">
                  📅 Submitted on: <span className="font-medium text-foreground">{data.submitted_at}</span>
                </p>
              )}

              {/* Sign off */}
              <div className="pt-2">
                <p className="font-bold text-foreground">Happy Travels,</p>
                <p className="text-foreground/70 text-sm mb-5">Team Vayubooking</p>

                {/* Download PDF button */}
                <button
                  onClick={handleDownloadPdf}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 hover:shadow-lg transition-all duration-200 shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  Download PDF
                </button>
              </div>
            </div>
          </div>

          {/* Back link */}
          <div className="text-center mt-8">
            <button
              onClick={() => { sessionStorage.removeItem("sig_submission"); navigate("/signature"); }}
              className="text-sm text-primary underline hover:text-primary/80"
            >
              ← Submit Another Authorization
            </button>
          </div>
        </div>
      </section>
    </Layout>
  );
}
