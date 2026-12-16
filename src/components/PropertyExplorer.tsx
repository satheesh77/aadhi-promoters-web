"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, Sparkles, RotateCcw } from "lucide-react";
import { PropertyCard } from "@/components/PropertyCard";
import type { PropertyDTO, PropertyStatus, PropertyType } from "@/types/property";

interface PropertyExplorerProps {
  initialProperties: PropertyDTO[];
  initialType?: PropertyType | "All";
  initialFeaturedOnly?: boolean;
}

export function PropertyExplorer({
  initialProperties,
  initialType = "All",
  initialFeaturedOnly = false,
}: PropertyExplorerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<PropertyType | "All">(initialType);
  const [statusFilter, setStatusFilter] = useState<PropertyStatus | "All">("All");
  const [featuredOnly, setFeaturedOnly] = useState(initialFeaturedOnly);

  const filteredProperties = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return initialProperties.filter((property) => {
      if (typeFilter !== "All" && property.propertyType !== typeFilter) {
        return false;
      }
      if (statusFilter !== "All" && property.status !== statusFilter) {
        return false;
      }
      if (featuredOnly && !property.featured) {
        return false;
      }
      if (
        q &&
        ![property.title, property.location, property.description].some((field) =>
          field.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });
  }, [initialProperties, searchQuery, typeFilter, statusFilter, featuredOnly]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    typeFilter !== "All" ||
    statusFilter !== "All" ||
    featuredOnly;

  const resetFilters = () => {
    setSearchQuery("");
    setTypeFilter("All");
    setStatusFilter("All");
    setFeaturedOnly(false);
  };

  return (
    <section className="space-y-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by neighborhood, city, or architectural style..."
              aria-label="Search properties"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-[#0F2942] placeholder:text-slate-400 focus:border-[#086FB3] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
              {(["All", "Sale", "Villa"] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setTypeFilter(type)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    typeFilter === type
                      ? "bg-[#086FB3] text-white shadow-sm"
                      : "text-slate-600 hover:text-[#0F2942]"
                  }`}
                >
                  {type === "All" ? "All Types" : type === "Villa" ? "Villa" : `For ${type}`}
                </button>
              ))}
            </div>

            <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
              {(["All", "Available", "Sold"] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    statusFilter === status
                      ? "bg-[#0F2942] text-white shadow-sm"
                      : "text-slate-600 hover:text-[#0F2942]"
                  }`}
                >
                  {status === "All" ? "Any Status" : status}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setFeaturedOnly((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                featuredOnly
                  ? "border-[#E58B24] bg-amber-50 text-amber-900"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-[#E58B24]" />
              Featured
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-[#0F2942]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between text-sm text-slate-500">
        <p className="inline-flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-[#086FB3]" />
          Showing{" "}
          <span className="font-semibold text-[#0F2942]">
            {filteredProperties.length}
          </span>{" "}
          of {initialProperties.length} curated properties
        </p>
      </div>

      {filteredProperties.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <p className="text-base font-semibold text-[#0F2942]">
            No properties match your filters
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your search query or adjusting the listing type and status.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#086FB3] px-4 py-2 text-xs font-semibold text-white hover:bg-[#065A93]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProperties.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      )}
    </section>
  );
}
