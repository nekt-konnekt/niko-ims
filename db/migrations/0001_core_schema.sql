-- NIKO IMS core schema
-- Version: 0001
-- Purpose: tenant-safe application foundation for development.
-- Apply only to an isolated NIKO IMS development database.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TYPE workspace_kind AS ENUM ('internal', 'client');
CREATE TYPE workspace_member_role AS ENUM ('owner', 'admin', 'lead_consultant', 'consultant', 'reviewer', 'client_manager', 'action_owner', 'viewer');
CREATE TYPE engagement_status AS ENUM ('draft', 'active', 'on_hold', 'completed', 'archived');
CREATE TYPE assessment_status AS ENUM ('draft', 'in_progress', 'in_review', 'completed', 'archived');
CREATE TYPE response_status AS ENUM ('not_assessed', 'conforming', 'partially_conforming', 'nonconforming', 'not_applicable', 'opportunity');
CREATE TYPE record_visibility AS ENUM ('internal_draft', 'internal_review', 'approved_for_release', 'released_to_client', 'revoked');
CREATE TYPE finding_status AS ENUM ('draft', 'under_review', 'approved', 'action_required', 'closed', 'rejected');
CREATE TYPE action_status AS ENUM ('open', 'in_progress', 'submitted_for_verification', 'verified', 'reopened', 'cancelled');

CREATE TABLE workspaces (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_organization_id text UNIQUE,
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  kind workspace_kind NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_user_id text NOT NULL UNIQUE,
  email text,
  display_name text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE workspace_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  role workspace_member_role NOT NULL DEFAULT 'viewer',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (workspace_id, user_id),
  UNIQUE (workspace_id, id)
);

CREATE TABLE clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE RESTRICT,
  name text NOT NULL,
  legal_name text,
  industry text,
  country_code char(2),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (workspace_id, id),
  UNIQUE (workspace_id, name)
);

CREATE TABLE sites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL,
  client_id uuid NOT NULL,
  name text NOT NULL,
  site_code text,
  address text,
  region text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (workspace_id, client_id) REFERENCES clients(workspace_id, id) ON DELETE RESTRICT,
  UNIQUE (workspace_id, id),
  UNIQUE (workspace_id, client_id, name)
);

CREATE TABLE departments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL,
  site_id uuid NOT NULL,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (workspace_id, site_id) REFERENCES sites(workspace_id, id) ON DELETE RESTRICT,
  UNIQUE (workspace_id, id),
  UNIQUE (workspace_id, site_id, name)
);

CREATE TABLE engagements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE RESTRICT,
  client_id uuid NOT NULL,
  name text NOT NULL,
  reference_code text,
  status engagement_status NOT NULL DEFAULT 'draft',
  start_date date,
  target_end_date date,
  created_by uuid REFERENCES app_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (workspace_id, client_id) REFERENCES clients(workspace_id, id) ON DELETE RESTRICT,
  UNIQUE (workspace_id, id),
  UNIQUE (workspace_id, reference_code)
);

CREATE TABLE engagement_sites (
  workspace_id uuid NOT NULL,
  engagement_id uuid NOT NULL,
  site_id uuid NOT NULL,
  PRIMARY KEY (engagement_id, site_id),
  FOREIGN KEY (workspace_id, engagement_id) REFERENCES engagements(workspace_id, id) ON DELETE CASCADE,
  FOREIGN KEY (workspace_id, site_id) REFERENCES sites(workspace_id, id) ON DELETE RESTRICT
);

CREATE TABLE engagement_members (
  workspace_id uuid NOT NULL,
  engagement_id uuid NOT NULL,
  user_id uuid NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  engagement_role text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (engagement_id, user_id),
  FOREIGN KEY (workspace_id, engagement_id) REFERENCES engagements(workspace_id, id) ON DELETE CASCADE
);

CREATE TABLE frameworks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  owner_name text,
  description text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE framework_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  framework_id uuid NOT NULL REFERENCES frameworks(id) ON DELETE RESTRICT,
  version_label text NOT NULL,
  publication_date date,
  is_active boolean NOT NULL DEFAULT false,
  source_reference text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (framework_id, version_label),
  UNIQUE (framework_id, id)
);

CREATE TABLE requirements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  framework_version_id uuid NOT NULL REFERENCES framework_versions(id) ON DELETE RESTRICT,
  parent_requirement_id uuid REFERENCES requirements(id) ON DELETE RESTRICT,
  reference_code text NOT NULL,
  title text NOT NULL,
  requirement_text text,
  guidance_text text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (framework_version_id, reference_code),
  UNIQUE (framework_version_id, id)
);

