import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class UploadAudio {
  private apiUrl = 'https://ton-api.com/upload'; // remplace par ton URL

  constructor(private http: HttpClient) {}

  uploadAudio(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('audio', file, file.name); // clé 'audio' côté serveur
    return this.http.post(this.apiUrl, formData);
  }
}

// à modifier

