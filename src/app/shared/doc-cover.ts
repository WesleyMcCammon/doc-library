import { Component, computed, inject, input } from '@angular/core';
import { CatalogService } from '../core/catalog.service';
import { LibraryDocument } from '../core/models';

/** Generated "cover" so mock documents look like real products without image assets. */
@Component({
  selector: 'app-doc-cover',
  template: `
    <div class="cover" [class.cover--lg]="size() === 'lg'" [style.--c]="color()">
      <span class="cover__format">{{ doc().format }}</span>
      <div class="cover__rule"></div>
      <span class="cover__cat">{{ categoryName() }}</span>
      <span class="cover__title">{{ doc().title }}</span>
      <span class="cover__meta">{{ doc().pages }} {{ doc().format === 'XLSX' ? 'sheets' : 'pages' }}</span>
    </div>
  `,
})
export class DocCover {
  private readonly catalog = inject(CatalogService);
  readonly doc = input.required<LibraryDocument>();
  readonly size = input<'sm' | 'lg'>('sm');
  readonly color = computed(() => this.catalog.getCategory(this.doc().categoryId)?.color ?? '#444');
  readonly categoryName = computed(() => this.catalog.getCategory(this.doc().categoryId)?.name ?? 'Uncategorized');
}
