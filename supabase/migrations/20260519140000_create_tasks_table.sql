-- ============================================================
-- Migration: Create tasks table for meeting completion tracking
-- ============================================================

-- Table: tasks
-- Automatically tracks completion status of each meeting
CREATE TABLE public.tasks (
  id SERIAL PRIMARY KEY,
  meeting_id INTEGER NOT NULL REFERENCES public.meeting(id) ON DELETE CASCADE,
  has_audio BOOLEAN NOT NULL DEFAULT false,
  has_transcript BOOLEAN NOT NULL DEFAULT false,
  has_report BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Unique constraint: one task per meeting
CREATE UNIQUE INDEX idx_tasks_meeting_id ON public.tasks(meeting_id);

-- ============================================================
-- Trigger: Auto-create a task when a new meeting is inserted
-- ============================================================
CREATE OR REPLACE FUNCTION public.create_task_for_meeting()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.tasks (meeting_id) VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_create_task_after_meeting
  AFTER INSERT ON public.meeting
  FOR EACH ROW
  EXECUTE FUNCTION public.create_task_for_meeting();

-- ============================================================
-- Trigger: Auto-update task booleans when meeting fields change
-- ============================================================
CREATE OR REPLACE FUNCTION public.update_task_on_meeting_change()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.tasks SET
    has_audio = (NEW.audio_url IS NOT NULL AND NEW.audio_url != ''),
    has_transcript = (NEW.transcript_text IS NOT NULL AND NEW.transcript_text != ''),
    has_report = (NEW.report_text IS NOT NULL AND NEW.report_text != ''),
    updated_at = now()
  WHERE meeting_id = NEW.id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_update_task_on_meeting_change
  AFTER UPDATE ON public.meeting
  FOR EACH ROW
  EXECUTE FUNCTION public.update_task_on_meeting_change();

-- ============================================================
-- Trigger: Auto-delete task when all booleans are true
-- ============================================================
CREATE OR REPLACE FUNCTION public.delete_task_if_complete()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.has_audio = true AND NEW.has_transcript = true AND NEW.has_report = true THEN
    DELETE FROM public.tasks WHERE id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_delete_complete_task
  AFTER UPDATE ON public.tasks
  FOR EACH ROW
  EXECUTE FUNCTION public.delete_task_if_complete();

-- ============================================================
-- RLS Policies
-- ============================================================
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view tasks for their meetings"
  ON public.tasks FOR SELECT
  USING (
    meeting_id IN (
      SELECT id FROM public.meeting WHERE creator_id = auth.uid()
    )
  );

CREATE POLICY "Users can update tasks for their meetings"
  ON public.tasks FOR UPDATE
  USING (
    meeting_id IN (
      SELECT id FROM public.meeting WHERE creator_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete tasks for their meetings"
  ON public.tasks FOR DELETE
  USING (
    meeting_id IN (
      SELECT id FROM public.meeting WHERE creator_id = auth.uid()
    )
  );
