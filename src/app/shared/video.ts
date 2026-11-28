import { DatePipe } from '@angular/common';
import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../core/catalog.service';
import { Video } from '../core/models';

export type VideoSource =
  | { kind: 'youtube' | 'vimeo'; embedUrl: string }
  | { kind: 'file'; src: string }
  | { kind: 'none' };

/** Accepts YouTube (watch, youtu.be, embed, shorts), Vimeo, or a direct video file URL. */
export function parseVideoUrl(raw: string): VideoSource {
  const url = (raw ?? '').trim();
  const yt = url.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/i);
  if (yt) return { kind: 'youtube', embedUrl: `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0` };
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vimeo) return { kind: 'vimeo', embedUrl: `https://player.vimeo.com/video/${vimeo[1]}` };
  if (/^https?:\/\/\S+\.(mp4|webm|ogv|ogg|mov|m4v)(\?\S*)?$/i.test(url)) return { kind: 'file', src: url };
  return { kind: 'none' };
}

export const DURATION_PATTERN = /^(\d{1,2}:)?\d{1,2}:\d{2}$/;

/** Generated thumbnail in the category colour, so videos need no image assets. */
@Component({
  selector: 'app-video-thumb',
  template: `
    <div class="vthumb" [class.vthumb--lg]="size() === 'lg'" [style.--c]="color()">
      <span class="vthumb__cat">{{ categoryName() }}</span>
      <span class="vthumb__play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg></span>
      @if (size() === 'lg') { <span class="vthumb__title">{{ video().title }}</span> }
      <span class="vthumb__dur">{{ video().duration }}</span>
    </div>
  `,
})
export class VideoThumb {
  private readonly catalog = inject(CatalogService);
  readonly video = input.required<Video>();
  readonly size = input<'sm' | 'lg'>('sm');
  readonly color = computed(() => this.catalog.getCategory(this.video().categoryId)?.color ?? '#444');
  readonly categoryName = computed(() => this.catalog.getCategory(this.video().categoryId)?.name ?? 'Video');
}

@Component({
  selector: 'app-video-card',
  imports: [RouterLink, DatePipe, VideoThumb],
  template: `
    <article class="vcard">
      <a class="vcard__link" [routerLink]="['/videos', video().id]" [attr.aria-label]="'Watch: ' + video().title">
        <app-video-thumb [video]="video()" />
      </a>
      <a class="card__title" [routerLink]="['/videos', video().id]">{{ video().title }}</a>
      <small class="muted">{{ video().duration }} · {{ video().publishedAt | date: 'mediumDate' }}</small>
    </article>
  `,
})
export class VideoCard {
  readonly video = input.required<Video>();
}

@Component({
  selector: 'app-video-player',
  imports: [VideoThumb],
  template: `
    <div class="player">
      @switch (source().kind) {
        @case ('file') {
          @if (!failed()) {
            <video controls preload="metadata" playsinline [src]="fileSrc()" (error)="failed.set(true)" [attr.aria-label]="video().title"></video>
          } @else {
            <div class="player__fallback"><app-video-thumb [video]="video()" size="lg" /><p>This video couldn’t be loaded.</p></div>
          }
        }
        @case ('none') {
          <div class="player__fallback"><app-video-thumb [video]="video()" size="lg" /><p>Video coming soon.</p></div>
        }
        @default {
          <iframe [src]="embedUrl()" [title]="video().title" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
        }
      }
    </div>
  `,
})
export class VideoPlayer {
  private readonly sanitizer = inject(DomSanitizer);
  readonly video = input.required<Video>();
  /** Resets whenever the URL changes (navigating between videos reuses this component). */
  protected readonly failed = linkedSignal({ source: () => this.video().url, computation: () => false });
  protected readonly source = computed(() => parseVideoUrl(this.video().url));
  protected readonly fileSrc = computed(() => {
    const s = this.source();
    return s.kind === 'file' ? s.src : '';
  });
  /** Only URLs we built ourselves from a parsed YouTube/Vimeo id are trusted. */
  protected readonly embedUrl = computed(() => {
    const s = this.source();
    return this.sanitizer.bypassSecurityTrustResourceUrl(s.kind === 'youtube' || s.kind === 'vimeo' ? s.embedUrl : 'about:blank');
  });
}
