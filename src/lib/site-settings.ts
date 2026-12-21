import { prisma } from "@/lib/prisma";
import type { SiteSettingsDTO } from "@/types/site-settings";

export const DEFAULT_SITE_SETTINGS: Omit<SiteSettingsDTO, "updatedAt"> = {
  id: "default",
  siteTitle: "Aadhi Promoters | Trusted Homes, Villas & Approved Plots",
  siteDescription:
    "Explore DTCP & RERA approved residential plots, villas, homes, commercial spaces, and agricultural land with Aadhi Promoters.",
  seoKeywords:
    "Aadhi Promoters, Coimbatore real estate, DTCP approved plots, RERA villas",
  homeBadge: "Aadhi Promoters · DTCP & RERA Approved",
  homeH1: "Villas & Approved Plots Built\non Trust",
  homeH2:
    "Finding your dream home or investment plot should feel transparent and reassuring. Explore curated residential, commercial, and estate opportunities backed by verified documentation.",
  homeCtaLabel: "Explore Properties",
  googleRating: "4.9",
  googleReviewNote: "Verified Client Reviews",
  happyClients: "1000+",
  happyClientsNote: "Trusted Since 2021",
};

export async function getSiteSettings(): Promise<SiteSettingsDTO> {
  try {
    const existing = await prisma.siteSettings.findUnique({
      where: { id: "default" },
    });

    if (existing) {
      return {
        ...existing,
        updatedAt: existing.updatedAt.toISOString(),
      };
    }
  } catch {
    // Return defaults safely if database is not yet initialized during build
  }

  return {
    ...DEFAULT_SITE_SETTINGS,
    updatedAt: new Date(0).toISOString(),
  };
}
