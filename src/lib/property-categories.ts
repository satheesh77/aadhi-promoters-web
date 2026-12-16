import type { PropertyType } from "@/types/property";

export interface PropertySubcategory {
  slug: string;
  label: string;
  subtitle: string;
  href: string;
  seoTitle: string;
  seoDescription: string;
  defaultType?: PropertyType | "All";
  keywords: string[];
}

export interface PropertyCategoryGroup {
  slug: string;
  label: string;
  subtitle: string;
  href: string;
  seoTitle: string;
  seoDescription: string;
  items: PropertySubcategory[];
}

export const PROPERTY_MENU_CATEGORIES: PropertyCategoryGroup[] = [
  {
    slug: "residential",
    label: "Residential",
    subtitle: "Villas, homes & plots",
    href: "/properties/residential",
    seoTitle:
      "Residential Properties — Villas, Apartments, Farm Houses & Plots | Aadhi Promoters",
    seoDescription:
      "Explore DTCP & RERA approved residential villas, individual houses, apartments, farm houses, and residential plots from Aadhi Promoters.",
    items: [
      {
        slug: "individual-house-villa",
        label: "Individual House / Villa",
        subtitle: "Independent homes & luxury villas",
        href: "/properties/residential/individual-house-villa",
        seoTitle: "Individual Houses & Luxury Villas for Sale | Aadhi Promoters",
        seoDescription:
          "Browse verified individual houses and architectural villas with clear titles and modern amenities from Aadhi Promoters.",
        defaultType: "Villa",
        keywords: ["villa", "house", "residence", "townhouse"],
      },
      {
        slug: "apartment",
        label: "Apartment",
        subtitle: "Modern urban flats & penthouses",
        href: "/properties/residential/apartment",
        seoTitle: "Apartments & Skyview Residences | Aadhi Promoters",
        seoDescription:
          "Discover modern apartments, penthouses, and gated community residences in prime neighborhoods.",
        defaultType: "All",
        keywords: ["apartment", "penthouse", "loft", "flat"],
      },
      {
        slug: "farm-house",
        label: "Farm House",
        subtitle: "Scenic weekend & green retreats",
        href: "/properties/residential/farm-house",
        seoTitle: "Farm Houses & Weekend Estate Retreats | Aadhi Promoters",
        seoDescription:
          "Serene farm houses and timber retreats surrounded by greenbelts and scenic landscapes.",
        defaultType: "All",
        keywords: ["farm house", "retreat", "sanctuary", "estate", "timber"],
      },
      {
        slug: "plot-land",
        label: "Plot / Land",
        subtitle: "DTCP & RERA approved layouts",
        href: "/properties/residential/plot-land",
        seoTitle:
          "DTCP & RERA Approved Residential Plots & Land | Aadhi Promoters",
        seoDescription:
          "Invest in clear-title DTCP and RERA approved residential plots and land parcels with ready infrastructure.",
        defaultType: "Sale",
        keywords: ["plot", "land", "residential"],
      },
    ],
  },
  {
    slug: "commercial",
    label: "Commercial",
    subtitle: "Business & retail land",
    href: "/properties/commercial",
    seoTitle: "Commercial Plots, Land & Business Spaces | Aadhi Promoters",
    seoDescription:
      "High-visibility commercial plots, land parcels, and business properties curated by Aadhi Promoters.",
    items: [
      {
        slug: "commercial-plots-land",
        label: "Commercial Plots / Land",
        subtitle: "Highway & main-road frontage",
        href: "/properties/commercial/commercial-plots-land",
        seoTitle:
          "Commercial Plots & Main-Road Land for Sale | Aadhi Promoters",
        seoDescription:
          "Prime commercial plots and highway-facing land ideal for retail, offices, and institutional development.",
        defaultType: "Sale",
        keywords: ["commercial", "plot", "land"],
      },
      {
        slug: "commercial-buildings",
        label: "Commercial Spaces",
        subtitle: "Retail, office & mixed-use assets",
        href: "/properties/commercial/commercial-buildings",
        seoTitle:
          "Commercial Buildings & Investment Properties | Aadhi Promoters",
        seoDescription:
          "Turnkey commercial spaces and mixed-use investment assets in growing urban corridors.",
        defaultType: "Sale",
        keywords: ["commercial", "loft", "building", "office"],
      },
    ],
  },
  {
    slug: "more",
    label: "More",
    subtitle: "Agri & farmland estates",
    href: "/properties/more",
    seoTitle: "Agricultural Land, Farm Land & All Properties | Aadhi Promoters",
    seoDescription:
      "Explore agricultural land, fertile farm land, and curated estate opportunities across Tamil Nadu.",
    items: [
      {
        slug: "agricultural-land",
        label: "Agricultural Land",
        subtitle: "Clear patta & irrigation access",
        href: "/properties/more/agricultural-land",
        seoTitle: "Agricultural Land for Sale | Aadhi Promoters",
        seoDescription:
          "Verified agricultural land with clear patta/chitta records, road access, and irrigation potential.",
        defaultType: "Sale",
        keywords: ["agricultural", "agri", "land", "acre"],
      },
      {
        slug: "farm-land",
        label: "Farm Land",
        subtitle: "Managed green & orchard estates",
        href: "/properties/more/farm-land",
        seoTitle: "Managed Farm Land & Green Estates | Aadhi Promoters",
        seoDescription:
          "Scenic farm land investments ideal for weekend getaways, orchards, and long-term appreciation.",
        defaultType: "Sale",
        keywords: ["farm", "land", "estate", "green"],
      },
    ],
  },
];

export function getCategoryBySlug(slug: string): PropertyCategoryGroup | undefined {
  return PROPERTY_MENU_CATEGORIES.find((c) => c.slug === slug);
}

export function getSubcategoryBySlugs(
  categorySlug: string,
  subcategorySlug: string
): { category: PropertyCategoryGroup; subcategory: PropertySubcategory } | undefined {
  const category = getCategoryBySlug(categorySlug);
  if (!category) return undefined;
  const subcategory = category.items.find((i) => i.slug === subcategorySlug);
  if (!subcategory) return undefined;
  return { category, subcategory };
}
