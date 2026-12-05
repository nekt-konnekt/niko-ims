-- 0009: certification framework catalogue and governance audit coverage
-- Framework records are metadata only. Controlled edition/version identifiers and
-- licensed requirements are entered by NIKO after confirming the client's source.
INSERT INTO frameworks (code, name, owner_name, description) VALUES
 ('ISO 9001', 'Quality Management Systems', 'International Organization for Standardization (ISO)', 'Quality management system framework. Register the exact controlled edition and applicable scope before use.'),
 ('ISO 14001', 'Environmental Management Systems', 'International Organization for Standardization (ISO)', 'Environmental management system framework. Register the exact controlled edition and applicable scope before use.'),
 ('ISO 45001', 'Occupational Health and Safety Management Systems', 'International Organization for Standardization (ISO)', 'Occupational health and safety management system framework. Register the exact controlled edition and applicable scope before use.'),
 ('ISCC', 'International Sustainability and Carbon Certification', 'ISCC Association', 'Sustainability certification scheme family. Select the applicable ISCC scheme, system document and controlled version for each engagement.'),
 ('RSPO', 'Roundtable on Sustainable Palm Oil', 'Roundtable on Sustainable Palm Oil', 'Sustainable palm oil certification scheme. Select the applicable RSPO standard, supply-chain model and controlled version for each engagement.')
ON CONFLICT (code) DO UPDATE SET
 name = EXCLUDED.name,
 owner_name = EXCLUDED.owner_name,
 description = EXCLUDED.description;

-- Keep the existing optional, client-owned IMS catalogue entry if migration 0007 ran.
-- It is not a universal certification scheme and is only attached when a client has one.

-- The application records additional governance events as the clause/question lifecycle evolves.
ALTER TABLE framework_version_audit
  DROP CONSTRAINT IF EXISTS framework_version_audit_action_check;
ALTER TABLE framework_version_audit
  ADD CONSTRAINT framework_version_audit_action_check
  CHECK (action IN (
    'created',
    'submitted_for_review',
    'approved_and_activated',
    'retired',
    'requirement_deactivated',
    'question_added',
    'question_updated',
    'question_deactivated',
    'requirement_updated'
  ));

CREATE INDEX IF NOT EXISTS idx_assessment_responses_release
  ON assessment_responses (workspace_id, assessment_id, visibility, status);
CREATE INDEX IF NOT EXISTS idx_record_releases_record_history
  ON record_releases (workspace_id, record_type, record_id, release_version DESC);
