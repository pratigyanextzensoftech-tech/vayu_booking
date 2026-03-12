import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const SCRIPT_KEYS = ["header_script", "body_script", "footer_script"] as const;

/**
 * Fetches header/body/footer scripts from site_settings and injects them
 * into the DOM. Defers injection until after initial paint to avoid
 * blocking FCP/LCP.
 */
export function useInjectedScripts() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const inject = async () => {
      // Defer script injection to after initial paint
      await new Promise<void>((resolve) => {
        if ("requestIdleCallback" in window) {
          (window as any).requestIdleCallback(() => resolve(), { timeout: 3000 });
        } else {
          setTimeout(resolve, 2000);
        }
      });

      if (cancelled) return;

      const { data } = await supabase
        .from("site_settings")
        .select("key, value")
        .in("key", [...SCRIPT_KEYS]);

      if (cancelled) return;

      const map: Record<string, string> = {};
      data?.forEach((r) => {
        if (r.value) map[r.key] = r.value;
      });

      // --- Helper: remove old markers, parse HTML, inject nodes ---
      const clearMarker = (id: string) => {
        document.querySelectorAll(`[data-injected="${id}"]`).forEach((el) => el.remove());
      };

      const injectNodes = (html: string, parent: HTMLElement, position: InsertPosition, markerId: string) => {
        clearMarker(markerId);
        if (!html.trim()) return;

        const tmp = document.createElement("div");
        tmp.innerHTML = html;

        const fragment = document.createDocumentFragment();

        Array.from(tmp.childNodes).forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            const el = node as HTMLElement;
            const tag = el.tagName.toLowerCase();

            if (tag === "script") {
              const s = document.createElement("script");
              Array.from(el.attributes).forEach((attr) => s.setAttribute(attr.name, attr.value));
              s.setAttribute("data-injected", markerId);
              s.textContent = el.textContent;
              fragment.appendChild(s);
            } else if (tag === "style") {
              const style = document.createElement("style");
              Array.from(el.attributes).forEach((attr) => style.setAttribute(attr.name, attr.value));
              style.setAttribute("data-injected", markerId);
              style.textContent = el.textContent;
              fragment.appendChild(style);
            } else {
              el.setAttribute("data-injected", markerId);
              fragment.appendChild(el.cloneNode(true));
            }
          } else {
            fragment.appendChild(node.cloneNode(true));
          }
        });

        if (position === "afterbegin") {
          parent.insertBefore(fragment, parent.firstChild);
        } else {
          parent.appendChild(fragment);
        }
      };

      if (map.header_script) {
        injectNodes(map.header_script, document.head, "beforeend", "header_script");
      } else {
        clearMarker("header_script");
      }

      if (map.body_script) {
        injectNodes(map.body_script, document.body, "afterbegin", "body_script");
      } else {
        clearMarker("body_script");
      }

      if (map.footer_script) {
        injectNodes(map.footer_script, document.body, "beforeend", "footer_script");
      } else {
        clearMarker("footer_script");
      }

      setReady(true);
    };

    inject();

    const onVisChange = () => {
      if (document.visibilityState === "visible") inject();
    };
    document.addEventListener("visibilitychange", onVisChange);

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisChange);
      SCRIPT_KEYS.forEach((k) => {
        document.querySelectorAll(`[data-injected="${k}"]`).forEach((el) => el.remove());
      });
    };
  }, []);

  return ready;
}
