import { jsPDF } from "jspdf";
import JsBarcode from "jsbarcode";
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

const BRAND_COLOR: [number, number, number] = [30, 115, 210];
const BRAND_LIGHT: [number, number, number] = [240, 246, 255];
const DARK: [number, number, number] = [30, 30, 30];
const GRAY: [number, number, number] = [120, 120, 120];
const WHITE: [number, number, number] = [255, 255, 255];

function generateBarcodeDataUrl(text: string): string {
  const canvas = document.createElement("canvas");
  JsBarcode(canvas, text, {
    format: "CODE128",
    width: 2,
    height: 50,
    displayValue: true,
    fontSize: 12,
    margin: 5,
  });
  return canvas.toDataURL("image/png");
}

async function generateQRDataUrl(text: string): Promise<string> {
  return await QRCode.toDataURL(text, { width: 150, margin: 1 });
}

function footer(doc: jsPDF, companyName: string) {
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  doc.setFillColor(...BRAND_COLOR);
  doc.rect(0, H - 12, W, 12, "F");
  doc.setTextColor(...WHITE);
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.text(`${companyName} | Confidential Document`, W / 2, H - 4.5, { align: "center" });
}

function sectionHeader(doc: jsPDF, title: string, y: number, W: number): number {
  doc.setFillColor(...BRAND_LIGHT);
  doc.rect(14, y - 4.5, W - 28, 8, "F");
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...BRAND_COLOR);
  doc.text(title, 16, y);
  doc.setTextColor(...DARK);
  return y + 6;
}

function tableRow(doc: jsPDF, label: string, value: string, y: number, labelX = 16, valueX = 70): number {
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...GRAY);
  doc.text(label, labelX, y);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...DARK);
  const W = doc.internal.pageSize.getWidth();
  const lines = doc.splitTextToSize(value || "—", W - valueX - 16);
  doc.text(lines, valueX, y);
  return y + (lines.length * 4.5) + 1.5;
}

