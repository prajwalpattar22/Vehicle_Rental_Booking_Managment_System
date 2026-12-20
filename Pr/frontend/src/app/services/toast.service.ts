import { Injectable } from '@angular/core';

export interface Toast { id: number; text: string; kind: 'ok' | 'error' | 'info'; }

@Injectable({ providedIn: 'root' })
export class ToastService {
  toasts: Toast[] = [];
  private n = 0;

  show(text: string, kind: Toast['kind'] = 'ok') {
    const t: Toast = { id: ++this.n, text, kind };
    this.toasts = [...this.toasts, t];
    setTimeout(() => this.dismiss(t.id), 3800);
  }
  ok(text: string) { this.show(text, 'ok'); }
  error(text: string) { this.show(text, 'error'); }
  info(text: string) { this.show(text, 'info'); }
  dismiss(id: number) { this.toasts = this.toasts.filter(t => t.id !== id); }
}
