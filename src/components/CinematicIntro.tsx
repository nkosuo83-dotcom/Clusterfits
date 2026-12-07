"use client";

import { useEffect, useState } from "react";

export default function CinematicIntro() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || sessionStorage.getItem("cluster-intro-seen")) return;
    setVisible(true);
    sessionStorage.setItem("cluster-intro-seen", "true");
  }, []);

  useEffect(() => {
    if (!visible) return;
    const timeout = window.setTimeout(() => setVisible(false), 1250);
    return () => window.clearTimeout(timeout);
  }, [visible]);

  if (!visible) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[100] grid place-items-center bg-[#151614] text-[#F2EFE7]">
      <div className="text-center">
        <p className="editorial-serif animate-[intro-mark_1100ms_ease_forwards] text-3xl tracking-[.22em] sm:text-5xl">CLUSTER FITS</p>
        <span className="mt-4 block text-[9px] font-bold tracking-[.42em] text-[#B08D57]">FIND YOUR FIT.</span>
      </div>
    </div>
  );
}
