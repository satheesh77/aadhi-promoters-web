import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { PropertyExplorer } from "@/components/PropertyExplorer";
import type {
  PropertyCategoryGroup,
  PropertySubcategory,
} from "@/lib/property-categories";
import type { PropertyDTO } from "@/types/property";

interface CategoryPropertiesViewProps {
  category: PropertyCategoryGroup;
  subcategory?: PropertySubcategory;
  allProperties: PropertyDTO[];
}

export function CategoryPropertiesView({
  category,
  subcategory,
  allProperties,
}: CategoryPropertiesViewProps) {
  const pageTitle = subcategory ? subcategory.label : `${category.label} Properties`;
  const pageDescription = subcategory
    ? subcategory.seoDescription
    : category.seoDescription;

  // Match properties by subcategory type/keywords when specific matches exist,
  // otherwise surface the full verified portfolio so no SEO page looks empty.
  const keywords = subcategory
    ? subcategory.keywords
    : category.items.flatMap((item) => item.keywords);

  const matchedProperties = allProperties.filter((prop) => {
    if (subcategory?.defaultType === "Villa" && prop.propertyType === "Villa") {
      return true;
    }
    const haystack = `${prop.title} ${prop.location} ${prop.description}`.toLowerCase();
    return keywords.some((kw) => haystack.includes(kw));
  });

  const displayProperties =
    matchedProperties.length > 0 ? matchedProperties : allProperties;

  return (
    <main className="pb-16">
      <section className="border-b border-slate-200 bg-[#0F2942] py-10 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* SEO Breadcrumb Navigation */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-300"
          >
            <Link href="/" className="inline-flex items-center gap-1 hover:text-white">
              <Home className="h-3.5 w-3.5" />
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
            <Link href="/properties" className="hover:text-white">
              Properties
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
            <Link
              href={category.href}
              className={!subcategory ? "font-semibold text-[#F59E0B]" : "hover:text-white"}
            >
              {category.label}
            </Link>
            {subcategory && (
              <>
                <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
                <span className="font-semibold text-[#F59E0B]">
                  {subcategory.label}
                </span>
              </>
            )}
          </nav>

          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            {pageTitle}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
            {pageDescription}
          </p>

          {/* Subcategory Quick Pills */}
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Link
              href={category.href}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                !subcategory
                  ? "bg-[#E58B24] text-white"
                  : "border border-white/20 bg-white/10 text-slate-200 hover:bg-white/20"
              }`}
            >
              All {category.label}
            </Link>
            {category.items.map((item) => {
              const active = subcategory?.slug === item.slug;
              return (
                <Link
                  key={item.slug}
                  href={item.href}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-[#E58B24] text-white"
                      : "border border-white/20 bg-white/10 text-slate-200 hover:bg-white/20"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <PropertyExplorer
          initialProperties={displayProperties}
          initialType={subcategory?.defaultType ?? "All"}
        />
      </div>
    </main>
  );
}
