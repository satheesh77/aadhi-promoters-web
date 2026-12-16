"use client";

import Image from "next/image";

export function FloatingBrandBadge() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      title="Aadhi Promoters — Back to Top"
      aria-label="Aadhi Promoters — Scroll to top"
      className="fixed bottom-4 left-4 z-40 flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-white p-0.5 shadow-lg shadow-[#0F2942]/20 transition-transform duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-[#086FB3]"
    >
      <Image
        src="/aadhi-logo.jpg"
        alt="Aadhi Promoters"
        width={44}
        height={44}
        className="h-full w-full rounded-full object-contain"
      />
    </button>
  );
}
