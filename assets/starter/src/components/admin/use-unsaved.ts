"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

/*
  Unsaved-changes protection: closing the tab (browser prompt), links inside the back-office and the browser's
  Back button (our own question). `asking` opens the dialog; `leave()` goes where the person wanted to go.
*/
export function useUnsaved(dirty: boolean) {
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const target = useRef<string | "back" | null>(null);
  const isDirty = useRef(dirty);
  const guarded = useRef(false);   // one extra history entry, so Back reaches us before it leaves the page
  useEffect(() => { isDirty.current = dirty; }, [dirty]);

  useEffect(() => {
    if (dirty && !guarded.current) { guarded.current = true; window.history.pushState(window.history.state, "", window.location.href); }
  }, [dirty]);

  useEffect(() => {
    const unload = (e: BeforeUnloadEvent) => { if (isDirty.current) e.preventDefault(); };
    const click = (e: MouseEvent) => {
      if (!isDirty.current || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[href]");
      if (!a || a.target === "_blank" || a.origin !== window.location.origin || a.getAttribute("href")?.startsWith("#")) return;
      e.preventDefault();
      e.stopPropagation();
      target.current = a.pathname + a.search;
      setAsking(true);
    };
    const pop = () => {
      if (!guarded.current) return;
      guarded.current = false;
      if (!isDirty.current) { window.history.back(); return; }   // saved meanwhile: the extra entry is skipped
      guarded.current = true;
      window.history.pushState(window.history.state, "", window.location.href);
      target.current = "back";
      setAsking(true);
    };
    window.addEventListener("beforeunload", unload);
    document.addEventListener("click", click, true);
    window.addEventListener("popstate", pop);
    return () => {
      window.removeEventListener("beforeunload", unload);
      document.removeEventListener("click", click, true);
      window.removeEventListener("popstate", pop);
    };
  }, []);

  const leave = useCallback(() => {
    isDirty.current = false;
    guarded.current = false;
    if (target.current === "back") window.history.go(-2);
    else if (target.current) router.push(target.current);
  }, [router]);

  return { asking, setAsking, leave };
}
