import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NwRData } from '../../services/shared/nw-r-data';
import { Assembly } from '../../services/assembly/assembly';
import { NotificationService } from '../../services/notification/notification.service';
import { MeetingProcessorService } from '../../services/meeting-processor/meeting-processor.service';
import { Router } from '@angular/router';
import { Location, CommonModule, isPlatformBrowser } from '@angular/common';
import { Inject, PLATFORM_ID } from '@angular/core';
import { CKEditorModule, ChangeEvent } from '@ckeditor/ckeditor5-angular';
// Import dynamique utilisé dans ngOnInit pour éviter les erreurs SSR window is not defined
// import ClassicEditor from '@ckeditor/ckeditor5-build-classic';

@Component({
  selector: 'app-transcription',
  imports: [
    CommonModule,
    FormsModule,
    CKEditorModule
  ],
  templateUrl: './transcription.html',
  styleUrl: './transcription.css',
})

export class Transcription implements OnInit {
  audioFile: File | null = null;
  transcription: string = '';
  transcriptionText!: string;
  nom_reunion!: string;
  participants!: string[];
  audio!: File | null;
  isLoading = false;
  isBrowser: boolean;
  private allowNavigation = false;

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

  constructor(
    private nwrdata: NwRData,
    private assembly: Assembly,
    private notificationService: NotificationService,
    private processor: MeetingProcessorService,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private location: Location,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit() {
    if (this.isBrowser) {
      console.log('Transcription: Tentative de chargement de CKEditor...');
      import('@ckeditor/ckeditor5-build-classic').then(module => {
        console.log('Transcription: CKEditor chargé avec succès');
        this.Editor = module.default;
        this.cdr.detectChanges();
      }).catch(err => {
        console.error('Transcription: Erreur chargement CKEditor:', err);
      });
    }

    this.processor.transcription$.subscribe(text => {
      this.transcription = text;
      if (text && typeof document !== 'undefined') {
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = text;
        this.transcriptionText = tempDiv.textContent || tempDiv.innerText || '';
      }
      this.cdr.detectChanges();
    });

    this.processor.status$.subscribe(status => {
      this.isLoading = (status === 'transcribing');
      this.cdr.detectChanges();
    });

    this.nom_reunion = this.processor.currentMeetingName;
    this.participants = this.processor.currentParticipants;
    this.audio = this.processor.currentAudioFile;

    if (!this.nom_reunion && !this.transcription) {
      this.router.navigate(['/new-reunion']);
    }
  }

  public onEditorChange({ editor }: ChangeEvent) {
    const data = editor.getData();
    this.transcription = data;
    
    if (typeof document !== 'undefined') {
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = data;
      this.transcriptionText = tempDiv.textContent || tempDiv.innerText || '';
    }
  }

  sendData() {
    this.allowNavigation = true;
    const nw_re_obj = { nom_reunion: this.nom_reunion, audio: this.audio, transcriptionText: this.transcriptionText};
    this.nwrdata.setData(nw_re_obj);
    this.router.navigate(['/report']);
  }

  canDeactivate(): boolean {
    return true; // Background processing is enabled
  }

  goBack() {
    this.location.back();
  }

  ngOnDestroy(): void {
    // CKEditor gère sa propre destruction via le module Angular
  }
}