CREATE TABLE assessment_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  requirement_id uuid NOT NULL REFERENCES requirements(id) ON DELETE RESTRICT,
  question_text text NOT NULL,
  guidance_text text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE engagement_frameworks (
  workspace_id uuid NOT NULL,
  engagement_id uuid NOT NULL,
  framework_version_id uuid NOT NULL REFERENCES framework_versions(id) ON DELETE RESTRICT,
  PRIMARY KEY (engagement_id, framework_version_id),
  FOREIGN KEY (workspace_id, engagement_id) REFERENCES engagements(workspace_id, id) ON DELETE CASCADE
);

CREATE TABLE assessments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL,
  engagement_id uuid NOT NULL,
  name text NOT NULL,
  status assessment_status NOT NULL DEFAULT 'draft',
  lead_assessor_id uuid REFERENCES app_users(id) ON DELETE SET NULL,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (workspace_id, engagement_id) REFERENCES engagements(workspace_id, id) ON DELETE RESTRICT,
  UNIQUE (workspace_id, id)
);

CREATE TABLE assessment_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL,
  assessment_id uuid NOT NULL,
  question_id uuid NOT NULL REFERENCES assessment_questions(id) ON DELETE RESTRICT,
  status response_status NOT NULL DEFAULT 'not_assessed',
  response_text text,
  assessor_notes text,
  visibility record_visibility NOT NULL DEFAULT 'internal_draft',
  assessed_by uuid REFERENCES app_users(id) ON DELETE SET NULL,
  assessed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (workspace_id, assessment_id) REFERENCES assessments(workspace_id, id) ON DELETE CASCADE,
  UNIQUE (assessment_id, question_id),
  UNIQUE (workspace_id, id)
);

CREATE TABLE evidence (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE RESTRICT,
  engagement_id uuid,
  title text NOT NULL,
  description text,
  evidence_type text NOT NULL,
  captured_at timestamptz,
  captured_by uuid REFERENCES app_users(id) ON DELETE SET NULL,
  visibility record_visibility NOT NULL DEFAULT 'internal_draft',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (workspace_id, engagement_id) REFERENCES engagements(workspace_id, id) ON DELETE RESTRICT,
  UNIQUE (workspace_id, id)
);

CREATE TABLE evidence_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL,
  evidence_id uuid NOT NULL,
  object_key text NOT NULL,
  original_filename text NOT NULL,
  content_type text NOT NULL,
  size_bytes bigint NOT NULL CHECK (size_bytes > 0),
  checksum_sha256 text,
  uploaded_by uuid REFERENCES app_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (workspace_id, evidence_id) REFERENCES evidence(workspace_id, id) ON DELETE CASCADE,
  UNIQUE (workspace_id, object_key)
);

CREATE TABLE response_evidence (
  workspace_id uuid NOT NULL,
  response_id uuid NOT NULL,
  evidence_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (response_id, evidence_id),
  FOREIGN KEY (workspace_id, response_id) REFERENCES assessment_responses(workspace_id, id) ON DELETE CASCADE,
  FOREIGN KEY (workspace_id, evidence_id) REFERENCES evidence(workspace_id, id) ON DELETE CASCADE
);

CREATE TABLE observations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL,
  engagement_id uuid NOT NULL,
  site_id uuid,
  department_id uuid,
  title text NOT NULL,
  description text NOT NULL,
  visibility record_visibility NOT NULL DEFAULT 'internal_draft',
  observed_by uuid REFERENCES app_users(id) ON DELETE SET NULL,
  observed_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (workspace_id, engagement_id) REFERENCES engagements(workspace_id, id) ON DELETE RESTRICT,
  FOREIGN KEY (workspace_id, site_id) REFERENCES sites(workspace_id, id) ON DELETE RESTRICT,
  FOREIGN KEY (workspace_id, department_id) REFERENCES departments(workspace_id, id) ON DELETE RESTRICT,
  UNIQUE (workspace_id, id)
);

CREATE TABLE observation_evidence (
  workspace_id uuid NOT NULL,
  observation_id uuid NOT NULL,
  evidence_id uuid NOT NULL,
  PRIMARY KEY (observation_id, evidence_id),
  FOREIGN KEY (workspace_id, observation_id) REFERENCES observations(workspace_id, id) ON DELETE CASCADE,
  FOREIGN KEY (workspace_id, evidence_id) REFERENCES evidence(workspace_id, id) ON DELETE CASCADE
);

CREATE TABLE findings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL,
  engagement_id uuid NOT NULL,
  observation_id uuid,
  title text NOT NULL,
  description text NOT NULL,
  classification text NOT NULL,
  status finding_status NOT NULL DEFAULT 'draft',
  visibility record_visibility NOT NULL DEFAULT 'internal_draft',
  owner_id uuid REFERENCES app_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (workspace_id, engagement_id) REFERENCES engagements(workspace_id, id) ON DELETE RESTRICT,
  FOREIGN KEY (workspace_id, observation_id) REFERENCES observations(workspace_id, id) ON DELETE RESTRICT,
  UNIQUE (workspace_id, id)
);

