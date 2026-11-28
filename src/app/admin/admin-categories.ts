import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CatalogService } from '../core/catalog.service';
import { Category } from '../core/models';
import { ConfirmService } from '../shared/confirm-dialog';

@Component({
  selector: 'app-admin-categories',
  imports: [ReactiveFormsModule],
  template: `
    <div class="admin__head">
      <h1>Categories</h1>
      <button type="button" class="btn" (click)="startNew()">+ Add category</button>
    </div>

    @if (editing()) {
      <form class="panel form" [formGroup]="form" (ngSubmit)="submit()">
        <h3>{{ editing() === 'new' ? 'New category' : 'Edit category' }}</h3>
        <div class="field-row">
          <label class="field"><span>Name *</span><input formControlName="name" (input)="autoSlug()" /></label>
          <label class="field"><span>URL slug *</span><input formControlName="slug" /></label>
          <label class="field field--color"><span>Colour</span><input type="color" formControlName="color" /></label>
        </div>
        <label class="field"><span>Description</span><textarea rows="2" formControlName="description"></textarea></label>
        @if (error()) { <p class="error">{{ error() }}</p> }
        <div class="form__actions">
          <button type="button" class="btn btn--ghost" (click)="editing.set(null)">Cancel</button>
          <button class="btn" type="submit" [disabled]="form.invalid">Save category</button>
        </div>
      </form>
    }

    <div class="table-wrap panel panel--flush">
      <table class="table">
        <thead><tr><th>Category</th><th class="hide-sm">Slug</th><th class="num">Documents</th><th></th></tr></thead>
        <tbody>
          @for (c of catalog.categories(); track c.id) {
            <tr>
              <td><span class="swatch" [style.background]="c.color"></span><strong>{{ c.name }}</strong><br /><small class="muted">{{ c.description }}</small></td>
              <td class="hide-sm"><code>{{ c.slug }}</code></td>
              <td class="num">{{ countAll(c.id) }}</td>
              <td class="actions">
                <button type="button" class="link small" (click)="edit(c)">Edit</button>
                <button type="button" class="link link--danger small" (click)="remove(c)">Delete</button>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class AdminCategories {
  protected readonly catalog = inject(CatalogService);
  private readonly dialog = inject(ConfirmService);
  protected readonly editing = signal<string | null>(null);
  protected readonly error = signal('');
  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', Validators.required],
    slug: ['', [Validators.required, Validators.pattern(/^[a-z0-9-]+$/)]],
    color: ['#2f5d50'],
    description: [''],
  });

  protected countAll(id: string) {
    return this.catalog.documents().filter(d => d.categoryId === id).length;
  }

  protected countVideos(id: string) {
    return this.catalog.videos().filter(v => v.categoryId === id).length;
  }

  protected startNew() {
    this.error.set('');
    this.form.reset({ name: '', slug: '', color: '#2f5d50', description: '' });
    this.editing.set('new');
  }

  protected edit(c: Category) {
    this.error.set('');
    this.form.reset(c);
    this.editing.set(c.id);
  }

  protected autoSlug() {
    if (this.editing() === 'new') {
      this.form.controls.slug.setValue(this.form.controls.name.value.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''));
    }
  }

  protected submit() {
    const v = this.form.getRawValue();
    const id = this.editing() === 'new' ? v.slug : this.editing()!;
    if (this.catalog.categories().some(c => c.slug === v.slug && c.id !== id)) {
      this.error.set('Another category already uses that slug.');
      return;
    }
    this.catalog.saveCategory({ id, ...v });
    this.editing.set(null);
  }

  protected async remove(c: Category) {
    const n = this.countAll(c.id);
    const nv = this.countVideos(c.id);
    if (n || nv) {
      const what = [n && `${n} document${n === 1 ? '' : 's'}`, nv && `${nv} video${nv === 1 ? '' : 's'}`].filter(Boolean).join(' and ');
      await this.dialog.alert('Category in use', `“${c.name}” still has ${what}. Move or delete them first.`);
      return;
    }
    if (await this.dialog.confirm('Delete category?', `“${c.name}” will be deleted, along with any home promotions for it.`)) this.catalog.deleteCategory(c.id);
  }
}
