import { Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CatalogService } from '../core/catalog.service';
import { DocFormat, SortOption } from '../core/models';
import { DocCard } from '../shared/doc-card';

const FORMATS: DocFormat[] = ['PDF', 'DOCX', 'XLSX', 'PPTX'];
const PAGE_SIZE = 24;

@Component({
  selector: 'app-catalog',
  imports: [FormsModule, RouterLink, DocCard],
  template: `
    <div class="page-head">
      <nav class="crumbs"><a routerLink="/">Home</a> / @if (category()) { <a routerLink="/catalog">All documents</a> / <span>{{ category()!.name }}</span> } @else { <span>All documents</span> }</nav>
      <h1>{{ category()?.name ?? (q() ? 'Search results' : 'All documents') }}</h1>
      @if (category()) { <p class="lede">{{ category()!.description }}</p> }
    </div>

    <div class="catalog">
      <aside class="filters" [class.open]="filtersOpen()">
        <div class="filters__head">
          <h3>Filters</h3>
          <button type="button" class="btn btn--ghost btn--sm only-mobile" (click)="filtersOpen.set(false)">Done</button>
        </div>

        <h4>Category</h4>
        <ul class="filter-list">
          <li><a routerLink="/catalog" [queryParams]="baseParams()" [class.active]="!category()">All categories</a></li>
          @for (c of catalog.categories(); track c.id) {
            <li>
              <a [routerLink]="['/category', c.slug]" [queryParams]="baseParams()" [class.active]="category()?.id === c.id">
                <span class="swatch" [style.background]="c.color"></span>{{ c.name }}
                <span class="muted">{{ catalog.categoryCounts().get(c.id) ?? 0 }}</span>
              </a>
            </li>
          }
        </ul>

        <h4>Format</h4>
        @for (f of formats; track f) {
          <label class="check">
            <input type="checkbox" [checked]="selectedFormats().includes(f)" (change)="toggleFormat(f)" /> {{ f }}
          </label>
        }

        <h4>Max price <span class="muted">{{ maxPriceValue() >= 50 ? 'Any' : '$' + maxPriceValue() }}</span></h4>
        <input type="range" min="5" max="50" step="5" [ngModel]="maxPriceValue()" (ngModelChange)="setParam('max', $event >= 50 ? null : $event)" aria-label="Maximum price" />

        @if (hasFilters()) {
          <button type="button" class="btn btn--ghost btn--sm btn--block" (click)="clearFilters()">Clear filters</button>
        }
      </aside>

      <div class="results">
        <div class="toolbar">
          <form class="search search--inline" (ngSubmit)="setParam('q', searchText() || null)" role="search">
            <input type="search" name="q" [ngModel]="q() ?? ''" (ngModelChange)="searchText.set($event)" placeholder="Search {{ category()?.name ?? 'all documents' }}…" aria-label="Search" />
            <button class="btn btn--sm" type="submit">Search</button>
          </form>
          <button type="button" class="btn btn--ghost btn--sm only-mobile" (click)="filtersOpen.set(true)">Filters @if (activeFilterCount()) { ({{ activeFilterCount() }}) }</button>
          <label class="sort">
            <span class="muted">Sort</span>
            <select [ngModel]="sortValue()" (ngModelChange)="setParam('sort', $event === 'relevance' ? null : $event)">
              <option value="relevance">Relevance</option>
              <option value="newest">Newest</option>
              <option value="rating">Top rated</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
          </label>
        </div>

        <p class="result-count">
          {{ results().length }} {{ results().length === 1 ? 'document' : 'documents' }}
          @if (q()) { for “<strong>{{ q() }}</strong>” <a class="link" (click)="setParam('q', null)">clear</a> }
        </p>

        @if (results().length) {
          <div class="grid">
            @for (d of visible(); track d.id) { <app-doc-card [doc]="d" /> }
          </div>
          @if (visible().length < results().length) {
            <div class="center"><button type="button" class="btn btn--ghost" (click)="limit.set(limit() + pageSize)">Load more ({{ results().length - visible().length }} remaining)</button></div>
          }
        } @else {
          <div class="empty">
            <h3>No documents match</h3>
            <p>Try a different search term or remove some filters.</p>
            <button type="button" class="btn" (click)="clearFilters(true)">Reset search</button>
          </div>
        }
      </div>
    </div>
  `,
})
export class Catalog {
  protected readonly catalog = inject(CatalogService);
  private readonly router = inject(Router);

  // Bound from the route (withComponentInputBinding)
  readonly slug = input<string>();
  readonly q = input<string>();
  readonly sort = input<string>();
  readonly format = input<string>();
  readonly max = input<string>();

  protected readonly formats = FORMATS;
  protected readonly pageSize = PAGE_SIZE;
  protected readonly filtersOpen = signal(false);
  protected readonly searchText = signal('');
  protected readonly limit = signal(PAGE_SIZE);

  protected readonly category = computed(() => (this.slug() ? this.catalog.getCategoryBySlug(this.slug()!) : undefined));
  protected readonly selectedFormats = computed(() => (this.format() ? (this.format()!.split(',') as DocFormat[]) : []));
  protected readonly maxPriceValue = computed(() => (this.max() ? Number(this.max()) : 50));
  protected readonly sortValue = computed(() => (this.sort() as SortOption) || 'relevance');

  protected readonly results = computed(() =>
    this.catalog.search({
      query: this.q(),
      categoryId: this.category()?.id,
      formats: this.selectedFormats(),
      maxPrice: this.max() ? Number(this.max()) : undefined,
      sort: this.sortValue(),
    }),
  );
  protected readonly visible = computed(() => this.results().slice(0, this.limit()));

  protected readonly activeFilterCount = computed(() => this.selectedFormats().length + (this.max() ? 1 : 0));
  protected readonly hasFilters = computed(() => this.activeFilterCount() > 0);

  /** Query params preserved when switching category. */
  protected readonly baseParams = computed(() => ({ q: this.q() ?? null, sort: this.sort() ?? null, format: this.format() ?? null, max: this.max() ?? null }));

  protected setParam(key: string, value: string | number | null) {
    this.limit.set(PAGE_SIZE);
    this.router.navigate([], { queryParams: { [key]: value === '' ? null : value }, queryParamsHandling: 'merge', replaceUrl: key !== 'q' });
  }

  protected toggleFormat(f: DocFormat) {
    const cur = this.selectedFormats();
    const next = cur.includes(f) ? cur.filter(x => x !== f) : [...cur, f];
    this.setParam('format', next.length ? next.join(',') : null);
  }

  protected clearFilters(all = false) {
    const queryParams: Record<string, null> = { format: null, max: null };
    if (all) Object.assign(queryParams, { q: null, sort: null });
    this.router.navigate(all ? ['/catalog'] : [], { queryParams, queryParamsHandling: 'merge' });
  }
}
