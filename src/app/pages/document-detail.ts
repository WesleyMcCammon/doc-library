import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../core/cart.service';
import { CatalogService } from '../core/catalog.service';
import { DocCard } from '../shared/doc-card';
import { DocCover } from '../shared/doc-cover';
import { Stars } from '../shared/stars';
import { VideoCard } from '../shared/video';

@Component({
  selector: 'app-document-detail',
  imports: [RouterLink, CurrencyPipe, DatePipe, DocCover, DocCard, Stars, VideoCard],
  template: `
    @if (doc(); as d) {
      <nav class="crumbs"><a routerLink="/">Home</a> / <a [routerLink]="['/category', category()?.slug]">{{ category()?.name }}</a> / <span>{{ d.title }}</span></nav>

      <div class="detail">
        <div class="detail__cover"><app-doc-cover [doc]="d" size="lg" /></div>
        <div class="detail__info">
          <a class="chip" [routerLink]="['/category', category()?.slug]" [style.--c]="category()?.color">{{ category()?.name }}</a>
          <h1>{{ d.title }}</h1>
          <p class="muted">by {{ d.author }}</p>
          <app-stars [rating]="d.rating" [count]="d.reviews" />
          <p class="lede">{{ d.summary }}</p>

          <dl class="specs">
            <div><dt>Format</dt><dd>{{ d.format }}</dd></div>
            <div><dt>{{ d.format === 'XLSX' ? 'Sheets' : 'Pages' }}</dt><dd>{{ d.pages }}</dd></div>
            <div><dt>Published</dt><dd>{{ d.publishedAt | date: 'mediumDate' }}</dd></div>
            <div><dt>Licence</dt><dd>Single business</dd></div>
          </dl>

          <div class="tags">@for (t of d.tags; track t) { <a class="tag" routerLink="/catalog" [queryParams]="{ q: t }">#{{ t }}</a> }</div>

          <div class="buybox">
            <span class="price price--lg">{{ d.price | currency }}</span>
            @if (cart.has(d.id)) {
              <a class="btn" routerLink="/cart">View cart</a>
              <button class="btn btn--ghost" type="button" (click)="cart.remove(d.id)">Remove</button>
            } @else {
              <button class="btn" type="button" (click)="cart.add(d)">Add to cart</button>
              <button class="btn btn--ghost" type="button" (click)="buyNow()">Buy now</button>
            }
          </div>
          <p class="muted small">Instant download after checkout · Free updates for 12 months</p>
        </div>
      </div>

      @if (videos().length) {
        <section class="section">
          <div class="section__head"><h2>How to use it</h2><a routerLink="/videos" class="link">All videos →</a></div>
          <div class="video-grid">@for (v of videos(); track v.id) { <app-video-card [video]="v" /> }</div>
        </section>
      }

      @if (related().length) {
        <section class="section">
          <div class="section__head"><h2>More in {{ category()?.name }}</h2></div>
          <div class="grid">@for (r of related(); track r.id) { <app-doc-card [doc]="r" /> }</div>
        </section>
      }
    } @else {
      <div class="empty">
        <h2>Document not found</h2>
        <p>It may have been removed from the library.</p>
        <a class="btn" routerLink="/catalog">Browse documents</a>
      </div>
    }
  `,
})
export class DocumentDetail {
  private readonly catalog = inject(CatalogService);
  private readonly router = inject(Router);
  protected readonly cart = inject(CartService);

  readonly id = input.required<string>();
  protected readonly doc = computed(() => {
    const d = this.catalog.getDocument(this.id());
    return d?.active ? d : undefined;
  });
  protected readonly category = computed(() => (this.doc() ? this.catalog.getCategory(this.doc()!.categoryId) : undefined));
  protected readonly videos = computed(() => (this.doc() ? this.catalog.videosForDocument(this.doc()!.id) : []));
  protected readonly related = computed(() => (this.doc() ? this.catalog.related(this.doc()!) : []));

  protected buyNow() {
    this.cart.add(this.doc()!);
    this.router.navigate(['/checkout']);
  }
}
