"use client";

import Image from "next/image";
import { useState } from "react";

interface PropertyGalleryProps {
  title: string;
  images: string[];
}

export function PropertyGallery({ title, images }: PropertyGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});

  const activeUrl = images[selectedIndex] ?? images[0];

  return (
    <div className="space-y-3">
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-stone-200 bg-stone-100">
        {activeUrl && !failedUrls[activeUrl] ? (
          <Image
            src={activeUrl}
            alt={`${title} - photo ${selectedIndex + 1}`}
            fill
            priority
            unoptimized={
              activeUrl.startsWith("http") &&
              !activeUrl.includes("images.unsplash.com")
            }
            sizes="(max-width: 1024px) 100vw, 66vw"
            className="object-cover"
            onError={() =>
              setFailedUrls((prev) => ({ ...prev, [activeUrl]: true }))
            }
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm font-medium text-stone-500">
            Architectural image unavailable
          </div>
        )}
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {images.map((url, idx) => (
            <button
              key={url + idx}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`relative aspect-[16/10] overflow-hidden rounded-xl border transition-all ${
                selectedIndex === idx
                  ? "border-stone-900 ring-2 ring-stone-900/20"
                  : "border-stone-200 opacity-75 hover:opacity-100"
              }`}
            >
              {!failedUrls[url] ? (
                <Image
                  src={url}
                  alt={`${title} thumbnail ${idx + 1}`}
                  fill
                  unoptimized={
                    url.startsWith("http") &&
                    !url.includes("images.unsplash.com")
                  }
                  sizes="200px"
                  className="object-cover"
                  onError={() =>
                    setFailedUrls((prev) => ({ ...prev, [url]: true }))
                  }
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-stone-100 text-[11px] text-stone-400">
                  Photo {idx + 1}
                </div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
