import type { Metadata } from "next";
import { BlogCatalog } from "@/components/BlogCatalog";
import { getBlogPosts } from "@/lib/content";
import { INDEX_FOLLOW_ROBOTS } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Real Estate Blog, Plots & Buyer Guides | Aadhi Promoters",
  description:
    "Legal checklists for DTCP & RERA plots, Coimbatore growth corridors, villas, and agricultural land guides written by Aadhi Promoters.",
  alternates: { canonical: "/blog" },
  robots: INDEX_FOLLOW_ROBOTS,
};

export default async function BlogPage() {
  const posts = await getBlogPosts(true);

  return (
    <main className="pb-16">
      <section className="border-b border-slate-200 bg-[#0F2942] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold tracking-widest text-[#F59E0B] uppercase">
            Aadhi Promoters Journal
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Real Estate Insights, Plot Guides &amp; Legal Checklists
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300">
            Practical resources on DTCP &amp; RERA plots, villas, agricultural
            land, and high-growth investment corridors.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <BlogCatalog posts={posts} />
      </div>
    </main>
  );
}
