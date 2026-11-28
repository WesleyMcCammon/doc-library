import { DatePipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../core/catalog.service';
import { DocCard } from '../shared/doc-card';
import { VideoCard, VideoPlayer } from '../shared/video';

@Component({
  selector: 'app-video-detail',
  imports: [RouterLink, DatePipe, DocCard, VideoCard, VideoPlayer],
  template: `
    @if (video(); as v) {
      <nav class="crumbs"><a routerLink="/">Home</a> / <a routerLink="/videos">Videos</a> / <span>{{ v.title }}</span></nav>

      <div class="watch">
        <div class="watch__main">
          <app-video-player [video]="v" />
          <div class="watch__info">
            <a class="chip" routerLink="/videos" [queryParams]="{ category: category()?.slug }" [style.--c]="category()?.color">{{ category()?.name }}</a>
            <h1>{{ v.title }}</h1>
            <p class="muted">{{ v.duration }} · {{ v.publishedAt | date: 'mediumDate' }}</p>
            <p class="lede">{{ v.description }}</p>
          </div>
        </div>

        @if (doc(); as d) {
          <aside class="watch__aside">
            <span class="admin__label">Used in this video</span>
            <app-doc-card [doc]="d" />
          </aside>
        }
      </div>

      @if (more().length) {
        <section class="section">
          <div class="section__head">
            <h2>More videos</h2>
            <a routerLink="/videos" class="link">All videos →</a>
          </div>
          <div class="video-grid">@for (m of more(); track m.id) { <app-video-card [video]="m" /> }</div>
        </section>
      }
    } @else {
      <div class="empty">
        <h2>Video not found</h2>
        <p>It may have been removed.</p>
        <a class="btn" routerLink="/videos">Browse videos</a>
      </div>
    }
  `,
})
export class VideoDetail {
  private readonly catalog = inject(CatalogService);
  readonly id = input.required<string>();

  protected readonly video = computed(() => this.catalog.activeVideos().find(v => v.id === this.id()));
  protected readonly category = computed(() => (this.video() ? this.catalog.getCategory(this.video()!.categoryId) : undefined));
  protected readonly doc = computed(() => {
    const id = this.video()?.documentId;
    const d = id ? this.catalog.getDocument(id) : undefined;
    return d?.active ? d : undefined;
  });
  /** Same category first, then the newest of the rest. */
  protected readonly more = computed(() => {
    const v = this.video();
    if (!v) return [];
    const others = this.catalog.activeVideos().filter(x => x.id !== v.id);
    return [...others.filter(x => x.categoryId === v.categoryId), ...others.filter(x => x.categoryId !== v.categoryId)].slice(0, 4);
  });
}
