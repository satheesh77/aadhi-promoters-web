import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { AdminAuthGate } from "@/components/AdminAuthGate";
import { AdminDashboard } from "@/components/AdminDashboard";
import { getCurrentAdmin, isPrimaryAdmin } from "@/lib/admin-auth";
import { getBlogPosts, getCustomerReviewVideos } from "@/lib/content";
import { getPublicEmailConfig } from "@/lib/mailer";
import { prisma } from "@/lib/prisma";
import { getProperties } from "@/lib/properties";
import { NOINDEX_ROBOTS } from "@/lib/seo";
import { DEFAULT_SITE_SETTINGS, getSiteSettings } from "@/lib/site-settings";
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

  const isPrimary = isPrimaryAdmin(currentAdmin);

  const [properties, rawInquiries, siteSettings, videos, blogs, rawUsers, emailConfig] =
    await Promise.all([
      getProperties(),
      isPrimary
        ? prisma.inquiry.findMany({ orderBy: { createdAt: "desc" } })
        : Promise.resolve([]),
      isPrimary
        ? getSiteSettings()
        : Promise.resolve({ ...DEFAULT_SITE_SETTINGS, updatedAt: "" }),
      isPrimary ? getCustomerReviewVideos() : Promise.resolve([]),
      isPrimary ? getBlogPosts(false) : Promise.resolve([]),
      isPrimary
        ? prisma.adminUser.findMany({
            orderBy: { createdAt: "asc" },
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
              createdAt: true,
            },
          })
        : Promise.resolve([]),
      isPrimary
        ? getPublicEmailConfig()
        : Promise.resolve({
            enquiryToEmail: "",
            smtpHost: "smtp.gmail.com",
            smtpPort: 465,
            smtpUser: "",
            hasSmtpPass: false,
          }),
    ]);

  const inquiries: InquiryDTO[] = rawInquiries.map((row) => ({
    ...row,
    status: row.status as InquiryStatus,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));

  const adminUsers = rawUsers.map((u) => ({
    ...u,
    createdAt: u.createdAt.toISOString(),
  }));

  const initialTab =
    isPrimary &&
    (params.tab === "brand" ||
      params.tab === "leads" ||
      params.tab === "seo" ||
      params.tab === "videos" ||
      params.tab === "blogs" ||
      params.tab === "account")
      ? params.tab
      : !isPrimary && params.tab === "account"
      ? "account"
      : "properties";

  return (
    <main className="pb-16">
      <section className="border-b border-slate-200 bg-[#0F2942] py-10 text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 sm:px-6 lg:px-8">
          <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-[#F59E0B]">
            <ShieldCheck className="h-3.5 w-3.5" />
            {isPrimary
              ? "Aadhi Promoters Main Administrator Console"
              : "Aadhi Promoters Property Editor Console"}
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {isPrimary
              ? "Website SEO, Properties, Users, Reviews & Blog Control"
              : "Property Listings & Details Management"}
          </h1>
          <p className="max-w-2xl text-sm text-slate-300">
            {isPrimary
              ? "Full administrative control over properties, team users, website SEO, video reviews, blogs, and client leads."
              : "Add or update verified property listings, specifications, images, FAQs, and project details."}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <AdminDashboard
          currentAdmin={currentAdmin}
          isPrimary={isPrimary}
          initialUsers={adminUsers}
          initialEmailConfig={emailConfig}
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
