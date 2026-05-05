import { Injectable } from '@angular/core';
import { BehaviorSubject, tap } from 'rxjs';
import { Assembly } from '../assembly/assembly';
import { Gemini } from '../gemini/gemini';
import { NotificationService } from '../notification/notification.service';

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

  currentMeetingName: string = '';
  currentParticipants: string[] = [];
  currentAudioFile: File | null = null;

  constructor(
    private assembly: Assembly,
    private gemini: Gemini,
    private notificationService: NotificationService
  ) {}

  startTranscription(name: string, participants: string[], audio: File) {
    this.currentMeetingName = name;
    this.currentParticipants = participants;
    this.currentAudioFile = audio;
    this.statusSubject.next('transcribing');
    this.transcriptionSubject.next('');
    this.reportSubject.next('');

    this.assembly.sendAudio(audio).subscribe({
      next: (res) => {
        this.transcriptionSubject.next(res.transcription);
        this.statusSubject.next('idle'); // Status between steps is idle or we can keep it as 'transcribing_done'
        this.notificationService.pushNotification('transcription', `Transcription terminée pour : ${this.currentMeetingName}`);
      },
      error: (err) => {
        console.error('Transcription error:', err);
        this.statusSubject.next('error');
      }
    });
  }

  generateReport(transcriptionText: string) {
    this.statusSubject.next('reporting');
    this.gemini.getReport(transcriptionText).subscribe({
      next: (res) => {
        this.reportSubject.next(res.report);
        this.statusSubject.next('done');
        this.notificationService.pushNotification('report', `Rapport généré pour : ${this.currentMeetingName}`);
      },
      error: (err) => {
        console.error('Report error:', err);
        this.statusSubject.next('error');
      }
    });
  }

  reset() {
    this.statusSubject.next('idle');
    this.transcriptionSubject.next('');
    this.reportSubject.next('');
    this.currentMeetingName = '';
    this.currentParticipants = [];
    this.currentAudioFile = null;
  }
}
