import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MeetingProcessorService } from '../../services/meeting-processor/meeting-processor.service';
import { Router } from '@angular/router';


@Component({
  selector: 'app-new-reunion',
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './new-reunion.html',
  styleUrl: './new-reunion.css',
})
export class NewReunion {
  participants: string[] = [];
  participantInput: string = '';
  nomReunionInput: string = '';
  fileName: string = '';
  audioFile!: File | null;
  message!: string;

  constructor(
    private router: Router,
    private processor: MeetingProcessorService
  ) {}

  ngOnInit() {
  }

  showFile(event: Event): any {
    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {

      this.audioFile = input.files[0]; 
      this.fileName = input.files[0].name;

      return this.audioFile
    }
  }

  addParticipant(): void {
    const value = this.participantInput.trim();
  
    if (value) {
      this.participants.push(value);
      this.participantInput = '';
    }
  }

  async sendData() {
    if (this.nomReunionInput && this.audioFile){
      const nom_reunion = this.nomReunionInput.trim();
      
      // Await startTranscription so the draft meeting is inserted and currentMeetingId is set
      await this.processor.startTranscription(nom_reunion, this.participants, this.audioFile);
      
      this.router.navigate(['/transcription']);
    }else{
      this.message = 'Veillez remplir tous les champs'
    }
  }
 
}