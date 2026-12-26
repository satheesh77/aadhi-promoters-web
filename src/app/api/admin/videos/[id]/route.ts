import { NextRequest, NextResponse } from "next/server";
import { getCurrentAdmin, isPrimaryAdmin } from "@/lib/admin-auth";
import { serializeVideo } from "@/lib/content";
import { prisma } from "@/lib/prisma";
import { revalidateSitePages } from "@/lib/revalidate-site";
import { getYouTubeEmbedUrl } from "@/lib/youtube";

interface RouteContext {
  params: Promise<{ id: string }>;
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
    if (!isPrimaryAdmin(admin)) {
      return NextResponse.json(
        { error: "Only the main administrator can manage review videos." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const existing = await prisma.customerReviewVideo.findUnique({
      where: { id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Video not found." }, { status: 404 });
    }

    const body = await request.json();
    const data: Record<string, unknown> = {};
    if (typeof body.title === "string") data.title = body.title.trim();
    if (typeof body.customerName === "string")
      data.customerName = body.customerName.trim();
    if (typeof body.projectLocation === "string")
      data.projectLocation = body.projectLocation.trim();
    if (typeof body.featured === "boolean") data.featured = body.featured;
    if (typeof body.youtubeUrl === "string") {
      const url = body.youtubeUrl.trim();
      if (!getYouTubeEmbedUrl(url)) {
        return NextResponse.json(
          { error: "Invalid YouTube URL." },
          { status: 400 }
        );
      }
      data.youtubeUrl = url;
    }

    const updated = await prisma.customerReviewVideo.update({
      where: { id },
      data,
    });
    revalidateSitePages();
    return NextResponse.json({ data: serializeVideo(updated) });
  } catch (error) {
    console.error("PATCH /api/admin/videos/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update video." },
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
        { error: "Only the main administrator can manage review videos." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    await prisma.customerReviewVideo.delete({ where: { id } });
    revalidateSitePages();
    return NextResponse.json({ deleted: true, id });
  } catch (error) {
    console.error("DELETE /api/admin/videos/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete video." },
      { status: 500 }
    );
  }
}
