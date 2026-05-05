import { Injectable } from '@angular/core';
import { supabase } from '../../supabase.client';
import { from, map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Gemini {

  constructor() {}

  getReport(transcript: string) {
    return from(supabase.functions.invoke('generate-report', {
      body: { transcript },
    })).pipe(
      map(response => {
        if (response.error) throw response.error;
        return response.data;
      })
    );
  }
}
