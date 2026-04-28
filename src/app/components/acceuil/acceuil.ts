import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { MeetingPreview } from "../meeting-preview/meeting-preview";
import { ApiBase } from '../../services/api-base/api-base';
import { CommonModule } from '@angular/common';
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
    private router: Router
  ){}

  async ngOnInit() {
    try {
      this.meetings = await this.apiBase.getMeetingsOrder();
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
}
