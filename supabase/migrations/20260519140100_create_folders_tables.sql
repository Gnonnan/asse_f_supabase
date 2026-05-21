-- ============================================================
-- Migration: Create folders and folder_meetings tables
-- ============================================================

-- Table: folders
-- Organizes meetings into user-owned folders (flat structure initially)
CREATE TABLE public.folders (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  creator_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  parent_id INTEGER REFERENCES public.folders(id) ON DELETE CASCADE DEFAULT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index for fast lookup by creator
CREATE INDEX idx_folders_creator_id ON public.folders(creator_id);
CREATE INDEX idx_folders_parent_id ON public.folders(parent_id);

-- ============================================================
-- Junction table: folder_meetings (Many-to-Many)
-- ============================================================
CREATE TABLE public.folder_meetings (
  folder_id INTEGER NOT NULL REFERENCES public.folders(id) ON DELETE CASCADE,
  meeting_id INTEGER NOT NULL REFERENCES public.meeting(id) ON DELETE CASCADE,
  added_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (folder_id, meeting_id)
);

-- ============================================================
-- RLS Policies: folders
-- ============================================================
ALTER TABLE public.folders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own folders"
  ON public.folders FOR SELECT
  USING (creator_id = auth.uid());

CREATE POLICY "Users can create their own folders"
  ON public.folders FOR INSERT
  WITH CHECK (creator_id = auth.uid());

CREATE POLICY "Users can update their own folders"
  ON public.folders FOR UPDATE
  USING (creator_id = auth.uid());

CREATE POLICY "Users can delete their own folders"
  ON public.folders FOR DELETE
  USING (creator_id = auth.uid());

-- ============================================================
-- RLS Policies: folder_meetings
-- ============================================================
ALTER TABLE public.folder_meetings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view folder_meetings for their folders"
  ON public.folder_meetings FOR SELECT
  USING (
    folder_id IN (
      SELECT id FROM public.folders WHERE creator_id = auth.uid()
    )
  );

CREATE POLICY "Users can add meetings to their folders"
  ON public.folder_meetings FOR INSERT
  WITH CHECK (
    folder_id IN (
      SELECT id FROM public.folders WHERE creator_id = auth.uid()
    )
  );

CREATE POLICY "Users can remove meetings from their folders"
  ON public.folder_meetings FOR DELETE
  USING (
    folder_id IN (
      SELECT id FROM public.folders WHERE creator_id = auth.uid()
    )
  );
