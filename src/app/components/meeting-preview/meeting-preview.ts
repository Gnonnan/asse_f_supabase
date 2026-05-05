import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-meeting-preview',
  imports: [CommonModule],
  templateUrl: './meeting-preview.html',
  styleUrl: './meeting-preview.css',
})
export class MeetingPreview {

  @Input() meeting!: {
    id: any;
    title: string;
    report_text: string;
    created_at?: string;
    updated_at?: string;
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
