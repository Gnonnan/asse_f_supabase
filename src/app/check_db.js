const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://skdotkcmaqmugfscflaf.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNrZG90a2NtYXFtdWdmc2NmbGFmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMzMjQxODcsImV4cCI6MjA4ODkwMDE4N30.c8C2sQVj3kSkTSk1M6Qqk97C0sU6aFT9RagGJOvkKwc';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function testInsert() {
  console.log("=== Testing Insert and Trigger ===");
  
  // Try to sign up with a real-looking email address
  const email = `asse.test.tasks.${Math.floor(Math.random() * 10000)}@gmail.com`;
  const password = "Password123!";
  
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password
  });
  
  if (authError) {
    console.error("Auth sign up error:", authError);
    return;
  }
  
  const user = authData.user;
  console.log("Test user created with ID:", user.id);
  
  // 2. Insert draft meeting
  console.log("Inserting draft meeting...");
  const { data: meetingData, error: insertError } = await supabase
    .from('meeting')
    .insert([{
      title: "Test Meeting Trigger",
      creator_id: user.id,
      transcript_text: null,
      report_text: null,
      audio_url: null
    }])
    .select();
    
  if (insertError) {
    console.error("Insert meeting error:", insertError);
    return;
  }
  
  console.log("Inserted meeting:", meetingData);
  const meetingId = meetingData[0].id;
  
  // 3. Check if task was created automatically by trigger
  console.log("Checking if task was auto-created...");
  const { data: tasksData, error: tasksError } = await supabase
    .from('tasks')
    .select('*')
    .eq('meeting_id', meetingId);
    
  if (tasksError) {
    console.error("Fetch task error:", tasksError);
  } else {
    console.log("Auto-created tasks:", tasksData);
  }
  
  // 4. Clean up: delete meeting (should cascade delete task)
  console.log("Cleaning up...");
  const { error: deleteError } = await supabase
    .from('meeting')
    .delete()
    .eq('id', meetingId);
    
  if (deleteError) {
    console.error("Clean up error:", deleteError);
  } else {
    console.log("Clean up successful!");
  }
}

testInsert();
