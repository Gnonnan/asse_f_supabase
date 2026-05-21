import { Injectable } from '@angular/core';
import { supabase } from '../../supabase.client';
import { from, map, switchMap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Assembly {

  constructor() {}

  sendAudio(file: File, meetingId: number) {
    const filePath = `transcribe/${Date.now()}_${file.name}`;

    return from(supabase.storage.from('meetings').upload(filePath, file)).pipe(
      switchMap(uploadRes => {
        if (uploadRes.error) throw uploadRes.error;
        
        return from(supabase.functions.invoke('transcribe', {
          body: { filePath: uploadRes.data.path, meetingId },
        }));
      }),
      map(response => {
        if (response.error) throw response.error;
        return response.data;
      })
    );
  }

  transcribeExistingAudio(filePath: string, meetingId: number) {
    return from(supabase.functions.invoke('transcribe', {
      body: { filePath, meetingId },
    })).pipe(
      map(response => {
        if (response.error) throw response.error;
        return response.data;
      })
    );
  }
}
