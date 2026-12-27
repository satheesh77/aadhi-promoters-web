"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Edit3,
  ExternalLink,
  ImagePlus,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import type { BlogPostDTO } from "@/types/content";
import type { PropertyFaqItem } from "@/types/property";

interface AdminBlogManagerProps {
  initialPosts: BlogPostDTO[];
}

interface BlogFormState {
  title: string;
  slug: string;
  h1Heading: string;
  h2Heading: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  category: string;
  excerpt: string;
  content: string;
  coverImage: string;
  youtubeUrl: string;
  readTime: string;
  published: boolean;
  faqs: PropertyFaqItem[];
}

const EMPTY_BLOG_FORM: BlogFormState = {
  title: "",
  slug: "",
  h1Heading: "",
  h2Heading: "",
  seoTitle: "",
  seoDescription: "",
  seoKeywords: "",
  category: "Plots & Land",
  excerpt: "",
  content: "",
  coverImage: "",
  youtubeUrl: "",
  readTime: "5 min read",
  published: true,
  faqs: [],
};

export function AdminBlogManager({ initialPosts }: AdminBlogManagerProps) {
  const router = useRouter();
  const [posts, setPosts] = useState<BlogPostDTO[]>(initialPosts);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<BlogFormState>(EMPTY_BLOG_FORM);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_BLOG_FORM);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (post: BlogPostDTO) => {
    setEditingId(post.id);
    setForm({
      title: post.title,
      slug: post.slug,
      h1Heading: post.h1Heading,
      h2Heading: post.h2Heading,
      seoTitle: post.seoTitle,
      seoDescription: post.seoDescription,
      seoKeywords: post.seoKeywords,
      category: post.category,
      excerpt: post.excerpt,
      content: post.content,
      coverImage: post.coverImage,
      youtubeUrl: post.youtubeUrl,
      readTime: post.readTime,
      published: post.published,
      faqs: post.faqs,
    });
    setError(null);
    setModalOpen(true);
  };

  const handleUploadCover = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingCover(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", files[0]);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Cover upload failed.");
      setForm((prev) => ({ ...prev, coverImage: json.urls[0] }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cover upload failed.");
    } finally {
      setUploadingCover(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const url = editingId
        ? `/api/admin/blogs/${editingId}`
        : "/api/admin/blogs";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save blog post.");

      const saved = json.data as BlogPostDTO;
      if (editingId) {
        setPosts((prev) => prev.map((p) => (p.id === editingId ? saved : p)));
      } else {
        setPosts((prev) => [saved, ...prev]);
      }
      setModalOpen(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save post.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/blogs/${id}`, { method: "DELETE" });
      if (res.ok) {
        setPosts((prev) => prev.filter((p) => p.id !== id));
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#0F2942]">
            Blog Writer &amp; SEO Article Manager ({posts.length})
          </h2>
          <p className="text-xs text-slate-500">
            Write articles for Plots, Villas, Legal Checklists &amp; Market
            Guides with custom SEO URLs (`/blog/&lt;slug&gt;`), H1/H2, YouTube
            videos, and FAQs.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[#086FB3] px-4 py-2 text-sm font-semibold text-white hover:bg-[#065A93]"
        >
          <Plus className="h-4 w-4" />
          Write New Blog Post
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {posts.map((post) => (
          <div
            key={post.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#086FB3]/10 px-2.5 py-0.5 text-xs font-semibold text-[#086FB3]">
                  {post.category}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    post.published
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {post.published
                    ? "Published · Index & Dofollow"
                    : "Draft · Not Indexed"}
                </span>
              </div>

              <h3 className="mt-3 text-base font-bold text-[#0F2942]">
                {post.h1Heading || post.title}
              </h3>
              <p className="mt-1 font-mono text-xs text-[#086FB3]">
                /blog/{post.slug}
              </p>
              <p className="mt-2 line-clamp-2 text-xs text-slate-600">
                {post.excerpt}
              </p>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
              <span className="text-[11px] text-slate-400">
                {post.readTime} &middot; {post.faqs.length} FAQs
              </span>
              <div className="inline-flex items-center gap-1.5">
                <Link
                  href={`/blog/${post.slug}`}
                  title="View article"
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#086FB3]"
                >
                  <ExternalLink className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => openEdit(post)}
                  title="Edit article"
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#0F2942]"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={busyId === post.id}
                  onClick={() => handleDelete(post.id)}
                  title="Delete article"
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-[#C9342B]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2942]/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-[#0F2942] px-6 py-4 text-white">
              <h3 className="text-lg font-bold">
                {editingId ? "Edit Blog Article & SEO" : "Write New Blog Article"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleSave}
              className="flex flex-1 flex-col overflow-hidden"
            >
              <div className="flex-1 space-y-4 overflow-y-auto p-6">
                {error && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-[#C9342B]">
                    {error}
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Article Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.title}
                      onChange={(e) =>
                        setForm({ ...form, title: e.target.value })
                      }
                      placeholder="e.g. Why DTCP Approved Plots in Vedapatti Are Ideal in 2027"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      SEO URL Slug
                    </label>
                    <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3">
                      <span className="text-xs text-slate-400">/blog/</span>
                      <input
                        type="text"
                        value={form.slug}
                        onChange={(e) =>
                          setForm({ ...form, slug: e.target.value })
                        }
                        placeholder="auto-generated-from-title"
                        className="w-full bg-transparent py-2 pl-1 font-mono text-xs focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Category
                    </label>
                    <select
                      value={form.category}
                      onChange={(e) =>
                        setForm({ ...form, category: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-[#086FB3] focus:outline-none"
                    >
                      <option value="Plots & Land">Plots &amp; Land</option>
                      <option value="Villas & Homes">Villas &amp; Homes</option>
                      <option value="Legal & Compliance">
                        Legal &amp; Compliance
                      </option>
                      <option value="Market Insights">Market Insights</option>
                      <option value="Agricultural & Farm Land">
                        Agricultural &amp; Farm Land
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      H1 Heading (Optional override)
                    </label>
                    <input
                      type="text"
                      value={form.h1Heading}
                      onChange={(e) =>
                        setForm({ ...form, h1Heading: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      H2 Subheading
                    </label>
                    <input
                      type="text"
                      value={form.h2Heading}
                      onChange={(e) =>
                        setForm({ ...form, h2Heading: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      SEO Meta Title
                    </label>
                    <input
                      type="text"
                      value={form.seoTitle}
                      onChange={(e) =>
                        setForm({ ...form, seoTitle: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Read Time
                    </label>
                    <input
                      type="text"
                      value={form.readTime}
                      onChange={(e) =>
                        setForm({ ...form, readTime: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      SEO Meta Description &amp; Keywords
                    </label>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        value={form.seoDescription}
                        onChange={(e) =>
                          setForm({ ...form, seoDescription: e.target.value })
                        }
                        placeholder="Meta description"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs focus:border-[#086FB3] focus:bg-white focus:outline-none"
                      />
                      <input
                        type="text"
                        value={form.seoKeywords}
                        onChange={(e) =>
                          setForm({ ...form, seoKeywords: e.target.value })
                        }
                        placeholder="SEO keywords (comma-separated)"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs focus:border-[#086FB3] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2 space-y-2">
                    <label className="block text-xs font-semibold text-slate-700">
                      Cover Image (Upload or URL) &amp; Optional YouTube Video
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#086FB3]/40 bg-sky-50 px-3.5 py-2 text-xs font-semibold text-[#086FB3] hover:bg-sky-100">
                        <ImagePlus className="h-4 w-4" />
                        {uploadingCover ? "Uploading..." : "Upload Cover Image"}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          className="hidden"
                          onChange={(e) => {
                            handleUploadCover(e.target.files);
                            e.target.value = "";
                          }}
                        />
                      </label>
                      <input
                        type="text"
                        value={form.coverImage}
                        onChange={(e) =>
                          setForm({ ...form, coverImage: e.target.value })
                        }
                        placeholder="Or paste cover image URL"
                        className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs focus:border-[#086FB3] focus:bg-white focus:outline-none"
                      />
                    </div>
                    {form.coverImage && (
                      <div className="relative h-28 w-48 overflow-hidden rounded-xl border border-slate-200">
                        <Image
                          src={form.coverImage}
                          alt="Blog cover preview"
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      </div>
                    )}
                    <input
                      type="url"
                      value={form.youtubeUrl}
                      onChange={(e) =>
                        setForm({ ...form, youtubeUrl: e.target.value })
                      }
                      placeholder="Optional YouTube embed URL (https://www.youtube.com/watch?v=...)"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs focus:border-[#086FB3] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Short Excerpt / Summary *
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={form.excerpt}
                      onChange={(e) =>
                        setForm({ ...form, excerpt: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Full Article Body * (separate paragraphs with a blank line)
                    </label>
                    <textarea
                      rows={6}
                      required
                      value={form.content}
                      onChange={(e) =>
                        setForm({ ...form, content: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F2942]">
                      <input
                        type="checkbox"
                        checked={form.published}
                        onChange={(e) =>
                          setForm({ ...form, published: e.target.checked })
                        }
                        className="h-4 w-4 rounded border-slate-300 text-[#086FB3]"
                      />
                      Publish immediately on /blog
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#086FB3] px-5 py-2 text-sm font-semibold text-white hover:bg-[#065A93] disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  {saving ? "Saving..." : editingId ? "Save Article" : "Publish Article"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
