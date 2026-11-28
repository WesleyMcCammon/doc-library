import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../core/catalog.service';
import { Video } from '../core/models';
import { ConfirmService } from '../shared/confirm-dialog';
import { DURATION_PATTERN, parseVideoUrl } from '../shared/video';

const SOURCE_LABEL = { youtube: 'YouTube', vimeo: 'Vimeo', file: 'Video file', none: 'Unrecognised link' } as const;

@Component({
  selector: 'app-admin-videos',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="admin__head">
      <h1>Videos <span class="muted">({{ catalog.videos().length }})</span></h1>
      <button type="button" class="btn" (click)="startNew()">+ Add video</button>
    </div>
    <p class="muted">Live videos appear on the <a class="link" routerLink="/videos">Videos page</a>, on the home page, and on the page of the document they're linked to.</p>

    @if (editing()) {
      <form class="panel form" [formGroup]="form" (ngSubmit)="submit()">
        <h3>{{ editing() === 'new' ? 'New video' : 'Edit video' }}</h3>
        <label class="field"><span>Title *</span><input formControlName="title" maxlength="90" /></label>
        <label class="field">
          <span>Video URL * <small class="muted">YouTube, Vimeo, or a direct .mp4 / .webm link</small></span>
          <input formControlName="url" type="url" placeholder="https://www.youtube.com/watch?v=…" />
          @if (form.controls.url.value) {
            <small [class.error]="urlKind() === 'none'" [class.muted]="urlKind() !== 'none'">Detected: {{ sourceLabel[urlKind()] }}</small>
          }
        </label>
        <div class="field-row">
          <label class="field">
            <span>Category *</span>
            <select formControlName="categoryId" (change)="form.controls.documentId.setValue('')">
              @for (c of catalog.categories(); track c.id) { <option [value]="c.id">{{ c.name }}</option> }
            </select>
          </label>
          <label class="field">
            <span>Linked document <small class="muted">optional</small></span>
            <select formControlName="documentId">
              <option value="">— None —</option>
              @for (d of docsInCategory(); track d.id) { <option [value]="d.id">{{ d.title }}</option> }
            </select>
          </label>
          <label class="field"><span>Length *</span><input formControlName="duration" placeholder="4:32" /></label>
          <label class="field"><span>Published</span><input type="date" formControlName="publishedAt" /></label>
        </div>
        <label class="field"><span>Description</span><textarea rows="3" formControlName="description"></textarea></label>
        <label class="check"><input type="checkbox" formControlName="active" /> Show on storefront</label>
        <div class="form__actions">
          <button type="button" class="btn btn--ghost" (click)="editing.set(null)">Cancel</button>
          <button class="btn" type="submit" [disabled]="form.invalid || urlKind() === 'none'">Save video</button>
        </div>
      </form>
    }

    <div class="table-wrap panel panel--flush">
      <table class="table">
        <thead><tr><th>Video</th><th class="hide-sm">Category</th><th class="hide-sm">Source</th><th class="num">Length</th><th>Live</th><th></th></tr></thead>
        <tbody>
          @for (v of sorted(); track v.id) {
            <tr [class.dim]="!v.active">
              <td>
                <strong>{{ v.title }}</strong><br />
                <small class="muted">{{ v.id }} · {{ v.publishedAt }}@if (docTitle(v); as t) { · for “{{ t }}” }</small>
              </td>
              <td class="hide-sm"><span class="swatch" [style.background]="catalog.getCategory(v.categoryId)?.color"></span>{{ catalog.getCategory(v.categoryId)?.name ?? '—' }}</td>
              <td class="hide-sm">{{ sourceLabel[kindOf(v)] }}</td>
              <td class="num">{{ v.duration }}</td>
              <td><label class="switch"><input type="checkbox" [checked]="v.active" (change)="toggle(v)" [attr.aria-label]="'Live: ' + v.title" /><span></span></label></td>
              <td class="actions">
                @if (v.active) { <a class="link small" [routerLink]="['/videos', v.id]">View</a> }
                <button type="button" class="link small" (click)="edit(v)">Edit</button>
                <button type="button" class="link link--danger small" (click)="remove(v)">Delete</button>
              </td>
            </tr>
          } @empty {
            <tr><td colspan="6" class="muted center-text">No videos yet.</td></tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class AdminVideos {
  protected readonly catalog = inject(CatalogService);
  private readonly dialog = inject(ConfirmService);
  protected readonly editing = signal<string | null>(null);
  protected readonly sourceLabel = SOURCE_LABEL;
  protected readonly sorted = computed(() => [...this.catalog.videos()].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)));

  protected readonly form = inject(FormBuilder).nonNullable.group({
    title: ['', Validators.required],
    url: ['', Validators.required],
    categoryId: ['', Validators.required],
    documentId: [''],
    duration: ['', [Validators.required, Validators.pattern(DURATION_PATTERN)]],
    publishedAt: [''],
    description: [''],
    active: [true],
  });
  private readonly value = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });
  protected readonly urlKind = computed(() => parseVideoUrl(this.value().url ?? '').kind);
  protected readonly docsInCategory = computed(() => {
    const cat = this.value().categoryId;
    return this.catalog.documents().filter(d => d.categoryId === cat).sort((a, b) => a.title.localeCompare(b.title));
  });

  protected kindOf(v: Video) {
    return parseVideoUrl(v.url).kind;
  }

  protected docTitle(v: Video) {
    return v.documentId ? this.catalog.getDocument(v.documentId)?.title : undefined;
  }

  protected startNew() {
    this.form.reset({
      title: '', url: '', categoryId: this.catalog.categories()[0]?.id ?? '', documentId: '',
      duration: '', publishedAt: new Date().toISOString().slice(0, 10), description: '', active: true,
    });
    this.editing.set('new');
  }

  protected edit(v: Video) {
    this.form.reset({ ...v, documentId: v.documentId ?? '' });
    this.editing.set(v.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  protected submit() {
    const v = this.form.getRawValue();
    const id = this.editing() === 'new' ? this.catalog.nextVideoId() : this.editing()!;
    this.catalog.saveVideo({
      ...v,
      id,
      title: v.title.trim(),
      url: v.url.trim(),
      documentId: v.documentId || undefined,
      publishedAt: v.publishedAt || new Date().toISOString().slice(0, 10),
    });
    this.editing.set(null);
  }

  protected toggle(v: Video) {
    this.catalog.saveVideo({ ...v, active: !v.active });
  }

  protected async remove(v: Video) {
    if (await this.dialog.confirm('Delete video?', `“${v.title}” will be removed from the storefront.`)) this.catalog.deleteVideo(v.id);
  }
}
