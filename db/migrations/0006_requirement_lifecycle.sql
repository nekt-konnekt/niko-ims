-- 0006: requirement lifecycle controls
-- Requirements can be deactivated in draft editions without deleting their history.
ALTER TABLE requirements
  ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true;

CREATE INDEX IF NOT EXISTS idx_requirements_version_active_sort
  ON requirements (framework_version_id, is_active, sort_order, reference_code);
