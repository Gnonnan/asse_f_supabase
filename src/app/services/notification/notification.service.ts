import { Injectable } from '@angular/core';
import { ApiBase } from '../api-base/api-base';
import { Auth } from '../auth/auth';
import { BehaviorSubject } from 'rxjs';

export interface AppNotification {
  id: number;
  user_id: string;
  message: string;
  type: 'transcription' | 'report' | 'password' | 'edit' | 'folder' | 'task';
  is_read: boolean;
  created_at: string;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notificationsSubject = new BehaviorSubject<AppNotification[]>([]);
  notifications$ = this.notificationsSubject.asObservable();

  private unreadCountSubject = new BehaviorSubject<number>(0);
  unreadCount$ = this.unreadCountSubject.asObservable();

  constructor(private apiBase: ApiBase, private auth: Auth) {
    this.refreshNotifications();
  }

  async refreshNotifications() {
    const user = await this.auth.getUser();
    if (user) {
      try {
        const notifs = await this.apiBase.getNotifications(user.id);
        this.notificationsSubject.next(notifs || []);
        this.updateUnreadCount(notifs || []);
      } catch (error) {
        console.error('Error refreshing notifications:', error);
      }
    }
  }

  private updateUnreadCount(notifs: AppNotification[]) {
    const count = notifs.filter(n => !n.is_read).length;
    this.unreadCountSubject.next(count);
  }

  async pushNotification(type: AppNotification['type'], message: string) {
    console.log('Pushing notification:', type, message);
    const user = await this.auth.getUser();
    if (user) {
      try {
        const result = await this.apiBase.createNotification({
          user_id: user.id,
          type,
          message,
          is_read: false
        });
        console.log('Notification pushed successfully:', result);
        await this.refreshNotifications();
      } catch (error) {
        console.error('Error pushing notification:', error);
      }
    } else {
      console.warn('Cannot push notification: No user logged in');
    }
  }

  async markAsRead(id: number) {
    try {
      await this.apiBase.markNotificationAsRead(id);
      await this.refreshNotifications();
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  }

  async markAllAsRead() {
    const user = await this.auth.getUser();
    if (user) {
      try {
        await this.apiBase.markAllNotificationsAsRead(user.id);
        await this.refreshNotifications();
      } catch (error) {
        console.error('Error marking all notifications as read:', error);
      }
    }
  }
}
