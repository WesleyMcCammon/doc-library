import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { CatalogService } from './catalog.service';
import { CartItem, LibraryDocument, Order } from './models';
import { load, save } from './storage';

/** Digital goods: one licence per document, so the cart is a set rather than quantities. */
@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly catalog = inject(CatalogService);
  private readonly _items = signal<CartItem[]>(load('cart', []));
  private readonly _orders = signal<Order[]>(load('orders', []));

  /** Last add, used by the header toast. */
  readonly lastAdded = signal<LibraryDocument | null>(null);

  readonly lines = computed(() =>
    this._items()
      .map(i => this.catalog.getDocument(i.documentId))
      .filter((d): d is LibraryDocument => !!d && d.active),
  );
  readonly count = computed(() => this.lines().length);
  readonly subtotal = computed(() => round(this.lines().reduce((s, d) => s + d.price, 0)));
  /** Simple bundle incentive: 10% off 3+ documents. */
  readonly discount = computed(() => (this.count() >= 3 ? round(this.subtotal() * 0.1) : 0));
  readonly total = computed(() => round(this.subtotal() - this.discount()));
  readonly orders = this._orders.asReadonly();

  constructor() {
    effect(() => save('cart', this._items()));
    effect(() => save('orders', this._orders()));
  }

  has(id: string) {
    return this._items().some(i => i.documentId === id);
  }

  add(doc: LibraryDocument) {
    if (this.has(doc.id)) return;
    this._items.update(list => [...list, { documentId: doc.id, addedAt: new Date().toISOString() }]);
    this.lastAdded.set(doc);
  }

  toggle(doc: LibraryDocument) {
    this.has(doc.id) ? this.remove(doc.id) : this.add(doc);
  }

  remove(id: string) {
    this._items.update(list => list.filter(i => i.documentId !== id));
  }

  clear() {
    this._items.set([]);
  }

  /** Mock checkout – records the order locally. Replace with a payment provider integration. */
  placeOrder(name: string, email: string): Order {
    const order: Order = {
      id: 'ORD-' + Date.now().toString(36).toUpperCase(),
      name,
      email,
      items: this.lines().map(d => ({ documentId: d.id, title: d.title, price: d.price })),
      total: this.total(),
      placedAt: new Date().toISOString(),
    };
    this._orders.update(o => [order, ...o]);
    this.clear();
    return order;
  }
}

function round(n: number) {
  return Math.round(n * 100) / 100;
}
