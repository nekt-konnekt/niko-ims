-- NIKO IMS corrective-action lifecycle extension
-- Adds structured fields for correction, root-cause analysis, planned action and effectiveness evidence.
ALTER TABLE corrective_actions
  ADD COLUMN IF NOT EXISTS correction text,
  ADD COLUMN IF NOT EXISTS root_cause_analysis text,
  ADD COLUMN IF NOT EXISTS corrective_action_plan text,
  ADD COLUMN IF NOT EXISTS effectiveness_criteria text,
  ADD COLUMN IF NOT EXISTS effectiveness_evidence text;

CREATE INDEX IF NOT EXISTS idx_corrective_actions_status_due
  ON corrective_actions (workspace_id, status, due_date);
