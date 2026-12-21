import Link from "next/link";
import { Mail, MapPin, Phone, ExternalLink } from "lucide-react";
import { AadhiLogo } from "@/components/AadhiLogo";
import { BRAND_CONTACT, BRAND_SOCIALS, HEADER_NAV_ITEMS } from "@/lib/brand";

function SocialIcon({ id }: { id: "instagram" | "facebook" | "youtube" }) {
  if (id === "instagram") {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
        <defs>
          <radialGradient id="ig-brand-gradient" cx="30%" cy="107%" r="150%">
            <stop offset="0%" stopColor="#fdf497" />
            <stop offset="5%" stopColor="#fdf497" />
            <stop offset="45%" stopColor="#fd5949" />
            <stop offset="60%" stopColor="#d6249f" />
            <stop offset="90%" stopColor="#285AEB" />
          </radialGradient>
        </defs>
        <rect width="24" height="24" rx="6" fill="url(#ig-brand-gradient)" />
        <rect
          x="4.5"
          y="4.5"
          width="15"
          height="15"
          rx="4.2"
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.8"
        />
        <circle
          cx="12"
          cy="12"
          r="3.4"
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.8"
        />
        <circle cx="16.4" cy="7.6" r="1.1" fill="#ffffff" />
      </svg>
    );
  }
  if (id === "facebook") {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
        <circle cx="12" cy="12" r="11" fill="#1877F2" />
        <path
          fill="#ffffff"
          d="M13.5 22v-7.5h2.4l.4-2.9h-2.8V9.8c0-.8.2-1.4 1.4-1.4h1.5V5.8c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.1H8v2.9h2.5V22h3z"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        fill="#FF0000"
        d="M22.54 7.04a2.78 2.78 0 0 0-1.95-1.96C18.88 4.6 12 4.6 12 4.6s-6.88 0-8.59.48a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 4.96 2.78 2.78 0 0 0 1.95 1.96c1.71.48 8.59.48 8.59.48s6.88 0 8.59-.48a2.78 2.78 0 0 0 1.95-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-4.96z"
      />
      <path fill="#ffffff" d="M9.8 15.1V8.9L15.4 12l-5.6 3.1z" />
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
        <div className="mx-auto flex max-w-7xl items-center justify-center px-4 py-4 text-center text-xs text-slate-400 sm:px-6 lg:px-8">
          <p>
            &copy; {new Date().getFullYear()} Aadhi Promotors. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
