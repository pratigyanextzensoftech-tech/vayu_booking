import { supabase } from "@/integrations/supabase/client";
import { getDeviceInfo } from "@/lib/signatureUtils";

interface AuditLogEntry {
  signature_form_id?: string;
  reference_number?: string;
  event_type: string;
  event_description: string;
  ip_address?: string;
  browser_info?: string;
  device_info?: string;
  location?: string;
}

/** Get user's IP address */
async function getIpAddress(): Promise<string> {
  const services = [
    { url: "https://api.ipify.org?format=json", extract: (d: any) => d.ip },
    { url: "https://api.seeip.org/jsonip?", extract: (d: any) => d.ip },
  ];
  for (const svc of services) {
    try {
      const r = await fetch(svc.url, { signal: AbortSignal.timeout(4000) });
      const d = await r.json();
      if (svc.extract(d)) return svc.extract(d);
    } catch {}
  }
  return "";
}

/** Get approximate location from IP */
async function getLocationFromIp(ip: string): Promise<string> {
  if (!ip) return "";
  try {
    const r = await fetch(`https://ipapi.co/${ip}/json/`, { signal: AbortSignal.timeout(4000) });
    const d = await r.json();
    if (d.city && d.country_name) return `${d.city}, ${d.region || ""}, ${d.country_name}`.replace(/, ,/g, ",");
  } catch {}
  return "";
}

/** Log an audit event for signature forms */
export async function logAuditEvent(
  eventType: string,
  description: string,
  opts?: { formId?: string; referenceNumber?: string; ip?: string }
): Promise<void> {
  try {
    const { browser, device } = getDeviceInfo();
    const ip = opts?.ip || await getIpAddress();
    const location = await getLocationFromIp(ip);

    const entry: AuditLogEntry = {
      signature_form_id: opts?.formId || undefined,
      reference_number: opts?.referenceNumber || undefined,
      event_type: eventType,
      event_description: description,
      ip_address: ip,
      browser_info: browser,
      device_info: device,
      location: location || undefined,
    };

    await supabase.from("signature_audit_logs" as any).insert(entry);
  } catch (e) {
    console.error("Audit log failed:", e);
  }
}

/** Build a human-readable audit description */
export function buildAuditDescription(
  action: string,
  name: string,
  email: string,
  browser: string,
  device: string,
  ip: string
): string {
  return `${name} ( ${email} ) ${action} on ${browser} via ${device} from ${ip}`;
}
