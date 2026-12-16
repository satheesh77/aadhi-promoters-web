"use client";

import { usePathname } from "next/navigation";
import { MapPin, PlayCircle, Video } from "lucide-react";
import { getYouTubeEmbedUrl } from "@/lib/youtube";
import type { CustomerReviewVideoDTO } from "@/types/content";

interface SiteVideoReviewsStripProps {
  videos: CustomerReviewVideoDTO[];
}

export function SiteVideoReviewsStrip({ videos }: SiteVideoReviewsStripProps) {
  const pathname = usePathname();

  // Do not show the public customer video strip inside the /admin workspace
  if (pathname.startsWith("/admin")) {
    return null;
  }

  const validVideos = videos
    .map((v) => ({ ...v, embedUrl: getYouTubeEmbedUrl(v.youtubeUrl) }))
    .filter((v): v is CustomerReviewVideoDTO & { embedUrl: string } =>
      Boolean(v.embedUrl)
    );

  if (validVideos.length === 0) {
    return null;
  }

  return (
    <section className="border-t border-slate-200 bg-white py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-widest text-[#C9342B] uppercase">
              <Video className="h-4 w-4" />
              Customer Video Reviews
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#0F2942]">
              Hear From Our Happy Homeowners &amp; Plot Investors
            </h2>
          </div>
          <a
            href="https://www.youtube.com/@aadhiPromoters"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-[#0F2942] transition-colors hover:border-[#086FB3] hover:text-[#086FB3]"
          >
            <PlayCircle className="h-4 w-4 text-[#C9342B]" />
            Visit YouTube Channel
          </a>
        </div>

        <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {validVideos.map((video) => (
            <article
              key={video.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-xs transition-shadow hover:shadow-md"
            >
              <div className="relative aspect-video w-full bg-slate-900">
                <iframe
                  src={video.embedUrl}
                  title={video.title}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              </div>
              <div className="p-4">
                <h3 className="line-clamp-1 text-sm font-bold text-[#0F2942]">
                  {video.title}
                </h3>
                <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-[#086FB3]">
                    {video.customerName}
                  </span>
                  {video.projectLocation && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-[#E58B24]" />
                      {video.projectLocation}
                    </span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
