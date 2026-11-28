import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CatalogService } from '../core/catalog.service';
import { Promotion } from '../core/models';
import { PromoBanner } from '../shared/promo-banner';
import { ConfirmService } from '../shared/confirm-dialog';

@Component({
  selector: 'app-admin-promotions',
  imports: [ReactiveFormsModule, PromoBanner],
  template: `
    <div class="admin__head">
      <h1>Home page promotions</h1>
      <button type="button" class="btn" (click)="startNew()">+ New banner</button>
    </div>
    <p class="muted">Active banners rotate on the home page in the order below. Each also adds a product strip for its category.</p>

    @if (editing()) {
      <form class="panel form" [formGroup]="form" (ngSubmit)="submit()">
        <h3>{{ editing() === 'new' ? 'New banner' : 'Edit banner' }}</h3>
        <div class="field-row">
          <label class="field">
            <span>Promoted category *</span>
            <select formControlName="categoryId">
              @for (c of catalog.categories(); track c.id) { <option [value]="c.id">{{ c.name }}</option> }
            </select>
          </label>
          <label class="field">
            <span>Theme</span>
            <select formControlName="theme"><option value="ink">Ink (dark)</option><option value="accent">Category colour</option><option value="paper">Paper (light)</option></select>
          </label>
          <label class="field"><span>Badge <small class="muted">optional</small></span><input formControlName="badge" placeholder="e.g. 20% off" /></label>
        </div>
        <label class="field"><span>Headline *</span><input formControlName="headline" maxlength="60" /></label>
        <label class="field"><span>Sub-headline</span><input formControlName="subheadline" maxlength="120" /></label>
        <div class="field-row">
          <label class="field"><span>Button text *</span><input formControlName="ctaText" maxlength="30" /></label>
          <label class="check"><input type="checkbox" formControlName="active" /> Show on home page</label>
        </div>

        <span class="admin__label">Live preview</span>
        <app-promo-banner [promo]="preview()" [preview]="true" />

        <div class="form__actions">
          <button type="button" class="btn btn--ghost" (click)="editing.set(null)">Cancel</button>
          <button class="btn" type="submit" [disabled]="form.invalid">Save banner</button>
        </div>
      </form>
    }

    <div class="promo-list">
      @for (p of sorted(); track p.id; let first = $first; let last = $last) {
        <div class="promo-row" [class.dim]="!p.active">
          <div class="promo-row__order">
            <button type="button" class="icon-btn" [disabled]="first" (click)="catalog.movePromotion(p.id, -1)" aria-label="Move up">▲</button>
            <span>{{ p.order }}</span>
            <button type="button" class="icon-btn" [disabled]="last" (click)="catalog.movePromotion(p.id, 1)" aria-label="Move down">▼</button>
          </div>
          <span class="swatch swatch--lg" [style.background]="catalog.getCategory(p.categoryId)?.color"></span>
          <div class="promo-row__text">
            <strong>{{ p.headline }}</strong>
            <small class="muted">{{ catalog.getCategory(p.categoryId)?.name }} · {{ p.theme }} @if (p.badge) { · “{{ p.badge }}” }</small>
          </div>
          <label class="switch"><input type="checkbox" [checked]="p.active" (change)="toggle(p)" [attr.aria-label]="'Active: ' + p.headline" /><span></span></label>
          <div class="actions">
            <button type="button" class="link small" (click)="edit(p)">Edit</button>
            <button type="button" class="link link--danger small" (click)="remove(p)">Delete</button>
          </div>
        </div>
      } @empty {
        <div class="empty"><p>No promotions yet. The home page will skip the banner area.</p></div>
      }
    </div>
  `,
})
export class AdminPromotions {
  protected readonly catalog = inject(CatalogService);
  private readonly dialog = inject(ConfirmService);
  protected readonly editing = signal<string | null>(null);
  protected readonly sorted = computed(() => [...this.catalog.promotions()].sort((a, b) => a.order - b.order));

  protected readonly form = inject(FormBuilder).nonNullable.group({
    categoryId: ['', Validators.required],
    headline: ['', Validators.required],
    subheadline: [''],
    ctaText: ['Shop now', Validators.required],
    badge: [''],
    theme: ['ink' as Promotion['theme']],
    active: [true],
  });
  private readonly value = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });
  protected readonly preview = computed<Promotion>(() => {
    this.value();
    const v = this.form.getRawValue();
    return { id: 'preview', order: 0, ...v, headline: v.headline || 'Your headline here', ctaText: v.ctaText || 'Shop now' };
  });

  protected startNew() {
    this.form.reset({ categoryId: this.catalog.categories()[0]?.id ?? '', headline: '', subheadline: '', ctaText: 'Shop now', badge: '', theme: 'ink', active: true });
    this.editing.set('new');
  }

  protected edit(p: Promotion) {
    this.form.reset({ ...p, badge: p.badge ?? '' });
    this.editing.set(p.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  protected submit() {
    const v = this.form.getRawValue();
    const existing = this.catalog.promotions().find(p => p.id === this.editing());
    this.catalog.savePromotion({
      ...v,
      badge: v.badge.trim() || undefined,
      id: existing?.id ?? 'promo-' + Date.now().toString(36),
      order: existing?.order ?? 0,
    });
    this.editing.set(null);
  }

  protected toggle(p: Promotion) {
    this.catalog.savePromotion({ ...p, active: !p.active });
  }

  protected async remove(p: Promotion) {
    if (await this.dialog.confirm('Delete banner?', `“${p.headline}” will be removed from the home page.`)) this.catalog.deletePromotion(p.id);
  }
}
