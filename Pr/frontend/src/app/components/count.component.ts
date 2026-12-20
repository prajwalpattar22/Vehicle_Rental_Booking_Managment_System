import { Component, Input, OnChanges, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';

/** Number that counts up smoothly whenever its value changes. */
@Component({
  selector: 'app-count',
  standalone: true,
  imports: [CommonModule],
  template: `{{ prefix }}{{ shown | number: format }}`
})
export class CountComponent implements OnChanges, OnDestroy {
  @Input() value = 0;
  @Input() prefix = '';
  @Input() format = '1.0-0';
  shown = 0;
  private raf = 0;

  ngOnChanges() {
    cancelAnimationFrame(this.raf);
    const from = this.shown;
    const to = Number(this.value) || 0;
    const t0 = performance.now();
    const dur = 1000;
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      this.shown = from + (to - from) * eased;
      if (p < 1) this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  }

  ngOnDestroy() { cancelAnimationFrame(this.raf); }
}
