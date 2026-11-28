import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CartService } from '../core/cart.service';
import { Order } from '../core/models';

/**
 * Mock checkout. No payment details are collected; wire a provider such as
 * Stripe Checkout into placeOrder() for production.
 */
@Component({
  selector: 'app-checkout',
  imports: [ReactiveFormsModule, RouterLink, CurrencyPipe],
  template: `
    @if (order(); as o) {
      <div class="confirm">
        <div class="confirm__mark">✓</div>
        <h1>Thanks, {{ o.name.split(' ')[0] }}!</h1>
        <p class="lede">Order <strong>{{ o.id }}</strong> is confirmed. Download links would be sent to {{ o.email }}.</p>
        <ul class="confirm__list">
          @for (i of o.items; track i.documentId) {
            <li><a [routerLink]="['/document', i.documentId]">{{ i.title }}</a><span>{{ i.price | currency }}</span></li>
          }
          <li class="confirm__total"><span>Total paid</span><span>{{ o.total | currency }}</span></li>
        </ul>
        <a class="btn" routerLink="/catalog">Keep browsing</a>
      </div>
    } @else if (cart.count()) {
      <div class="page-head"><h1>Checkout</h1></div>
      <div class="cart">
        <form class="panel form" [formGroup]="form" (ngSubmit)="submit()">
          <h3>Your details</h3>
          <label class="field">
            <span>Full name</span>
            <input formControlName="name" autocomplete="name" />
            @if (form.controls.name.touched && form.controls.name.invalid) { <small class="error">Name is required</small> }
          </label>
          <label class="field">
            <span>Email for download links</span>
            <input type="email" formControlName="email" autocomplete="email" />
            @if (form.controls.email.touched && form.controls.email.invalid) { <small class="error">Enter a valid email</small> }
          </label>
          <label class="check"><input type="checkbox" formControlName="agree" /> I agree to the single-business licence terms</label>
          <div class="notice">Demo store — no payment is taken.</div>
          <button class="btn btn--block" type="submit" [disabled]="form.invalid">Place order · {{ cart.total() | currency }}</button>
        </form>

        <aside class="summary">
          <h3>{{ cart.count() }} {{ cart.count() === 1 ? 'item' : 'items' }}</h3>
          @for (d of cart.lines(); track d.id) {
            <div class="summary__row"><span class="truncate">{{ d.title }}</span><span>{{ d.price | currency }}</span></div>
          }
          @if (cart.discount()) {
            <div class="summary__row summary__row--save"><span>Bundle discount</span><span>−{{ cart.discount() | currency }}</span></div>
          }
          <div class="summary__row summary__row--total"><span>Total</span><span>{{ cart.total() | currency }}</span></div>
          <a class="link small" routerLink="/cart">Edit cart</a>
        </aside>
      </div>
    } @else {
      <div class="empty">
        <h3>Nothing to check out</h3>
        <a class="btn" routerLink="/catalog">Browse documents</a>
      </div>
    }
  `,
})
export class Checkout {
  protected readonly cart = inject(CartService);
  protected readonly order = signal<Order | null>(null);
  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    agree: [false, Validators.requiredTrue],
  });

  protected submit() {
    if (this.form.invalid) return this.form.markAllAsTouched();
    const { name, email } = this.form.getRawValue();
    this.order.set(this.cart.placeOrder(name.trim(), email.trim()));
    window.scrollTo({ top: 0 });
  }
}
