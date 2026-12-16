import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { AdminAuthGate } from "@/components/AdminAuthGate";
import { AdminDashboard } from "@/components/AdminDashboard";
import { getCurrentAdmin } from "@/lib/admin-auth";
import { getBlogPosts, getCustomerReviewVideos } from "@/lib/content";
import { prisma } from "@/lib/prisma";
import { getProperties } from "@/lib/properties";
import { NOINDEX_ROBOTS } from "@/lib/seo";
import { getSiteSettings } from "@/lib/site-settings";
import type { InquiryDTO, InquiryStatus } from "@/types/inquiry";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Console | Aadhi Promoters",
  robots: NOINDEX_ROBOTS,
};

interface AdminPageProps {
  searchParams: Promise<{ tab?: string }>;
}

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const [params, currentAdmin] = await Promise.all([
    searchParams,
    getCurrentAdmin(),
  ]);

  if (!currentAdmin) {
    const adminCount = await prisma.adminUser.count();
    return (
      <main className="pb-16">
        <section className="border-b border-slate-200 bg-[#0F2942] py-10 text-white">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 sm:px-6 lg:px-8">
            <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-[#F59E0B]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Aadhi Promoters Admin Console
            </div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {adminCount === 0
                ? "Primary Administrator Registration"
                : "Administrator Sign In"}
            </h1>
            <p className="max-w-2xl text-sm text-slate-300">
              {adminCount === 0
                ? "Set up the single administrator account to control website SEO, property pages, YouTube customer review videos, blogs, and FAQs."
                : "Sign in with the single administrator account to manage website SEO, property pages, video reviews, blogs, and leads."}
            </p>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
          <AdminAuthGate hasExistingAdmins={adminCount > 0} />
        </div>
      </main>
    );
  }

  const [properties, rawInquiries, siteSettings, videos, blogs] =
    await Promise.all([
      getProperties(),
      prisma.inquiry.findMany({ orderBy: { createdAt: "desc" } }),
      getSiteSettings(),
      getCustomerReviewVideos(),
      getBlogPosts(false),
    ]);

  const inquiries: InquiryDTO[] = rawInquiries.map((row) => ({
    ...row,
    status: row.status as InquiryStatus,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));

  const initialTab =
    params.tab === "brand" ||
    params.tab === "leads" ||
    params.tab === "seo" ||
    params.tab === "videos" ||
    params.tab === "blogs" ||
    params.tab === "account"
      ? params.tab
      : "properties";

  return (
    <main className="pb-16">
      <section className="border-b border-slate-200 bg-[#0F2942] py-10 text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 sm:px-6 lg:px-8">
          <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-[#F59E0B]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Aadhi Promoters Single-Admin Console
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Website SEO, Properties, Video Reviews &amp; Blog Control
          </h1>
          <p className="max-w-2xl text-sm text-slate-300">
            Control property pages, YouTube customer review videos, SEO blogs,
            website headings, client leads, and single-admin login credentials.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <AdminDashboard
          currentAdmin={currentAdmin}
          initialProperties={properties}
          initialInquiries={inquiries}
          initialSiteSettings={siteSettings}
          initialVideos={videos}
          initialBlogs={blogs}
          initialTab={initialTab}
        />
      </div>
    </main>
  );
}
