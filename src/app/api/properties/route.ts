import { NextRequest, NextResponse } from "next/server";
import { PropertyStatus, PropertyType } from "@prisma/client";
import { getCurrentAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { revalidateSitePages } from "@/lib/revalidate-site";
import {
  getProperties,
  parseFaqs,
  parseGoogleReviews,
  parseRequirements,
  parseSpecifications,
  serializeProperty,
  slugifyText,
} from "@/lib/properties";

const VALID_TYPES = new Set<string>(["Sale", "Villa"]);
const VALID_STATUSES = new Set<string>(["Available", "Sold"]);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const typeParam = searchParams.get("propertyType");
    const statusParam = searchParams.get("status");
    const featuredParam = searchParams.get("featured");
    const queryParam = searchParams.get("q") ?? undefined;

    const properties = await getProperties({
      propertyType:
        typeParam && VALID_TYPES.has(typeParam)
          ? (typeParam as PropertyType)
          : "All",
      status:
        statusParam && VALID_STATUSES.has(statusParam)
          ? (statusParam as PropertyStatus)
          : "All",
      featuredOnly: featuredParam === "true",
      query: queryParam,
    });

    return NextResponse.json({ data: properties, count: properties.length });
  } catch (error) {
    console.error("GET /api/properties error:", error);
    return NextResponse.json(
      { error: "Failed to load properties." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: "Admin authentication required." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const title = typeof body.title === "string" ? body.title.trim() : "";
    const location =
      typeof body.location === "string" ? body.location.trim() : "";
    const description =
      typeof body.description === "string" ? body.description.trim() : "";
    const price = Number(body.price);
    const bedrooms =
      body.bedrooms === undefined || body.bedrooms === ""
        ? 0
        : Number(body.bedrooms);
    const bathrooms =
      body.bathrooms === undefined || body.bathrooms === ""
        ? 0
        : Number(body.bathrooms);
    const areaSqFt = Number(body.areaSqFt);
    const plotTypes =
      typeof body.plotTypes === "string" ? body.plotTypes.trim() : "";
    const totalAcres =
      typeof body.totalAcres === "string" ? body.totalAcres.trim() : "";
    const totalPlots =
      typeof body.totalPlots === "string" ? body.totalPlots.trim() : "";
    const propertyType = body.propertyType;
    const status = body.status ?? "Available";
    const featured = Boolean(body.featured);
    const images = Array.isArray(body.images)
      ? body.images.filter(
          (url: unknown): url is string =>
            typeof url === "string" && url.trim().length > 0
        )
      : [];

    const h1Heading =
      typeof body.h1Heading === "string" ? body.h1Heading.trim() : "";
    const h2Heading =
      typeof body.h2Heading === "string" ? body.h2Heading.trim() : "";
    const seoTitle =
      typeof body.seoTitle === "string" ? body.seoTitle.trim() : "";
    const seoDescription =
      typeof body.seoDescription === "string" ? body.seoDescription.trim() : "";
    const seoKeywords =
      typeof body.seoKeywords === "string" ? body.seoKeywords.trim() : "";
    const category =
      typeof body.category === "string" && body.category.trim().length > 0
        ? body.category.trim()
        : "Residential";
    const rawInputSlug =
      typeof body.slug === "string" ? body.slug.trim() : "";
    const strippedSlug = rawInputSlug
      .replace(/^https?:\/\/[^/]+/i, "")
      .replace(/^\/?properties\//i, "");
    const baseSlug = slugifyText(strippedSlug || title);
    let slug: string | null = baseSlug.length > 0 ? baseSlug : null;
    const propertyCode =
      typeof body.propertyCode === "string" ? body.propertyCode.trim() : "";

    const specifications = parseSpecifications(body.specifications ?? []);
    const requirements = parseRequirements(body.requirements ?? []);
    const googleReviews = parseGoogleReviews(body.googleReviews ?? []);
    const videoUrls = Array.isArray(body.videoUrls)
      ? body.videoUrls.filter(
          (url: unknown): url is string =>
            typeof url === "string" && url.trim().length > 0
        )
      : [];
    const faqs = parseFaqs(body.faqs ?? []);

    const googleRatingRaw = Number(body.googleRating);
    const googleRating =
      Number.isFinite(googleRatingRaw) &&
      googleRatingRaw >= 1 &&
      googleRatingRaw <= 5
        ? Number(googleRatingRaw.toFixed(1))
        : 4.9;

    const googleReviewCountRaw = Number(body.googleReviewCount);
    const googleReviewCount =
      Number.isInteger(googleReviewCountRaw) && googleReviewCountRaw >= 0
        ? googleReviewCountRaw
        : googleReviews.length;

    if (!title || !location || !description) {
      return NextResponse.json(
        { error: "title, location, and description are required." },
        { status: 400 }
      );
    }

    if (
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isInteger(bedrooms) ||
      bedrooms < 0 ||
      !Number.isFinite(bathrooms) ||
      bathrooms < 0 ||
      !Number.isInteger(areaSqFt) ||
      areaSqFt <= 0
    ) {
      return NextResponse.json(
        { error: "Invalid numeric property specifications." },
        { status: 400 }
      );
    }

    if (!VALID_TYPES.has(propertyType)) {
      return NextResponse.json(
        { error: "propertyType must be 'Sale' or 'Villa'." },
        { status: 400 }
      );
    }

    if (!VALID_STATUSES.has(status)) {
      return NextResponse.json(
        { error: "status must be 'Available' or 'Sold'." },
        { status: 400 }
      );
    }

    if (slug) {
      const conflict = await prisma.property.findUnique({ where: { slug } });
      if (conflict) {
        if (strippedSlug.length > 0) {
          return NextResponse.json(
            { error: `SEO slug "${slug}" is already used by another property.` },
            { status: 409 }
          );
        }
        slug = `${slug}-${Date.now().toString().slice(-4)}`;
      }
    }

    const created = await prisma.property.create({
      data: {
        propertyCode,
        slug,
        title,
        h1Heading,
        h2Heading,
        seoTitle,
        seoDescription,
        seoKeywords,
        category,
        price: Math.round(price),
        location,
        bedrooms,
        bathrooms,
        areaSqFt,
        plotTypes,
        totalAcres,
        totalPlots,
        propertyType: propertyType as PropertyType,
        status: status as PropertyStatus,
        featured,
        images,
        description,
        specifications: specifications as unknown as object[],
        requirements,
        googleRating,
        googleReviewCount,
        googleReviews: googleReviews as unknown as object[],
        videoUrls,
        faqs: faqs as unknown as object[],
      },
    });

    revalidateSitePages([
      `/properties/${created.slug || created.id}`,
      "/properties/residential",
      "/properties/commercial",
      "/properties/more",
    ]);

    return NextResponse.json(
      { data: serializeProperty(created) },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/properties error:", error);
    return NextResponse.json(
      { error: "Failed to create property." },
      { status: 500 }
    );
  }
}
