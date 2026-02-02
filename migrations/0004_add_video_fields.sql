-- Add video fields to projects table
ALTER TABLE projects ADD COLUMN IF NOT EXISTS video_url TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS video_thumbnail_url TEXT;

-- Add comment for documentation
COMMENT ON COLUMN projects.video_url IS 'Video file URL (uploaded or link) for project demonstration';
COMMENT ON COLUMN projects.video_thumbnail_url IS 'Thumbnail image URL for video, shown before playback';
