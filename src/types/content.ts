import type { PropertyFaqItem } from "@/types/property";

export interface CustomerReviewVideoDTO {
  id: string;
  title: string;
  customerName: string;
  projectLocation: string;
  youtubeUrl: string;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BlogPostDTO {
  id: string;
  slug: string;
  title: string;
  h1Heading: string;
  h2Heading: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  category: string;
  excerpt: string;
  content: string;
  coverImage: string;
  youtubeUrl: string;
  readTime: string;
  published: boolean;
  faqs: PropertyFaqItem[];
  createdAt: string;
  updatedAt: string;
}
