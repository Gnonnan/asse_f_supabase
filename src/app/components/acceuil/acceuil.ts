import { ChangeDetectorRef, Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { MeetingPreview } from "../meeting-preview/meeting-preview";
import { ApiBase } from '../../services/api-base/api-base';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Router } from '@angular/router';

@Component({
  selector: 'app-acceuil',
  imports: [
    MeetingPreview,
    CommonModule,
    RouterLink
],
  templateUrl: './acceuil.html',
  styleUrl: './acceuil.css',
})
export class Acceuil implements OnInit{
  meetings: any[] = [];

  constructor(
    private apiBase: ApiBase,
    private cdr: ChangeDetectorRef,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ){}

  async ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      try {
        this.meetings = await this.apiBase.getMeetingsOrder();
        this.cdr.detectChanges();
      } catch (error) {
        console.error(error);
      }
    }
  }

  trackById(item: any) {
    return item.id;
  }

  navigate(id: any) {
    this.router.navigate(['/view-meeting', id]);
  }
}
