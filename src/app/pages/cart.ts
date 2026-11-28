import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../core/cart.service';
import { CatalogService } from '../core/catalog.service';
import { DocCover } from '../shared/doc-cover';

@Component({
  selector: 'app-cart',
  imports: [RouterLink, CurrencyPipe, DocCover],
  template: `
    <div class="page-head"><h1>Your cart</h1></div>

    @if (cart.count()) {
      <div class="cart">
        <ul class="cart__lines">
          @for (d of cart.lines(); track d.id) {
            <li class="line">
              <a class="line__cover" [routerLink]="['/document', d.id]"><app-doc-cover [doc]="d" /></a>
              <div class="line__info">
                <a [routerLink]="['/document', d.id]" class="line__title">{{ d.title }}</a>
                <span class="muted small">{{ catalog.getCategory(d.categoryId)?.name }} · {{ d.format }}</span>
                <button type="button" class="link link--danger small" (click)="cart.remove(d.id)">Remove</button>
              </div>
              <span class="price">{{ d.price | currency }}</span>
            </li>
          }
        </ul>

        <aside class="summary">
          <h3>Order summary</h3>
          <div class="summary__row"><span>Subtotal ({{ cart.count() }})</span><span>{{ cart.subtotal() | currency }}</span></div>
          @if (cart.discount()) {
            <div class="summary__row summary__row--save"><span>Bundle discount (10%)</span><span>−{{ cart.discount() | currency }}</span></div>
          } @else {
            <p class="hint">Add {{ 3 - cart.count() }} more {{ 3 - cart.count() === 1 ? 'document' : 'documents' }} to save 10%.</p>
          }
          <div class="summary__row summary__row--total"><span>Total</span><span>{{ cart.total() | currency }}</span></div>
          <a class="btn btn--block" routerLink="/checkout">Checkout</a>
          <a class="link small center-text" routerLink="/catalog">Continue shopping</a>
        </aside>
      </div>
    } @else {
      <div class="empty">
        <h3>Your cart is empty</h3>
        <p>Find templates, guides and models across {{ catalog.categories().length }} categories.</p>
        <a class="btn" routerLink="/catalog">Browse documents</a>
      </div>
    }
  `,
})
export class Cart {
  protected readonly cart = inject(CartService);
  protected readonly catalog = inject(CatalogService);
}
