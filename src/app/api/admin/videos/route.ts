import { NextRequest, NextResponse } from "next/server";
import { getCurrentAdmin, isPrimaryAdmin } from "@/lib/admin-auth";
import { getCustomerReviewVideos, serializeVideo } from "@/lib/content";
import { prisma } from "@/lib/prisma";
import { revalidateSitePages } from "@/lib/revalidate-site";
import { getYouTubeEmbedUrl } from "@/lib/youtube";

export async function GET() {
  try {
    const videos = await getCustomerReviewVideos();
    return NextResponse.json({ data: videos });
  } catch (error) {
    console.error("GET /api/admin/videos error:", error);
    return NextResponse.json(
      { error: "Failed to load customer review videos." },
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
    if (!isPrimaryAdmin(admin)) {
      return NextResponse.json(
        { error: "Only the main administrator can manage review videos." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const customerName =
      typeof body.customerName === "string" ? body.customerName.trim() : "";
    const projectLocation =
      typeof body.projectLocation === "string"
        ? body.projectLocation.trim()
        : "";
    const youtubeUrl =
      typeof body.youtubeUrl === "string" ? body.youtubeUrl.trim() : "";
    const featured = body.featured !== false;

    if (!title || !customerName || !youtubeUrl) {
      return NextResponse.json(
        { error: "Video title, customer name, and YouTube URL are required." },
        { status: 400 }
      );
    }

    if (!getYouTubeEmbedUrl(youtubeUrl)) {
      return NextResponse.json(
        { error: "Please enter a valid YouTube watch, share, or shorts URL." },
        { status: 400 }
      );
    }

    const created = await prisma.customerReviewVideo.create({
      data: {
        title,
        customerName,
        projectLocation,
        youtubeUrl,
        featured,
      },
    });

    revalidateSitePages();
    return NextResponse.json({ data: serializeVideo(created) }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/videos error:", error);
    return NextResponse.json(
      { error: "Failed to add customer review video." },
      { status: 500 }
    );
  }
}
