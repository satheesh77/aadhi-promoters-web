import { NextRequest, NextResponse } from "next/server";
import { getCurrentAdmin, isPrimaryAdmin } from "@/lib/admin-auth";
import { serializeBlogPost } from "@/lib/content";
import { prisma } from "@/lib/prisma";
import { parseFaqs, slugifyText } from "@/lib/properties";
import { revalidateSitePages } from "@/lib/revalidate-site";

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
        { error: "Only the main administrator can manage blog posts." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const existing = await prisma.blogPost.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Blog post not found." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const data: Record<string, unknown> = {};

    if (typeof body.title === "string") data.title = body.title.trim();
    if (typeof body.h1Heading === "string")
      data.h1Heading = body.h1Heading.trim();
    if (typeof body.h2Heading === "string")
      data.h2Heading = body.h2Heading.trim();
    if (typeof body.seoTitle === "string") data.seoTitle = body.seoTitle.trim();
    if (typeof body.seoDescription === "string")
      data.seoDescription = body.seoDescription.trim();
    if (typeof body.seoKeywords === "string")
      data.seoKeywords = body.seoKeywords.trim();
    if (typeof body.category === "string" && body.category.trim())
      data.category = body.category.trim();
    if (typeof body.excerpt === "string") data.excerpt = body.excerpt.trim();
    if (typeof body.content === "string") data.content = body.content.trim();
    if (typeof body.coverImage === "string")
      data.coverImage = body.coverImage.trim();
    if (typeof body.youtubeUrl === "string")
      data.youtubeUrl = body.youtubeUrl.trim();
    if (typeof body.readTime === "string" && body.readTime.trim())
      data.readTime = body.readTime.trim();
    if (typeof body.published === "boolean") data.published = body.published;
    if (body.faqs !== undefined) data.faqs = parseFaqs(body.faqs);

    if (typeof body.slug === "string" && body.slug.trim()) {
      const normalized = slugifyText(body.slug);
      if (normalized) {
        const conflict = await prisma.blogPost.findFirst({
          where: { slug: normalized, NOT: { id } },
        });
        if (conflict) {
          return NextResponse.json(
            { error: `Blog slug "/blog/${normalized}" is already in use.` },
            { status: 409 }
          );
        }
        data.slug = normalized;
      }
    }

    const updated = await prisma.blogPost.update({ where: { id }, data });
    revalidateSitePages([`/blog/${updated.slug}`]);
    return NextResponse.json({ data: serializeBlogPost(updated) });
  } catch (error) {
    console.error("PATCH /api/admin/blogs/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update blog post." },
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
        { error: "Only the main administrator can manage blog posts." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    await prisma.blogPost.delete({ where: { id } });
    revalidateSitePages();
    return NextResponse.json({ deleted: true, id });
  } catch (error) {
    console.error("DELETE /api/admin/blogs/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete blog post." },
      { status: 500 }
    );
  }
}
