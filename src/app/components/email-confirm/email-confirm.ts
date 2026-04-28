import { Component } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js'
import { supabase } from '../../supabase.client';
import { Router } from '@angular/router';


@Component({
  selector: 'app-email-confirm',
  imports: [],
  templateUrl: './email-confirm.html',
  styleUrl: './email-confirm.css',
})
export class EmailConfirm {
  constructor(private router: Router){}


  ngOnInit() {
    supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session?.user?.email_confirmed_at) {
        // L'email vient d'être confirmé → rediriger
        this.router.navigate(['/acceuil']);
      }

      if (event === 'USER_UPDATED') {
        // Profil mis à jour (confirmation incluse)
        console.log('Utilisateur mis à jour', session?.user);
      }
    });
  }
}