CREATE TABLE finding_requirements (
  workspace_id uuid NOT NULL,
  finding_id uuid NOT NULL,
  requirement_id uuid NOT NULL REFERENCES requirements(id) ON DELETE RESTRICT,
  PRIMARY KEY (finding_id, requirement_id),
  FOREIGN KEY (workspace_id, finding_id) REFERENCES findings(workspace_id, id) ON DELETE CASCADE
);

CREATE TABLE finding_evidence (
  workspace_id uuid NOT NULL,
  finding_id uuid NOT NULL,
  evidence_id uuid NOT NULL,
  PRIMARY KEY (finding_id, evidence_id),
  FOREIGN KEY (workspace_id, finding_id) REFERENCES findings(workspace_id, id) ON DELETE CASCADE,
  FOREIGN KEY (workspace_id, evidence_id) REFERENCES evidence(workspace_id, id) ON DELETE CASCADE
);

CREATE TABLE corrective_actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL,
  engagement_id uuid NOT NULL,
  finding_id uuid NOT NULL,
  title text NOT NULL,
  description text,
  owner_id uuid REFERENCES app_users(id) ON DELETE SET NULL,
  due_date date,
  status action_status NOT NULL DEFAULT 'open',
  visibility record_visibility NOT NULL DEFAULT 'internal_draft',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (workspace_id, engagement_id) REFERENCES engagements(workspace_id, id) ON DELETE RESTRICT,
  FOREIGN KEY (workspace_id, finding_id) REFERENCES findings(workspace_id, id) ON DELETE RESTRICT,
  UNIQUE (workspace_id, id)
);

CREATE TABLE action_updates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL,
  action_id uuid NOT NULL,
  update_text text NOT NULL,
  created_by uuid REFERENCES app_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (workspace_id, action_id) REFERENCES corrective_actions(workspace_id, id) ON DELETE CASCADE
);

CREATE TABLE action_verifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL,
  action_id uuid NOT NULL,
  decision text NOT NULL CHECK (decision IN ('verified', 'rejected', 'more_information_required')),
  verification_notes text,
  verified_by uuid REFERENCES app_users(id) ON DELETE SET NULL,
  verified_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (workspace_id, action_id) REFERENCES corrective_actions(workspace_id, id) ON DELETE CASCADE
);

CREATE TABLE record_releases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE RESTRICT,
  engagement_id uuid,
  record_type text NOT NULL,
  record_id uuid NOT NULL,
  release_version integer NOT NULL CHECK (release_version > 0),
  snapshot jsonb NOT NULL,
  released_by uuid REFERENCES app_users(id) ON DELETE SET NULL,
  released_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz,
  revoked_by uuid REFERENCES app_users(id) ON DELETE SET NULL,
  UNIQUE (record_type, record_id, release_version),
  FOREIGN KEY (workspace_id, engagement_id) REFERENCES engagements(workspace_id, id) ON DELETE RESTRICT
);

CREATE TABLE audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid REFERENCES workspaces(id) ON DELETE RESTRICT,
  engagement_id uuid,
  actor_user_id uuid REFERENCES app_users(id) ON DELETE SET NULL,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  request_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (workspace_id, engagement_id) REFERENCES engagements(workspace_id, id) ON DELETE RESTRICT
);

CREATE INDEX idx_workspace_members_user ON workspace_members(user_id);
CREATE INDEX idx_clients_workspace ON clients(workspace_id);
CREATE INDEX idx_sites_client ON sites(workspace_id, client_id);
CREATE INDEX idx_engagements_workspace_status ON engagements(workspace_id, status);
CREATE INDEX idx_assessments_engagement_status ON assessments(workspace_id, engagement_id, status);
CREATE INDEX idx_responses_assessment_status ON assessment_responses(workspace_id, assessment_id, status);
CREATE INDEX idx_evidence_engagement ON evidence(workspace_id, engagement_id);
CREATE INDEX idx_observations_engagement ON observations(workspace_id, engagement_id);
CREATE INDEX idx_findings_engagement_status ON findings(workspace_id, engagement_id, status);
CREATE INDEX idx_actions_owner_due ON corrective_actions(workspace_id, owner_id, due_date);
CREATE INDEX idx_releases_engagement ON record_releases(workspace_id, engagement_id, released_at DESC);
CREATE INDEX idx_audit_workspace_created ON audit_logs(workspace_id, created_at DESC);

-- The application database role must not be a superuser, table owner, or BYPASSRLS role.
-- RLS is enabled in the next migration after the server-side request-context strategy is wired.
