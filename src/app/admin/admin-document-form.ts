import { Component, OnInit, computed, inject, input } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { CatalogService } from '../core/catalog.service';
import { DocFormat, LibraryDocument } from '../core/models';
import { DocCover } from '../shared/doc-cover';

@Component({
  selector: 'app-admin-document-form',
  imports: [ReactiveFormsModule, RouterLink, DocCover],
  template: `
    <div class="admin__head">
      <h1>{{ isNew() ? 'Add document' : 'Edit document' }}</h1>
      <a class="link" routerLink="/admin/documents">← All documents</a>
    </div>

    @if (!isNew() && !existing()) {
      <div class="empty"><h3>Document not found</h3></div>
    } @else {
      <div class="editor">
        <form class="panel form" [formGroup]="form" (ngSubmit)="submit()">
          <label class="field">
            <span>Title *</span>
            <input formControlName="title" />
            @if (invalid('title')) { <small class="error">Title is required (3+ characters)</small> }
          </label>
          <label class="field">
            <span>Summary *</span>
            <textarea rows="4" formControlName="summary"></textarea>
            @if (invalid('summary')) { <small class="error">Summary is required</small> }
          </label>
          <div class="field-row">
            <label class="field">
              <span>Category *</span>
              <select formControlName="categoryId">
                @for (c of catalog.categories(); track c.id) { <option [value]="c.id">{{ c.name }}</option> }
              </select>
            </label>
            <label class="field">
              <span>Format</span>
              <select formControlName="format">
                @for (f of formats; track f) { <option [value]="f">{{ f }}</option> }
              </select>
            </label>
          </div>
          <div class="field-row">
            <label class="field">
              <span>Price (USD) *</span>
              <input type="number" step="0.01" min="0" formControlName="price" />
              @if (invalid('price')) { <small class="error">Enter a price of 0 or more</small> }
            </label>
            <label class="field">
              <span>Pages / sheets</span>
              <input type="number" min="1" formControlName="pages" />
            </label>
          </div>
          <div class="field-row">
            <label class="field"><span>Author</span><input formControlName="author" /></label>
            <label class="field"><span>Published</span><input type="date" formControlName="publishedAt" /></label>
          </div>
          <label class="field">
            <span>Tags <small class="muted">comma separated</small></span>
            <input formControlName="tags" placeholder="editable, small business" />
          </label>
          <div class="field-row">
            <label class="check"><input type="checkbox" formControlName="active" /> Live in store</label>
            <label class="check"><input type="checkbox" formControlName="featured" /> Featured on home page</label>
          </div>
          <label class="field">
            <span>File upload <small class="muted">(demo — not stored)</small></span>
            <input type="file" accept=".pdf,.docx,.xlsx,.pptx" />
          </label>
          <div class="form__actions">
            <a class="btn btn--ghost" routerLink="/admin/documents">Cancel</a>
            <button class="btn" type="submit">{{ isNew() ? 'Create document' : 'Save changes' }}</button>
          </div>
        </form>

        <aside class="editor__preview">
          <span class="admin__label">Preview</span>
          <app-doc-cover [doc]="preview()" size="lg" />
        </aside>
      </div>
    }
  `,
})
export class AdminDocumentForm implements OnInit {
  protected readonly catalog = inject(CatalogService);
  private readonly router = inject(Router);

  /** Route param; absent on /admin/documents/new. */
  readonly id = input<string>();
  protected readonly formats: DocFormat[] = ['PDF', 'DOCX', 'XLSX', 'PPTX'];
  protected readonly isNew = computed(() => !this.id());
  protected readonly existing = computed(() => (this.id() ? this.catalog.getDocument(this.id()!) : undefined));

  protected readonly form = inject(FormBuilder).nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    summary: ['', Validators.required],
    categoryId: ['', Validators.required],
    format: ['PDF' as DocFormat],
    price: [9.99, [Validators.required, Validators.min(0)]],
    pages: [10, Validators.min(1)],
    author: ['Store Editorial'],
    publishedAt: [new Date().toISOString().slice(0, 10)],
    tags: [''],
    active: [true],
    featured: [false],
  });

  private readonly value = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });
  protected readonly preview = computed<LibraryDocument>(() => {
    this.value();
    return this.toDocument();
  });

  ngOnInit() {
    const d = this.existing();
    if (d) {
      this.form.reset({ ...d, tags: d.tags.join(', ') });
    } else {
      this.form.controls.categoryId.setValue(this.catalog.categories()[0]?.id ?? '');
    }
  }

  protected invalid(name: keyof typeof this.form.controls) {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || c.dirty);
  }

  private toDocument(): LibraryDocument {
    const v = this.form.getRawValue();
    const base = this.existing();
    return {
      id: base?.id ?? 'new',
      rating: base?.rating ?? 0,
      reviews: base?.reviews ?? 0,
      ...v,
      title: v.title.trim() || 'Untitled document',
      price: Math.round(Number(v.price) * 100) / 100,
      pages: Number(v.pages) || 1,
      tags: v.tags.split(',').map(t => t.trim().toLowerCase()).filter(Boolean),
    };
  }

  protected submit() {
    if (this.form.invalid) return this.form.markAllAsTouched();
    const doc = this.toDocument();
    if (this.isNew()) doc.id = this.catalog.nextDocumentId();
    this.catalog.saveDocument(doc);
    this.router.navigate(['/admin/documents']);
  }
}
