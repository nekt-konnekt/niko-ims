-- NIKO CMS assessment execution support
-- Version: 0004
-- Apply after 0001, 0002 and 0003.
CREATE TABLE assessment_sites (
  workspace_id uuid NOT NULL,
  assessment_id uuid NOT NULL,
  site_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (assessment_id, site_id),
  FOREIGN KEY (workspace_id, assessment_id) REFERENCES assessments(workspace_id, id) ON DELETE CASCADE,
  FOREIGN KEY (workspace_id, site_id) REFERENCES sites(workspace_id, id) ON DELETE RESTRICT
);
CREATE TABLE assessment_review_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL,
  assessment_id uuid NOT NULL,
  actor_user_id uuid REFERENCES app_users(id) ON DELETE SET NULL,
  event_type text NOT NULL CHECK (event_type IN ('submitted_for_review','returned_for_changes','approved','completed','reopened')),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (workspace_id, assessment_id) REFERENCES assessments(workspace_id, id) ON DELETE CASCADE
);
CREATE INDEX idx_assessment_review_events ON assessment_review_events(workspace_id, assessment_id, created_at DESC);
ALTER TABLE assessments ADD COLUMN IF NOT EXISTS review_notes text;
ALTER TABLE assessments ADD COLUMN IF NOT EXISTS updated_by uuid REFERENCES app_users(id) ON DELETE SET NULL;
