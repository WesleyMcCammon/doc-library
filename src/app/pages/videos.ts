import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../core/catalog.service';
import { VideoCard } from '../shared/video';

@Component({
  selector: 'app-videos',
  imports: [RouterLink, VideoCard],
  template: `
    <div class="page-head">
      <nav class="crumbs"><a routerLink="/">Home</a> / <span>Videos</span></nav>
      <h1>Videos</h1>
      <p class="lede">Short walkthroughs showing how to fill in, customise and get the most from our documents.</p>
    </div>

    <div class="chips" role="list" aria-label="Filter videos by category">
      <a role="listitem" class="chip-btn" routerLink="/videos" [class.active]="!activeCategory()">All <span>{{ catalog.activeVideos().length }}</span></a>
      @for (c of categoriesWithVideos(); track c.cat.id) {
        <a role="listitem" class="chip-btn" routerLink="/videos" [queryParams]="{ category: c.cat.slug }" [class.active]="activeCategory()?.id === c.cat.id" [style.--c]="c.cat.color">
          <span class="swatch" [style.background]="c.cat.color"></span>{{ c.cat.name }} <span>{{ c.count }}</span>
        </a>
      }
    </div>

    @if (results().length) {
      <div class="video-grid">
        @for (v of results(); track v.id) { <app-video-card [video]="v" /> }
      </div>
    } @else {
      <div class="empty">
        <h3>No videos here yet</h3>
        <p>Check back soon, or browse all videos.</p>
        <a class="btn" routerLink="/videos">All videos</a>
      </div>
    }
  `,
})
export class Videos {
  protected readonly catalog = inject(CatalogService);
  /** ?category=<slug>, bound via withComponentInputBinding */
  readonly category = input<string>();

  protected readonly activeCategory = computed(() => (this.category() ? this.catalog.getCategoryBySlug(this.category()!) : undefined));

  protected readonly categoriesWithVideos = computed(() => {
    const counts = new Map<string, number>();
    for (const v of this.catalog.activeVideos()) counts.set(v.categoryId, (counts.get(v.categoryId) ?? 0) + 1);
    return this.catalog.categories().filter(c => counts.has(c.id)).map(cat => ({ cat, count: counts.get(cat.id)! }));
  });

  protected readonly results = computed(() => {
    const cat = this.activeCategory();
    return this.catalog.activeVideos().filter(v => !cat || v.categoryId === cat.id);
  });
}
