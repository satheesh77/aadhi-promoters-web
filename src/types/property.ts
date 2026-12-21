export type PropertyType = "Sale" | "Villa";
export type PropertyStatus = "Available" | "Sold";

export interface PropertySpecItem {
  label: string;
  value: string;
}

export interface PropertyReviewItem {
  author: string;
  rating: number;
  comment: string;
  date: string;
}

export interface PropertyFaqItem {
  question: string;
  answer: string;
}

export interface PropertyDTO {
  id: string;
  propertyCode: string;
  slug: string | null;
  title: string;
  h1Heading: string;
  h2Heading: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  category: string;
  price: number;
  location: string;
  bedrooms: number;
  bathrooms: number;
  areaSqFt: number;
  plotTypes: string;
  totalAcres: string;
  totalPlots: string;
  propertyType: PropertyType;
  status: PropertyStatus;
  featured: boolean;
  images: string[];
  description: string;
  specifications: PropertySpecItem[];
  requirements: string[];
  googleRating: number;
  googleReviewCount: number;
  googleReviews: PropertyReviewItem[];
  videoUrls: string[];
  faqs: PropertyFaqItem[];
  createdAt: string;
  updatedAt: string;
}

export interface PropertyFilterParams {
  propertyType?: PropertyType | "All";
  status?: PropertyStatus | "All";
  featuredOnly?: boolean;
  query?: string;
}
