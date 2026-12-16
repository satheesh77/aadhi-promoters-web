import type { BlogPost, CustomerReviewVideo } from "@prisma/client";
import { ensureDatabaseReady } from "@/lib/ensure-db";
import { prisma } from "@/lib/prisma";
import { parseFaqs } from "@/lib/properties";
import type { BlogPostDTO, CustomerReviewVideoDTO } from "@/types/content";

export const INITIAL_BLOG_POSTS = [
  {
    slug: "dtcp-rera-verification-checklist-plots",
    title: "DTCP & RERA Approval Checklist Before Buying Residential Plots",
    h1Heading: "DTCP & RERA Approval Checklist for Residential Plots",
    h2Heading: "Verify Patta, Chitta, Layout Sanction & Encumbrance Certificates",
    seoTitle: "DTCP & RERA Plot Verification Checklist | Aadhi Promoters",
    seoDescription:
      "Complete legal checklist before buying DTCP & RERA approved residential plots in Coimbatore and Tamil Nadu.",
    seoKeywords: "DTCP plots, RERA checklist, Coimbatore residential plots, patta chitta",
    category: "Plots & Land",
    excerpt:
      "A step-by-step guide to verifying patta, chitta, encumbrance certificates, and layout sanctions in Tamil Nadu before signing an agreement.",
    content:
      "Buying a residential plot is one of the smartest long-term investments, provided every legal document is verified upfront.\n\n1. Check DTCP & RERA Layout Approval: Always verify the official DTCP layout approval number and TNRERA registration on the government portal before paying a booking advance.\n\n2. Inspect Encumbrance Certificate (EC): Request at least 30 years of EC history to confirm there are zero pending mortgages, court attachments, or third-party claims.\n\n3. Verify Patta, Chitta & FMB Sketch: Ensure the seller's name matches the revenue records and the boundary measurements in the Field Measurement Book (FMB) align with physical plot stones.\n\n4. Road Width & Gift Deed: Confirm internal blacktop roads (30 ft / 40 ft) and open-space reservations (OSR) have been handed over cleanly via registered gift deed to the local body.",
    coverImage:
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80",
    youtubeUrl: "",
    readTime: "5 min read",
    published: true,
    faqs: [
      {
        question: "Why is DTCP and RERA approval important for plots?",
        answer:
          "DTCP and RERA approvals guarantee planned road widths, drainage, OSR parks, clear title flow, and smooth nationalized bank loan eligibility.",
      },
      {
        question: "Can I get a bank loan for a DTCP-approved plot?",
        answer:
          "Yes, leading banks such as SBI, HDFC, and ICICI offer up to 75–80% plot loans for DTCP and RERA-approved layouts.",
      },
    ],
  },
  {
    slug: "coimbatore-real-estate-growth-corridors",
    title: "Top Emerging Real Estate Corridors in Coimbatore for 2026–2030",
    h1Heading: "Top Real Estate Growth Corridors in Coimbatore",
    h2Heading: "Where Villas, Gated Plots & Commercial Land Are Appreciating Fastest",
    seoTitle: "Best Places to Buy Plots & Villas in Coimbatore | Aadhi Promoters",
    seoDescription:
      "Explore high-appreciation corridors around Vedapatti, RS Puram–Thondamuthur Road, Saravanampatti, and Avinashi Road.",
    seoKeywords: "Coimbatore real estate, Vedapatti plots, Thondamuthur villas",
    category: "Market Insights",
    excerpt:
      "Why RS Puram–Thondamuthur Road, Vedapatti, Saravanampatti, and Avinashi corridor continue to deliver strong long-term appreciation.",
    content:
      "Coimbatore's residential and investment demand continues to expand steadily due to clean livability, educational institutions, and growing IT and industrial hubs.\n\nVedapatti & Thondamuthur Corridor: Proximity to RS Puram, lush Western Ghats views, and peaceful gated layouts make this belt ideal for families building custom villas.\n\nSaravanampatti & Kalapatti: Driven by IT parks and colleges, demand for ready apartments and rental-yielding residences remains consistently strong.\n\nPollachi & Avinashi Highways: Wide road connectivity and upcoming infrastructure upgrades position highway-facing commercial plots and plotted developments for steady capital growth.",
    coverImage:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
    youtubeUrl: "",
    readTime: "6 min read",
    published: true,
    faqs: [],
  },
  {
    slug: "ready-villa-vs-custom-home-on-plot",
    title: "Ready-to-Move Villa vs. Custom Home on an Approved Plot",
    h1Heading: "Ready Villa vs. Building on a DTCP Approved Plot",
    h2Heading: "Comparing Budget, Customization & Long-Term Appreciation",
    seoTitle: "Villa vs Approved Plot Investment Guide | Aadhi Promoters",
    seoDescription:
      "Compare ready-to-move luxury villas and building your custom dream home on a DTCP approved residential plot.",
    seoKeywords: "ready villa Coimbatore, buy plot and build, residential plots",
    category: "Villas & Homes",
    excerpt:
      "Compare capital appreciation, financing options, maintenance costs, and customization freedom when choosing your next family home.",
    content:
      "Deciding between a turnkey villa and buying a plot to construct later comes down to timeline, budget flexibility, and lifestyle goals.\n\nReady-to-Move Villas offer immediate possession, predictable turnkey pricing, gated community security, and hassle-free interior handover.\n\nApproved Residential Plots let you start with a lower initial capital outlay, choose your own floor plan and Vastu orientation, and capture land appreciation over time.",
    coverImage:
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80",
    youtubeUrl: "",
    readTime: "4 min read",
    published: true,
    faqs: [],
  },
  {
    slug: "agricultural-farmland-investing-guide",
    title: "What to Check When Investing in Agricultural & Farm Lands",
    h1Heading: "Complete Guide to Buying Agricultural & Farm Land",
    h2Heading: "Soil Quality, Water Table, Access Roads & Patta Clarity",
    seoTitle: "Agricultural & Farm Land Buying Guide | Aadhi Promoters",
    seoDescription:
      "Key checks for soil fertility, water availability, road access, and clear documentation when buying farmland.",
    seoKeywords: "agricultural land, farm land Coimbatore, farm house investment",
    category: "Agricultural & Farm Land",
    excerpt:
      "Essential soil, water-table, road-access, and zoning rules every farmland buyer should review before closing a rural estate deal.",
    content:
      "Farmhouses and managed agricultural estates offer both peaceful weekend retreats and sustainable long-term land value.\n\nBefore finalizing agricultural or farm land, always verify clear patta/chitta ownership, legal access road width from the panchayat or main road, borewell/open-well water yield, and electricity connection feasibility.",
    coverImage:
      "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1200&q=80",
    youtubeUrl: "",
    readTime: "5 min read",
    published: true,
    faqs: [],
  },
];

