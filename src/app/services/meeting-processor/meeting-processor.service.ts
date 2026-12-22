import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject } from 'rxjs';
import { Assembly } from '../assembly/assembly';
import { Gemini } from '../gemini/gemini';
import { NotificationService } from '../notification/notification.service';
import { ApiBase } from '../api-base/api-base';
import { Auth } from '../auth/auth';
import { Router } from '@angular/router';
import { supabase } from '../../supabase.client';

export type ProcessStatus = 'idle' | 'transcribing' | 'reporting' | 'done' | 'error';

@Injectable({
  providedIn: 'root'
})
export class MeetingProcessorService {
  private statusSubject = new BehaviorSubject<ProcessStatus>('idle');
  status$ = this.statusSubject.asObservable();

  get currentStatus(): ProcessStatus {
    return this.statusSubject.value;
  }

  private transcriptionSubject = new BehaviorSubject<string>('');
  transcription$ = this.transcriptionSubject.asObservable();

  private reportSubject = new BehaviorSubject<string>('');
  report$ = this.reportSubject.asObservable();

  private incompleteTasksCountSubject = new BehaviorSubject<number>(0);
  incompleteTasksCount$ = this.incompleteTasksCountSubject.asObservable();

  private isAudioUploadingSubject = new BehaviorSubject<boolean>(false);
  isAudioUploading$ = this.isAudioUploadingSubject.asObservable();
  isAudioUploading = false;

  /** Emits user-facing error messages (e.g. service unavailable) for UI toasts */
  private reportErrorSubject = new BehaviorSubject<string>('');
  reportError$ = this.reportErrorSubject.asObservable();


  currentMeetingId: number | null = null;
  currentMeetingName: string = '';
  currentParticipants: string[] = [];
  currentAudioFile: File | null = null;
  private isBrowser: boolean;

