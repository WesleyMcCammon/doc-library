import { CurrencyPipe } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../core/cart.service';
import { LibraryDocument } from '../core/models';
import { DocCover } from './doc-cover';
import { Stars } from './stars';

@Component({
  selector: 'app-doc-card',
  imports: [RouterLink, CurrencyPipe, DocCover, Stars],
  template: `
    <article class="card">
      <a class="card__link" [routerLink]="['/document', doc().id]" [attr.aria-label]="doc().title">
        <app-doc-cover [doc]="doc()" />
      </a>
      <div class="card__body">
        <a class="card__title" [routerLink]="['/document', doc().id]">{{ doc().title }}</a>
        <app-stars [rating]="doc().rating" [count]="doc().reviews" />
        <div class="card__foot">
          <span class="price">{{ doc().price | currency }}</span>
          <button
            type="button"
            class="btn btn--sm"
            [class.btn--ghost]="cart.has(doc().id)"
            (click)="cart.toggle(doc())"
            [attr.aria-pressed]="cart.has(doc().id)"
          >
            {{ cart.has(doc().id) ? 'In cart ✓' : 'Add to cart' }}
          </button>
        </div>
      </div>
    </article>
  `,
})
export class DocCard {
  protected readonly cart = inject(CartService);
  readonly doc = input.required<LibraryDocument>();
}
