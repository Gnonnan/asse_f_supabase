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

  @Input() showDelete: boolean = false;

  @Output() select = new EventEmitter<any>();
  @Output() delete = new EventEmitter<any>();

  constructor(private sanitizer: DomSanitizer) {}

  get isIncomplete(): boolean {
    return !this.meeting.report_text || this.meeting.report_text.trim() === '';
  }

  formatText(text: string): SafeHtml {
    const formatted = text.replace(/\n/g, '<br>');
    return this.sanitizer.bypassSecurityTrustHtml(formatted);
  }

  onClick() {
    if (this.isIncomplete) {
      return;
    }
    this.select.emit(this.meeting.id);
  }

  onDelete(event: Event) {
    event.stopPropagation();
    this.delete.emit(this.meeting.id);
  }
}
