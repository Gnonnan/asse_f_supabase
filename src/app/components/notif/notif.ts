import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService, AppNotification } from '../../services/notification/notification.service';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-notif',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notif.html',
  styleUrl: './notif.css'
})
export class Notif implements OnInit {
  notifications$: Observable<AppNotification[]>;
  
  constructor(
    private notificationService: NotificationService,
    private router: Router
  ) {
    this.notifications$ = this.notificationService.notifications$;
  }

  ngOnInit(): void {
    this.notificationService.refreshNotifications();
  }

  markAsRead(notif: AppNotification) {
    if (!notif.is_read) {
      this.notificationService.markAsRead(notif.id);
    }
    
    // Navigate based on type
    if (this.router) {
      if (notif.type === 'transcription') {
        this.router.navigate(['/transcription']);
      } else if (notif.type === 'report') {
        this.router.navigate(['/report']);
      }
    }
  }

  getIcon(type: string): string {
    switch (type) {
      case 'transcription': return 'bx-microphone';
      case 'report': return 'bx-file';
      case 'password': return 'bx-lock-alt';
      case 'edit': return 'bx-edit';
      default: return 'bx-bell';
    }
  }
}
