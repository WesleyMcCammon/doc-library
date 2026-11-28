import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../core/catalog.service';
import { DocCard } from '../shared/doc-card';
import { PromoBanner } from '../shared/promo-banner';
import { VideoCard } from '../shared/video';

@Component({
  selector: 'app-home',
  imports: [RouterLink, DocCard, PromoBanner, VideoCard],
  template: `
    @if (banners().length) {
      <section class="carousel" (mouseenter)="paused.set(true)" (mouseleave)="paused.set(false)" aria-roledescription="carousel">
        <div class="carousel__track" [style.transform]="'translateX(-' + index() * 100 + '%)'">
          @for (p of banners(); track p.id; let i = $index) {
            <div class="carousel__slide" [attr.aria-hidden]="i !== index()">
              <app-promo-banner [promo]="p" />
            </div>
          }
        </div>
        @if (banners().length > 1) {
          <button class="carousel__nav carousel__nav--prev" type="button" (click)="go(-1)" aria-label="Previous banner">‹</button>
          <button class="carousel__nav carousel__nav--next" type="button" (click)="go(1)" aria-label="Next banner">›</button>
          <div class="carousel__dots">
            @for (p of banners(); track p.id; let i = $index) {
              <button type="button" [class.active]="i === index()" (click)="index.set(i)" [attr.aria-label]="'Show banner ' + (i + 1)"></button>
            }
          </div>
        }
      </section>
    }

    <section class="section">
      <div class="section__head">
        <h2>Browse by category</h2>
        <a routerLink="/catalog" class="link">View all documents →</a>
      </div>
      <div class="cat-grid">
        @for (c of catalog.categories(); track c.id) {
          <a class="cat-tile" [routerLink]="['/category', c.slug]" [style.--c]="c.color">
            <span class="cat-tile__mark">{{ c.name.charAt(0) }}</span>
            <span class="cat-tile__name">{{ c.name }}</span>
            <span class="cat-tile__count">{{ catalog.categoryCounts().get(c.id) ?? 0 }} docs</span>
          </a>
        }
      </div>
    </section>

    @if (catalog.featured().length) {
      <section class="section">
        <div class="section__head"><h2>Featured</h2></div>
        <div class="grid">
          @for (d of catalog.featured(); track d.id) { <app-doc-card [doc]="d" /> }
        </div>
      </section>
    }

    <section class="section">
      <div class="section__head">
        <h2>New arrivals</h2>
        <a routerLink="/catalog" [queryParams]="{ sort: 'newest' }" class="link">See more →</a>
      </div>
      <div class="grid">
        @for (d of catalog.newest(); track d.id) { <app-doc-card [doc]="d" /> }
      </div>
    </section>

    @if (catalog.activeVideos().length) {
      <section class="section">
        <div class="section__head">
          <h2>Watch &amp; learn</h2>
          <a routerLink="/videos" class="link">All videos →</a>
        </div>
        <div class="video-grid">
          @for (v of catalog.activeVideos().slice(0, 4); track v.id) { <app-video-card [video]="v" /> }
        </div>
      </section>
    }

    @for (strip of promotedStrips(); track strip.cat.id) {
      <section class="section">
        <div class="section__head">
          <h2><span class="swatch" [style.background]="strip.cat.color"></span>{{ strip.cat.name }}</h2>
          <a [routerLink]="['/category', strip.cat.slug]" class="link">Shop {{ strip.cat.name }} →</a>
        </div>
        <div class="grid">
          @for (d of strip.docs; track d.id) { <app-doc-card [doc]="d" /> }
        </div>
      </section>
    }
  `,
})
export class Home {
  protected readonly catalog = inject(CatalogService);
  protected readonly banners = this.catalog.homeBanners;
  protected readonly paused = signal(false);
  private readonly _index = signal(0);
  /** Clamp in case admin removed banners while the page is open. */
  protected readonly index = Object.assign(
    computed(() => Math.min(this._index(), Math.max(0, this.banners().length - 1))),
    { set: (i: number) => this._index.set(i) },
  );

  protected readonly promotedStrips = computed(() =>
    this.banners().map(p => ({ cat: this.catalog.getCategory(p.categoryId)!, docs: this.catalog.byCategory(p.categoryId, 4) })),
  );

  constructor() {
    const timer = setInterval(() => !this.paused() && this.go(1), 6000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  protected go(dir: number) {
    const n = this.banners().length;
    if (n) this._index.set((this.index() + dir + n) % n);
  }
}
