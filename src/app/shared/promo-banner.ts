import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../core/catalog.service';
import { Promotion } from '../core/models';

/** Renders one promotion. Used on the home page and as a live preview in admin. */
@Component({
  selector: 'app-promo-banner',
  imports: [RouterLink],
  template: `
    @if (category(); as cat) {
      <div class="banner banner--{{ promo().theme }}" [style.--c]="cat.color">
        <div class="banner__text">
          @if (promo().badge) { <span class="banner__badge">{{ promo().badge }}</span> }
          <span class="banner__eyebrow">{{ cat.name }} · {{ count() }} documents</span>
          <h2 class="banner__headline">{{ promo().headline }}</h2>
          <p class="banner__sub">{{ promo().subheadline }}</p>
          @if (preview()) {
            <span class="btn btn--banner">{{ promo().ctaText }} →</span>
          } @else {
            <a class="btn btn--banner" [routerLink]="['/category', cat.slug]">{{ promo().ctaText }} →</a>
          }
        </div>
        <div class="banner__art" aria-hidden="true">
          <span class="sheet sheet--1"></span><span class="sheet sheet--2"></span><span class="sheet sheet--3"></span>
        </div>
      </div>
    }
  `,
})
export class PromoBanner {
  private readonly catalog = inject(CatalogService);
  readonly promo = input.required<Promotion>();
  readonly preview = input(false);
  readonly category = computed(() => this.catalog.getCategory(this.promo().categoryId));
  readonly count = computed(() => this.catalog.categoryCounts().get(this.promo().categoryId) ?? 0);
}
