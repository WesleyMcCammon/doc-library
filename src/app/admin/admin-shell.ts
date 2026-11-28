import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CartService } from '../core/cart.service';
import { CatalogService } from '../core/catalog.service';
import { ConfirmService } from '../shared/confirm-dialog';

@Component({
  selector: 'app-admin-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="admin">
      <aside class="admin__nav">
        <span class="admin__label">Admin</span>
        <a routerLink="dashboard" routerLinkActive="active">Dashboard</a>
        <a routerLink="documents" routerLinkActive="active">Documents</a>
        <a routerLink="categories" routerLinkActive="active">Categories</a>
        <a routerLink="videos" routerLinkActive="active">Videos</a>
        <a routerLink="promotions" routerLinkActive="active">Home promotions</a>
        <hr />
        <a routerLink="/">← View store</a>
      </aside>
      <section class="admin__main"><router-outlet /></section>
    </div>
  `,
})
export class AdminShell {}

@Component({
  selector: 'app-admin-dashboard',
  imports: [RouterLink, CurrencyPipe, DatePipe],
  template: `
    <div class="admin__head">
      <h1>Dashboard</h1>
      <button type="button" class="btn btn--ghost btn--sm" (click)="reset()">Reset demo data</button>
    </div>
    <div class="stats">
      <a class="stat" routerLink="../documents"><span class="stat__num">{{ catalog.documents().length }}</span><span>Documents</span><small class="muted">{{ catalog.activeDocuments().length }} live</small></a>
      <a class="stat" routerLink="../categories"><span class="stat__num">{{ catalog.categories().length }}</span><span>Categories</span></a>
      <a class="stat" routerLink="../videos"><span class="stat__num">{{ catalog.activeVideos().length }}</span><span>Videos</span><small class="muted">of {{ catalog.videos().length }}</small></a>
      <a class="stat" routerLink="../promotions"><span class="stat__num">{{ catalog.homeBanners().length }}</span><span>Live banners</span><small class="muted">of {{ catalog.promotions().length }}</small></a>
      <div class="stat"><span class="stat__num">{{ revenue() | currency }}</span><span>Demo revenue</span><small class="muted">{{ cart.orders().length }} orders</small></div>
    </div>

    <div class="panel">
      <h3>Recent orders</h3>
      @if (cart.orders().length) {
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Date</th><th class="num">Total</th></tr></thead>
            <tbody>
              @for (o of cart.orders().slice(0, 10); track o.id) {
                <tr><td>{{ o.id }}</td><td>{{ o.name }}<br /><small class="muted">{{ o.email }}</small></td><td>{{ o.items.length }}</td><td>{{ o.placedAt | date: 'short' }}</td><td class="num">{{ o.total | currency }}</td></tr>
              }
            </tbody>
          </table>
        </div>
      } @else {
        <p class="muted">No orders yet — place one through the storefront checkout to see it here.</p>
      }
    </div>
  `,
})
export class AdminDashboard {
  protected readonly catalog = inject(CatalogService);
  protected readonly cart = inject(CartService);
  private readonly dialog = inject(ConfirmService);
  protected readonly revenue = computed(() => this.cart.orders().reduce((s, o) => s + o.total, 0));

  protected async reset() {
    if (await this.dialog.confirm('Reset demo data?', 'This restores the original 100 mock documents, categories, videos and promotions. Your admin changes will be lost.', 'Reset')) {
      this.catalog.resetDemoData();
    }
  }
}
