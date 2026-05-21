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

  async updatePassword(newPassword: string, currentPassword?: string) {
    return await supabase.auth.updateUser({
      password: newPassword,
      current_password: currentPassword
    });
  }


  async getUser() {
    const { data } = await supabase.auth.getUser();
    return data.user;
  }

  async signInWithGoogle() {
    return await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin + '/acceuil'
      }
    });
  }

  getUserMetadata(user: any) {
    if (!user) return null;
    return {
      full_name: user.user_metadata?.full_name || user.user_metadata?.name || '',
      avatar_url: user.user_metadata?.avatar_url || user.user_metadata?.picture || '',
      email: user.email
    };
  }

  async resetPasswordForEmail(email: string) {
    return await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: typeof window !== 'undefined' 
        ? window.location.origin + '/reset-password' 
        : 'http://localhost:4200/reset-password'
    });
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