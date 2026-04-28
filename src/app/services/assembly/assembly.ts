import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class Assembly {
  private url = 'http://127.0.0.1:8000/transcribe/';

  constructor(private http: HttpClient) {}

  sendAudio(file: File) {
    const formData = new FormData();
    formData.append('audio', file);

    return this.http.post<any>(this.url, formData);
  }
}
