import { jsPDF } from "jspdf";
import QRCode from "qrcode";

export interface PdfFormData {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string | null;
  city: string | null;
  state: string | null;
  zip_code: string | null;
  currency: string | null;
  card_type: string | null;
  total_amount: number | null;
  card_number_last4: string | null;
  card_number_full?: string | null;
  cvv?: string | null;
  exp_month: string | null;
  exp_year: string | null;
  reservation_number: string | null;
  reference_number: string | null;
  transaction_ref_id: string | null;
  notes: string | null;
  status: string;
  created_at: string;
  signed_at: string | null;
  signature_image: string;
  terms_agreed: boolean;
  ip_address: string | null;
  device_info: string | null;
  browser_info: string | null;
  checksum: string | null;
}

interface CompanyInfo {
  name: string;
  address: string;
  email: string;
  phone: string;
  logoDataUrl?: string;
  timezone: string;
}

// Brand palette
const BRAND: [number, number, number] = [22, 100, 195];
const BRAND_LIGHT: [number, number, number] = [235, 244, 255];
const BLACK: [number, number, number] = [30, 30, 30];
const DARK: [number, number, number] = [50, 50, 50];
const GRAY: [number, number, number] = [110, 110, 110];
const LIGHT_LINE: [number, number, number] = [200, 210, 225];
const WHITE: [number, number, number] = [255, 255, 255];

async function generateQRDataUrl(text: string): Promise<string> {
  return await QRCode.toDataURL(text, { width: 200, margin: 1 });
}

function topBar(doc: jsPDF, W: number) {
  doc.setFillColor(...BRAND);
  doc.rect(0, 0, W, 3, "F");
}

function footerBar(doc: jsPDF, W: number, H: number, companyName: string) {
  doc.setFillColor(...BRAND);
  doc.rect(0, H - 10, W, 10, "F");
  doc.setTextColor(...WHITE);
  doc.setFontSize(7);
  doc.setFont("helvetica", "normal");
  doc.text(`${companyName}  •  Confidential Document`, W / 2, H - 3.5, { align: "center" });
}

function drawFieldLine(doc: jsPDF, x: number, y: number, w: number) {
  doc.setDrawColor(...LIGHT_LINE);
  doc.setLineWidth(0.25);
  doc.line(x, y + 1.2, x + w, y + 1.2);
}

/** Full-width field row */
function fieldRow(doc: jsPDF, label: string, value: string, y: number, W: number): number {
  const lm = 22;
  const usable = W - lm - 22;

  doc.setFontSize(9.5);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...BLACK);
  doc.text(label, lm, y);

  const lw = doc.getTextWidth(label) + 3;
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...DARK);
  doc.text(value || "—", lm + lw, y);
  drawFieldLine(doc, lm + lw, y, usable - lw);
  return y + 7.5;
}

/** Two-column field row */
function fieldRow2Col(
  doc: jsPDF,
  l1: string, v1: string,
  l2: string, v2: string,
  y: number, W: number
): number {
  const lm = 22;
  const colW = (W - lm - 22 - 12) / 2;

  doc.setFontSize(9.5);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...BLACK);
  doc.text(l1, lm, y);
  let lw = doc.getTextWidth(l1) + 3;
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...DARK);
  doc.text(v1 || "—", lm + lw, y);
  drawFieldLine(doc, lm + lw, y, colW - lw);

  const c2 = lm + colW + 12;
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...BLACK);
  doc.text(l2, c2, y);
  lw = doc.getTextWidth(l2) + 3;
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...DARK);
  doc.text(v2 || "—", c2 + lw, y);
  drawFieldLine(doc, c2 + lw, y, colW - lw);

  return y + 7.5;
}

/** Section heading with light background strip */
function sectionTitle(doc: jsPDF, title: string, x: number, y: number, w: number): number {
  doc.setFillColor(...BRAND_LIGHT);
  doc.roundedRect(x, y - 4.5, w, 7.5, 1, 1, "F");
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...BRAND);
  doc.text(title, x + 3, y);
  return y + 6;
}

