import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';
import { supabase } from '../supabase.client';
import { CanDeactivate } from '@angular/router';

export interface CanComponentDeactivate {
  canDeactivate: () => boolean;
}

@Injectable({ providedIn: 'root' })
export class UnsavedChangesGuard implements CanDeactivate<CanComponentDeactivate> {
  canDeactivate(component: CanComponentDeactivate): boolean {
    return component.canDeactivate ? component.canDeactivate() : true;
  }
}

export const authGuard: CanActivateFn = async () => {

  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  // BLOQUE SSR
  if (!isPlatformBrowser(platformId)) {
    return true; // ou false selon ton besoin
  }

  const { data } = await supabase.auth.getSession();

  if (data.session) {
    return true;
  }

  router.navigate(['/login']);
  return false;
};