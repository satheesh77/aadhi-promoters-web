import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryPropertiesView } from "@/components/CategoryPropertiesView";
import { getProperties } from "@/lib/properties";
import { getSubcategoryBySlugs } from "@/lib/property-categories";
import { INDEX_FOLLOW_ROBOTS, NOINDEX_ROBOTS } from "@/lib/seo";

export const dynamic = "force-dynamic";

interface SubcategoryPageProps {
  params: Promise<{ id: string; subcategory: string }>;
}

export async function generateMetadata({
  params,
}: SubcategoryPageProps): Promise<Metadata> {
  const { id, subcategory } = await params;
  const match = getSubcategoryBySlugs(id, subcategory);

  if (!match) {
    return {
      title: "Category Not Found | Aadhi Promoters",
      robots: NOINDEX_ROBOTS,
    };
  }

  return {
    title: match.subcategory.seoTitle,
    description: match.subcategory.seoDescription,
    alternates: { canonical: match.subcategory.href },
    robots: INDEX_FOLLOW_ROBOTS,
    openGraph: {
      title: match.subcategory.seoTitle,
      description: match.subcategory.seoDescription,
      type: "website",
    },
  };
}

export default async function PropertySubcategoryPage({
  params,
}: SubcategoryPageProps) {
  const { id, subcategory } = await params;
  const match = getSubcategoryBySlugs(id, subcategory);

  if (!match) {
    notFound();
  }

  const allProperties = await getProperties();

  return (
    <CategoryPropertiesView
      category={match.category}
      subcategory={match.subcategory}
      allProperties={allProperties}
    />
  );
}
