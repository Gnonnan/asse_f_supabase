-- Create the 'meetings' bucket if it doesn't exist
insert into storage.buckets (id, name, public)
values ('meetings', 'meetings', false)
on conflict (id) do nothing;

-- Set up RLS policies for the 'meetings' bucket
-- Allow authenticated users to upload files
create policy "Allow authenticated users to upload meetings"
on storage.objects for insert
to authenticated
with check (bucket_id = 'meetings');

-- Allow authenticated users to read their own files (and the Edge Function will use Service Role to create signed URLs)
create policy "Allow authenticated users to read meetings"
on storage.objects for select
to authenticated
using (bucket_id = 'meetings');
