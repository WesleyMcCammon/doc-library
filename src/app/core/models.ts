export type DocFormat = 'PDF' | 'DOCX' | 'XLSX' | 'PPTX';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  color: string; // hex accent used for covers & chips
}

export interface LibraryDocument {
  id: string;
  title: string;
  summary: string;
  categoryId: string;
  price: number;
  format: DocFormat;
  pages: number;
  author: string;
  publishedAt: string; // ISO date
  rating: number; // 0-5
  reviews: number;
  tags: string[];
  featured: boolean;
  active: boolean;
}

export interface Promotion {
  id: string;
  categoryId: string;
  headline: string;
  subheadline: string;
  ctaText: string;
  badge?: string;
  theme: 'ink' | 'accent' | 'paper';
  active: boolean;
  order: number;
}

export interface CartItem {
  documentId: string;
  addedAt: string;
}

export interface Order {
  id: string;
  email: string;
  name: string;
  items: { documentId: string; title: string; price: number }[];
  total: number;
  placedAt: string;
}

export type SortOption = 'relevance' | 'newest' | 'price-asc' | 'price-desc' | 'rating';

/** How-to / walkthrough video. `url` may be a YouTube or Vimeo link, or a direct .mp4/.webm file. */
export interface Video {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  url: string;
  duration: string; // display length, e.g. "4:32"
  documentId?: string; // optional product this video walks through
  publishedAt: string; // ISO date
  active: boolean;
}
