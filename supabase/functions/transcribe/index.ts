import { AssemblyAI } from "assemblyai"
import { createClient } from 'npm:@supabase/supabase-js@2.42.0'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req: Request) => {
  console.log(`[Transcribe] Request received: ${req.method}`)

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { filePath, meetingId } = await req.json()
    console.log(`[Transcribe] Processing filePath: ${filePath}, meetingId: ${meetingId}`)

    if (!filePath) {
      throw new Error('No filePath provided')
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const apiKey = Deno.env.get('ASSEMBLYAI_API_KEY')
    if (!apiKey) {
      throw new Error('ASSEMBLYAI_API_KEY is not configured')
    }

    console.log("Statut: planifié")

    const client = new AssemblyAI({ apiKey })

    // 1. Générer un URL signé pour AssemblyAI
    console.log('[Transcribe] Generating signed URL...')
    const { data: signedUrlData, error: signedUrlError } = await supabaseAdmin
      .storage
      .from('meetings')
      .createSignedUrl(filePath, 3600) // 1 heure de validité

    if (signedUrlError) {
      throw new Error(`Error generating signed URL: ${signedUrlError.message}`)
    }


    console.log('[Transcribe] Starting transcription from URL...')
    const transcript = await client.transcripts.transcribe({
      audio: signedUrlData.signedUrl,
      // speech_model est déprécié, on laisse AssemblyAI utiliser le meilleur modèle par défaut
      // ou on utilise 'model' si supporté par la version du SDK.
      language_detection: true,
      speaker_labels: true,
    })

    console.log("Statut: en cours")
    
    console.log(`[Transcribe] Transcription status: ${transcript.status}`)

    if (transcript.status === 'error') {
      throw new Error(`AssemblyAI Error: ${transcript.error}`)
    }



    // 2. Formatter la transcription
    let formattedTranscription = ""
    if (transcript.utterances && transcript.utterances.length > 0) {
      for (const utterance of transcript.utterances) {
        let speakerText = `Speaker ${utterance.speaker}: `
        if (utterance.words) {
          for (const word of utterance.words) {
            const start = word.start / 1000
            const end = word.end / 1000
            speakerText += `<span data-start='${start}' data-end='${end}' >${word.text} </span>`
          }
        }
        formattedTranscription += `${speakerText}<br><br>`
      }
    } else {
      formattedTranscription = transcript.text || ""
    }

    if (meetingId) {
      console.log(`[Transcribe] Saving transcription to database for meeting ID: ${meetingId}`)
      const { error: updateError } = await supabaseAdmin
        .from('meeting')
        .update({ transcript_text: formattedTranscription })
        .eq('id', Number(meetingId))

      if (updateError) {
        console.error(`[Transcribe] Error updating meeting transcription: ${updateError.message}`)
      } else {
        console.log(`[Transcribe] Successfully saved transcription to database for meeting ID: ${meetingId}`)
      }
    }

    // 3. Optionnel : Supprimer le fichier après traitement
    // await supabaseAdmin.storage.from('meetings').remove([filePath])

    return new Response(
      JSON.stringify({ transcription: formattedTranscription }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    )
  } catch (error: any) {
    console.error('[Transcribe] Fatal error:', error)
    return new Response(JSON.stringify({ 
      error: error.message || 'Internal Server Error',
      details: error.stack 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    })
  }
})

