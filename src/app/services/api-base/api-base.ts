import { Injectable } from '@angular/core';
import { supabase } from '../../supabase.client';

@Injectable({providedIn: 'root',})
export class ApiBase {
  
  async insertMeeting(meeting: any) {
    const { data, error } = await supabase
      .from('meeting')
      .insert([meeting])
      .select();

    if (error) {
      console.error(error);
      throw error;
    }

    return data;
  }

  async getMeetings() {
    const { data, error } = await supabase
      .from('meeting')
      .select('*');

    if (error) throw error;
    return data;
  }

  async getMeetingById(id: any) {
    const { data, error } = await supabase
      .from('meeting')
      .select('*')
      .eq('id', id)
      .single(); 

    if (error) throw error;
    return data;
  }

  async searchMeetings(term: string) {
    const { data, error } = await supabase
      .from('meeting')
      .select('*')
      .ilike('title', `%${term}%`);

    if (error) {
      throw error;
    }

    return data;
  }

  async getMeetingsOrder() {
    const { data, error } = await supabase
      .from('meeting')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  async updateMeeting(id: any, updates: any) {
    const numericId = Number(id);
    console.log('Attempting update for ID:', numericId, 'with updates:', updates);
    
    const { data, error } = await supabase
      .from('meeting')
      .update(updates)
      .eq('id', numericId)
      .select();

    if (error) {
      console.error('Supabase update error:', error);
      throw error;
    }

    console.log('Update result from Supabase:', data);
    return data;
  }

  async getNotifications(userId: string) {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  async createNotification(notification: any) {
    const { data, error } = await supabase
      .from('notifications')
      .insert([notification])
      .select();

    if (error) {
      console.error('Error creating notification:', error);
      throw error;
    }

    return data;
  }

  async markNotificationAsRead(id: number) {
    const { data, error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', id)
      .select();

    if (error) throw error;
    return data;
  }
}
