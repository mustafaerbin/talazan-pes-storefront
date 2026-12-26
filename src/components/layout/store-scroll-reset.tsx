"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

function scrollStoreToTop() {
  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
}

function isModifiedClick(event: MouseEvent) {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
}

/** Menü, logo ve aynı sayfa linklerinde görünümü sayfanın başına alır. */
export function StoreScrollReset() {
  const pathname = usePathname();
  const skipPathScrollRef = useRef(false);
  const firstPathRef = useRef(true);

  useEffect(() => {
    const onPopState = () => {
      skipPathScrollRef.current = true;
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    if (firstPathRef.current) {
      firstPathRef.current = false;
      return;
    }
    if (skipPathScrollRef.current) {
      skipPathScrollRef.current = false;
      return;
    }
    if (window.location.hash) return;
    scrollStoreToTop();
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || isModifiedClick(event)) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a");
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("mailto:") || href.startsWith("tel:")) return;

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin || url.hash) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) {
        scrollStoreToTop();
      }
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
