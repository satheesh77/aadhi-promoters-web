import Link from "next/link";
import { Mail, MapPin, Phone, ExternalLink } from "lucide-react";
import { AadhiLogo } from "@/components/AadhiLogo";
import { BRAND_CONTACT, BRAND_SOCIALS, HEADER_NAV_ITEMS } from "@/lib/brand";

function SocialIcon({ id }: { id: "instagram" | "facebook" | "youtube" }) {
  if (id === "instagram") {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5zm9.15 2.15a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4z" />
      </svg>
    );
  }
  if (id === "facebook") {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        <path d="M13.5 22v-8.2h2.75l.41-3.2H13.5V8.56c0-.93.26-1.56 1.59-1.56h1.7V4.14c-.29-.04-1.31-.13-2.49-.13-2.46 0-4.15 1.5-4.15 4.26v2.33H7.35v3.2h2.8V22h3.35z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
      <path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.95C17.93 4.78 12 4.78 12 4.78s-5.93 0-7.64.46a2.75 2.75 0 0 0-1.94 1.95A28.7 28.7 0 0 0 2 12a28.7 28.7 0 0 0 .42 4.81 2.75 2.75 0 0 0 1.94 1.95c1.71.46 7.64.46 7.64.46s5.93 0 7.64-.46a2.75 2.75 0 0 0 1.94-1.95A28.7 28.7 0 0 0 22 12a28.7 28.7 0 0 0-.42-4.81zM10 15.2V8.8l5.5 3.2-5.5 3.2z" />
    </svg>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-800 bg-[#0F2942] text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2 space-y-4">
          <AadhiLogo variant="light" size="md" showWordmark showTagline />
          <p className="max-w-md text-sm leading-relaxed text-slate-300">
            Aadhi Promotors delivers transparent real estate advisory across
            Coimbatore and Tamil Nadu—covering DTCP &amp; RERA-approved plots,
            signature villas, apartments, and agricultural land investments.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            {BRAND_SOCIALS.map((social) => (
              <a
                key={social.id}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                aria-label={`Follow Aadhi Promoters on ${social.label}`}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 transition-all hover:border-[#086FB3] hover:bg-[#086FB3] hover:text-white"
              >
                <SocialIcon id={social.id} />
                <span>{social.label}</span>
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-xs font-bold tracking-wider text-white uppercase">
            Quick Links
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {HEADER_NAV_ITEMS.map((item) => (
              <li key={item.href} className="flex items-center justify-between gap-2">
                <Link
                  href={item.href}
                  className="text-slate-300 transition-colors hover:text-white"
                >
                  {item.label}
                </Link>
                <a
                  href={item.externalUrl}
                  target="_blank"
                  rel="noreferrer"
                  title={`Official ${item.label} page`}
                  className="text-slate-500 transition-colors hover:text-[#38BDF8]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </li>
            ))}
            <li>
              <Link
                href="/admin"
                className="font-semibold text-[#F59E0B] transition-colors hover:text-amber-300"
              >
                Admin Console
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold tracking-wider text-white uppercase">
            Coimbatore Office
          </h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
              <span className="text-slate-300">{BRAND_CONTACT.address}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-[#38BDF8]" />
              <a
                href={`tel:${BRAND_CONTACT.phone.replace(/\s+/g, "")}`}
                className="hover:text-white"
              >
                {BRAND_CONTACT.phone}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-[#38BDF8]" />
              <a
                href={`mailto:${BRAND_CONTACT.email}`}
                className="hover:text-white"
              >
                {BRAND_CONTACT.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 bg-[#0A1D30]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-slate-400 sm:flex-row sm:px-6 lg:px-8">
          <p>
            &copy; {new Date().getFullYear()} Aadhi Promotors. Optimized Brand UI &amp; Portfolio Platform.
          </p>
          <p>
            Header Architecture Inspired by Corporate Real Estate Standards
          </p>
        </div>
      </div>
    </footer>
  );
}
