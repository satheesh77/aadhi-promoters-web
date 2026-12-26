import { NextRequest, NextResponse } from "next/server";
import { getCurrentAdmin, isPrimaryAdmin } from "@/lib/admin-auth";
import { getBlogPosts, serializeBlogPost } from "@/lib/content";
import { prisma } from "@/lib/prisma";
import { parseFaqs, slugifyText } from "@/lib/properties";
import { revalidateSitePages } from "@/lib/revalidate-site";

export async function GET() {
  try {
    const admin = await getCurrentAdmin();
    const posts = await getBlogPosts(!isPrimaryAdmin(admin));
    return NextResponse.json({ data: posts });
  } catch (error) {
    console.error("GET /api/admin/blogs error:", error);
    return NextResponse.json(
      { error: "Failed to load blog posts." },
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
        { error: "Only the main administrator can manage blog posts." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const excerpt = typeof body.excerpt === "string" ? body.excerpt.trim() : "";
    const content = typeof body.content === "string" ? body.content.trim() : "";
    const category =
      typeof body.category === "string" && body.category.trim().length > 0
        ? body.category.trim()
        : "Plots & Land";

    if (!title || !excerpt || !content) {
      return NextResponse.json(
        { error: "Title, excerpt, and article content are required." },
        { status: 400 }
      );
    }

    const rawSlug =
      typeof body.slug === "string" && body.slug.trim().length > 0
        ? slugifyText(body.slug)
        : slugifyText(title);
    const slug = rawSlug || `post-${Date.now()}`;

    const existing = await prisma.blogPost.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json(
        { error: `Blog URL slug "/blog/${slug}" already exists.` },
        { status: 409 }
      );
    }

    const created = await prisma.blogPost.create({
      data: {
        slug,
        title,
        h1Heading:
          typeof body.h1Heading === "string" ? body.h1Heading.trim() : "",
        h2Heading:
          typeof body.h2Heading === "string" ? body.h2Heading.trim() : "",
        seoTitle:
          typeof body.seoTitle === "string" ? body.seoTitle.trim() : "",
        seoDescription:
          typeof body.seoDescription === "string"
            ? body.seoDescription.trim()
            : "",
        seoKeywords:
          typeof body.seoKeywords === "string" ? body.seoKeywords.trim() : "",
        category,
        excerpt,
        content,
        coverImage:
          typeof body.coverImage === "string" ? body.coverImage.trim() : "",
        youtubeUrl:
          typeof body.youtubeUrl === "string" ? body.youtubeUrl.trim() : "",
        readTime:
          typeof body.readTime === "string" && body.readTime.trim()
            ? body.readTime.trim()
            : "5 min read",
        published: body.published !== false,
        faqs: parseFaqs(body.faqs ?? []) as unknown as object[],
      },
    });

    revalidateSitePages([`/blog/${created.slug}`]);

    return NextResponse.json(
      { data: serializeBlogPost(created) },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/admin/blogs error:", error);
    return NextResponse.json(
      { error: "Failed to publish blog post." },
      { status: 500 }
    );
  }
}
