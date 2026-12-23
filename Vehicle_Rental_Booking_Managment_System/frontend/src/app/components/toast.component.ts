import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-toasts',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toasts">
      <div class="toast" *ngFor="let t of svc.toasts" [ngClass]="t.kind" (click)="svc.dismiss(t.id)">
        {{ t.kind === 'ok' ? '✅' : t.kind === 'error' ? '⚠️' : 'ℹ️' }} {{ t.text }}
      </div>
    </div>
  `
})
export class ToastsComponent {
  constructor(public svc: ToastService) {}
}
