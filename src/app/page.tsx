import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { PropertyExplorer } from "@/components/PropertyExplorer";
import { getProperties } from "@/lib/properties";
import { INDEX_FOLLOW_ROBOTS } from "@/lib/seo";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  robots: INDEX_FOLLOW_ROBOTS,
};

export default async function HomePage() {
  const [properties, settings] = await Promise.all([
    getProperties(),
    getSiteSettings(),
  ]);

  return (
    <div className="flex flex-col">
      {/* Corporate Real Estate Hero Band with Fitted Architectural Banner */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-br from-[#0F2942] via-[#133657] to-[#086FB3] text-white">
        {/* Desktop Full-Height Right-Fitted Banner Image */}
        <div className="pointer-events-none hidden lg:block lg:absolute lg:inset-y-0 lg:right-0 lg:w-[55%] xl:w-[52%]">
          <Image
            src="/hero-banner.webp"
            alt="Modern Architectural Villa — Aadhi Promoters"
            fill
            priority
            sizes="(min-width: 1280px) 52vw, 55vw"
            className="object-contain object-right-bottom xl:object-cover xl:object-right-bottom"
          />
          <div className="absolute inset-y-0 left-0 w-28 bg-gradient-to-r from-[#0F2942] via-[#0F2942]/45 to-transparent" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="max-w-xl xl:max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold text-[#F59E0B] backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              {settings.homeBadge}
            </div>

            <h1 className="mt-4 whitespace-pre-line text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[36px] xl:text-[40px] lg:leading-[1.18]">
              {settings.homeH1.trim() ===
              "Villas & Approved Plots Built on Trust" ? (
                <>
                  <span className="lg:whitespace-nowrap">
                    Villas &amp; Approved Plots Built
                  </span>
                  <span className="block">on Trust</span>
                </>
              ) : (
                settings.homeH1
                  .split(/<br\s*\/?>|\r?\n/i)
                  .map((line, idx) => (
                    <span
                      key={idx}
                      className={
                        idx === 0 ? "block lg:whitespace-nowrap" : "block"
                      }
                    >
                      {line.trim()}
                    </span>
                  ))
              )}
            </h1>

            <h2 className="mt-4 max-w-xl text-base font-normal leading-relaxed text-slate-200">
              {settings.homeH2}
            </h2>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/properties"
                className="inline-flex items-center gap-2 rounded-xl bg-[#E58B24] px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-black/15 transition-colors hover:bg-[#D17B1A]"
              >
                {settings.homeCtaLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-200">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                DTCP &amp; RERA Verified
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                100% Legal Title Clarity
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="h-4 w-4 text-[#38BDF8]" />
                Residential, Plots &amp; Estates
              </span>
            </div>

            {/* Social Proof Trust Strip: Google Ratings & Happy Clients */}
            <div className="mt-8 grid max-w-lg grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3.5 rounded-xl border border-white/15 bg-[#0F2942]/75 px-4 py-3.5 backdrop-blur-md">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white shadow-xs">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-6 w-6"
                    aria-hidden="true"
                  >
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                    />
                  </svg>
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-lg font-bold leading-none text-white">
                      {settings.googleRating}
                    </span>
                    <div className="flex items-center gap-0.5 text-[#F59E0B]">
                      <Star className="h-3.5 w-3.5 fill-current" />
                      <Star className="h-3.5 w-3.5 fill-current" />
                      <Star className="h-3.5 w-3.5 fill-current" />
                      <Star className="h-3.5 w-3.5 fill-current" />
                      <Star className="h-3.5 w-3.5 fill-current" />
                    </div>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-slate-200">
                    Google Ratings
                  </p>
                  <p className="text-[11px] text-slate-300">
                    {settings.googleReviewNote}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 rounded-xl border border-white/15 bg-[#0F2942]/75 px-4 py-3.5 backdrop-blur-md">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E58B24]/20 text-[#F59E0B]">
                  <Users className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-lg font-bold leading-none text-white">
                    {settings.happyClients}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-slate-200">
                    Happy Clients
                  </p>
                  <p className="text-[11px] text-slate-300">
                    {settings.happyClientsNote}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile & Tablet Fitted Banner Image */}
          <div className="relative mt-8 aspect-[1024/831] max-h-[380px] w-full overflow-hidden rounded-2xl border border-white/15 bg-[#0F2942]/40 shadow-2xl lg:hidden">
            <Image
              src="/hero-banner.webp"
              alt="Modern Architectural Villa — Aadhi Promoters"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-contain object-center"
            />
          </div>
        </div>
      </section>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <PropertyExplorer initialProperties={properties} />
      </main>
    </div>
  );
}
