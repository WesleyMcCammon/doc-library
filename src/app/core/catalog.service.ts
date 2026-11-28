import { Injectable, computed, effect, signal } from '@angular/core';
import { Category, DocFormat, LibraryDocument, Promotion, SortOption, Video } from './models';
import { SEED_CATEGORIES, SEED_PROMOTIONS, SEED_VIDEOS, buildSeedDocuments } from './seed-data';
import { clearAll, load, save } from './storage';

export interface SearchCriteria {
  query?: string;
  categoryId?: string;
  formats?: DocFormat[];
  maxPrice?: number;
  sort?: SortOption;
}

/**
 * Single source of truth for documents, categories and home-page promotions.
 * Swap the load/save calls for HttpClient calls to back this with a real API.
 */
@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly _documents = signal<LibraryDocument[]>(load('documents', buildSeedDocuments()));
  private readonly _categories = signal<Category[]>(load('categories', SEED_CATEGORIES));
  private readonly _promotions = signal<Promotion[]>(load('promotions', SEED_PROMOTIONS));
  private readonly _videos = signal<Video[]>(load('videos', SEED_VIDEOS));

  readonly documents = this._documents.asReadonly();
  readonly categories = this._categories.asReadonly();
  readonly promotions = this._promotions.asReadonly();
  readonly videos = this._videos.asReadonly();

  /** Storefront only sees active documents. */
  readonly activeDocuments = computed(() => this._documents().filter(d => d.active));

  readonly categoryMap = computed(() => new Map(this._categories().map(c => [c.id, c])));

  readonly categoryCounts = computed(() => {
    const counts = new Map<string, number>();
    for (const d of this.activeDocuments()) counts.set(d.categoryId, (counts.get(d.categoryId) ?? 0) + 1);
    return counts;
  });

  /** Active promotions in display order, dropping any whose category was deleted. */
  readonly homeBanners = computed(() =>
    this._promotions()
      .filter(p => p.active && this.categoryMap().has(p.categoryId))
      .sort((a, b) => a.order - b.order),
  );

  readonly featured = computed(() => this.activeDocuments().filter(d => d.featured).slice(0, 8));

  readonly newest = computed(() =>
    [...this.activeDocuments()].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, 8),
  );

  /** Storefront videos, newest first, dropping any whose category was deleted. */
  readonly activeVideos = computed(() =>
    this._videos()
      .filter(v => v.active && this.categoryMap().has(v.categoryId))
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
  );

  constructor() {
    effect(() => save('documents', this._documents()));
    effect(() => save('categories', this._categories()));
    effect(() => save('promotions', this._promotions()));
    effect(() => save('videos', this._videos()));
  }

  // ---------- Queries ----------
  getDocument(id: string) {
    return this._documents().find(d => d.id === id);
  }

  getCategory(id: string) {
    return this.categoryMap().get(id);
  }

  getCategoryBySlug(slug: string) {
    return this._categories().find(c => c.slug === slug);
  }

  byCategory(categoryId: string, limit = 8) {
    return this.activeDocuments().filter(d => d.categoryId === categoryId).slice(0, limit);
  }

  related(doc: LibraryDocument, limit = 4) {
    return this.activeDocuments().filter(d => d.categoryId === doc.categoryId && d.id !== doc.id).slice(0, limit);
  }

  getVideo(id: string) {
    return this._videos().find(v => v.id === id);
  }

  /** Live videos that walk through a given document. */
  videosForDocument(documentId: string) {
    return this.activeVideos().filter(v => v.documentId === documentId);
  }

  search(c: SearchCriteria): LibraryDocument[] {
    const terms = (c.query ?? '').toLowerCase().split(/\s+/).filter(Boolean);
    const cats = this.categoryMap();

    const scored = this.activeDocuments()
      .filter(d => !c.categoryId || d.categoryId === c.categoryId)
      .filter(d => !c.formats?.length || c.formats.includes(d.format))
      .filter(d => c.maxPrice == null || d.price <= c.maxPrice)
      .map(d => {
        if (!terms.length) return { d, score: 0 };
        const title = d.title.toLowerCase();
        const hay = [d.summary, d.author, d.tags.join(' '), cats.get(d.categoryId)?.name ?? '', d.format].join(' ').toLowerCase();
        let score = 0;
        for (const t of terms) {
          if (title.includes(t)) score += 3;
          else if (hay.includes(t)) score += 1;
          else return { d, score: -1 }; // every term must match somewhere
        }
        return { d, score };
      })
      .filter(x => x.score >= 0);

    switch (c.sort) {
      case 'newest': scored.sort((a, b) => b.d.publishedAt.localeCompare(a.d.publishedAt)); break;
      case 'price-asc': scored.sort((a, b) => a.d.price - b.d.price); break;
      case 'price-desc': scored.sort((a, b) => b.d.price - a.d.price); break;
      case 'rating': scored.sort((a, b) => b.d.rating - a.d.rating); break;
      default: if (terms.length) scored.sort((a, b) => b.score - a.score);
    }
    return scored.map(x => x.d);
  }

  // ---------- Admin: documents ----------
  saveDocument(doc: LibraryDocument) {
    this._documents.update(list => {
      const idx = list.findIndex(d => d.id === doc.id);
      return idx >= 0 ? list.map(d => (d.id === doc.id ? doc : d)) : [doc, ...list];
    });
  }

  deleteDocument(id: string) {
    this._documents.update(list => list.filter(d => d.id !== id));
  }

  nextDocumentId() {
    const max = this._documents().reduce((m, d) => Math.max(m, Number(d.id.replace(/\D/g, '')) || 0), 0);
    return `doc-${String(max + 1).padStart(3, '0')}`;
  }

  // ---------- Admin: categories ----------
  saveCategory(cat: Category) {
    this._categories.update(list => {
      const idx = list.findIndex(c => c.id === cat.id);
      return idx >= 0 ? list.map(c => (c.id === cat.id ? cat : c)) : [...list, cat];
    });
  }

  deleteCategory(id: string): boolean {
    if (this._documents().some(d => d.categoryId === id) || this._videos().some(v => v.categoryId === id)) return false;
    this._categories.update(list => list.filter(c => c.id !== id));
    this._promotions.update(list => list.filter(p => p.categoryId !== id));
    return true;
  }

  // ---------- Admin: videos ----------
  saveVideo(v: Video) {
    this._videos.update(list => {
      const idx = list.findIndex(x => x.id === v.id);
      return idx >= 0 ? list.map(x => (x.id === v.id ? v : x)) : [v, ...list];
    });
  }

  deleteVideo(id: string) {
    this._videos.update(list => list.filter(v => v.id !== id));
  }

  nextVideoId() {
    const max = this._videos().reduce((m, v) => Math.max(m, Number(v.id.replace(/\D/g, '')) || 0), 0);
    return `vid-${String(max + 1).padStart(3, '0')}`;
  }

  // ---------- Admin: promotions ----------
  savePromotion(p: Promotion) {
    this._promotions.update(list => {
      const idx = list.findIndex(x => x.id === p.id);
      return idx >= 0 ? list.map(x => (x.id === p.id ? p : x)) : [...list, { ...p, order: list.length + 1 }];
    });
  }

  deletePromotion(id: string) {
    this._promotions.update(list => list.filter(p => p.id !== id).map((p, i) => ({ ...p, order: i + 1 })));
  }

  movePromotion(id: string, dir: -1 | 1) {
    this._promotions.update(list => {
      const sorted = [...list].sort((a, b) => a.order - b.order);
      const i = sorted.findIndex(p => p.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= sorted.length) return list;
      [sorted[i], sorted[j]] = [sorted[j], sorted[i]];
      return sorted.map((p, k) => ({ ...p, order: k + 1 }));
    });
  }

  resetDemoData() {
    clearAll();
    this._documents.set(buildSeedDocuments());
    this._categories.set(SEED_CATEGORIES);
    this._promotions.set(SEED_PROMOTIONS);
    this._videos.set(SEED_VIDEOS);
  }
}
