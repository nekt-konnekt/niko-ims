-- NIKO CMS assessment-to-finding workflow
-- Version: 0005
-- Additive migration: link assessment responses to private observations/findings.

ALTER TABLE findings
  ADD COLUMN IF NOT EXISTS recommendation text;

CREATE TABLE IF NOT EXISTS assessment_observations (
  workspace_id uuid NOT NULL,
  assessment_id uuid NOT NULL,
  response_id uuid NOT NULL,
  observation_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (response_id, observation_id),
  FOREIGN KEY (workspace_id, assessment_id)
    REFERENCES assessments(workspace_id, id) ON DELETE CASCADE,
  FOREIGN KEY (workspace_id, response_id)
    REFERENCES assessment_responses(workspace_id, id) ON DELETE CASCADE,
  FOREIGN KEY (workspace_id, observation_id)
    REFERENCES observations(workspace_id, id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_assessment_observations_assessment
  ON assessment_observations(workspace_id, assessment_id, created_at DESC);
