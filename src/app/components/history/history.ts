import { ChangeDetectorRef, Component, ElementRef, ViewChild } from '@angular/core';
import { MeetingPreview } from "../meeting-preview/meeting-preview";
import { ApiBase } from '../../services/api-base/api-base';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-history',
  imports: [
    CommonModule,
    MeetingPreview,
    FormsModule,
  ],
  templateUrl: './history.html',
  styleUrl: './history.css',
})
export class History {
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
    private router: Router
  ){}

  ngOnInit(): void {
    this.loadMeetings();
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
}
