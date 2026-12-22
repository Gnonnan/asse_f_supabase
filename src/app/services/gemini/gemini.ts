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

        // The Edge Function may return a structured error inside the data payload
        // (e.g. when Gemini is unavailable after retry exhaustion → 503)
        const data = response.data;
        if (data?.error === 'service_unavailable') {
          const err: any = new Error(
            data.message || 'Le service de génération est temporairement indisponible.'
          );
          err.code = 'service_unavailable';
          throw err;
        }

        return data;
      })
    );
  }
}
