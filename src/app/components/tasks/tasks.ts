import { Component, OnInit, ChangeDetectorRef, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ApiBase } from '../../services/api-base/api-base';
import { MeetingProcessorService } from '../../services/meeting-processor/meeting-processor.service';
import { Auth } from '../../services/auth/auth';
import { Router } from '@angular/router';

@Component({
  selector: 'app-tasks',
  imports: [
    CommonModule,
  ],
  templateUrl: './tasks.html',
  styleUrl: './tasks.css'
})
export class TasksComponent implements OnInit {
  tasks: any[] = [];
  isLoading = true;
  isBrowser: boolean;

  constructor(
    private apiBase: ApiBase,
    private processor: MeetingProcessorService,
    private auth: Auth,
    private router: Router,
    private cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  async ngOnInit() {
    if (this.isBrowser) {
      await this.auth.waitForSession();
      await this.loadTasks();
    }
  }

  async loadTasks() {
    this.isLoading = true;
    try {
      const currentUploadingId = this.processor.isAudioUploading ? this.processor.currentMeetingId : null;
      await this.apiBase.deleteOrphanedMeetings(currentUploadingId);

      this.tasks = await this.apiBase.getIncompleteTasks();
      
      // Update menu badge count to be in sync
      this.processor.refreshIncompleteTasksCount();
      
      this.cdr.detectChanges();
    } catch (error) {
      console.error('Error loading incomplete tasks:', error);
    } finally {
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }

  resumeTask(task: any) {
    this.processor.resumeMeeting(task.meeting_id);
  }

  async cancelTask(event: Event, task: any) {
    event.stopPropagation();
    
    if (confirm("Êtes-vous sûr de vouloir annuler ? La réunion créée et la tâche seront supprimées de la base de données et le processus est irréversible.")) {
      try {
        this.isLoading = true;
        // Delete task first
        if (task.id) {
          await this.apiBase.deleteTask(task.id);
        }
        // Then delete meeting
        if (task.meeting_id) {
          await this.apiBase.deleteMeeting(task.meeting_id);
        }
        
        // Refresh tasks
        await this.loadTasks();
        
      } catch (error) {
        console.error('Error cancelling task:', error);
        alert("Une erreur est survenue lors de l'annulation de la tâche.");
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    }
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  getTaskProgress(task: any): number {
    let count = 0;
    if (task.has_audio) count++;
    if (task.has_transcript) count++;
    if (task.has_report) count++;
    return Math.round((count / 3) * 100);
  }
}
