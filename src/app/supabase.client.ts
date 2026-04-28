import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://skdotkcmaqmugfscflaf.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNrZG90a2NtYXFtdWdmc2NmbGFmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMzMjQxODcsImV4cCI6MjA4ODkwMDE4N30.c8C2sQVj3kSkTSk1M6Qqk97C0sU6aFT9RagGJOvkKwc';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);