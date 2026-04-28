import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NwRData } from '../../services/shared/nw-r-data';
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

  constructor(private nwrdata: NwRData, private router: Router) {}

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

  sendData() {
    if (this.nomReunionInput && this.audioFile){
      const nom_reunion = this.nomReunionInput.trim();
      const nw_re_obj = { nom_reunion: nom_reunion, audio: this.audioFile};
      this.nwrdata.setData(nw_re_obj); 
      this.router.navigate(['/transcription']);
    }else{
      this.message = 'Veillez remplir tous les champs'
    }
  }
 
}