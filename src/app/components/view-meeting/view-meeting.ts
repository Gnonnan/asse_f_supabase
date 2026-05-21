import { ChangeDetectorRef, Component, Inject, PLATFORM_ID } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiBase } from '../../services/api-base/api-base';
import { CommonModule, isPlatformBrowser, Location } from '@angular/common';

@Component({
  selector: 'app-view-meeting',
  imports: [
    CommonModule
  ],
  templateUrl: './view-meeting.html',
  styleUrl: './view-meeting.css',
})
export class ViewMeeting {
  isBrowser: boolean;
  isDropdownOpen: boolean = false;
  isMoreDropdownOpen: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiBase: ApiBase,
    private cdr: ChangeDetectorRef,
    private location: Location,
    @Inject(PLATFORM_ID) private platformId: Object
  ){
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  meeting: any = null

  async ngOnInit() {
    if (this.isBrowser) {
      const id = this.route.snapshot.paramMap.get('id');

      this.meeting = await this.apiBase.getMeetingById(id);
      this.cdr.detectChanges();
    }
  }

  toggleDropdown() {
    this.isDropdownOpen = !this.isDropdownOpen;
    if (this.isDropdownOpen) this.isMoreDropdownOpen = false;
  }

  toggleMoreDropdown() {
    this.isMoreDropdownOpen = !this.isMoreDropdownOpen;
    if (this.isMoreDropdownOpen) this.isDropdownOpen = false;
  }

  editMeeting() {
    if (this.meeting) {
      this.router.navigate(['/edit-meeting', this.meeting.id]);
    }
  }

  goBack() {
    this.router.navigate(['/my-meetings']);
  }

  async exportToPDF() {
    if (!this.isBrowser || !this.meeting) return;
    this.isDropdownOpen = false;
    
    try {
      const { jsPDF } = await import('jspdf');
      
      // On crée un conteneur temporaire pour le rendu
      const element = document.createElement('div');
      element.innerHTML = `
        <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.6; padding: 20px;">
          <h1 style="color: #2c3e50; border-bottom: 2px solid #3498db; padding-bottom: 10px; margin-bottom: 20px;">
            ${this.meeting.title || 'Rapport'}
          </h1>
          ${this.meeting.report_text}
        </div>
      `;
      element.style.width = '550px'; // Ajusté pour tenir sur une page A4 avec marges
      
      const pdf = new jsPDF('p', 'pt', 'a4');
      
      await pdf.html(element, {
        callback: (doc) => {
          doc.save(`${this.meeting.title || 'rapport'}.pdf`);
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
    if (!this.isBrowser || !this.meeting) return;
    this.isDropdownOpen = false;
    
    try {
      const header = "<html xmlns:o='urn:schemas-microsoft-com:office:office' "+
            "xmlns:w='urn:schemas-microsoft-com:office:word' "+
            "xmlns='http://www.w3.org/TR/REC-html40'>"+
            "<head><meta charset='utf-8'><title>Export Word</title></head><body>";
      const footer = "</body></html>";
      const sourceHTML = header + 
                         `<h1>${this.meeting.title || 'Rapport'}</h1>` + 
                         this.meeting.report_text + 
                         footer;
      
      const source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(sourceHTML);
      const fileDownload = document.createElement("a");
      document.body.appendChild(fileDownload);
      fileDownload.href = source;
      fileDownload.download = `${this.meeting.title || 'rapport'}.doc`;
      fileDownload.click();
      document.body.removeChild(fileDownload);
    } catch (error) {
      console.error('Erreur lors de l\'export Word:', error);
      alert('Une erreur est survenue lors de la génération du document Word.');
    }
  }
}
