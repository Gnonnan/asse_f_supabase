import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { SidebarService } from '../../services/sidebar/sidebar.service';
import { NotificationService } from '../../services/notification/notification.service';
import { MeetingProcessorService } from '../../services/meeting-processor/meeting-processor.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-menu',
  imports: [
    RouterLink,
    RouterLinkActive,
    CommonModule
  ],
  templateUrl: './menu.html',
  styleUrl: './menu.css',
})
export class Menu {
  constructor(
    public router: Router,
    public sidebarService: SidebarService,
    public notificationService: NotificationService,
    public meetingProcessor: MeetingProcessorService
  ){}
}
