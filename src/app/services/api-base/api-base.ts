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
}
