import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NwRData } from '../../services/shared/nw-r-data';
import { Assembly } from '../../services/assembly/assembly';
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

    this.nwrdata.data$.subscribe(data => {
      if (!data || !data.audio || !data.nom_reunion){
        this.router.navigate(['/new-reunion']);
        return;
      };

      this.audioFile = data.audio;

      this.isLoading = true;
      this.assembly.sendAudio(this.audioFile!).subscribe({
        next: res => {
          this.transcription = res.transcription;

          const tempDiv = document.createElement('div');
          tempDiv.innerHTML = res.transcription;
          this.transcriptionText = tempDiv.textContent || tempDiv.innerText || '';
          this.nom_reunion = data.nom_reunion;
          this.participants = data.participants;
          this.audio = data.audio;

          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: err => {
          console.error(err);
          this.isLoading = false;
        }
      });

    });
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
    if (this.allowNavigation) {
      return true;
    }
    if (typeof window !== 'undefined') {
      return confirm("Voulez-vous vraiment quitter cette page ?");
    }
    return true;
  }

  goBack() {
    this.location.back();
  }

  ngOnDestroy(): void {
    // CKEditor gère sa propre destruction via le module Angular
  }
}

