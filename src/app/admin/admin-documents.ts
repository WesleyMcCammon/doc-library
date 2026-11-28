import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../core/catalog.service';
import { LibraryDocument } from '../core/models';
import { ConfirmService } from '../shared/confirm-dialog';

const PAGE = 20;

@Component({
  selector: 'app-admin-documents',
  imports: [RouterLink, FormsModule, CurrencyPipe],
  template: `
    <div class="admin__head">
      <h1>Documents <span class="muted">({{ filtered().length }})</span></h1>
      <a class="btn" routerLink="new">+ Add document</a>
    </div>

    <div class="toolbar">
      <input type="search" class="input" placeholder="Search title, author, tag…" [ngModel]="query()" (ngModelChange)="query.set($event); page.set(0)" aria-label="Search documents" />
      <select class="input" [ngModel]="cat()" (ngModelChange)="cat.set($event); page.set(0)" aria-label="Filter by category">
        <option value="">All categories</option>
        @for (c of catalog.categories(); track c.id) { <option [value]="c.id">{{ c.name }}</option> }
      </select>
      <select class="input" [ngModel]="status()" (ngModelChange)="status.set($event); page.set(0)" aria-label="Filter by status">
        <option value="">Any status</option><option value="live">Live</option><option value="hidden">Hidden</option><option value="featured">Featured</option>
      </select>
    </div>

    <div class="table-wrap panel panel--flush">
      <table class="table">
        <thead>
          <tr><th>Title</th><th class="hide-sm">Category</th><th class="hide-sm">Format</th><th class="num">Price</th><th>Live</th><th>Featured</th><th></th></tr>
        </thead>
        <tbody>
          @for (d of pageItems(); track d.id) {
            <tr [class.dim]="!d.active">
              <td><a [routerLink]="[d.id]" class="strong">{{ d.title }}</a><br /><small class="muted">{{ d.id }} · {{ d.author }}</small></td>
              <td class="hide-sm"><span class="swatch" [style.background]="catalog.getCategory(d.categoryId)?.color"></span>{{ catalog.getCategory(d.categoryId)?.name ?? '—' }}</td>
              <td class="hide-sm">{{ d.format }}</td>
              <td class="num">{{ d.price | currency }}</td>
              <td><label class="switch"><input type="checkbox" [checked]="d.active" (change)="patch(d, { active: !d.active })" [attr.aria-label]="'Live: ' + d.title" /><span></span></label></td>
              <td><label class="switch"><input type="checkbox" [checked]="d.featured" (change)="patch(d, { featured: !d.featured })" [attr.aria-label]="'Featured: ' + d.title" /><span></span></label></td>
              <td class="actions">
                <a class="link small" [routerLink]="[d.id]">Edit</a>
                <button type="button" class="link link--danger small" (click)="remove(d)">Delete</button>
              </td>
            </tr>
          } @empty {
            <tr><td colspan="7" class="muted center-text">No documents match.</td></tr>
          }
        </tbody>
      </table>
    </div>

    @if (pages() > 1) {
      <div class="pager">
        <button type="button" class="btn btn--ghost btn--sm" [disabled]="page() === 0" (click)="page.set(page() - 1)">‹ Prev</button>
        <span class="muted">Page {{ page() + 1 }} of {{ pages() }}</span>
        <button type="button" class="btn btn--ghost btn--sm" [disabled]="page() >= pages() - 1" (click)="page.set(page() + 1)">Next ›</button>
      </div>
    }
  `,
})
export class AdminDocuments {
  protected readonly catalog = inject(CatalogService);
  private readonly dialog = inject(ConfirmService);
  protected readonly query = signal('');
  protected readonly cat = signal('');
  protected readonly status = signal('');
  protected readonly page = signal(0);

  protected readonly filtered = computed(() => {
    const q = this.query().toLowerCase().trim();
    return this.catalog.documents().filter(d =>
      (!this.cat() || d.categoryId === this.cat()) &&
      (this.status() === '' || (this.status() === 'live' && d.active) || (this.status() === 'hidden' && !d.active) || (this.status() === 'featured' && d.featured)) &&
      (!q || [d.title, d.author, d.id, ...d.tags].join(' ').toLowerCase().includes(q)),
    );
  });
  protected readonly pages = computed(() => Math.ceil(this.filtered().length / PAGE));
  protected readonly pageItems = computed(() => this.filtered().slice(this.page() * PAGE, (this.page() + 1) * PAGE));

  protected patch(d: LibraryDocument, changes: Partial<LibraryDocument>) {
    this.catalog.saveDocument({ ...d, ...changes });
  }

  protected async remove(d: LibraryDocument) {
    if (await this.dialog.confirm('Delete document?', `“${d.title}” will be removed from the store. This cannot be undone.`)) this.catalog.deleteDocument(d.id);
  }
}
