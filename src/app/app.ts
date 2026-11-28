import { CurrencyPipe } from '@angular/common';
import { Component, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { CartService } from './core/cart.service';
import { CatalogService } from './core/catalog.service';
import { ConfirmDialog } from './shared/confirm-dialog';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, FormsModule, CurrencyPipe, ConfirmDialog],
  template: `
    <header class="header">
      <div class="header__inner">
        <button type="button" class="icon-btn only-mobile" (click)="menuOpen.set(!menuOpen())" aria-label="Menu" [attr.aria-expanded]="menuOpen()">☰</button>
        <a routerLink="/" class="logo"><span class="logo__mark">F</span>Folio</a>

        <form class="search" role="search" (ngSubmit)="search()">
          <input type="search" name="q" [(ngModel)]="query" placeholder="Search 100+ templates, guides & models…" aria-label="Search documents" />
          <button type="submit" aria-label="Search">⌕</button>
        </form>

        <nav class="header__nav" [class.open]="menuOpen()">
          <a routerLink="/catalog" routerLinkActive="active">Browse</a>
          <a routerLink="/videos" routerLinkActive="active">Videos</a>
          @for (c of catalog.categories().slice(0, 4); track c.id) {
            <a [routerLink]="['/category', c.slug]" routerLinkActive="active" class="only-mobile">{{ c.name }}</a>
          }
          <a routerLink="/admin" routerLinkActive="active">Admin</a>
        </nav>

        <a routerLink="/cart" class="cart-btn" aria-label="Cart">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 6h15l-1.5 9h-12L6 6Zm0 0L5 3H2m6 18a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm10 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>
          @if (cart.count()) { <span class="cart-btn__badge">{{ cart.count() }}</span> }
          <span class="cart-btn__total hide-sm">{{ cart.total() | currency }}</span>
        </a>
      </div>
    </header>

    <main class="main"><router-outlet /></main>
    <app-confirm-dialog />

    @if (toast(); as t) {
      <div class="toast" role="status">
        <span>Added <strong>{{ t }}</strong></span>
        <a routerLink="/cart" class="link">View cart →</a>
      </div>
    }

    <footer class="footer">
      <div class="footer__inner">
        <div><a routerLink="/" class="logo logo--light"><span class="logo__mark">F</span>Folio</a><p>Professional documents, ready to edit.</p></div>
        <div>
          <h4>Shop</h4>
          @for (c of catalog.categories().slice(0, 5); track c.id) { <a [routerLink]="['/category', c.slug]">{{ c.name }}</a> }
        </div>
        <div>
          <h4>More</h4>
          @for (c of catalog.categories().slice(5); track c.id) { <a [routerLink]="['/category', c.slug]">{{ c.name }}</a> }
        </div>
        <div><h4>Store</h4><a routerLink="/videos">Videos</a><a routerLink="/cart">Cart</a><a routerLink="/admin">Admin</a></div>
      </div>
      <p class="footer__legal">Demo storefront · all documents are mock data</p>
    </footer>
  `,
})
export class App {
  protected readonly catalog = inject(CatalogService);
  protected readonly cart = inject(CartService);
  private readonly router = inject(Router);

  protected query = '';
  protected readonly menuOpen = signal(false);
  protected readonly toast = signal<string | null>(null);
  private toastTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(() => {
      this.menuOpen.set(false);
      const q = this.router.parseUrl(this.router.url).queryParams['q'];
      this.query = q ?? '';
    });

    effect(() => {
      const doc = this.cart.lastAdded();
      if (!doc) return;
      this.toast.set(doc.title);
      clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => this.toast.set(null), 2800);
    });
  }

  protected search() {
    const q = this.query.trim();
    this.router.navigate(['/catalog'], { queryParams: q ? { q } : {} });
  }
}
