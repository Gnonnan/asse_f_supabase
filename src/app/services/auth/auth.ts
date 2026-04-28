import { Injectable } from '@angular/core';
import { supabase } from '../../supabase.client';

@Injectable({ providedIn: 'root' })
export class Auth {

  async signIn(email: string, password: string) {
    return await supabase.auth.signInWithPassword({
      email,
      password
    });
  }

  async signUp(email: string, password: string) {
    return await supabase.auth.signUp({
      email,
      password
    });
  }

  async signOut() {
    return await supabase.auth.signOut();
  }


  async getUser() {
    const { data } = await supabase.auth.getUser();
    return data.user;
  }

  getCurrentSession() {
    return supabase.auth.getSession();
  }

  /*async logout() {
    await this.auth.signOut();
    this.router.navigate(['/login']);
  }*/

  isAuthenticated(session: any): boolean {
    return !!session?.session?.access_token;
  }


  async waitForSession() {
    let session = null;
    
    for (let i = 0; i < 5; i++) {
      const { data } = await supabase.auth.getSession();
      session = data.session;
    
      if (session) return session;
    
      await new Promise(res => setTimeout(res, 200));
    }
  
    return null;
  }
}