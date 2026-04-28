import { ChangeDetectorRef, Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiBase } from '../../services/api-base/api-base';

@Component({
  selector: 'app-view-meeting',
  imports: [],
  templateUrl: './view-meeting.html',
  styleUrl: './view-meeting.css',
})
export class ViewMeeting {

  constructor(
    private route: ActivatedRoute,
    private apiBase: ApiBase,
    private cdr: ChangeDetectorRef,
  ){}

  meeting: any = null

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');

    this.meeting = await this.apiBase.getMeetingById(id);
    this.cdr.detectChanges();
  }
}
