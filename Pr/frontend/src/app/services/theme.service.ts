import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  dark = false;

  constructor() {
    const saved = localStorage.getItem('vrbms-theme');
    this.dark = saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    this.apply();
  }

  toggle() {
    this.dark = !this.dark;
    localStorage.setItem('vrbms-theme', this.dark ? 'dark' : 'light');
    this.apply();
  }

  private apply() {
    document.documentElement.setAttribute('data-theme', this.dark ? 'dark' : 'light');
  }
}
