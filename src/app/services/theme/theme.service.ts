import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private _isDarkMode = false;
  private isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);

    if (this.isBrowser) {
      const saved = localStorage.getItem('asse-dark-mode');
      if (saved === 'true') {
        this._isDarkMode = true;
        document.body.classList.add('dark-mode');
      }
    }
  }

  get isDarkMode(): boolean {
    return this._isDarkMode;
  }

  toggleTheme(): void {
    this._isDarkMode = !this._isDarkMode;

    if (this.isBrowser) {
      if (this._isDarkMode) {
        document.body.classList.add('dark-mode');
      } else {
        document.body.classList.remove('dark-mode');
      }
      localStorage.setItem('asse-dark-mode', String(this._isDarkMode));
    }
  }
}