export function serializeVideo(v: CustomerReviewVideo): CustomerReviewVideoDTO {
  return {
    ...v,
    createdAt: v.createdAt.toISOString(),
    updatedAt: v.updatedAt.toISOString(),
  };
}

export function serializeBlogPost(post: BlogPost): BlogPostDTO {
  return {
    ...post,
    faqs: parseFaqs(post.faqs),
    createdAt: post.createdAt.toISOString(),
    updatedAt: post.updatedAt.toISOString(),
  };
}

export async function getCustomerReviewVideos(): Promise<
  CustomerReviewVideoDTO[]
> {
  try {
    await ensureDatabaseReady();
    const rows = await prisma.customerReviewVideo.findMany({
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    });
    return rows.map(serializeVideo);
  } catch {
    return [];
  }
}

export async function ensureInitialBlogs() {
  await ensureDatabaseReady();
  const count = await prisma.blogPost.count();
  if (count > 0) return;

  for (const post of INITIAL_BLOG_POSTS) {
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: {},
      create: {
        slug: post.slug,
        title: post.title,
        h1Heading: post.h1Heading,
        h2Heading: post.h2Heading,
        seoTitle: post.seoTitle,
        seoDescription: post.seoDescription,
        seoKeywords: post.seoKeywords,
        category: post.category,
        excerpt: post.excerpt,
        content: post.content,
        coverImage: post.coverImage,
        youtubeUrl: post.youtubeUrl,
        readTime: post.readTime,
        published: post.published,
        faqs: post.faqs as unknown as object[],
      },
    });
  }
}

export async function getBlogPosts(
  publishedOnly = true
): Promise<BlogPostDTO[]> {
  await ensureInitialBlogs();
  const rows = await prisma.blogPost.findMany({
    where: publishedOnly ? { published: true } : undefined,
    orderBy: { createdAt: "desc" },
  });
  return rows.map(serializeBlogPost);
}

export async function getBlogPostBySlug(
  slug: string
): Promise<BlogPostDTO | null> {
  await ensureInitialBlogs();
  const row = await prisma.blogPost.findFirst({
    where: {
      OR: [{ slug }, { id: slug }],
    },
  });
  return row ? serializeBlogPost(row) : null;
}
