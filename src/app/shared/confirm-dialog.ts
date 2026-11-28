import { Component, Injectable, signal } from '@angular/core';

interface DialogState {
  title: string;
  message: string;
  confirmText: string;
  danger: boolean;
  alertOnly: boolean;
  resolve: (ok: boolean) => void;
}

/** In-app replacement for window.confirm/alert (which sandboxed hosts often block). */
@Injectable({ providedIn: 'root' })
export class ConfirmService {
  readonly state = signal<DialogState | null>(null);

  confirm(title: string, message: string, confirmText = 'Delete', danger = true): Promise<boolean> {
    return new Promise(resolve => this.state.set({ title, message, confirmText, danger, alertOnly: false, resolve }));
  }

  alert(title: string, message: string): Promise<boolean> {
    return new Promise(resolve => this.state.set({ title, message, confirmText: 'OK', danger: false, alertOnly: true, resolve }));
  }

  close(ok: boolean) {
    this.state()?.resolve(ok);
    this.state.set(null);
  }
}

@Component({
  selector: 'app-confirm-dialog',
  template: `
    @if (svc.state(); as s) {
      <div class="dialog-backdrop" (click)="svc.close(false)" (keydown.escape)="svc.close(false)">
        <div class="dialog" role="alertdialog" aria-modal="true" [attr.aria-label]="s.title" (click)="$event.stopPropagation()">
          <h3>{{ s.title }}</h3>
          <p>{{ s.message }}</p>
          <div class="form__actions">
            @if (!s.alertOnly) { <button type="button" class="btn btn--ghost" (click)="svc.close(false)">Cancel</button> }
            <button type="button" class="btn" [class.btn--danger]="s.danger" (click)="svc.close(true)" autofocus>{{ s.confirmText }}</button>
          </div>
        </div>
      </div>
    }
  `,
})
export class ConfirmDialog {
  constructor(protected readonly svc: ConfirmService) {}
}
