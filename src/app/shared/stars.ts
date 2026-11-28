import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-stars',
  template: `
    <span class="stars" [attr.aria-label]="rating() + ' out of 5 stars'">
      <span class="stars__track" aria-hidden="true">★★★★★<span class="stars__fill" [style.width.%]="pct()">★★★★★</span></span>
      <span class="stars__num">{{ rating().toFixed(1) }}@if (count() != null) { <span class="muted">({{ count() }})</span> }</span>
    </span>
  `,
})
export class Stars {
  readonly rating = input.required<number>();
  readonly count = input<number | null>(null);
  readonly pct = computed(() => (this.rating() / 5) * 100);
}
