import { PrismaClient, PropertyStatus, PropertyType } from "@prisma/client";

const prisma = new PrismaClient();

export interface SeedProperty {
  id: string;
  title: string;
  price: number;
  location: string;
  bedrooms: number;
  bathrooms: number;
  areaSqFt: number;
  propertyType: PropertyType;
  status: PropertyStatus;
  featured: boolean;
  images: string[];
  description: string;
}

export const SAMPLE_PROPERTIES: SeedProperty[] = [
  {
    id: "prop_cedar_ridge_villa",
    title: "Cedar Ridge Modern Architectural Villa",
    price: 1850000,
    location: "Westlake Hills, Austin, TX",
    bedrooms: 4,
    bathrooms: 3.5,
    areaSqFt: 3640,
    propertyType: PropertyType.Villa,
    status: PropertyStatus.Available,
    featured: true,
    images: [
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
    ],
    description:
      "Cantilevered limestone and warm cedar residence overlooking the greenbelt. Features floor-to-ceiling low-iron glass, a chef's kitchen with waterfall quartzite island, resort-style saltwater lap pool, and smart home climate and lighting automation.",
  },
  {
    id: "prop_pacific_heights_penthouse",
    title: "Pacific Heights Skyview Penthouse",
    price: 6800,
    location: "Pacific Heights, San Francisco, CA",
    bedrooms: 3,
    bathrooms: 2.5,
    areaSqFt: 2150,
    propertyType: PropertyType.Villa,
    status: PropertyStatus.Available,
    featured: true,
    images: [
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80",
    ],
    description:
      "Full-floor luxury rental offering unobstructed Golden Gate Bridge and bay vistas. Includes private key-locked elevator access, wide-plank European white oak floors, radiant heated baths, a wrap-around terrace, and two dedicated EV garage stalls.",
  },
  {
    id: "prop_cobble_hill_townhouse",
    title: "Historic Cobble Hill Brick Townhouse",
    price: 3425000,
    location: "Cobble Hill, Brooklyn, NY",
    bedrooms: 5,
    bathrooms: 4,
    areaSqFt: 4120,
    propertyType: PropertyType.Sale,
    status: PropertyStatus.Available,
    featured: true,
    images: [
      "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600573472591-ee6b68d14c68?auto=format&fit=crop&w=1200&q=80",
    ],
    description:
      "Meticulously restored 1890s four-story brownstone blending preserved crown moldings and marble mantels with a contemporary steel-and-glass garden extension. Boasts a landscaped south-facing bluestone patio and custom wine cellar.",
  },
  {
    id: "prop_biscayne_waterfront_estate",
    title: "Biscayne Bay Glass Waterfront Estate",
    price: 4950000,
    location: "Coconut Grove, Miami, FL",
    bedrooms: 6,
    bathrooms: 5.5,
    areaSqFt: 5480,
    propertyType: PropertyType.Sale,
    status: PropertyStatus.Sold,
    featured: false,
    images: [
      "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600585152220-90363fe7e115?auto=format&fit=crop&w=1200&q=80",
    ],
    description:
      "Tropical modernist compound featuring 95 feet of deep-water frontage, private composite dock, zero-edge infinity pool, summer kitchen pavilion, and impact-rated architectural glazing surrounded by mature royal palms.",
  },
  {
    id: "prop_queen_anne_loft",
    title: "Lower Queen Anne Industrial Timber Loft",
    price: 3950,
    location: "Queen Anne, Seattle, WA",
    bedrooms: 2,
    bathrooms: 2,
    areaSqFt: 1480,
    propertyType: PropertyType.Villa,
    status: PropertyStatus.Available,
    featured: false,
    images: [
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80",
    ],
    description:
      "Sun-drenched corner warehouse conversion with 14-foot Douglas fir beams, exposed brick walls, custom blackened steel mezzanine, Bosch stainless appliances, and walkability to Olympic Sculpture Park and waterfront trails.",
  },
  {
    id: "prop_aspen_timber_retreat",
    title: "Red Mountain Alpine Timber Sanctuary",
    price: 2790000,
    location: "Red Mountain, Aspen, CO",
    bedrooms: 4,
    bathrooms: 4.5,
    areaSqFt: 3890,
    propertyType: PropertyType.Sale,
    status: PropertyStatus.Available,
    featured: false,
    images: [
      "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
    ],
    description:
      "Year-round mountain sanctuary crafted from reclaimed Montana timber and dry-stacked moss rock. Highlights include vaulted great room with double-sided hearth, heated snow-melt driveway, ski locker mudroom, and cedar barrel sauna.",
  },
];

async function main() {
  console.log("Seeding Property database...");

  for (const property of SAMPLE_PROPERTIES) {
    await prisma.property.upsert({
      where: { id: property.id },
      update: {
        title: property.title,
        price: property.price,
        location: property.location,
        bedrooms: property.bedrooms,
        bathrooms: property.bathrooms,
        areaSqFt: property.areaSqFt,
        propertyType: property.propertyType,
        status: property.status,
        featured: property.featured,
        images: property.images,
        description: property.description,
      },
      create: {
        id: property.id,
        title: property.title,
        price: property.price,
        location: property.location,
        bedrooms: property.bedrooms,
        bathrooms: property.bathrooms,
        areaSqFt: property.areaSqFt,
        propertyType: property.propertyType,
        status: property.status,
        featured: property.featured,
        images: property.images,
        description: property.description,
      },
    });
  }

  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });

  const total = await prisma.property.count();
  console.log(`Seed complete. Total properties in database: ${total}`);
}

main()
  .catch((err) => {
    console.error("Failed to seed database:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