export async function generateAuthorizationPdf(data: PdfFormData, company: CompanyInfo): Promise<void> {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const refNum = data.reference_number || data.id.slice(0, 12).toUpperCase();
  const txnRef = data.transaction_ref_id || `TXN-${Date.now()}`;
  const verificationUrl = `${window.location.origin}/verify/${refNum}`;
  const signedDate = data.signed_at ? new Date(data.signed_at) : new Date(data.created_at);
  const formattedSignedDate = signedDate.toLocaleString("en-US", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
    timeZone: company.timezone || "UTC",
  });

  // Generate barcode & QR
  const barcodeImg = generateBarcodeDataUrl(refNum);
  let qrImg = "";
  try { qrImg = await generateQRDataUrl(verificationUrl); } catch {}

  // ============================
  // PAGE 1 — CREDIT CARD AUTHORIZATION FORM
  // ============================
  
  // Top brand bar
  doc.setFillColor(...BRAND_COLOR);
  doc.rect(0, 0, W, 4, "F");
  
  let y = 14;

  // Company header
  if (company.logoDataUrl) {
    try { doc.addImage(company.logoDataUrl, "PNG", 14, y - 4, 30, 12); } catch {}
  }
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...DARK);
  doc.text(company.name, company.logoDataUrl ? 48 : 14, y + 2);
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...GRAY);
  if (company.address) doc.text(company.address, company.logoDataUrl ? 48 : 14, y + 7);
  const contactLine = [company.email, company.phone].filter(Boolean).join(" | ");
  if (contactLine) doc.text(contactLine, company.logoDataUrl ? 48 : 14, y + 11);
  
  y = 34;
  
  // Title
  doc.setFillColor(...BRAND_COLOR);
  doc.rect(14, y, W - 28, 10, "F");
  doc.setTextColor(...WHITE);
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("CREDIT CARD AUTHORIZATION FORM", W / 2, y + 7, { align: "center" });
  y += 16;

  // Intro text
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(80, 80, 80);
  const intro = "In accordance with our shared commitment to security, this is the authorization to charge Credit/Debit card for your travel arrangements. Please Note: Multiple charges may apply; However, the total amount remains same.";
  const introLines = doc.splitTextToSize(intro, W - 32);
  doc.text(introLines, 16, y);
  y += introLines.length * 3.5 + 4;

  // Transaction Details
  y = sectionHeader(doc, "Transaction Details", y, W);
  y = tableRow(doc, "Currency:", data.currency || "—", y);
  y = tableRow(doc, "Credit/Debit Card Type:", data.card_type || "—", y);
  y = tableRow(doc, "Total Amount:", data.total_amount ? String(data.total_amount) : "—", y);
  y = tableRow(doc, "Reservation Number:", data.reservation_number || "—", y);
  y = tableRow(doc, "Transaction Ref ID:", txnRef, y);
  y += 2;

  // Card Holder Details
  y = sectionHeader(doc, "Card Holder Details", y, W);
  y = tableRow(doc, "Card Holder Name:", data.name, y);
  y = tableRow(doc, "Card Number:", data.card_number_full || (data.card_number_last4 ? `**** **** **** ${data.card_number_last4}` : "—"), y);
  if (data.cvv) y = tableRow(doc, "CVV:", data.cvv, y);
  y = tableRow(doc, "Expiry Date:", data.exp_month && data.exp_year ? `${data.exp_month} / ${data.exp_year}` : "—", y);
  y = tableRow(doc, "Billing Address:", data.address || "—", y);
  y = tableRow(doc, "City:", data.city || "—", y);
  y = tableRow(doc, "State:", data.state || "—", y);
  y = tableRow(doc, "Zip Code:", data.zip_code || "—", y);
  y = tableRow(doc, "Email ID:", data.email, y);
  y = tableRow(doc, "Mobile Number:", data.phone, y);
  y += 2;

  // Declaration
  y = sectionHeader(doc, "Authorization Declaration", y, W);
  doc.setFontSize(8);
  doc.setFont("helvetica", "italic");
  doc.setTextColor(60, 60, 60);
  const decl = `I hereby authorize ${company.name} to charge my credit/debit card as per the details above. I understand that multiple charges may occur, however the total authorized amount remains the same. I agree to all terms and hold the company harmless.`;
  const declLines = doc.splitTextToSize(decl, W - 32);
  doc.text(declLines, 16, y);
  y += declLines.length * 3.5 + 5;

  // Signature Section
  y = sectionHeader(doc, "Signature", y, W);
  if (data.signature_image) {
    try { doc.addImage(data.signature_image, "PNG", 16, y, 60, 22); } catch {}
  }
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...GRAY);
  doc.text(`Signed: ${formattedSignedDate}`, 80, y + 5);
  doc.text(`Ref: ${refNum}`, 80, y + 9);
  y += 26;

  // Barcode
  try { doc.addImage(barcodeImg, "PNG", 14, y, 70, 18); } catch {}
  
  // Footer
  doc.setFontSize(7);
  doc.setTextColor(...GRAY);
  doc.text(`Generated: ${new Date().toLocaleString("en-US", { timeZone: company.timezone || "UTC" })} | ${company.timezone || "UTC"}`, 14, doc.internal.pageSize.getHeight() - 16);
  footer(doc, company.name);

  // ============================
  // PAGE 2 — SIGNATURE CERTIFICATE
  // ============================
  doc.addPage();
  
  // Top brand bar
  doc.setFillColor(...BRAND_COLOR);
  doc.rect(0, 0, W, 4, "F");
  
  y = 14;
  
  // Reference number badge
  doc.setFillColor(...BRAND_LIGHT);
  doc.roundedRect(14, y, W - 28, 14, 2, 2, "F");
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...GRAY);
  doc.text("REFERENCE NUMBER", 16, y + 5);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...BRAND_COLOR);
  doc.text(refNum, 16, y + 11);
  y += 20;

  // Title
  doc.setFillColor(...BRAND_COLOR);
  doc.rect(14, y, W - 28, 10, "F");
  doc.setTextColor(...WHITE);
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("SIGNATURE CERTIFICATE", W / 2, y + 7, { align: "center" });
  y += 16;

  // Checksum display
  if (data.checksum) {
    doc.setFontSize(7);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...GRAY);
    doc.text(data.checksum, W / 2, y, { align: "center" });
    y += 6;
  }

  // Transaction Details
  y = sectionHeader(doc, "Transaction Details", y, W);
  y = tableRow(doc, "Reference Number:", refNum, y);
  y = tableRow(doc, "Transaction Type:", "Credit Card Authorization", y);
  y = tableRow(doc, "Sent At:", formattedSignedDate, y);
  y = tableRow(doc, "Executed At:", formattedSignedDate, y);
  y = tableRow(doc, "Identity Method:", "email", y);
  y = tableRow(doc, "Distribution Method:", "manual", y);
  y += 2;

  // Document Details
  y = sectionHeader(doc, "Document Details", y, W);
  const fileName = `${company.name.replace(/\s+/g, "_")}_${refNum}.pdf`;
  y = tableRow(doc, "Document Name:", "Credit Card Authorization", y);
  y = tableRow(doc, "Filename:", fileName, y);
  y = tableRow(doc, "Pages:", "3 pages", y);
  if (data.checksum) {
    y = tableRow(doc, "Signed Checksum:", data.checksum, y);
  }
  y += 2;

  // Signer Details
  y = sectionHeader(doc, "Signer Details", y, W);
  y = tableRow(doc, "Name:", data.name, y);
  y = tableRow(doc, "Email:", data.email, y);
  y = tableRow(doc, "Status:", "Signed ✓", y);
  y = tableRow(doc, "Signature Ref ID:", refNum, y);
  y = tableRow(doc, "IP Address:", data.ip_address || "—", y);
  y = tableRow(doc, "Device / Browser:", `${data.browser_info || "—"} ${data.device_info ? `via ${data.device_info}` : ""}`, y);
  y = tableRow(doc, "Signed At:", formattedSignedDate, y);
  y += 4;

  // Verification: barcode + QR
  y = sectionHeader(doc, "Verification", y, W);
  try { doc.addImage(barcodeImg, "PNG", 14, y, 70, 18); } catch {}
  if (qrImg) {
    try { doc.addImage(qrImg, "PNG", W - 55, y - 2, 35, 35); } catch {}
  }
  doc.setFontSize(7);
  doc.setTextColor(...GRAY);
  doc.text(verificationUrl, 14, y + 22);
  
  footer(doc, company.name);

  // ============================
  // PAGE 3 — AUDIT LOG
  // ============================
  doc.addPage();
  
  // Top brand bar
  doc.setFillColor(...BRAND_COLOR);
  doc.rect(0, 0, W, 4, "F");
  
  y = 14;
  
  doc.setFillColor(...BRAND_COLOR);
  doc.rect(14, y, W - 28, 10, "F");
  doc.setTextColor(...WHITE);
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("AUDIT LOG", W / 2, y + 7, { align: "center" });
  y += 18;

  // Table header
  doc.setFillColor(...BRAND_LIGHT);
  doc.rect(14, y - 4, W - 28, 8, "F");
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...BRAND_COLOR);
  doc.text("TIMESTAMP", 16, y);
  doc.text("ACTIVITY", 70, y);
  y += 6;
  
  // Divider
  doc.setDrawColor(200, 210, 230);
  doc.line(14, y, W - 14, y);
  y += 4;

  // Audit entries
  const auditEntries = [
    { time: formattedSignedDate, activity: `Signer viewed the document on ${data.browser_info || "Browser"} via ${data.device_info || "Device"} from ${data.ip_address || "unknown"}` },
    { time: formattedSignedDate, activity: `${data.name} (${data.email}) signed the document on ${data.browser_info || "Browser"} via ${data.device_info || "Device"} from ${data.ip_address || "unknown"}` },
    { time: formattedSignedDate, activity: `${data.name} (${data.email}) authenticated via email on ${data.browser_info || "Browser"} via ${data.device_info || "Device"} from ${data.ip_address || "unknown"}` },
  ];

  doc.setFontSize(8);
  for (const entry of auditEntries) {
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...DARK);
    doc.text(entry.time, 16, y);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(80, 80, 80);
    const activityLines = doc.splitTextToSize(entry.activity, W - 86);
    doc.text(activityLines, 70, y);
    y += activityLines.length * 4 + 4;
    
    // Separator
    doc.setDrawColor(230, 235, 245);
    doc.line(16, y - 2, W - 16, y - 2);
    y += 2;
  }

  footer(doc, company.name);

  // Save
  doc.save(`${company.name.replace(/\s+/g, "_")}_${refNum}.pdf`);
}
