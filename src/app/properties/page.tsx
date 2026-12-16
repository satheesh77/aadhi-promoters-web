import type { Metadata } from "next";
import { PropertyExplorer } from "@/components/PropertyExplorer";
import { getProperties } from "@/lib/properties";
import { INDEX_FOLLOW_ROBOTS } from "@/lib/seo";
import type { PropertyType } from "@/types/property";

export const metadata: Metadata = {
  title: "Properties — Residential Villas, Apartments, Plots & Commercial Land | Aadhi Promoters",
  description:
    "Explore verified residential houses, luxury villas, apartments, farm houses, DTCP plots, and commercial land from Aadhi Promoters.",
  alternates: { canonical: "/properties" },
  robots: INDEX_FOLLOW_ROBOTS,
};

export const dynamic = "force-dynamic";

interface PropertiesPageProps {
  searchParams: Promise<{ type?: string; featured?: string }>;
}

export default async function PropertiesPage({
  searchParams,
}: PropertiesPageProps) {
  const params = await searchParams;
  const properties = await getProperties();

  const initialType: PropertyType | "All" =
    params.type === "Sale" || params.type === "Villa" ? params.type : "All";
  const initialFeaturedOnly = params.featured === "true";

  return (
    <main className="pb-16">
      <section className="border-b border-slate-200 bg-white py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold tracking-widest text-[#086FB3] uppercase">
            Verified Portfolio
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#0F2942]">
            Curated Properties &amp; Investment Listings
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Filter available residences, plots, and signature villas by listing
            type, availability, or featured investment picks.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <PropertyExplorer
          initialProperties={properties}
          initialType={initialType}
          initialFeaturedOnly={initialFeaturedOnly}
        />
      </div>
    </main>
  );
}
