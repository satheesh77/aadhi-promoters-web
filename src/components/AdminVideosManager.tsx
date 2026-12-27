"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MapPin, Plus, Trash2, Video } from "lucide-react";
import { getYouTubeEmbedUrl } from "@/lib/youtube";
import type { CustomerReviewVideoDTO } from "@/types/content";

interface AdminVideosManagerProps {
  initialVideos: CustomerReviewVideoDTO[];
}

export function AdminVideosManager({ initialVideos }: AdminVideosManagerProps) {
  const router = useRouter();
  const [videos, setVideos] = useState<CustomerReviewVideoDTO[]>(initialVideos);
  const [title, setTitle] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [projectLocation, setProjectLocation] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const previewEmbed = getYouTubeEmbedUrl(youtubeUrl);

  const handleAddVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/videos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          customerName,
          projectLocation,
          youtubeUrl,
          featured: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Failed to add video.");
      }

      setVideos((prev) => [json.data as CustomerReviewVideoDTO, ...prev]);
      setTitle("");
      setCustomerName("");
      setProjectLocation("");
      setYoutubeUrl("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save video.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/videos/${id}`, { method: "DELETE" });
      if (res.ok) {
        setVideos((prev) => prev.filter((v) => v.id !== id));
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleAddVideo}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#0F2942]">
            <Video className="h-5 w-5 text-[#C9342B]" />
            Add Customer Review YouTube Video (Shown Across All Website Pages)
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Paste any YouTube watch, share (`youtu.be`), or Shorts link. Added
            videos appear automatically on Home, About, Properties, Blog, and
            Contact pages.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-[#C9342B]">
            {error}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Video Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Happy Villa Handover in Vedapatti"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Customer Name *
            </label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Senthil & Priya"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Project / Location
            </label>
            <input
              type="text"
              value={projectLocation}
              onChange={(e) => setProjectLocation(e.target.value)}
              placeholder="e.g. Sasti Mountain Smart City, Coimbatore"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              YouTube Video URL *
            </label>
            <input
              type="url"
              required
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#086FB3] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {previewEmbed && (
          <div className="max-w-md overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
            <div className="aspect-video w-full">
              <iframe
                src={previewEmbed}
                title="YouTube Preview"
                className="h-full w-full border-0"
                allowFullScreen
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-[#086FB3] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#065A93] disabled:opacity-60"
        >
          <Plus className="h-4 w-4" />
          {submitting ? "Adding Video..." : "Publish Customer Review Video"}
        </button>
      </form>

      {/* Active Customer Review Videos Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {videos.map((video) => {
          const embed = getYouTubeEmbedUrl(video.youtubeUrl);
          return (
            <div
              key={video.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
            >
              {embed && (
                <div className="aspect-video w-full bg-slate-900">
                  <iframe
                    src={embed}
                    title={video.title}
                    loading="lazy"
                    className="h-full w-full border-0"
                    allowFullScreen
                  />
                </div>
              )}
              <div className="flex items-start justify-between gap-3 p-4">
                <div>
                  <h3 className="text-sm font-bold text-[#0F2942]">
                    {video.title}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-[#086FB3]">
                    {video.customerName}
                  </p>
                  {video.projectLocation && (
                    <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-slate-500">
                      <MapPin className="h-3 w-3 text-[#E58B24]" />
                      {video.projectLocation}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  disabled={busyId === video.id}
                  onClick={() => handleDelete(video.id)}
                  title="Delete video"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-[#C9342B]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}

        {videos.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500 sm:col-span-2 lg:col-span-3">
            No YouTube customer review videos added yet. Add your first video
            above to display it across all public pages.
          </div>
        )}
      </div>
    </div>
  );
}
