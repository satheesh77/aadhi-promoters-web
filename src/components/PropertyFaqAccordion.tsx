"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { PropertyFaqItem } from "@/types/property";

interface PropertyFaqAccordionProps {
  faqs: PropertyFaqItem[];
}

export function PropertyFaqAccordion({ faqs }: PropertyFaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  if (faqs.length === 0) return null;

  return (
    <div className="divide-y divide-slate-100">
      {faqs.map((faq, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={`${faq.question}-${idx}`} className="py-3.5 first:pt-0 last:pb-0">
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 text-left text-sm font-semibold text-[#0F2942] hover:text-[#086FB3]"
            >
              <span>{faq.question}</span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                  isOpen ? "rotate-180 text-[#086FB3]" : ""
                }`}
              />
            </button>
            {isOpen && (
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                {faq.answer}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
