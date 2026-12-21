import type { Prisma, Property } from "@prisma/client";
import { ensureDatabaseReady } from "@/lib/ensure-db";
import { prisma } from "@/lib/prisma";
import type {
  PropertyDTO,
  PropertyFaqItem,
  PropertyFilterParams,
  PropertyReviewItem,
  PropertySpecItem,
  PropertyStatus,
  PropertyType,
} from "@/types/property";

export function parseImages(raw: Prisma.JsonValue): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item): item is string => typeof item === "string" && item.trim().length > 0
  );
}

export function parseSpecifications(raw: Prisma.JsonValue): PropertySpecItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is { label: string; value: string } =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as Record<string, unknown>).label === "string" &&
        typeof (item as Record<string, unknown>).value === "string"
    )
    .map((item) => ({ label: item.label.trim(), value: item.value.trim() }))
    .filter((item) => item.label.length > 0 && item.value.length > 0);
}

export function parseRequirements(raw: Prisma.JsonValue): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is string => typeof item === "string")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function parseGoogleReviews(raw: Prisma.JsonValue): PropertyReviewItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is Prisma.JsonObject =>
        Boolean(item) && typeof item === "object" && !Array.isArray(item)
    )
    .map((item) => ({
      author: typeof item.author === "string" ? item.author.trim() : "",
      rating:
        typeof item.rating === "number" && Number.isFinite(item.rating)
          ? Math.min(5, Math.max(1, item.rating))
          : 5,
      comment: typeof item.comment === "string" ? item.comment.trim() : "",
      date: typeof item.date === "string" ? item.date.trim() : "Verified Client",
    }))
    .filter((item) => item.author.length > 0 && item.comment.length > 0);
}

export function parseFaqs(raw: Prisma.JsonValue): PropertyFaqItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is Prisma.JsonObject =>
        Boolean(item) && typeof item === "object" && !Array.isArray(item)
    )
    .map((item) => ({
      question: typeof item.question === "string" ? item.question.trim() : "",
      answer: typeof item.answer === "string" ? item.answer.trim() : "",
    }))
    .filter((item) => item.question.length > 0 && item.answer.length > 0);
}

export function slugifyText(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function serializeProperty(property: Property): PropertyDTO {
  return {
    id: property.id,
    propertyCode: property.propertyCode,
    slug: property.slug,
    title: property.title,
    h1Heading: property.h1Heading,
    h2Heading: property.h2Heading,
    seoTitle: property.seoTitle,
    seoDescription: property.seoDescription,
    seoKeywords: property.seoKeywords,
    category: property.category,
    price: property.price,
    location: property.location,
    bedrooms: property.bedrooms,
    bathrooms: property.bathrooms,
    areaSqFt: property.areaSqFt,
    plotTypes: property.plotTypes,
    totalAcres: property.totalAcres,
    totalPlots: property.totalPlots,
    propertyType: property.propertyType as PropertyType,
    status: property.status as PropertyStatus,
    featured: property.featured,
    images: parseImages(property.images),
    description: property.description,
    specifications: parseSpecifications(property.specifications),
    requirements: parseRequirements(property.requirements),
    googleRating: property.googleRating,
    googleReviewCount: property.googleReviewCount,
    googleReviews: parseGoogleReviews(property.googleReviews),
    videoUrls: parseImages(property.videoUrls),
    faqs: parseFaqs(property.faqs),
    createdAt: property.createdAt.toISOString(),
    updatedAt: property.updatedAt.toISOString(),
  };
}

export async function getProperties(
  filters: PropertyFilterParams = {}
): Promise<PropertyDTO[]> {
  await ensureDatabaseReady();
  const where: Prisma.PropertyWhereInput = {};

  if (filters.propertyType && filters.propertyType !== "All") {
    where.propertyType = filters.propertyType;
  }

  if (filters.status && filters.status !== "All") {
    where.status = filters.status;
  }

  if (filters.featuredOnly) {
    where.featured = true;
  }

  const rows = await prisma.property.findMany({
    where,
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
  });

  const normalizedQuery = filters.query?.trim().toLowerCase();
  const filteredRows = normalizedQuery
    ? rows.filter((row) =>
        [
          row.title,
          row.location,
          row.description,
          row.h1Heading,
          row.category,
        ].some((field) => field.toLowerCase().includes(normalizedQuery))
      )
    : rows;

  return filteredRows.map(serializeProperty);
}

export async function getPropertyById(idOrSlug: string): Promise<PropertyDTO | null> {
  await ensureDatabaseReady();
  const row = await prisma.property.findFirst({
    where: {
      OR: [{ id: idOrSlug }, { slug: idOrSlug }],
    },
  });
  return row ? serializeProperty(row) : null;
}

export interface PortfolioMetrics {
  total: number;
  available: number;
  sold: number;
  forSale: number;
  forVilla: number;
  featured: number;
}

export async function getPortfolioMetrics(): Promise<PortfolioMetrics> {
  const rows = await prisma.property.findMany({
    select: {
      propertyType: true,
      status: true,
      featured: true,
    },
  });

  return rows.reduce<PortfolioMetrics>(
    (acc, row) => {
      acc.total += 1;
      if (row.status === "Available") acc.available += 1;
      if (row.status === "Sold") acc.sold += 1;
      if (row.propertyType === "Sale") acc.forSale += 1;
      if (row.propertyType === "Villa") acc.forVilla += 1;
      if (row.featured) acc.featured += 1;
      return acc;
    },
    { total: 0, available: 0, sold: 0, forSale: 0, forVilla: 0, featured: 0 }
  );
}
