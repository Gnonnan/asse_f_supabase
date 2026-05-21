import { ChangeDetectorRef, Component, Inject, PLATFORM_ID } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiBase } from '../../services/api-base/api-base';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CKEditorModule } from '@ckeditor/ckeditor5-angular';
import { NotificationService } from '../../services/notification/notification.service';

@Component({
  selector: 'app-edit-meeting',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CKEditorModule
  ],
  templateUrl: './edit-meeting.html',
  styleUrl: './edit-meeting.css',
})
export class EditMeeting {
  meeting: any = null;
  reportContent: string = '';
  isBrowser: boolean;
  isSaving: boolean = false;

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
    private route: ActivatedRoute,
    private router: Router,
    private apiBase: ApiBase,
    private notificationService: NotificationService,
    private cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  async ngOnInit() {
    if (this.isBrowser) {
      // Load CKEditor
      import('@ckeditor/ckeditor5-build-classic').then(module => {
        this.Editor = module.default;
        this.cdr.detectChanges();
      });

      const id = this.route.snapshot.paramMap.get('id');
      if (id) {
        try {
          this.meeting = await this.apiBase.getMeetingById(id);
          this.reportContent = this.meeting.report_text;
          this.cdr.detectChanges();
        } catch (error) {
          console.error('Erreur lors du chargement de la réunion:', error);
          this.router.navigate(['/acceuil']);
        }
      }
    }
  }

  public onReady(editor: any) {
    // On peut récupérer l'instance de l'éditeur si besoin
  }

  async saveChanges() {
    if (!this.meeting || this.isSaving) return;

    this.isSaving = true;
    console.log('Saving changes for meeting:', this.meeting.id);
    try {
      const result = await this.apiBase.updateMeeting(this.meeting.id, {
        title: this.meeting.title,
        report_text: this.reportContent,
        updated_at: new Date().toISOString()
      });
      console.log('Save successful:', result);
      this.notificationService.pushNotification('edit', `Le rapport "${this.meeting.title}" a été modifié.`);
      this.router.navigate(['/view-meeting', this.meeting.id]);
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
      alert('Une erreur est survenue lors de la sauvegarde des modifications.');
    } finally {
      this.isSaving = false;
      this.cdr.detectChanges();
    }
  }

  cancel() {
    if (this.meeting) {
      this.router.navigate(['/view-meeting', this.meeting.id]);
    } else {
      this.router.navigate(['/acceuil']);
    }
  }
}
