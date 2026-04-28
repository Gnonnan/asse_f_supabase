import { ChangeDetectorRef, Component } from '@angular/core';
import { NwRData } from '../../services/shared/nw-r-data';
import { Gemini } from '../../services/gemini/gemini';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ApiBase } from '../../services/api-base/api-base';
import { Router } from '@angular/router';
import { supabase } from '../../supabase.client';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Inject, PLATFORM_ID } from '@angular/core';
import { CKEditorModule } from '@ckeditor/ckeditor5-angular';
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
    private nwrdata: NwRData, 
    private gemini: Gemini,
    private sanitizer: DomSanitizer,
    private cdr: ChangeDetectorRef,
    private apiBase: ApiBase,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit() {
    if (this.isBrowser) {
      console.log('Rapport: Tentative de chargement de CKEditor...');
      import('@ckeditor/ckeditor5-build-classic').then(module => {
        console.log('Rapport: CKEditor chargé avec succès');
        this.Editor = module.default;
        this.cdr.detectChanges();
      }).catch(err => {
        console.error('Rapport: Erreur chargement CKEditor:', err);
      });
    }

    this.nwrdata.data$.subscribe(data => {
      if (!data || !data.transcriptionText || !data.nom_reunion){
        this.router.navigate(['/new-reunion']);
      };

      if (data) {
        this.transcriptionText = data.transcriptionText;
        this.nom_reunion = data.nom_reunion;

        this.gemini.getReport(data.transcriptionText).subscribe({
          next: res => {
            this.rapport = res.report;
            this.cdr.detectChanges();
          },
          error: err => {
            console.error(err);
          }
        });
      }
    });
  }

  async addMeeting() {
    this.allowNavigation = true;
    const { data } = await supabase.auth.getSession();

    if (data.session) {
      this.creator_id = data.session.user.id;
    }

    try {
      const data = await this.apiBase.insertMeeting({ 
        title: this.nom_reunion, 
        transcript_text: this.transcriptionText, 
        report_text: this.rapport, 
        creator_id: this.creator_id
      });

      if (data) {
        this.router.navigate(['/acceuil']);
      }

    } catch (error) {
      console.error(error);
    }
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

  ngOnDestroy(): void {
    // CKEditor gère sa propre destruction via le module Angular
  }
}
