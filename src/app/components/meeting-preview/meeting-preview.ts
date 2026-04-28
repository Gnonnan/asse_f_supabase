import { Component, Input, Output, EventEmitter } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-meeting-preview',
  imports: [],
  templateUrl: './meeting-preview.html',
  styleUrl: './meeting-preview.css',
})
export class MeetingPreview {

  @Input() meeting!: {
    id: any;
    title: string;
    report_text: string;
  };

  @Output() select = new EventEmitter<any>();

  constructor(private sanitizer: DomSanitizer) {}

  formatText(text: string): SafeHtml {
    const formatted = text.replace(/\n/g, '<br>');
    return this.sanitizer.bypassSecurityTrustHtml(formatted);
  }

  onClick() {
    this.select.emit(this.meeting.id);
  }
}