/** Certificate detail field (label above, value below) */
function certField(doc: jsPDF, label: string, value: string, x: number, y: number, maxW?: number): number {
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...BLACK);
  doc.text(label, x, y);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...DARK);
  if (maxW) {
    const lines = doc.splitTextToSize(value || "—", maxW);
    doc.text(lines, x, y + 4);
    return y + 4 + lines.length * 3.5 + 3;
  }
  doc.text(value || "—", x, y + 4);
  return y + 10.5;
}

export async function generateAuthorizationPdf(data: PdfFormData, company: CompanyInfo, isAdmin = false, returnBase64 = false): Promise<string | void> {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const refNum = data.reference_number || data.id.slice(0, 12).toUpperCase();
  const signedDate = data.signed_at ? new Date(data.signed_at) : new Date(data.created_at);
  const tz = company.timezone || "UTC";
  const formattedDate = signedDate.toLocaleDateString("en-GB", {
    day: "2-digit", month: "2-digit", year: "numeric", timeZone: tz,
  });
  const formattedDateTime = signedDate.toLocaleString("en-GB", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit", timeZone: tz,
  });
  const tzAbbr = tz.includes("/") ? tz.split("/").pop()?.replace(/_/g, " ") || tz : tz;
  const fdt = `${formattedDateTime} ${tzAbbr}`;

  const verificationUrl = `${window.location.origin}/verify/${refNum}`;
  let qrImg = "";
  try { qrImg = await generateQRDataUrl(verificationUrl); } catch {}

  // Card number: admin sees full, user sees masked
  const cardNumber = isAdmin
    ? (data.card_number_full || (data.card_number_last4 ? `**** **** **** ${data.card_number_last4}` : "—"))
    : (data.card_number_last4 ? `**** **** **** ${data.card_number_last4}` : "—");
  const deviceBrowser = `${data.browser_info || "Browser"} via ${data.device_info || "Device"}`;

  // ============================
  // PAGE 1
  // ============================
  topBar(doc, W);
  let y = 12;

  // Logo centered
  if (company.logoDataUrl) {
    try {
      doc.addImage(company.logoDataUrl, "PNG", W / 2 - 38, y, 76, 29);
      y += 34;
    } catch { y += 4; }
  } else {
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...BRAND);
    doc.text(company.name, W / 2, y + 8, { align: "center" });
    y += 16;
  }

  // Title with brand bar behind
  y += 2;
  doc.setFillColor(...BRAND);
  doc.roundedRect(22, y - 5.5, W - 44, 11, 1.5, 1.5, "F");
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...WHITE);
  doc.text("CREDIT CARD AUTHORIZATION FORM", W / 2, y + 1, { align: "center" });
  y += 12;

  // Intro
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...BLACK);
  const intro1 = "In accordance with our shared commitment to security, this is the authorization to charge Credit/Debit card for your travel arrangements.";
  const i1 = doc.splitTextToSize(intro1, W - 44);
  doc.text(i1, 22, y);
  y += i1.length * 4.8 + 2;

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...GRAY);
  const intro2 = "Please Note: Multiple charges may apply; However, the total amount remains same. Charges may show in statement as airlines fees, ARC( Airlines Reporting Corporation) or Agent fee";
  const i2 = doc.splitTextToSize(intro2, W - 44);
  doc.text(i2, 22, y);
  y += i2.length * 4 + 5;

  // Fields
  y = fieldRow(doc, "Currency:", data.currency || "—", y, W);
  y = fieldRow(doc, "Credit/Debit Card Type:", data.card_type || "—", y, W);
  y = fieldRow(doc, "Total Amount:", data.total_amount ? String(data.total_amount) : "—", y, W);
  y = fieldRow(doc, "Card Number:", cardNumber, y, W);
  y = fieldRow(doc, "Card CVV Number:", data.cvv || "—", y, W);
  y = fieldRow(doc, "Card Holder's Name:", data.name, y, W);
  y = fieldRow(doc, "Date of Expiration:", data.exp_month && data.exp_year ? `${data.exp_month} / ${data.exp_year}` : "—", y, W);
  y = fieldRow(doc, "Billing Address:", data.address || "—", y, W);
  y = fieldRow2Col(doc, "State:", data.state || "—", "City:", data.city || "—", y, W);
  y = fieldRow2Col(doc, "Zip Code:", data.zip_code || "—", "Reservation_Number:", data.reservation_number || "—", y, W);
  y = fieldRow2Col(doc, "Email ID:", data.email, "Mobile Number:", data.phone, y, W);

  y += 3;

  // Declaration
  doc.setFontSize(9.5);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...BLACK);
  const d1 = `I hereby declare that I am authorizing ${company.name} to charge my Credit/Debit card mentioned above. Further, I Understand that I authorize this transaction and will hold ${company.name.split(" ")[0]} harmless with respect to these instructions.`;
  const d1L = doc.splitTextToSize(d1, W - 44);
  doc.text(d1L, 22, y);
  y += d1L.length * 4.2 + 3;

  doc.setFont("helvetica", "normal");
  doc.setTextColor(...DARK);
  const d2 = `${company.name} will charge the card after reconfirmation of itinerary over the phone with voice recording. Also, there can be multiple charges against the said transaction equivalent to the authorized amount for the booking.`;
  const d2L = doc.splitTextToSize(d2, W - 44);
  doc.text(d2L, 22, y);
  y += d2L.length * 4 + 3;

  doc.setTextColor(...GRAY);
  const nt = "Note: For documentation purpose, Airlines may require these documents from us. Failure to produce these documents may result in auto cancellation of the booking. Once the payment is received for any travel, there may be a charge for any change or cancellation.";
  const ntL = doc.splitTextToSize(nt, W - 44);
  doc.text(ntL, 22, y);
  y += ntL.length * 4 + 6;

  // Signature + Date
  if (data.signature_image) {
    try { doc.addImage(data.signature_image, "PNG", 32, y - 2, 50, 18); } catch {}
  }
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...BLACK);
  doc.text(formattedDate, W / 2 + 25, y + 10);

  footerBar(doc, W, H, company.name);

  // ============================
  // PAGE 2 — SIGNATURE CERTIFICATE
  // ============================
  doc.addPage();
  topBar(doc, W);
  y = 14;

  const lm = 22;
  const rc = W / 2 + 8;

  // Header row
  doc.setFontSize(15);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...BRAND);
  doc.text("SIGNATURE CERTIFICATE", lm, y + 8);

  // QR + reference badge
  if (qrImg) {
    try { doc.addImage(qrImg, "PNG", W - 68, y - 2, 24, 24); } catch {}
  }
  doc.setFillColor(...BRAND_LIGHT);
  doc.roundedRect(W - 42, y - 2, 40, 24, 2, 2, "F");
  doc.setFontSize(7);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...BRAND);
  doc.text("REFERENCE NUMBER", W - 40, y + 5);
  doc.setFontSize(6.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...DARK);
  const refLines = doc.splitTextToSize(refNum, 36);
  doc.text(refLines, W - 40, y + 10);

  y += 28;

  // Checksum
  if (data.checksum) {
    doc.setFontSize(6.5);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...GRAY);
    doc.text(data.checksum, lm, y);
    y += 5;
  }

  // Divider
  doc.setDrawColor(...LIGHT_LINE);
  doc.setLineWidth(0.4);
  doc.line(lm, y, W - 22, y);
  y += 5;

  // Two-column: Transaction Details | Document Details
  const cy = y;

  y = sectionTitle(doc, "Transaction Details", lm, y, (W - lm - 22 - 8) / 2);
  let yL = y + 2;
  yL = certField(doc, "Reference Number:", refNum, lm, yL);
  yL = certField(doc, "Transaction Type:", "Template Signer Link", lm, yL);
  yL = certField(doc, "Sent At:", fdt, lm, yL);
  yL = certField(doc, "Executed At:", fdt, lm, yL);
  yL = certField(doc, "Identity Method:", "email", lm, yL);
  yL = certField(doc, "Distribution Method:", "manual", lm, yL);
  yL = certField(doc, "Signed Checksum:", data.checksum || "—", lm, yL);

  const rColW = (W - lm - 22 - 8) / 2;
  sectionTitle(doc, "Document Details", rc, cy, rColW);
  let yR = cy + 6 + 2;
  const fileName = `${company.name.replace(/\s+/g, "_")}_Payment_Form.pdf`;
  yR = certField(doc, "Document Name:", "Credit Card Authorization", rc, yR);
  yR = certField(doc, "Filename:", fileName, rc, yR, rColW - 4);
  yR = certField(doc, "Pages:", "3 pages", rc, yR);
  yR = certField(doc, "Content Type:", "application/pdf", rc, yR);
  yR = certField(doc, "Original Checksum:", data.checksum || "—", rc, yR, rColW - 4);

  y = Math.max(yL, yR) + 2;
  doc.setDrawColor(...LIGHT_LINE);
  doc.line(lm, y, W - 22, y);
  y += 6;

  // SIGNER section
  y = sectionTitle(doc, "SIGNER", lm, y, W - lm - 22);
  y += 3;

  // 3-column table header
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...BRAND);
  doc.text("SIGNER", lm, y);
  doc.text("E-SIGNATURE", lm + 48, y);
  doc.text("EVENTS", W - 58, y);
  y += 2;
  doc.setDrawColor(...BRAND);
  doc.setLineWidth(0.4);
  doc.line(lm, y, W - 22, y);
  y += 5;

  const sx = lm;
  const ex = lm + 48;
  const vx = W - 58;
  const sy0 = y;

  let ys = sy0;
  ys = certField(doc, "Name:", data.name, sx, ys);
  ys = certField(doc, "Email:", data.email, sx, ys);
  ys = certField(doc, "Components:", "17", sx, ys);

  let ye = sy0;
  ye = certField(doc, "Status:", "signed", ex, ye);
  ye = certField(doc, "Fingerprint Checksum:", data.checksum || "—", ex, ye, 45);
  ye = certField(doc, "IP Address:", data.ip_address || "—", ex, ye);
  ye = certField(doc, "Device:", deviceBrowser, ex, ye, 45);

  doc.setFontSize(8.5);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...BLACK);
  doc.text("Drawn Signature:", ex, ye);
  ye += 2;
  if (data.signature_image) {
    try { doc.addImage(data.signature_image, "PNG", ex, ye, 38, 13); } catch {}
    ye += 15;
  }
  ye = certField(doc, "Signature Reference ID:", refNum, ex, ye);
  ye = certField(doc, "Biometric Count:", "1", ex, ye);

  let yv = sy0;
  yv = certField(doc, "Viewed At:", fdt, vx, yv);
  yv = certField(doc, "Authenticated At:", fdt, vx, yv);
  yv = certField(doc, "Signed At:", fdt, vx, yv);

  y = Math.max(ys, ye, yv) + 4;
  doc.setDrawColor(...LIGHT_LINE);
  doc.setLineWidth(0.3);
  doc.line(lm, y, W - 22, y);
  y += 6;

  footerBar(doc, W, H, company.name);

  // ============================
  // PAGE 3 — AUDIT LOG
  // ============================
  doc.addPage();
  topBar(doc, W);
  y = 16;

  // AUDITS heading
  y = sectionTitle(doc, "AUDITS", lm, y, W - lm - 22);
  y += 5;

  // Table header
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...BRAND);
  doc.text("TIMESTAMP", lm, y);
  doc.text("AUDIT", lm + 55, y);
  y += 2;
  doc.setDrawColor(...BRAND);
  doc.setLineWidth(0.4);
  doc.line(lm, y, W - 22, y);
  y += 6;

  const auditEntries = [
    { time: fdt, activity: `Signer viewed the document on ${deviceBrowser} from ${data.ip_address || "unknown"}` },
    { time: fdt, activity: `${data.name} ( ${data.email} ) signed the document on ${deviceBrowser} from ${data.ip_address || "unknown"}` },
    { time: fdt, activity: `${data.name} ( ${data.email} ) authenticated via email on ${deviceBrowser} from ${data.ip_address || "unknown"}` },
  ];

  doc.setFontSize(8.5);
  for (const entry of auditEntries) {
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...BLACK);
    doc.text(entry.time, lm, y);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...DARK);
    const al = doc.splitTextToSize(entry.activity, W - lm - 77);
    doc.text(al, lm + 55, y);
    y += al.length * 4 + 5;

    // Subtle separator
    doc.setDrawColor(230, 235, 245);
    doc.setLineWidth(0.2);
    doc.line(lm, y - 3, W - 22, y - 3);
  }

  footerBar(doc, W, H, company.name);

  // Save or return base64
  if (returnBase64) {
    return doc.output("datauristring").split(",")[1];
  }
  doc.save(`${company.name.replace(/\s+/g, "_")}_${refNum}.pdf`);
}
