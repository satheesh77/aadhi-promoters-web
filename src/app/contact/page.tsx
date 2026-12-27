import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { BRAND_CONTACT } from "@/lib/brand";
import { INDEX_FOLLOW_ROBOTS } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Contact Us — Schedule a Property Site Visit | Aadhi Promoters",
  description:
    "Contact Aadhi Promoters in Vedapatti, Coimbatore at +91 85088 88688 or book a guided site visit for plots, villas, and homes.",
  alternates: { canonical: "/contact" },
  robots: INDEX_FOLLOW_ROBOTS,
};

interface ContactPageProps {
  searchParams: Promise<{ interest?: string }>;
}

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const params = await searchParams;

  return (
    <main className="pb-16">
      <section className="border-b border-slate-200 bg-[#0F2942] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold tracking-widest text-[#F59E0B] uppercase">
            Contact Us
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Connect With Aadhi Promotors
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300">
            Have questions about a property, DTCP/RERA approvals, or site visit
            scheduling? Reach our advisory desk directly.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 pt-10 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#086FB3]/10 text-[#086FB3]">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#0F2942]">
                  Coimbatore Head Office
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  {BRAND_CONTACT.address}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#E58B24]">
                <Phone className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#0F2942]">Phone Lines</h2>
                <p className="mt-1 text-sm text-slate-600">
                  <a
                    href={`tel:${BRAND_CONTACT.phone.replace(/\s+/g, "")}`}
                    className="font-semibold text-[#086FB3] hover:underline"
                  >
                    {BRAND_CONTACT.phone}
                  </a>
                  {BRAND_CONTACT.secondaryPhone &&
                    BRAND_CONTACT.secondaryPhone !== BRAND_CONTACT.phone && (
                      <>
                        <br />
                        <span className="text-slate-500">
                          {BRAND_CONTACT.secondaryPhone}
                        </span>
                      </>
                    )}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-[#C9342B]">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#0F2942]">Email Desk</h2>
                <p className="mt-1 text-sm text-slate-600">
                  <a
                    href={`mailto:${BRAND_CONTACT.email}`}
                    className="font-semibold text-[#086FB3] hover:underline"
                  >
                    {BRAND_CONTACT.email}
                  </a>
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[#0F2942]">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#0F2942]">
                  Office Hours
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Monday – Sunday: 9:30 AM – 7:00 PM IST
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <ContactForm defaultInterest={params.interest} />
        </div>
      </div>
    </main>
  );
}
