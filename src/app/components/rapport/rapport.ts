import { ChangeDetectorRef, Component } from '@angular/core';
import { Gemini } from '../../services/gemini/gemini';
import { NotificationService } from '../../services/notification/notification.service';
import { MeetingProcessorService } from '../../services/meeting-processor/meeting-processor.service';
import { ApiBase } from '../../services/api-base/api-base';
import { Router } from '@angular/router';
import { supabase } from '../../supabase.client';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Inject, PLATFORM_ID } from '@angular/core';
import { CKEditorModule, ChangeEvent } from '@ckeditor/ckeditor5-angular';
// import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-rapport',
  imports: [
    CommonModule,
    FormsModule,
    CKEditorModule
  ],
  templateUrl: './rapport.html',
  styleUrl: './rapport.css',
})
export class Rapport {
  rapport: string = '';
  isBrowser: boolean;
  isDropdownOpen: boolean = false;
  errorMessage: string = '';

  public Editor: any;
  public editorConfig = {
    toolbar: [
      'heading', '|',
      'bold', 'italic', 'link', 'bulletedList', 'numberedList', '|',
      'indent', 'outdent', '|',
      'insertTable', 'blockQuote', 'undo', 'redo'
    ],
    table: {
      contentToolbar: [
        'tableColumn', 'tableRow', 'mergeTableCells'
      ]
    },
    language: 'fr'
  };

  transcriptionText!: String;
  nom_reunion!: String;
  participants!: string[];
  audio!: File | null;

  creator_id!: String;
  private allowNavigation = false;

  constructor(
    private gemini: Gemini,
    private notificationService: NotificationService,
    private processor: MeetingProcessorService,
    private cdr: ChangeDetectorRef,
    private apiBase: ApiBase,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit() {
    if (this.isBrowser) {
      import('@ckeditor/ckeditor5-build-classic').then(module => {
        this.Editor = module.default;
        this.cdr.detectChanges();
      }).catch(err => {
        console.error('Rapport: Erreur chargement CKEditor:', err);
      });
    }

    this.processor.report$.subscribe(text => {
      this.rapport = text;
      this.cdr.detectChanges();
    });

    this.processor.transcription$.subscribe(text => {
      this.transcriptionText = text;
      this.cdr.detectChanges();
      
      // Auto-start report if transcription is available and report is empty
      if (text && !this.rapport && this.processor.currentStatus === 'idle') {
        this.processor.generateReport(text as string);
      }
    });

    this.processor.status$.subscribe(status => {
      // Clear error banner when generation restarts successfully
      if (status === 'reporting') {
        this.errorMessage = '';
      }
      this.cdr.detectChanges();
    });

    // Display a toast when Gemini service is temporarily unavailable
    this.processor.reportError$.subscribe(msg => {
      if (msg) {
        this.showTemporaryError(msg);
      }
    });

    this.nom_reunion = this.processor.currentMeetingName;
    this.participants = this.processor.currentParticipants;

    if (!this.nom_reunion && !this.rapport) {
      this.router.navigate(['/new-reunion']);
    }
  }

  dismissError() {
    this.errorMessage = '';
  }

  showTemporaryError(message: string) {
    this.errorMessage = message;
    this.cdr.detectChanges();
  }

  retryReport() {
    this.errorMessage = '';
    if (this.transcriptionText) {
      this.processor.generateReport(this.transcriptionText as string);
    }
  }


  public onChange({ editor }: ChangeEvent) {
    this.rapport = editor.getData();
  }

  toggleDropdown() {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  async exportToPDF() {
    if (!this.isBrowser) return;
    this.isDropdownOpen = false;
    
    try {
      const { jsPDF } = await import('jspdf');
      
      const element = document.createElement('div');
      element.innerHTML = `
        <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.6; padding: 20px;">
          <h1 style="color: #2c3e50; border-bottom: 2px solid #3498db; padding-bottom: 10px; margin-bottom: 20px;">
            ${this.nom_reunion || 'Rapport'}
          </h1>
          ${this.rapport}
        </div>
      `;
      element.style.width = '550px';
      
      const pdf = new jsPDF('p', 'pt', 'a4');
      
      await pdf.html(element, {
        callback: (doc) => {
          doc.save(`${this.nom_reunion || 'rapport'}.pdf`);
        },
        margin: [40, 40, 40, 40],
        autoPaging: 'text',
        x: 0,
        y: 0,
        width: 515,
        windowWidth: 600
      });

    } catch (error) {
      console.error('Erreur lors de l\'export PDF:', error);
      alert('Une erreur est survenue lors de la génération du PDF.');
    }
  }

  async exportToWord() {
    if (!this.isBrowser) return;
    this.isDropdownOpen = false;
    
    try {
      const header = "<html xmlns:o='urn:schemas-microsoft-com:office:office' "+
            "xmlns:w='urn:schemas-microsoft-com:office:word' "+
            "xmlns='http://www.w3.org/TR/REC-html40'>"+
            "<head><meta charset='utf-8'><title>Export Word</title></head><body>";
      const footer = "</body></html>";
      const sourceHTML = header + 
                         `<h1>${this.nom_reunion || 'Rapport'}</h1>` + 
                         this.rapport + 
                         footer;
      
      const source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(sourceHTML);
      const fileDownload = document.createElement("a");
      document.body.appendChild(fileDownload);
      fileDownload.href = source;
      fileDownload.download = `${this.nom_reunion || 'rapport'}.doc`;
      fileDownload.click();
      document.body.removeChild(fileDownload);
    } catch (error) {
      console.error('Erreur lors de l\'export Word:', error);
      alert('Une erreur est survenue lors de la génération du document Word.');
    }
  }

  async addMeeting() {
    this.allowNavigation = true;
    const { data } = await supabase.auth.getSession();

    if (data.session) {
      this.creator_id = data.session.user.id;
    }

    try {
      let meetingData = null;

      if (this.processor.currentMeetingId) {
        // Meeting already inserted, just update the final transcript and report text
        meetingData = await this.apiBase.updateMeeting(this.processor.currentMeetingId, {
          title: this.nom_reunion,
          transcript_text: this.transcriptionText,
          report_text: this.rapport
        });
      } else {
        // Fallback if no currentMeetingId is set
        let audioUrl = '';
        const audioFile = this.processor.currentAudioFile;
        
        if (audioFile && data.session) {
          const fileName = `${data.session.user.id}/${Date.now()}_${audioFile.name}`;
          const { data: uploadData, error: uploadError } = await supabase.storage
            .from('meetings')
            .upload(fileName, audioFile);

          if (uploadError) {
            console.error('Audio upload error:', uploadError);
          } else if (uploadData) {
            const { data: urlData } = supabase.storage
              .from('meetings')
              .getPublicUrl(uploadData.path);
            audioUrl = urlData.publicUrl;
          }
        }

        meetingData = await this.apiBase.insertMeeting({ 
          title: this.nom_reunion, 
          transcript_text: this.transcriptionText, 
          report_text: this.rapport, 
          creator_id: this.creator_id,
          audio_url: audioUrl || null
        });
      }

      if (meetingData) {
        // Refresh tasks count
        this.processor.refreshIncompleteTasksCount();
        this.notificationService.pushNotification('task', `La réunion "${this.nom_reunion}" a été enregistrée avec succès.`);
        this.processor.reset();
        this.router.navigate(['/acceuil']);
      }

    } catch (error) {
      console.error(error);
    }
  }

  canDeactivate(): boolean {
    return true; // Background processing enabled
  }

  ngOnDestroy(): void {
    // CKEditor gère sa propre destruction via le module Angular
  }
}
