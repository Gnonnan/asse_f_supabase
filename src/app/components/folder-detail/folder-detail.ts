import { Component, OnInit, ChangeDetectorRef, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiBase } from '../../services/api-base/api-base';
import { Auth } from '../../services/auth/auth';


@Component({
  selector: 'app-folder-detail',
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './folder-detail.html',
  styleUrl: './folder-detail.css',
})
export class FolderDetail implements OnInit {
  folder: any = null;
  meetings: any[] = [];
  allMeetings: any[] = [];  // All user meetings for the add modal
  showAddModal = false;
  searchQuery = '';

  private folderId!: number;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiBase: ApiBase,
    private auth: Auth,
    private cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  async ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      const idParam = this.route.snapshot.paramMap.get('id');
      if (idParam) {
        this.folderId = Number(idParam);
        await this.loadFolder();
        await this.loadMeetings();
      }
    }
  }

  async loadFolder() {
    try {
      const user = await this.auth.getUser();
      if (user) {
        const folders = await this.apiBase.getFolders(user.id);
        this.folder = folders?.find((f: any) => f.id === this.folderId) || null;
        this.cdr.detectChanges();
      }
    } catch (error) {
      console.error('Error loading folder:', error);
    }
  }

  async loadMeetings() {
    try {
      this.meetings = await this.apiBase.getMeetingsInFolder(this.folderId);
      this.cdr.detectChanges();
    } catch (error) {
      console.error('Error loading meetings in folder:', error);
    }
  }

  async openAddModal() {
    this.showAddModal = true;
    try {
      this.allMeetings = await this.apiBase.getMeetings();
      // Filter out meetings already in this folder
      const folderMeetingIds = new Set(this.meetings.map(m => m.id));
      this.allMeetings = this.allMeetings.filter(m => !folderMeetingIds.has(m.id));
      this.cdr.detectChanges();
    } catch (error) {
      console.error('Error loading meetings:', error);
    }
  }

  closeAddModal() {
    this.showAddModal = false;
    this.searchQuery = '';
  }

  get filteredMeetings(): any[] {
    if (!this.searchQuery.trim()) return this.allMeetings;
    const q = this.searchQuery.toLowerCase();
    return this.allMeetings.filter((m: any) => 
      m.title?.toLowerCase().includes(q)
    );
  }

  async addMeeting(meetingId: number) {
    try {
      await this.apiBase.addMeetingToFolder(this.folderId, meetingId);
      this.closeAddModal();
      await this.loadMeetings();
    } catch (error) {
      console.error('Error adding meeting to folder:', error);
    }
  }

  async removeMeeting(meetingId: number) {
    try {
      await this.apiBase.removeMeetingFromFolder(this.folderId, meetingId);
      await this.loadMeetings();
    } catch (error) {
      console.error('Error removing meeting from folder:', error);
    }
  }

  navigateToMeeting(meeting: any) {
    if (!meeting.report_text || meeting.report_text.trim() === '') {
      return;
    }
    this.router.navigate(['/view-meeting', meeting.id]);
  }

  goBack() {
    this.router.navigate(['/folders']);
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
  }
}
