"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Calendar, Clock, Tag } from "lucide-react";
import type { BlogPostDTO } from "@/types/content";

interface BlogCatalogProps {
  posts: BlogPostDTO[];
}

export function BlogCatalog({ posts }: BlogCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(posts.map((p) => p.category)));
    return ["All", ...unique];
  }, [posts]);

  const visiblePosts =
    selectedCategory === "All"
      ? posts
      : posts.filter((p) => p.category === selectedCategory);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setSelectedCategory(category)}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
              selectedCategory === category
                ? "bg-[#086FB3] text-white shadow-xs"
                : "border border-slate-200 bg-white text-[#0F2942] hover:border-[#086FB3]/40"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {visiblePosts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          No published articles in this category yet.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {visiblePosts.map((post) => (
            <article
              key={post.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all hover:border-[#086FB3]/40 hover:shadow-md"
            >
              {post.coverImage && (
                <Link
                  href={`/blog/${post.slug}`}
                  className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100"
                >
                  <Image
                    src={post.coverImage}
                    alt={post.h1Heading || post.title}
                    fill
                    unoptimized={
                      post.coverImage.startsWith("http") &&
                      !post.coverImage.includes("images.unsplash.com")
                    }
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </Link>
              )}

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-500">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#086FB3]/10 px-3 py-1 font-semibold text-[#086FB3]">
                      <Tag className="h-3 w-3" />
                      {post.category}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(post.createdAt).toLocaleDateString()}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {post.readTime}
                    </span>
                  </div>

                  <Link href={`/blog/${post.slug}`}>
                    <h2 className="mt-4 text-xl font-bold text-[#0F2942] transition-colors group-hover:text-[#086FB3]">
                      {post.h1Heading || post.title}
                    </h2>
                  </Link>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                    {post.excerpt}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#086FB3] hover:text-[#0F2942]"
                  >
                    Read Full Guide
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <span className="font-mono text-[11px] text-slate-400">
                    /blog/{post.slug}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
