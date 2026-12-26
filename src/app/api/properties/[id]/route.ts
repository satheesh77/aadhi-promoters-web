import { NextRequest, NextResponse } from "next/server";
import { PropertyStatus, PropertyType } from "@prisma/client";
import { getCurrentAdmin, isPrimaryAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { revalidateSitePages } from "@/lib/revalidate-site";
import {
  getPropertyById,
  parseFaqs,
  parseGoogleReviews,
  parseRequirements,
  parseSpecifications,
  serializeProperty,
  slugifyText,
} from "@/lib/properties";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const property = await getPropertyById(id);

    if (!property) {
      return NextResponse.json(
        { error: "Property not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ data: property });
  } catch (error) {
    console.error("GET /api/properties/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to load property." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: "Admin authentication required." },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const existing = await prisma.property.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json(
        { error: "Property not found." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const data: Record<string, unknown> = {};

    if (typeof body.title === "string") data.title = body.title.trim();
    if (typeof body.propertyCode === "string")
      data.propertyCode = body.propertyCode.trim();
    if (typeof body.h1Heading === "string")
      data.h1Heading = body.h1Heading.trim();
    if (typeof body.h2Heading === "string")
      data.h2Heading = body.h2Heading.trim();
    if (typeof body.seoTitle === "string") data.seoTitle = body.seoTitle.trim();
    if (typeof body.seoDescription === "string")
      data.seoDescription = body.seoDescription.trim();
    if (typeof body.seoKeywords === "string")
      data.seoKeywords = body.seoKeywords.trim();
    if (typeof body.category === "string" && body.category.trim().length > 0)
      data.category = body.category.trim();

    if (typeof body.slug === "string") {
      const strippedSlug = body.slug
        .trim()
        .replace(/^https?:\/\/[^/]+/i, "")
        .replace(/^\/?properties\//i, "");
      const normalized = slugifyText(strippedSlug);
      if (normalized) {
        const conflict = await prisma.property.findFirst({
          where: { slug: normalized, NOT: { id } },
        });
        if (conflict) {
          return NextResponse.json(
            {
              error: `SEO slug "${normalized}" is already used by another property.`,
            },
            { status: 409 }
          );
        }
        data.slug = normalized;
      } else {
        data.slug = null;
      }
    }

    if (typeof body.location === "string") data.location = body.location.trim();
    if (typeof body.description === "string")
      data.description = body.description.trim();
    if (body.price !== undefined) data.price = Math.round(Number(body.price));
    if (body.bedrooms !== undefined) data.bedrooms = Number(body.bedrooms);
    if (body.bathrooms !== undefined) data.bathrooms = Number(body.bathrooms);
    if (body.areaSqFt !== undefined) data.areaSqFt = Number(body.areaSqFt);
    if (typeof body.plotTypes === "string")
      data.plotTypes = body.plotTypes.trim();
    if (typeof body.totalAcres === "string")
      data.totalAcres = body.totalAcres.trim();
    if (typeof body.totalPlots === "string")
      data.totalPlots = body.totalPlots.trim();
    if (body.propertyType === "Sale" || body.propertyType === "Villa") {
      data.propertyType = body.propertyType as PropertyType;
    }
    if (body.status === "Available" || body.status === "Sold") {
      data.status = body.status as PropertyStatus;
    }
    if (typeof body.featured === "boolean") data.featured = body.featured;
    if (Array.isArray(body.images)) {
      data.images = body.images.filter(
        (url: unknown): url is string => typeof url === "string" && url.length > 0
      );
    }

    if (body.specifications !== undefined) {
      data.specifications = parseSpecifications(body.specifications);
    }
    if (body.requirements !== undefined) {
      data.requirements = parseRequirements(body.requirements);
    }
    if (body.googleReviews !== undefined) {
      data.googleReviews = parseGoogleReviews(body.googleReviews);
    }
    if (Array.isArray(body.videoUrls)) {
      data.videoUrls = body.videoUrls.filter(
        (url: unknown): url is string =>
          typeof url === "string" && url.trim().length > 0
      );
    }
    if (body.faqs !== undefined) {
      data.faqs = parseFaqs(body.faqs);
    }
    if (body.googleRating !== undefined) {
      const r = Number(body.googleRating);
      if (Number.isFinite(r) && r >= 1 && r <= 5) {
        data.googleRating = Number(r.toFixed(1));
      }
    }
    if (body.googleReviewCount !== undefined) {
      const c = Number(body.googleReviewCount);
      if (Number.isInteger(c) && c >= 0) {
        data.googleReviewCount = c;
      }
    }

    const updated = await prisma.property.update({
      where: { id },
      data,
    });

    revalidateSitePages([
      `/properties/${updated.slug || updated.id}`,
      "/properties/residential",
      "/properties/commercial",
      "/properties/more",
    ]);

    return NextResponse.json({ data: serializeProperty(updated) });
  } catch (error) {
    console.error("PATCH /api/properties/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update property." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: "Admin authentication required." },
        { status: 401 }
      );
    }
    if (!isPrimaryAdmin(admin)) {
      return NextResponse.json(
        { error: "Only the main administrator can delete properties." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const existing = await prisma.property.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json(
        { error: "Property not found." },
        { status: 404 }
      );
    }

    await prisma.property.delete({ where: { id } });
    revalidateSitePages([`/properties/${existing.slug || existing.id}`]);
    return NextResponse.json({ deleted: true, id });
  } catch (error) {
    console.error("DELETE /api/properties/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete property." },
      { status: 500 }
    );
  }
}