  constructor(
    private assembly: Assembly,
    private gemini: Gemini,
    private notificationService: NotificationService,
    private apiBase: ApiBase,
    private auth: Auth,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
    if (this.isBrowser) {
      // Listen for session restoration or sign in events to refresh tasks count
      supabase.auth.onAuthStateChange((event) => {
        if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION' || event === 'USER_UPDATED') {
          this.refreshIncompleteTasksCount();
        }
      });
      this.refreshIncompleteTasksCount();
    }
  }

  async refreshIncompleteTasksCount() {
    try {
      const currentUploadingId = this.isAudioUploading ? this.currentMeetingId : null;
      await this.apiBase.deleteOrphanedMeetings(currentUploadingId);

      const tasks = await this.apiBase.getIncompleteTasks();
      this.incompleteTasksCountSubject.next(tasks ? tasks.length : 0);
    } catch (error) {
      console.error('Error refreshing tasks count:', error);
    }
  }

  async startTranscription(name: string, participants: string[], audio: File) {
    this.currentMeetingName = name;
    this.currentParticipants = participants;
    this.currentAudioFile = audio;
    this.statusSubject.next('transcribing');
    this.transcriptionSubject.next('');
    this.reportSubject.next('');

    try {
      const user = await this.auth.getUser();
      if (user) {
        // 1. Insert draft meeting to immediately trigger task creation in DB
        const meetings = await this.apiBase.insertMeeting({
          title: name,
          creator_id: user.id,
          transcript_text: null,
          report_text: null,
          audio_url: null
        });

        if (meetings && meetings.length > 0) {
          this.currentMeetingId = meetings[0].id;

          // Mark uploading as true BEFORE refreshing tasks
          // to prevent deleteOrphanedMeetings from deleting this draft meeting
          this.isAudioUploading = true;
          this.isAudioUploadingSubject.next(true);

          this.refreshIncompleteTasksCount();

          // 2. Start background audio upload
          this.uploadAudioInBackground(this.currentMeetingId!, audio, user.id);
        }
      }
    } catch (error) {
      console.error('Error inserting draft meeting:', error);
    }

    if (!this.currentMeetingId) {
      console.error('No currentMeetingId set, cannot start transcription');
      this.statusSubject.next('error');
      return;
    }

    // 3. Start assembly transcription
    this.assembly.sendAudio(audio, this.currentMeetingId).subscribe({
      next: async (res) => {
        this.transcriptionSubject.next(res.transcription);
        this.statusSubject.next('idle');
        this.notificationService.pushNotification('transcription', `Transcription terminée pour : ${this.currentMeetingName}`);

        // Update database with transcript text
        if (this.currentMeetingId) {
          try {
            await this.apiBase.updateMeeting(this.currentMeetingId, {
              transcript_text: res.transcription
            });
            this.refreshIncompleteTasksCount();
          } catch (err) {
            console.error('Error updating transcript in DB:', err);
          }
        }
      },
      error: (err) => {
        console.error('Transcription error:', err);
        this.statusSubject.next('error');
      }
    });
  }

  async uploadAudioInBackground(meetingId: number, audioFile: File, userId: string) {
    try {
      const fileName = `${userId}/${Date.now()}_${audioFile.name}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('meetings')
        .upload(fileName, audioFile);

      if (uploadError) {
        console.error('Background audio upload error:', uploadError);
      } else if (uploadData) {
        const { data: urlData } = supabase.storage
          .from('meetings')
          .getPublicUrl(uploadData.path);
        
        await this.apiBase.updateMeeting(meetingId, {
          audio_url: urlData.publicUrl
        });
        this.refreshIncompleteTasksCount();
      }
    } catch (err) {
      console.error('Error in uploadAudioInBackground:', err);
    } finally {
      this.isAudioUploading = false;
      this.isAudioUploadingSubject.next(false);
    }
  }

  generateReport(transcriptionText: string) {
    this.statusSubject.next('reporting');
    this.gemini.getReport(transcriptionText).subscribe({
      next: async (res) => {
        this.reportSubject.next(res.report);
        this.statusSubject.next('done');
        this.notificationService.pushNotification('report', `Rapport généré pour : ${this.currentMeetingName}`);

        // Update database with report text
        if (this.currentMeetingId) {
          try {
            await this.apiBase.updateMeeting(this.currentMeetingId, {
              report_text: res.report
            });
            this.refreshIncompleteTasksCount();
          } catch (err) {
            console.error('Error updating report in DB:', err);
          }
        }
      },
      error: (err) => {
        console.error('Report error:', err);

        // Show a user-friendly message when the generation service is temporarily overloaded
        if (err?.code === 'service_unavailable' || err?.message?.includes('temporairement')) {
          const msg = 'Le service de génération est temporairement surchargé. Merci de réessayer dans quelques instants.';
          this.reportErrorSubject.next(msg);
          this.notificationService.pushNotification('report', msg);
          this.statusSubject.next('idle'); // allow the user to retry
        } else {
          this.statusSubject.next('error');
        }
      }
    });
  }

  getPathFromUrl(url: string): string {
    const prefix = '/meetings/';
    const index = url.indexOf(prefix);
    if (index !== -1) {
      const path = url.substring(index + prefix.length);
      return path.split('?')[0];
    }
    return '';
  }

  async resumeTranscriptionIfNeeded(meeting: any) {
    if (!meeting.transcript_text && meeting.audio_url && this.currentStatus !== 'transcribing') {
      const filePath = this.getPathFromUrl(meeting.audio_url);
      if (filePath) {
        this.statusSubject.next('transcribing');
        this.transcriptionSubject.next('');
        this.assembly.transcribeExistingAudio(filePath, meeting.id).subscribe({
          next: async (res) => {
            this.transcriptionSubject.next(res.transcription);
            this.statusSubject.next('idle');
            this.notificationService.pushNotification('transcription', `Transcription terminée pour : ${meeting.title}`);
            
            await this.apiBase.updateMeeting(meeting.id, {
              transcript_text: res.transcription
            });
            this.refreshIncompleteTasksCount();
          },
          error: (err) => {
            console.error('Resumed transcription error:', err);
            this.statusSubject.next('error');
          }
        });
      }
    }
  }

  async resumeMeeting(meetingId: number) {
    try {
      const meeting = await this.apiBase.getMeetingById(meetingId);
      if (meeting) {
        this.currentMeetingId = meeting.id;
        this.currentMeetingName = meeting.title;
        this.currentParticipants = []; // Stored on-demand or transient

        this.transcriptionSubject.next(meeting.transcript_text || '');
        this.reportSubject.next(meeting.report_text || '');

        if (!meeting.report_text) {
          this.statusSubject.next('idle');
          this.router.navigate(['/transcription']);
          await this.resumeTranscriptionIfNeeded(meeting);
        } else {
          this.router.navigate(['/view-meeting', meetingId]);
        }
      }
    } catch (error) {
      console.error('Error resuming meeting:', error);
    }
  }

  async updateTranscript(text: string) {
    this.transcriptionSubject.next(text);
    if (this.currentMeetingId) {
      await this.apiBase.updateMeeting(this.currentMeetingId, {
        transcript_text: text
      });
      await this.refreshIncompleteTasksCount();
    }
  }

  async updateReport(text: string) {
    this.reportSubject.next(text);
    if (this.currentMeetingId) {
      await this.apiBase.updateMeeting(this.currentMeetingId, {
        report_text: text
      });
      await this.refreshIncompleteTasksCount();
    }
  }

  reset() {
    this.statusSubject.next('idle');
    this.transcriptionSubject.next('');
    this.reportSubject.next('');
    this.currentMeetingId = null;
    this.currentMeetingName = '';
    this.currentParticipants = [];
    this.currentAudioFile = null;
  }

  async cleanupUnfinishedMeeting() {
    if (this.currentMeetingId) {
      const meetingId = this.currentMeetingId;
      const session = await this.auth.waitForSession();
      if (session) {
        const token = session.access_token;
        const SUPABASE_URL = 'https://skdotkcmaqmugfscflaf.supabase.co';
        const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNrZG90a2NtYXFtdWdmc2NmbGFmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMzMjQxODcsImV4cCI6MjA4ODkwMDE4N30.c8C2sQVj3kSkTSk1M6Qqk97C0sU6aFT9RagGJOvkKwc';
        
        const headers = {
          'apikey': SUPABASE_KEY,
          'Authorization': `Bearer ${token}`
        };
        
        fetch(`${SUPABASE_URL}/rest/v1/meeting?id=eq.${meetingId}`, {
          method: 'DELETE',
          headers,
          keepalive: true
        });
      }
    }
  }
}
