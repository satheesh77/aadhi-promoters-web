import { mkdirSync } from "fs";
import path from "path";
import { prisma } from "@/lib/prisma";

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS "Property" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "propertyCode" TEXT NOT NULL DEFAULT '',
    "slug" TEXT,
    "title" TEXT NOT NULL,
    "h1Heading" TEXT NOT NULL DEFAULT '',
    "h2Heading" TEXT NOT NULL DEFAULT '',
    "seoTitle" TEXT NOT NULL DEFAULT '',
    "seoDescription" TEXT NOT NULL DEFAULT '',
    "seoKeywords" TEXT NOT NULL DEFAULT '',
    "category" TEXT NOT NULL DEFAULT 'Residential',
    "price" INTEGER NOT NULL,
    "location" TEXT NOT NULL,
    "bedrooms" INTEGER NOT NULL,
    "bathrooms" REAL NOT NULL,
    "areaSqFt" INTEGER NOT NULL,
    "plotTypes" TEXT NOT NULL DEFAULT '',
    "totalAcres" TEXT NOT NULL DEFAULT '',
    "totalPlots" TEXT NOT NULL DEFAULT '',
    "propertyType" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Available',
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "images" JSONB NOT NULL,
    "description" TEXT NOT NULL,
    "specifications" JSONB NOT NULL DEFAULT [],
    "requirements" JSONB NOT NULL DEFAULT [],
    "googleRating" REAL NOT NULL DEFAULT 4.9,
    "googleReviewCount" INTEGER NOT NULL DEFAULT 0,
    "googleReviews" JSONB NOT NULL DEFAULT [],
    "videoUrls" JSONB NOT NULL DEFAULT [],
    "faqs" JSONB NOT NULL DEFAULT [],
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "Property_slug_key" ON "Property"("slug")`,
  `CREATE INDEX IF NOT EXISTS "Property_propertyType_status_idx" ON "Property"("propertyType", "status")`,
  `CREATE INDEX IF NOT EXISTS "Property_featured_idx" ON "Property"("featured")`,
  `CREATE TABLE IF NOT EXISTS "Inquiry" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "interest" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "propertyId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'New',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE INDEX IF NOT EXISTS "Inquiry_status_idx" ON "Inquiry"("status")`,
  `CREATE INDEX IF NOT EXISTS "Inquiry_createdAt_idx" ON "Inquiry"("createdAt")`,
  `CREATE TABLE IF NOT EXISTS "AdminUser" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'Admin',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "AdminUser_email_key" ON "AdminUser"("email")`,
  `CREATE TABLE IF NOT EXISTS "SiteSettings" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT 'default',
    "siteTitle" TEXT NOT NULL DEFAULT 'Aadhi Promoters | Trusted Homes, Villas & Approved Plots',
    "siteDescription" TEXT NOT NULL DEFAULT 'Explore DTCP & RERA approved residential plots, villas, homes, commercial spaces, and agricultural land with Aadhi Promoters.',
    "seoKeywords" TEXT NOT NULL DEFAULT 'Aadhi Promoters, Coimbatore real estate, DTCP approved plots, RERA villas',
    "homeBadge" TEXT NOT NULL DEFAULT 'Aadhi Promoters · DTCP & RERA Approved',
    "homeH1" TEXT NOT NULL DEFAULT 'Villas & Approved Plots Built
on Trust',
    "homeH2" TEXT NOT NULL DEFAULT 'Finding your dream home or investment plot should feel transparent and reassuring. Explore curated residential, commercial, and estate opportunities backed by verified documentation.',
    "homeCtaLabel" TEXT NOT NULL DEFAULT 'Explore Properties',
    "googleRating" TEXT NOT NULL DEFAULT '4.9',
    "googleReviewNote" TEXT NOT NULL DEFAULT 'Verified Client Reviews',
    "happyClients" TEXT NOT NULL DEFAULT '1000+',
    "happyClientsNote" TEXT NOT NULL DEFAULT 'Trusted Since 2021',
    "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS "CustomerReviewVideo" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "customerName" TEXT NOT NULL,
    "projectLocation" TEXT NOT NULL DEFAULT '',
    "youtubeUrl" TEXT NOT NULL,
    "featured" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS "BlogPost" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "h1Heading" TEXT NOT NULL DEFAULT '',
    "h2Heading" TEXT NOT NULL DEFAULT '',
    "seoTitle" TEXT NOT NULL DEFAULT '',
    "seoDescription" TEXT NOT NULL DEFAULT '',
    "seoKeywords" TEXT NOT NULL DEFAULT '',
    "category" TEXT NOT NULL DEFAULT 'Plots & Land',
    "excerpt" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "coverImage" TEXT NOT NULL DEFAULT '',
    "youtubeUrl" TEXT NOT NULL DEFAULT '',
    "readTime" TEXT NOT NULL DEFAULT '5 min read',
    "published" BOOLEAN NOT NULL DEFAULT true,
    "faqs" JSONB NOT NULL DEFAULT [],
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "BlogPost_slug_key" ON "BlogPost"("slug")`,
  `CREATE INDEX IF NOT EXISTS "BlogPost_published_category_idx" ON "BlogPost"("published", "category")`,
  `CREATE TABLE IF NOT EXISTS "EmailConfig" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT 'default',
    "enquiryToEmail" TEXT NOT NULL DEFAULT 'aadhipromoter@gmail.com',
    "smtpHost" TEXT NOT NULL DEFAULT 'smtp.gmail.com',
    "smtpPort" INTEGER NOT NULL DEFAULT 465,
    "smtpUser" TEXT NOT NULL DEFAULT 'aadhipromoter@gmail.com',
    "smtpPass" TEXT NOT NULL DEFAULT '',
    "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
];

const STARTER_PROPERTIES = [
  {
    id: "prop_cedar_ridge_villa",
    title: "Cedar Ridge Modern Architectural Villa",
    price: 1850000,
    location: "Westlake Hills, Austin, TX",
    bedrooms: 4,
    bathrooms: 3.5,
    areaSqFt: 3640,
    propertyType: "Villa" as const,
    status: "Available" as const,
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
    propertyType: "Villa" as const,
    status: "Available" as const,
    featured: true,
    images: [
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80",
    ],
    description:
      "Full-floor luxury residence offering unobstructed Golden Gate Bridge and bay vistas. Includes private key-locked elevator access, wide-plank European white oak floors, radiant heated baths, a wrap-around terrace, and two dedicated EV garage stalls.",
  },
  {
    id: "prop_cobble_hill_townhouse",
    title: "Historic Cobble Hill Brick Townhouse",
    price: 3425000,
    location: "Cobble Hill, Brooklyn, NY",
    bedrooms: 5,
    bathrooms: 4,
    areaSqFt: 4120,
    propertyType: "Sale" as const,
    status: "Available" as const,
    featured: true,
    images: [
      "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600573472591-ee6b68d14c68?auto=format&fit=crop&w=1200&q=80",
    ],
    description:
      "Meticulously restored 1890s four-story brownstone blending preserved crown moldings and marble mantels with a contemporary steel-and-glass garden extension. Boasts a landscaped south-facing bluestone patio and custom wine cellar.",
  },
];

const globalForDb = globalThis as unknown as {
  __aadhiDbInitPromise?: Promise<void>;
};

async function initDatabase(): Promise<void> {
  try {
    mkdirSync(path.join(process.cwd(), "prisma"), { recursive: true });
    const dbUrl = process.env.DATABASE_URL?.trim() || "";
    if (dbUrl.startsWith("file:")) {
      const rawPath = dbUrl.slice(5).split("?")[0];
      if (rawPath && rawPath !== ":memory:") {
        const resolved = path.isAbsolute(rawPath)
          ? rawPath
          : path.resolve(process.cwd(), "prisma", rawPath);
        mkdirSync(path.dirname(resolved), { recursive: true });
      }
    }
  } catch {
    // Ignore if directory already exists or is read-only
  }

  for (const sql of SCHEMA_STATEMENTS) {
    await prisma.$executeRawUnsafe(sql);
  }

  // Idempotently add site/plot layout columns on existing SQLite databases
  const propertyColumns = await prisma.$queryRawUnsafe<Array<{ name: string }>>(
    `PRAGMA table_info("Property")`
  );
  const columnNames = new Set(propertyColumns.map((col) => col.name));
  if (!columnNames.has("plotTypes")) {
    await prisma.$executeRawUnsafe(
      `ALTER TABLE "Property" ADD COLUMN "plotTypes" TEXT NOT NULL DEFAULT ''`
    );
  }
  if (!columnNames.has("totalAcres")) {
    await prisma.$executeRawUnsafe(
      `ALTER TABLE "Property" ADD COLUMN "totalAcres" TEXT NOT NULL DEFAULT ''`
    );
  }
  if (!columnNames.has("totalPlots")) {
    await prisma.$executeRawUnsafe(
      `ALTER TABLE "Property" ADD COLUMN "totalPlots" TEXT NOT NULL DEFAULT ''`
    );
  }
  if (!columnNames.has("propertyCode")) {
    await prisma.$executeRawUnsafe(
      `ALTER TABLE "Property" ADD COLUMN "propertyCode" TEXT NOT NULL DEFAULT ''`
    );
  }

  const count = await prisma.property.count();
  if (count === 0) {
    for (const item of STARTER_PROPERTIES) {
      await prisma.property.upsert({
        where: { id: item.id },
        update: {},
        create: item,
      });
    }
  }
}

export async function ensureDatabaseReady(): Promise<void> {
  if (!globalForDb.__aadhiDbInitPromise) {
    globalForDb.__aadhiDbInitPromise = initDatabase().catch((err) => {
      globalForDb.__aadhiDbInitPromise = undefined;
      throw err;
    });
  }
  return globalForDb.__aadhiDbInitPromise;
}
