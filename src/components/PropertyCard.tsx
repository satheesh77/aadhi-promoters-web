"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  BedDouble,
  Bath,
  Layers,
  Map,
  Maximize2,
  MapPin,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";
import { formatArea, formatPrice, isPlotOrLandProject } from "@/lib/format";
import type { PropertyDTO } from "@/types/property";

interface PropertyCardProps {
  property: PropertyDTO;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const [imageError, setImageError] = useState(false);
  const coverImage = property.images[0];
  const isSold = property.status === "Sold";
  const isPlotProject = isPlotOrLandProject(
    property.category,
    property.plotTypes,
    property.totalAcres
  );

  return (
    <Link
      href={`/properties/${property.slug || property.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#086FB3]/40 hover:shadow-xl hover:shadow-[#0F2942]/8"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        {coverImage && !imageError ? (
          <Image
            src={coverImage}
            alt={property.title}
            fill
            unoptimized={
              coverImage.startsWith("http") &&
              !coverImage.includes("images.unsplash.com")
            }
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className={`object-cover transition-transform duration-500 group-hover:scale-105 ${
              isSold ? "grayscale-[35%] opacity-90" : ""
            }`}
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-xs font-medium tracking-wider text-slate-500 uppercase">
            Architectural Preview
          </div>
        )}

        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-[#0F2942]/90 px-3 py-1 text-xs font-semibold tracking-wide text-white backdrop-blur-sm">
              {property.propertyType === "Villa" ? "Villa" : `For ${property.propertyType}`}
            </span>
            {property.featured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E58B24] px-2.5 py-1 text-xs font-bold text-white shadow-sm">
                <Sparkles className="h-3 w-3" />
                Featured
              </span>
            )}
          </div>

          <span
            className={`rounded-full px-2.5 py-1 text-xs font-semibold backdrop-blur-sm ${
              isSold
                ? "bg-[#C9342B]/90 text-white"
                : "bg-emerald-600/90 text-white"
            }`}
          >
            {property.status}
          </span>
        </div>

        {property.images.length > 1 && (
          <div className="absolute bottom-3 right-3 rounded-full bg-[#0F2942]/75 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">
            {property.images.length} photos
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-xl font-bold tracking-tight text-[#0F2942]">
              {formatPrice(property.price)}
            </p>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#086FB3] transition-colors group-hover:text-[#0F2942]">
              View <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </div>

          <h3 className="mt-1.5 line-clamp-1 text-base font-semibold text-[#0F2942]">
            {property.title}
          </h3>

          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#086FB3]" />
            <span className="truncate">{property.location}</span>
          </p>

          <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600">
            {property.description}
          </p>
        </div>

        {isPlotProject ? (
          <div className="mt-5 grid grid-cols-3 gap-2 border-t border-slate-100 pt-4 text-xs font-medium text-slate-700">
            <div className="flex min-w-0 items-center gap-1.5">
              <Layers className="h-4 w-4 shrink-0 text-[#086FB3]" />
              <span className="truncate">
                {property.plotTypes || "Approved Plots"}
              </span>
            </div>
            <div className="flex min-w-0 items-center gap-1.5">
              <Map className="h-4 w-4 shrink-0 text-[#086FB3]" />
              <span className="truncate">
                {property.totalAcres || property.category}
              </span>
            </div>
            <div className="flex min-w-0 items-center gap-1.5">
              <Maximize2 className="h-4 w-4 shrink-0 text-[#086FB3]" />
              <span className="truncate">{formatArea(property.areaSqFt)}</span>
            </div>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-3 gap-2 border-t border-slate-100 pt-4 text-xs font-medium text-slate-700">
            <div className="flex items-center gap-1.5">
              <BedDouble className="h-4 w-4 text-[#086FB3]" />
              <span>{property.bedrooms} Beds</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Bath className="h-4 w-4 text-[#086FB3]" />
              <span>{property.bathrooms} Baths</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Maximize2 className="h-4 w-4 text-[#086FB3]" />
              <span>{formatArea(property.areaSqFt)}</span>
            </div>
          </div>
        )}
      </div>
    </Link>
  );
}
