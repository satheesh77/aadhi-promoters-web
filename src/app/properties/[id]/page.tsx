import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  CheckCircle2,
  HelpCircle,
  Layers,
  ListChecks,
  Map,
  MapPin,
  Maximize2,
  Sparkles,
  Star,
  Video,
} from "lucide-react";
import { CategoryPropertiesView } from "@/components/CategoryPropertiesView";
import { PropertyFaqAccordion } from "@/components/PropertyFaqAccordion";
import { PropertyGallery } from "@/components/PropertyGallery";
import { formatArea, formatPrice, isPlotOrLandProject } from "@/lib/format";
import { getProperties, getPropertyById } from "@/lib/properties";
import { getCategoryBySlug } from "@/lib/property-categories";
import { INDEX_FOLLOW_ROBOTS, NOINDEX_ROBOTS } from "@/lib/seo";
import { getYouTubeEmbedUrl } from "@/lib/youtube";

export const dynamic = "force-dynamic";

interface PropertyDetailOrCategoryProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: PropertyDetailOrCategoryProps): Promise<Metadata> {
  const { id } = await params;
  const category = getCategoryBySlug(id);
  if (category) {
    return {
      title: category.seoTitle,
      description: category.seoDescription,
      alternates: { canonical: category.href },
      robots: INDEX_FOLLOW_ROBOTS,
      openGraph: {
        title: category.seoTitle,
        description: category.seoDescription,
        type: "website",
      },
    };
  }

  const property = await getPropertyById(id);
  if (!property) {
    return {
      title: "Property Not Found | Aadhi Promoters",
      robots: NOINDEX_ROBOTS,
    };
  }

  const metaTitle =
    property.seoTitle ||
    `${property.h1Heading || property.title} — ${property.location} | Aadhi Promoters`;
  const metaDescription =
    property.seoDescription || property.description.slice(0, 155);
  const canonicalSlug = property.slug || property.id;

  return {
    title: metaTitle,
    description: metaDescription,
    keywords: property.seoKeywords || undefined,
    alternates: { canonical: `/properties/${canonicalSlug}` },
    robots: INDEX_FOLLOW_ROBOTS,
    openGraph: {
      title: metaTitle,
      description: metaDescription,
      images: property.images[0] ? [{ url: property.images[0] }] : undefined,
    },
  };
}

