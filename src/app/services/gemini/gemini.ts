import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class Gemini {
  private url = 'http://127.0.0.1:8000/report/';

  constructor(private http: HttpClient) {}

  getReport(transcript: string) {
    const formData = new FormData();
    formData.append('transcript', transcript);

    return this.http.post<any>(this.url, formData, {responseType: 'json'});
  }
}
