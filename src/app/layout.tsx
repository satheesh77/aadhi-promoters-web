import type { Metadata } from "next";
import localFont from "next/font/local";
import { FloatingBrandBadge } from "@/components/FloatingBrandBadge";
import { FloatingWhatsAppChat } from "@/components/FloatingWhatsAppChat";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader, type HeaderProjectItem } from "@/components/SiteHeader";
import { SiteVideoReviewsStrip } from "@/components/SiteVideoReviewsStrip";
import { getCustomerReviewVideos } from "@/lib/content";
import { getProperties } from "@/lib/properties";
import { INDEX_FOLLOW_ROBOTS, SITE_BASE_URL } from "@/lib/seo";
import { getSiteSettings } from "@/lib/site-settings";
import "./globals.css";

const poppins = localFont({
  src: [
    { path: "./fonts/poppins-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/poppins-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/poppins-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/poppins-700.woff2", weight: "700", style: "normal" },
    { path: "./fonts/poppins-800.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-poppins",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    metadataBase: new URL(SITE_BASE_URL),
    title: settings.siteTitle,
    description: settings.siteDescription,
    keywords: settings.seoKeywords,
    robots: INDEX_FOLLOW_ROBOTS,
    icons: {
      icon: "/aadhi-logo.jpg",
      apple: "/aadhi-logo.jpg",
    },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [reviewVideos, properties] = await Promise.all([
    getCustomerReviewVideos(),
    getProperties(),
  ]);

  const headerProjects: HeaderProjectItem[] = properties.map((p) => ({
    id: p.id,
    title: p.title,
    slug: p.slug,
    location: p.location,
    category: p.category,
    status: p.status,
  }));

  return (
    <html lang="en" className={`${poppins.variable} h-full antialiased`}>
      <body
        className={`${poppins.className} flex min-h-full flex-col bg-[#F8FAFC] font-sans text-[#0F2942]`}
      >
        <SiteHeader projects={headerProjects} />
        <div className="flex-1">{children}</div>
        <SiteVideoReviewsStrip videos={reviewVideos} />
        <SiteFooter />
        <FloatingBrandBadge />
        <FloatingWhatsAppChat projects={headerProjects} />
      </body>
    </html>
  );
}
