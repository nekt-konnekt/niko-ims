-- NIKO IMS migration 0006: client and external-consultant portal access
-- Additive schema only. Do not expose portal routes until server-side authorization is implemented and tested.

CREATE TYPE portal_user_type AS ENUM ('client_representative', 'external_consultant');
CREATE TYPE portal_membership_role AS ENUM ('client_representative', 'external_consultant');

-- The three-column key lets PostgreSQL enforce that an engagement belongs to the invited client.
ALTER TABLE engagements
  ADD CONSTRAINT engagements_workspace_id_id_client_id_key UNIQUE (workspace_id, id, client_id);

CREATE TABLE portal_invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL,
  client_id uuid NOT NULL,
  engagement_id uuid,
  recipient_email text NOT NULL,
  user_type portal_user_type NOT NULL,
  token_hash char(64) NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  created_by uuid NOT NULL REFERENCES app_users(id) ON DELETE RESTRICT,
  accepted_by uuid REFERENCES app_users(id) ON DELETE RESTRICT,
  accepted_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT portal_invitation_expiry_after_creation CHECK (expires_at > created_at),
  CONSTRAINT portal_invitation_acceptance_consistent CHECK ((accepted_at IS NULL AND accepted_by IS NULL) OR (accepted_at IS NOT NULL AND accepted_by IS NOT NULL)),
  CONSTRAINT portal_invitation_scope_check CHECK (
    (user_type = 'client_representative' AND engagement_id IS NULL) OR
    (user_type = 'external_consultant' AND engagement_id IS NOT NULL)
  ),
  FOREIGN KEY (workspace_id, client_id) REFERENCES clients(workspace_id, id) ON DELETE RESTRICT,
  FOREIGN KEY (workspace_id, engagement_id, client_id) REFERENCES engagements(workspace_id, id, client_id) ON DELETE RESTRICT
);

CREATE INDEX idx_portal_invitations_recipient ON portal_invitations(lower(recipient_email), created_at DESC);
CREATE INDEX idx_portal_invitations_scope ON portal_invitations(workspace_id, client_id, engagement_id);

CREATE TABLE portal_memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL,
  client_id uuid NOT NULL,
  engagement_id uuid,
  user_id uuid NOT NULL REFERENCES app_users(id) ON DELETE RESTRICT,
  role portal_membership_role NOT NULL,
  invitation_id uuid REFERENCES portal_invitations(id) ON DELETE RESTRICT,
  granted_by uuid NOT NULL REFERENCES app_users(id) ON DELETE RESTRICT,
  granted_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz,
  FOREIGN KEY (workspace_id, client_id) REFERENCES clients(workspace_id, id) ON DELETE RESTRICT,
  FOREIGN KEY (workspace_id, engagement_id, client_id) REFERENCES engagements(workspace_id, id, client_id) ON DELETE RESTRICT,
  CONSTRAINT portal_membership_scope_check CHECK (
    (role = 'client_representative' AND engagement_id IS NULL) OR
    (role = 'external_consultant' AND engagement_id IS NOT NULL)
  ),
  UNIQUE (workspace_id, id)
);

CREATE UNIQUE INDEX idx_portal_client_rep_active ON portal_memberships(workspace_id, client_id, user_id)
  WHERE role = 'client_representative' AND engagement_id IS NULL AND revoked_at IS NULL;
CREATE UNIQUE INDEX idx_portal_external_consultant_active ON portal_memberships(workspace_id, engagement_id, user_id)
  WHERE role = 'external_consultant' AND revoked_at IS NULL;
CREATE INDEX idx_portal_memberships_user_active ON portal_memberships(user_id, revoked_at);

-- Invitations are never access grants by themselves. Application code must authenticate the
-- recipient, verify the invited email, atomically consume the invitation, and create membership.
-- Client portal queries must additionally require an explicit, active record release.
-- RLS is not enabled here: the application request-context strategy must be wired first.