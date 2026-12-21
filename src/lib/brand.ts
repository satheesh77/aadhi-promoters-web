export interface BrandColorToken {
  name: string;
  role: string;
  originalHex: string;
  optimizedHex: string;
  rationale: string;
}

export const BRAND_COLOR_TOKENS: BrandColorToken[] = [
  {
    name: "Deep Slate Navy",
    role: "Wordmark, Header Utility Bar & Headings",
    originalHex: "#2D256B",
    optimizedHex: "#0F2942",
    rationale:
      "Replaces invisible white wordmark on light headers and overly saturated indigo with an authoritative corporate navy (14.4:1 contrast on white).",
  },
  {
    name: "Cerulean Azure",
    role: "Primary CTA, Active Nav & Focus Accents",
    originalHex: "#0A84D0",
    optimizedHex: "#086FB3",
    rationale:
      "Refines the logo's central mountain peak blue into an accessible corporate real-estate blue aligned with G Square Housing's primary accent.",
  },
  {
    name: "Sunrise Amber",
    role: "Sun Rays, Featured Badges & Highlights",
    originalHex: "#E88D2A",
    optimizedHex: "#E58B24",
    rationale:
      "Balances the warm solar rays for crisp digital rendering while pairing harmoniously with Deep Slate Navy.",
  },
  {
    name: "Terracotta Crimson",
    role: "Arch Emblem & Sold / Alert Indicators",
    originalHex: "#D92027",
    optimizedHex: "#C9342B",
    rationale:
      "Softens raw primary red into an architectural terracotta crimson that reduces eye strain and elevates brand sophistication.",
  },
  {
    name: "Alabaster Surface",
    role: "Header Canvas & Clean UI Background",
    originalHex: "#FFFFFF",
    optimizedHex: "#F8FAFC",
    rationale:
      "Pure white sticky header (#FFFFFF) over soft cool-alabaster page surfaces (#F8FAFC) ensures maximum clarity and readability.",
  },
];

export interface HeaderNavItem {
  label: string;
  href: string;
  externalUrl: string;
  description?: string;
}

export const HEADER_NAV_ITEMS: HeaderNavItem[] = [
  {
    label: "Home",
    href: "/",
    externalUrl: "https://www.aadhipromotors.com/",
  },
  {
    label: "About Us",
    href: "/about",
    externalUrl: "https://www.aadhipromotors.com/about",
  },
  {
    label: "Properties",
    href: "/properties",
    externalUrl: "https://www.aadhipromotors.com/properties",
  },
  {
    label: "Blog",
    href: "/blog",
    externalUrl: "https://www.aadhipromotors.com/blog",
  },
  {
    label: "Contact Us",
    href: "/contact",
    externalUrl: "https://www.aadhipromotors.com/contact",
  },
];

export const BRAND_CONTACT = {
  company: "Aadhi Promotors",
  tagline: "DTCP & RERA Approved Plots, Villas & Homes",
  phone: "+91 85088 88088",
  secondaryPhone: "+91 85088 88688",
  email: "support@aadhipromotors.com",
  address:
    "9, Rajan Nagar, RS Puram–Thondamuthur Road, Vedapatti, Coimbatore, Tamil Nadu 641007",
  website: "https://www.aadhipromotors.com/",
};

export interface SocialLink {
  id: "instagram" | "facebook" | "youtube";
  label: string;
  href: string;
}

export const BRAND_SOCIALS: SocialLink[] = [
  {
    id: "instagram",
    label: "Instagram",
    href: "https://www.instagram.com/aadhipromoter/",
  },
  {
    id: "facebook",
    label: "Facebook",
    href: "https://www.facebook.com/p/AADHI-Promoters-Coimbatore-61569281502365",
  },
  {
    id: "youtube",
    label: "YouTube",
    href: "https://www.youtube.com/@aadhiPromoters",
  },
];
