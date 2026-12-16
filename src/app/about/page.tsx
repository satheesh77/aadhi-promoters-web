import type { Metadata } from "next";
import Link from "next/link";
import { INDEX_FOLLOW_ROBOTS } from "@/lib/seo";

export const metadata: Metadata = {
  title: "About Us — Trusted Real Estate Promoters Since 2021 | Aadhi Promoters",
  description:
    "Learn about Aadhi Promoters in Vedapatti, Coimbatore—delivering DTCP & RERA approved plots, villas, apartments, commercial land, and farm houses.",
  alternates: { canonical: "/about" },
  robots: INDEX_FOLLOW_ROBOTS,
};
import {
  Award,
  Building2,
  CheckCircle2,
  Compass,
  FileCheck2,
  Landmark,
  ShieldCheck,
  Users,
} from "lucide-react";
import { AadhiLogo } from "@/components/AadhiLogo";
import { BRAND_CONTACT } from "@/lib/brand";

const PILLARS = [
  {
    icon: FileCheck2,
    title: "100% Clear Title & Legal Verification",
    description:
      "Every residential plot, villa, and commercial parcel undergoes multi-tier legal scrutiny for DTCP and RERA compliance before listing.",
  },
  {
    icon: Building2,
    title: "Diverse Property Categories",
    description:
      "From gated residential communities and luxury villas to commercial plots and high-potential agricultural farmlands across Coimbatore.",
  },
  {
    icon: Compass,
    title: "Guided Site Visits & Advisory",
    description:
      "Dedicated advisors coordinate hassle-free property tours, bank loan facilitation, and transparent end-to-end registration support.",
  },
  {
    icon: Users,
    title: "Customer-First Philosophy",
    description:
      "Built on the principle that finding your home should feel comforting, unhurried, and completely free of hidden surprises.",
  },
];

export default function AboutPage() {
  return (
    <main className="pb-16">
      <section className="border-b border-slate-200 bg-[#0F2942] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold tracking-widest text-[#F59E0B] uppercase">
            About Aadhi Promotors
          </p>
          <h1 className="mt-3 max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl">
            Shaping Transparent Real Estate Experiences Across Tamil Nadu
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
            Headquartered in Vedapatti, Coimbatore and led by Managing Director
            Karthick Dhandapani (MBA), Aadhi Promotors connects families and
            investors with verified residential, commercial, and land assets.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-5 lg:col-span-7">
            <h2 className="text-2xl font-bold text-[#0F2942]">
              Comforting, Credible, and Built Around Your Goals
            </h2>
            <p className="text-base leading-relaxed text-slate-600">
              Purchasing property is one of life&apos;s biggest milestones. Our
              team eliminates guesswork by pairing curated inventory with verified
              approvals, honest neighborhood guidance, and direct post-sale
              support.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                "Individual Houses & Luxury Villas",
                "DTCP & RERA Approved Plots",
                "Apartments & Urban Residences",
                "Commercial & Agricultural Land",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#0F2942]"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#086FB3]" />
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm lg:col-span-5">
            <AadhiLogo variant="dark" size="lg" showTagline />
            <div className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm text-slate-600">
              <p className="flex items-center gap-2 font-semibold text-[#0F2942]">
                <Landmark className="h-4 w-4 text-[#086FB3]" />
                Head Office
              </p>
              <p>{BRAND_CONTACT.address}</p>
              <p className="flex items-center gap-2 pt-1 font-semibold text-[#0F2942]">
                <Award className="h-4 w-4 text-[#E58B24]" />
                Direct Advisory: {BRAND_CONTACT.phone}
              </p>
            </div>
            <div className="mt-6 flex gap-3">
              <Link
                href="/properties"
                className="rounded-xl bg-[#086FB3] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#065A93]"
              >
                Browse Listings
              </Link>
              <Link
                href="/contact"
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-[#0F2942] hover:bg-slate-50"
              >
                Contact Team
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#086FB3]/10 text-[#086FB3]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-[#0F2942]">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-bold text-[#0F2942]">
              Want to inspect the logo color optimization &amp; admin tools?
            </h3>
            <p className="text-sm text-slate-600">
              Explore the Brand Color Studio and Property Management dashboard in
              the Admin portal.
            </p>
          </div>
          <Link
            href="/admin?tab=brand"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0F2942] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#163A5C]"
          >
            <ShieldCheck className="h-4 w-4 text-[#F59E0B]" />
            Open Admin Brand Studio
          </Link>
        </div>
      </section>
    </main>
  );
}
