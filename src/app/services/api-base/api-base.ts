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

  async markAllNotificationsAsRead(userId: string) {
    const { data, error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', userId)
      .eq('is_read', false)
      .select();

    if (error) throw error;
    return data;
  }

  // ===== TASKS =====

  async getTaskByMeetingId(meetingId: number) {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('meeting_id', meetingId)
      .single();

    if (error) throw error;
    return data;
  }

  async getIncompleteTasks() {
    const { data, error } = await supabase
      .from('tasks')
      .select('*, meeting(*)')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  async updateTask(meetingId: number, updates: any) {
    const { data, error } = await supabase
      .from('tasks')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('meeting_id', meetingId)
      .select();

    if (error) throw error;
    return data;
  }

  async deleteTask(id: number) {
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  // ===== FOLDERS =====

  async createFolder(name: string, creatorId: string, parentId?: number) {
    const folder: any = { name, creator_id: creatorId };
    if (parentId) folder.parent_id = parentId;

    const { data, error } = await supabase
      .from('folders')
      .insert([folder])
      .select();

    if (error) {
      console.error('Error creating folder:', error);
      throw error;
    }
    return data;
  }

  async getFolders(creatorId: string) {
    const { data, error } = await supabase
      .from('folders')
      .select('*')
      .eq('creator_id', creatorId)
      .is('parent_id', null)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  async getSubFolders(parentId: number) {
    const { data, error } = await supabase
      .from('folders')
      .select('*')
      .eq('parent_id', parentId)
      .order('name', { ascending: true });

    if (error) throw error;
    return data;
  }

  async renameFolder(id: number, newName: string) {
    const { data, error } = await supabase
      .from('folders')
      .update({ name: newName, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select();

    if (error) throw error;
    return data;
  }

  async deleteFolder(id: number) {
    const { error } = await supabase
      .from('folders')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  // ===== FOLDER ↔ MEETING (Junction) =====

  async addMeetingToFolder(folderId: number, meetingId: number) {
    const { data, error } = await supabase
      .from('folder_meetings')
      .insert([{ folder_id: folderId, meeting_id: meetingId }])
      .select();

    if (error) {
      console.error('Error adding meeting to folder:', error);
      throw error;
    }
    return data;
  }

  async removeMeetingFromFolder(folderId: number, meetingId: number) {
    const { error } = await supabase
      .from('folder_meetings')
      .delete()
      .eq('folder_id', folderId)
      .eq('meeting_id', meetingId);

    if (error) throw error;
  }

  async getMeetingsInFolder(folderId: number) {
    const { data, error } = await supabase
      .from('folder_meetings')
      .select('meeting:meeting(*)')
      .eq('folder_id', folderId)
      .order('added_at', { ascending: false });

    if (error) throw error;
    return data?.map((item: any) => item.meeting) || [];
  }

  // ===== MEETING DELETION =====

  async deleteMeeting(id: number) {
    const { error } = await supabase
      .from('meeting')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  async deleteOrphanedMeetings(currentUploadingId: number | null) {
    let query = supabase
      .from('meeting')
      .delete()
      .or('audio_url.is.null,audio_url.eq.""');

    if (currentUploadingId !== null) {
      query = query.neq('id', currentUploadingId);
    }

    const { error } = await query;
    if (error) {
      console.error('Error deleting orphaned meetings:', error);
      throw error;
    }
  }
}
