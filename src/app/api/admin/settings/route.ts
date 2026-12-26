import { NextRequest, NextResponse } from "next/server";
import { getCurrentAdmin, isPrimaryAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { revalidateSitePages } from "@/lib/revalidate-site";
import { getSiteSettings } from "@/lib/site-settings";

export async function GET() {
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
        { error: "Only the main administrator can access website settings." },
        { status: 403 }
      );
    }

    const settings = await getSiteSettings();
    return NextResponse.json({ data: settings });
  } catch (error) {
    console.error("GET /api/admin/settings error:", error);
    return NextResponse.json(
      { error: "Failed to load site settings." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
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
        { error: "Only the main administrator can access website settings." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const fields = [
      "siteTitle",
      "siteDescription",
      "seoKeywords",
      "homeBadge",
      "homeH1",
      "homeH2",
      "homeCtaLabel",
      "googleRating",
      "googleReviewNote",
      "happyClients",
      "happyClientsNote",
    ] as const;

    const data: Record<string, string> = {};
    for (const key of fields) {
      if (typeof body[key] === "string" && body[key].trim().length > 0) {
        data[key] = body[key].trim();
      }
    }

    const updated = await prisma.siteSettings.upsert({
      where: { id: "default" },
      update: data,
      create: { id: "default", ...data },
    });

    revalidateSitePages();

    return NextResponse.json({
      data: {
        ...updated,
        updatedAt: updated.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("PATCH /api/admin/settings error:", error);
    return NextResponse.json(
      { error: "Failed to save site settings." },
      { status: 500 }
    );
  }
}
