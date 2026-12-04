-- NIKO CMS CRM extension
-- Version: 0002
-- Adds client contacts and relationship activity to the client register.
-- Apply only after 0001_core_schema.sql in an isolated development database.

CREATE TYPE client_activity_type AS ENUM (
  'call',
  'email',
  'meeting',
  'site_visit',
  'note',
  'follow_up'
);

CREATE TABLE client_contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL,
  client_id uuid NOT NULL,
  first_name text NOT NULL,
  last_name text,
  job_title text,
  email text,
  phone text,
  is_primary boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (workspace_id, client_id)
    REFERENCES clients(workspace_id, id) ON DELETE RESTRICT,
  UNIQUE (workspace_id, id)
);

CREATE UNIQUE INDEX idx_client_contacts_email
  ON client_contacts(workspace_id, client_id, lower(email))
  WHERE email IS NOT NULL;

CREATE UNIQUE INDEX idx_client_contacts_one_primary
  ON client_contacts(workspace_id, client_id)
  WHERE is_primary = true AND is_active = true;

CREATE INDEX idx_client_contacts_client
  ON client_contacts(workspace_id, client_id, is_active, last_name, first_name);

CREATE TABLE client_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL,
  client_id uuid NOT NULL,
  contact_id uuid,
  activity_type client_activity_type NOT NULL,
  subject text NOT NULL,
  details text,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  follow_up_at timestamptz,
  follow_up_completed_at timestamptz,
  created_by uuid REFERENCES app_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (workspace_id, client_id)
    REFERENCES clients(workspace_id, id) ON DELETE RESTRICT,
  FOREIGN KEY (workspace_id, contact_id)
    REFERENCES client_contacts(workspace_id, id) ON DELETE RESTRICT,
  UNIQUE (workspace_id, id),
  CHECK (follow_up_at IS NULL OR follow_up_at >= occurred_at)
);

CREATE INDEX idx_client_activities_timeline
  ON client_activities(workspace_id, client_id, occurred_at DESC);

CREATE INDEX idx_client_activities_follow_up
  ON client_activities(workspace_id, follow_up_at)
  WHERE follow_up_at IS NOT NULL AND follow_up_completed_at IS NULL;