export default async function PropertyDetailPage({
  params,
}: PropertyDetailOrCategoryProps) {
  const { id } = await params;

  const category = getCategoryBySlug(id);
  if (category) {
    const allProperties = await getProperties();
    return (
      <CategoryPropertiesView
        category={category}
        allProperties={allProperties}
      />
    );
  }

  const property = await getPropertyById(id);
  if (!property) {
    notFound();
  }

  const isSold = property.status === "Sold";
  const isPlotProject = isPlotOrLandProject(
    property.category,
    property.plotTypes,
    property.totalAcres
  );
  const displayH1 = property.h1Heading || property.title;
  const displayH2 =
    property.h2Heading || "Project Overview & Architectural Details";

  // Structured Data JSON-LD for Google SEO (RealEstateListing + FAQPage)
  const listingJsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: displayH1,
    description: property.seoDescription || property.description,
    url: `https://www.aadhipromotors.com/properties/${property.slug || property.id}`,
    image: property.images,
    offers: {
      "@type": "Offer",
      price: property.price,
      priceCurrency: "INR",
      availability:
        property.status === "Available"
          ? "https://schema.org/InStock"
          : "https://schema.org/SoldOut",
    },
    ...(property.googleReviewCount > 0 || property.googleReviews.length > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: property.googleRating,
            reviewCount:
              property.googleReviewCount || property.googleReviews.length,
          },
        }
      : {}),
  };

  const faqJsonLd =
    property.faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: property.faqs.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: f.answer,
            },
          })),
        }
      : null;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(listingJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/properties"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#086FB3] hover:text-[#0F2942]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Properties
        </Link>
        <span className="text-xs font-medium text-slate-400">
          Category: {property.category}
          {property.propertyCode ? ` · ID: ${property.propertyCode}` : ""}
        </span>
      </div>

      {/* Admin-Controlled Page H1 Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-[#0F2942] sm:text-3xl lg:text-4xl">
          {displayH1}
        </h1>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
          <MapPin className="h-4 w-4 shrink-0 text-[#086FB3]" />
          {property.location}
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <PropertyGallery title={displayH1} images={property.images} />

          {/* Admin-Controlled H2 & Overview */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <h2 className="text-xl font-bold text-[#0F2942]">{displayH2}</h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              {property.description}
            </p>
          </section>

          {/* Admin-Controlled Project Specifications */}
          {property.specifications.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#0F2942]">
                <ListChecks className="h-5 w-5 text-[#086FB3]" />
                Project Specifications
              </h2>
              <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                {property.specifications.map((spec, idx) => (
                  <div
                    key={`${spec.label}-${idx}`}
                    className="rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3"
                  >
                    <dt className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                      {spec.label}
                    </dt>
                    <dd className="mt-1 text-sm font-bold text-[#0F2942]">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {/* Admin-Controlled Requirements & Approvals */}
          {property.requirements.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
              <h2 className="text-lg font-bold text-[#0F2942]">
                Approvals, Amenities &amp; Key Requirements
              </h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {property.requirements.map((req, idx) => (
                  <li
                    key={`${req}-${idx}`}
                    className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-3 text-sm font-medium text-[#0F2942]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Admin-Controlled Google Reviews */}
          {(property.googleReviews.length > 0 ||
            property.googleReviewCount > 0) && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-[#0F2942]">
                    Verified Google Reviews
                  </h2>
                  <p className="text-xs text-slate-500">
                    Client feedback curated by Aadhi Promoters
                  </p>
                </div>

                <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2">
                  <span className="text-lg font-bold text-[#0F2942]">
                    {property.googleRating.toFixed(1)}
                  </span>
                  <div className="flex items-center gap-0.5 text-[#E58B24]">
                    <Star className="h-4 w-4 fill-current" />
                    <Star className="h-4 w-4 fill-current" />
                    <Star className="h-4 w-4 fill-current" />
                    <Star className="h-4 w-4 fill-current" />
                    <Star className="h-4 w-4 fill-current" />
                  </div>
                  <span className="text-xs font-medium text-slate-500">
                    (
                    {property.googleReviewCount || property.googleReviews.length}{" "}
                    reviews)
                  </span>
                </div>
              </div>

              {property.googleReviews.length > 0 && (
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {property.googleReviews.map((rev, idx) => (
                    <div
                      key={`${rev.author}-${idx}`}
                      className="rounded-xl border border-slate-100 bg-slate-50/70 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-[#0F2942]">
                          {rev.author}
                        </p>
                        <span className="text-[11px] text-slate-400">
                          {rev.date}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-0.5 text-[#E58B24]">
                        {Array.from({ length: rev.rating }).map((_, sIdx) => (
                          <Star
                            key={sIdx}
                            className="h-3.5 w-3.5 fill-current"
                          />
                        ))}
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">
                        {rev.comment}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Admin-Controlled Property YouTube Videos */}
          {property.videoUrls
            .map((url) => getYouTubeEmbedUrl(url))
            .filter((embed): embed is string => Boolean(embed)).length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
              <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#0F2942]">
                <Video className="h-5 w-5 text-[#C9342B]" />
                Property Walkthrough &amp; Customer Video Reviews
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {property.videoUrls
                  .map((url) => getYouTubeEmbedUrl(url))
                  .filter((embed): embed is string => Boolean(embed))
                  .map((embedUrl, idx) => (
                    <div
                      key={`${embedUrl}-${idx}`}
                      className="relative aspect-video w-full overflow-hidden rounded-xl bg-slate-900"
                    >
                      <iframe
                        src={embedUrl}
                        title={`${displayH1} video ${idx + 1}`}
                        loading="lazy"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="h-full w-full border-0"
                      />
                    </div>
                  ))}
              </div>
            </section>
          )}

          {/* Admin-Controlled Property FAQs */}
          {property.faqs.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
              <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#0F2942]">
                <HelpCircle className="h-5 w-5 text-[#086FB3]" />
                Frequently Asked Questions
              </h2>
              <PropertyFaqAccordion faqs={property.faqs} />
            </section>
          )}
        </div>

        <aside className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#0F2942] px-3 py-1 text-xs font-semibold text-white">
                {property.propertyType === "Villa"
                  ? "Villa"
                  : `For ${property.propertyType}`}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  isSold
                    ? "bg-rose-100 text-[#C9342B]"
                    : "bg-emerald-100 text-emerald-800"
                }`}
              >
                {property.status}
              </span>
              {property.featured && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
                  <Sparkles className="h-3 w-3 text-[#E58B24]" />
                  Featured
                </span>
              )}
            </div>

            <p className="mt-5 text-3xl font-bold tracking-tight text-[#0F2942]">
              {formatPrice(property.price)}
            </p>

            <p className="mt-1 text-sm font-semibold text-slate-700">
              {property.title}
            </p>

            {isPlotProject ? (
              <dl className="mt-6 grid grid-cols-3 gap-3 border-y border-slate-100 py-5">
                <div>
                  <dt className="flex items-center gap-1 text-xs text-slate-500">
                    <Layers className="h-3.5 w-3.5 text-[#086FB3]" /> Plot Types
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-[#0F2942]">
                    {property.plotTypes || "Approved Plots"}
                  </dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1 text-xs text-slate-500">
                    <Map className="h-3.5 w-3.5 text-[#086FB3]" /> Total Acres
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-[#0F2942]">
                    {property.totalAcres || "Gated Layout"}
                  </dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1 text-xs text-slate-500">
                    <Maximize2 className="h-3.5 w-3.5 text-[#086FB3]" /> Area
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-[#0F2942]">
                    {formatArea(property.areaSqFt)}
                  </dd>
                </div>
              </dl>
            ) : (
              <dl className="mt-6 grid grid-cols-3 gap-3 border-y border-slate-100 py-5">
                <div>
                  <dt className="flex items-center gap-1 text-xs text-slate-500">
                    <BedDouble className="h-3.5 w-3.5 text-[#086FB3]" /> Beds
                  </dt>
                  <dd className="mt-1 text-base font-semibold text-[#0F2942]">
                    {property.bedrooms}
                  </dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1 text-xs text-slate-500">
                    <Bath className="h-3.5 w-3.5 text-[#086FB3]" /> Baths
                  </dt>
                  <dd className="mt-1 text-base font-semibold text-[#0F2942]">
                    {property.bathrooms}
                  </dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1 text-xs text-slate-500">
                    <Maximize2 className="h-3.5 w-3.5 text-[#086FB3]" /> Area
                  </dt>
                  <dd className="mt-1 text-base font-semibold text-[#0F2942]">
                    {formatArea(property.areaSqFt)}
                  </dd>
                </div>
              </dl>
            )}

            <div className="mt-5 space-y-2 text-xs text-slate-500">
              <div className="flex justify-between">
                <span>Category</span>
                <span className="font-semibold text-[#0F2942]">
                  {property.category}
                </span>
              </div>
              {property.totalPlots && (
                <div className="flex justify-between">
                  <span>Total Plots</span>
                  <span className="font-semibold text-[#0F2942]">
                    {property.totalPlots}
                  </span>
                </div>
              )}
              {!isPlotProject && property.totalAcres && (
                <div className="flex justify-between">
                  <span>Total Acres</span>
                  <span className="font-semibold text-[#0F2942]">
                    {property.totalAcres}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Listing Type</span>
                <span className="font-semibold text-[#0F2942]">
                  {property.propertyType}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Availability</span>
                <span className="font-semibold text-[#0F2942]">
                  {property.status}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <Link
                href={`/contact?interest=${encodeURIComponent(displayH1)}`}
                className="flex w-full items-center justify-center rounded-xl bg-[#086FB3] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#065A93]"
              >
                Schedule a Site Visit
              </Link>
              <a
                href={`/api/properties/${property.id}`}
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-[#0F2942] transition-colors hover:bg-slate-100"
              >
                Inspect JSON Record
              </a>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
