-- 0008: consulting engagement delivery foundation
ALTER TABLE engagements
  ADD COLUMN IF NOT EXISTS scope_statement text,
  ADD COLUMN IF NOT EXISTS objectives text,
  ADD COLUMN IF NOT EXISTS priority text NOT NULL DEFAULT 'normal',
  ADD COLUMN IF NOT EXISTS actual_end_date date,
  ADD COLUMN IF NOT EXISTS updated_by uuid REFERENCES app_users(id);

ALTER TABLE engagements
  ADD CONSTRAINT engagements_priority_check
  CHECK (priority IN ('low','normal','high','urgent'));

CREATE TABLE IF NOT EXISTS engagement_milestones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  engagement_id uuid NOT NULL,
  name text NOT NULL,
  description text,
  due_date date,
  completed_at timestamptz,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','in_progress','completed','blocked')),
  owner_user_id uuid REFERENCES app_users(id),
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (workspace_id, engagement_id) REFERENCES engagements(workspace_id,id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS engagement_deliverables (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  engagement_id uuid NOT NULL,
  name text NOT NULL,
  description text,
  due_date date,
  status text NOT NULL DEFAULT 'not_started' CHECK (status IN ('not_started','in_progress','submitted','accepted','rejected')),
  owner_user_id uuid REFERENCES app_users(id),
  reviewed_by uuid REFERENCES app_users(id),
  reviewed_at timestamptz,
  evidence_id uuid REFERENCES evidence(id) ON DELETE SET NULL,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (workspace_id, engagement_id) REFERENCES engagements(workspace_id,id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS engagement_activity (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  engagement_id uuid NOT NULL,
  actor_user_id uuid REFERENCES app_users(id),
  event_type text NOT NULL,
  summary text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (workspace_id, engagement_id) REFERENCES engagements(workspace_id,id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_engagement_milestones_due ON engagement_milestones(workspace_id, engagement_id, due_date);
CREATE INDEX IF NOT EXISTS idx_engagement_deliverables_due ON engagement_deliverables(workspace_id, engagement_id, due_date);
CREATE INDEX IF NOT EXISTS idx_engagement_activity_recent ON engagement_activity(workspace_id, engagement_id, created_at DESC);
