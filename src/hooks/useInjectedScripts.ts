import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const SCRIPT_KEYS = ["header_script", "body_script", "footer_script"] as const;

/**
 * Fetches header/body/footer scripts from site_settings and injects them
 * into the DOM. Cleans up previous injections before re-injecting so
 * there's no duplication when the admin updates values.
 */
export function useInjectedScripts() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const inject = async () => {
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

        // Use a temporary container to parse the raw HTML
        const tmp = document.createElement("div");
        tmp.innerHTML = html;

        const fragment = document.createDocumentFragment();
        Array.from(tmp.childNodes).forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            (node as HTMLElement).setAttribute("data-injected", markerId);
          }
          fragment.appendChild(node.cloneNode(true));
        });

        // For script tags we need special handling — just setting innerHTML
        // won't execute them. Re-create each <script> so the browser runs it.
        const wrapper = document.createElement("div");
        wrapper.setAttribute("data-injected", markerId);
        wrapper.style.display = "none";
        wrapper.innerHTML = html;

        // Pull out scripts, clone them as live script elements
        const scripts = wrapper.querySelectorAll("script");
        scripts.forEach((orig) => {
          const s = document.createElement("script");
          // Copy attributes
          Array.from(orig.attributes).forEach((attr) => s.setAttribute(attr.name, attr.value));
          s.textContent = orig.textContent;
          orig.replaceWith(s);
        });

        // For non-script elements (meta, noscript, link, style etc.) keep as-is
        if (position === "afterbegin") {
          parent.insertBefore(wrapper, parent.firstChild);
        } else {
          parent.appendChild(wrapper);
        }
      };

      // Header → <head>
      if (map.header_script) {
        injectNodes(map.header_script, document.head, "beforeend", "header_script");
      } else {
        clearMarker("header_script");
      }

      // Body → right after <body> opening
      if (map.body_script) {
        injectNodes(map.body_script, document.body, "afterbegin", "body_script");
      } else {
        clearMarker("body_script");
      }

      // Footer → before </body>
      if (map.footer_script) {
        injectNodes(map.footer_script, document.body, "beforeend", "footer_script");
      } else {
        clearMarker("footer_script");
      }

      setReady(true);
    };

    inject();

    // Re-inject whenever settings change (realtime not enabled on this table,
    // so we poll on visibility change as a lightweight refresh).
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
