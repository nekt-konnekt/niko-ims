-- NIKO CMS Standards Library governance
-- Version: 0003
-- Apply after 0001_core_schema.sql and 0002_client_crm.sql.
-- Development schema only; review and test before applying to shared environments.

CREATE TYPE framework_version_governance AS ENUM (
  'draft',
  'pending_review',
  'approved',
  'retired'
);

ALTER TABLE framework_versions
  ADD COLUMN governance_status framework_version_governance NOT NULL DEFAULT 'draft',
  ADD COLUMN licence_basis text,
  ADD COLUMN applicability_notes text,
  ADD COLUMN reviewed_by uuid REFERENCES app_users(id) ON DELETE SET NULL,
  ADD COLUMN reviewed_at timestamptz,
  ADD COLUMN activated_at timestamptz;

-- Existing active flags are preserved but must be reconciled with governance
-- before the library is used for new assessments.
UPDATE framework_versions
SET governance_status = CASE WHEN is_active THEN 'approved'::framework_version_governance ELSE 'draft'::framework_version_governance END;

CREATE INDEX idx_framework_versions_governance
  ON framework_versions(framework_id, governance_status, is_active);

CREATE TABLE framework_version_audit (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  framework_version_id uuid NOT NULL REFERENCES framework_versions(id) ON DELETE RESTRICT,
  actor_user_id uuid REFERENCES app_users(id) ON DELETE SET NULL,
  action text NOT NULL CHECK (action IN ('created', 'submitted_for_review', 'approved_and_activated', 'retired')),
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_framework_version_audit_version
  ON framework_version_audit(framework_version_id, created_at DESC);

-- Do not silently change the meaning of a version already used by assessments.
CREATE OR REPLACE FUNCTION prevent_framework_version_identity_change()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM engagement_frameworks ef
    WHERE ef.framework_version_id = OLD.id
  ) OR EXISTS (
    SELECT 1 FROM requirements r
    WHERE r.framework_version_id = OLD.id
  ) THEN
    IF NEW.framework_id IS DISTINCT FROM OLD.framework_id
      OR NEW.version_label IS DISTINCT FROM OLD.version_label
      OR NEW.publication_date IS DISTINCT FROM OLD.publication_date THEN
      RAISE EXCEPTION 'A framework edition referenced by engagements or criteria cannot have its identity changed';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_framework_version_identity_immutable
BEFORE UPDATE ON framework_versions
FOR EACH ROW EXECUTE FUNCTION prevent_framework_version_identity_change();
