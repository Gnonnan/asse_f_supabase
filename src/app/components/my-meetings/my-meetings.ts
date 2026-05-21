import { ChangeDetectorRef, Component, ElementRef, ViewChild, Inject, PLATFORM_ID } from '@angular/core';
import { MeetingPreview } from "../meeting-preview/meeting-preview";
import { ApiBase } from '../../services/api-base/api-base';
import { Router } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-my-meetings',
  imports: [
    CommonModule,
    MeetingPreview,
    FormsModule,
  ],
  templateUrl: './my-meetings.html',
  styleUrl: './my-meetings.css',
})
export class MyMeetings {
  meetings: any[] = [];
  private timeout: any;
  private _searchInput: string = '';

  @ViewChild('grid') grid!: ElementRef;
  @ViewChild('view') view!: ElementRef;

  get searchInput(): string {
    return this._searchInput;
  }

  set searchInput(value: string) {
    this._searchInput = value;

    clearTimeout(this.timeout);
    this.timeout = setTimeout(() => {
      this.loadMeetings();
    }, 300);
  }

  constructor(
    private apiBase: ApiBase,
    private cdr: ChangeDetectorRef,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ){}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadMeetings();
    }
  }

  async loadMeetings(): Promise<void> {
    try {
      const query = this.searchInput?.trim();

      if (query) {
        this.meetings = await this.apiBase.searchMeetings(query);
      } else {
        this.meetings = await this.apiBase.getMeetings();
      }

      this.cdr.detectChanges();
    } catch (error) {
      console.error(error);
    }
  }

  trackById(item: any) {
    return item.id;
  }

  navigate(id: any) {
    this.router.navigate(['/view-meeting', id]);
  }

  toggleView(){
    this.view.nativeElement.classList.toggle('active');
    this.grid.nativeElement.classList.toggle('cards-grid-2');
    this.grid.nativeElement.classList.toggle('cards-grid');
  }

  async onDeleteMeeting(id: any) {
    if (confirm("Êtes-vous sûr de vouloir supprimer cette réunion ? Cette action est irréversible.")) {
      try {
        await this.apiBase.deleteMeeting(id);
        await this.loadMeetings();
      } catch (error) {
        console.error('Erreur lors de la suppression de la réunion:', error);
        alert('Une erreur est survenue lors de la suppression.');
      }
    }
  }
}
