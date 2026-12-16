import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  ChevronRight,
  Clock,
  HelpCircle,
  Home,
  Tag,
  Video,
} from "lucide-react";
import { PropertyFaqAccordion } from "@/components/PropertyFaqAccordion";
import { getBlogPostBySlug } from "@/lib/content";
import { INDEX_FOLLOW_ROBOTS, NOINDEX_ROBOTS } from "@/lib/seo";
import { getYouTubeEmbedUrl } from "@/lib/youtube";

export const dynamic = "force-dynamic";

interface BlogDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: BlogDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);

  if (!post || !post.published) {
    return {
      title: "Article Not Found | Aadhi Promoters",
      robots: NOINDEX_ROBOTS,
    };
  }

  const metaTitle = post.seoTitle || `${post.h1Heading || post.title} | Aadhi Promoters`;
  const metaDesc = post.seoDescription || post.excerpt;

  return {
    title: metaTitle,
    description: metaDesc,
    keywords: post.seoKeywords || undefined,
    alternates: { canonical: `/blog/${post.slug}` },
    robots: INDEX_FOLLOW_ROBOTS,
    openGraph: {
      title: metaTitle,
      description: metaDesc,
      type: "article",
      images: post.coverImage ? [{ url: post.coverImage }] : undefined,
    },
  };
}

export default async function BlogDetailPage({ params }: BlogDetailPageProps) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);

  if (!post || !post.published) {
    notFound();
  }

  const displayH1 = post.h1Heading || post.title;
  const embedUrl = post.youtubeUrl ? getYouTubeEmbedUrl(post.youtubeUrl) : null;
  const paragraphs = post.content
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: displayH1,
    description: post.seoDescription || post.excerpt,
    image: post.coverImage || undefined,
    datePublished: post.createdAt,
    dateModified: post.updatedAt,
    publisher: {
      "@type": "Organization",
      name: "Aadhi Promoters",
      url: "https://www.aadhipromotors.com",
    },
  };

  const faqJsonLd =
    post.faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: post.faqs.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        }
      : null;

  return (
    <main className="pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}

      <section className="border-b border-slate-200 bg-[#0F2942] py-10 text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-300"
          >
            <Link href="/" className="inline-flex items-center gap-1 hover:text-white">
              <Home className="h-3.5 w-3.5" />
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
            <Link href="/blog" className="hover:text-white">
              Blog
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
            <span className="font-semibold text-[#F59E0B]">{post.category}</span>
          </nav>

          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 font-semibold text-[#F59E0B]">
              <Tag className="h-3 w-3" />
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {new Date(post.createdAt).toLocaleDateString()}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {post.readTime}
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            {displayH1}
          </h1>
          {post.h2Heading && (
            <h2 className="mt-3 text-lg font-normal text-slate-200">
              {post.h2Heading}
            </h2>
          )}
        </div>
      </section>

      <article className="mx-auto max-w-4xl space-y-8 px-4 pt-8 sm:px-6 lg:px-8">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#086FB3] hover:text-[#0F2942]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to All Articles
        </Link>

        {post.coverImage && (
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-xs">
            <Image
              src={post.coverImage}
              alt={displayH1}
              fill
              priority
              unoptimized={
                post.coverImage.startsWith("http") &&
                !post.coverImage.includes("images.unsplash.com")
              }
              sizes="(max-width: 1024px) 100vw, 896px"
              className="object-cover"
            />
          </div>
        )}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <p className="border-l-4 border-[#086FB3] pl-4 text-base font-medium leading-relaxed text-slate-700">
            {post.excerpt}
          </p>

          <div className="mt-6 space-y-4 text-base leading-relaxed text-slate-700">
            {paragraphs.map((para, idx) => (
              <p key={idx} className="whitespace-pre-line">
                {para}
              </p>
            ))}
          </div>
        </div>

        {embedUrl && (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#0F2942]">
              <Video className="h-5 w-5 text-[#C9342B]" />
              Video Walkthrough &amp; Customer Insights
            </h2>
            <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-slate-900">
              <iframe
                src={embedUrl}
                title={displayH1}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
          </section>
        )}

        {post.faqs.length > 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#0F2942]">
              <HelpCircle className="h-5 w-5 text-[#086FB3]" />
              Frequently Asked Questions
            </h2>
            <PropertyFaqAccordion faqs={post.faqs} />
          </section>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#0F2942] p-6 text-white">
          <div>
            <h3 className="text-lg font-bold">
              Interested in DTCP &amp; RERA Approved Plots or Villas?
            </h3>
            <p className="mt-1 text-sm text-slate-300">
              Schedule a free guided site visit with Aadhi Promoters.
            </p>
          </div>
          <Link
            href={`/contact?interest=${encodeURIComponent(displayH1)}`}
            className="rounded-xl bg-[#E58B24] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#D17B1A]"
          >
            Book Site Visit
          </Link>
        </div>
      </article>
    </main>
  );
}
