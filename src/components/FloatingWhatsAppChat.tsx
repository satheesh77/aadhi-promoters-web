"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, MapPin, MessageCircle, X } from "lucide-react";
import type { HeaderProjectItem } from "@/components/SiteHeader";
import { BRAND_CONTACT } from "@/lib/brand";

const WHATSAPP_NUMBER = BRAND_CONTACT.phone.replace(/\D/g, "");

function WhatsAppGlyph({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M16.04 2.67c-7.36 0-13.33 5.97-13.33 13.33 0 2.35.61 4.65 1.78 6.67L2.67 29.33l6.84-1.79a13.26 13.26 0 0 0 6.53 1.71h.01c7.36 0 13.33-5.97 13.33-13.33 0-3.56-1.39-6.91-3.91-9.43a13.24 13.24 0 0 0-9.43-3.82zm0 24.33h-.01a11 11 0 0 1-5.61-1.54l-.4-.24-4.06 1.06 1.08-3.95-.26-.41a10.97 10.97 0 0 1-1.69-5.88c0-6.08 4.94-11.02 11.03-11.02 2.94 0 5.71 1.15 7.79 3.23a10.95 10.95 0 0 1 3.22 7.8c0 6.08-4.95 11.02-11.05 10.95zm6.05-8.26c-.33-.17-1.96-.97-2.26-1.08-.3-.11-.52-.17-.74.17-.22.33-.85 1.08-1.04 1.3-.19.22-.39.25-.72.08-.33-.17-1.4-.52-2.66-1.65-.98-.88-1.65-1.96-1.84-2.29-.19-.33-.02-.51.14-.67.15-.15.33-.39.5-.58.17-.19.22-.33.33-.55.11-.22.06-.41-.03-.58-.08-.17-.74-1.79-1.02-2.45-.27-.65-.54-.56-.74-.57h-.63c-.22 0-.58.08-.88.41-.3.33-1.16 1.13-1.16 2.75s1.19 3.19 1.35 3.41c.17.22 2.34 3.57 5.66 5.01.79.34 1.41.55 1.89.7.79.25 1.52.22 2.09.13.64-.1 1.96-.8 2.24-1.57.28-.77.28-1.44.19-1.57-.08-.14-.3-.22-.63-.39z" />
    </svg>
  );
}

export function FloatingWhatsAppChat({
  projects = [],
}: {
  projects?: HeaderProjectItem[];
}) {
  const [open, setOpen] = useState(false);
  const [fetchedProjects, setFetchedProjects] = useState<HeaderProjectItem[] | null>(
    null
  );
  const liveProjects = fetchedProjects ?? projects;
  const availableProperties = liveProjects.filter((p) => p.status === "Available");

  useEffect(() => {
    const refreshProjects = async () => {
      try {
        const res = await fetch("/api/properties", { cache: "no-store" });
        if (!res.ok) return;
        const json = await res.json();
        if (Array.isArray(json.data)) {
          setFetchedProjects(
            json.data.map((p: HeaderProjectItem) => ({
              id: p.id,
              title: p.title,
              slug: p.slug,
              location: p.location,
              category: p.category,
              status: p.status,
            }))
          );
        }
      } catch {
        // Ignore transient fetch failures
      }
    };

    const handler = () => {
      void refreshProjects();
    };
    window.addEventListener("aadhi-properties-updated", handler);
    return () => window.removeEventListener("aadhi-properties-updated", handler);
  }, []);

  const buildWhatsAppUrl = (message: string) =>
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  return (
    <div className="fixed right-3 top-1/2 z-40 -translate-y-1/2 sm:right-4">
      {open && (
        <div
          role="dialog"
          aria-label="WhatsApp property selector"
          className="absolute right-full top-1/2 mr-3 w-[300px] max-w-[calc(100vw-5.25rem)] -translate-y-1/2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-[#0F2942]/20 sm:w-[336px]"
        >
          <div className="flex items-center justify-between bg-[#075E54] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#25D366] text-white">
                <WhatsAppGlyph className="h-4.5 w-4.5" />
              </div>
              <div>
                <p className="text-xs font-bold leading-tight">
                  {BRAND_CONTACT.company}
                </p>
                <p className="text-[11px] text-emerald-100">
                  Select a property to chat on WhatsApp
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close WhatsApp menu"
              className="rounded-lg p-1 text-emerald-100 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-2">
            <p className="px-2 pb-1.5 pt-1 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              Available Properties ({availableProperties.length})
            </p>

            {availableProperties.length === 0 ? (
              <p className="px-2 py-3 text-xs text-slate-500">
                No available listings right now. Start a direct chat below.
              </p>
            ) : (
              <div className="max-h-[240px] space-y-1 overflow-y-auto pr-0.5">
                {availableProperties.map((property) => {
                  const message = `Hi ${BRAND_CONTACT.company}, I am interested in "${property.title}" (${property.location} - ${property.category}). Please share more details.`;
                  return (
                    <a
                      key={property.id}
                      href={buildWhatsAppUrl(message)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setOpen(false)}
                      className="group flex items-center justify-between gap-2 rounded-xl border border-transparent px-2.5 py-2 transition-colors hover:border-emerald-200 hover:bg-emerald-50/70"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[#0F2942] group-hover:text-[#075E54]">
                          {property.title}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-slate-500">
                          <MapPin className="h-3 w-3 shrink-0 text-[#086FB3]" />
                          <span className="truncate">
                            {property.location} &middot; {property.category}
                          </span>
                        </p>
                      </div>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-emerald-600 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          <div className="border-t border-slate-100 bg-slate-50 px-3 py-2.5">
            <a
              href={buildWhatsAppUrl(
                `Hi ${BRAND_CONTACT.company}, I would like to enquire about your available plots and villas.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#1EBE5D]"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Chat Directly on WhatsApp
            </a>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Chat on WhatsApp"
        aria-expanded={open}
        title="WhatsApp — Select Property & Chat"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-[#075E54]/30 transition-transform duration-200 hover:scale-105 hover:bg-[#1EBE5D] focus:outline-none focus:ring-2 focus:ring-[#25D366] focus:ring-offset-2"
      >
        {open ? (
          <X className="h-5 w-5" />
        ) : (
          <WhatsAppGlyph className="h-6 w-6" />
        )}
      </button>
    </div>
  );
}
