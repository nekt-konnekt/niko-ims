-- 0011: NIKO Framework Library 2.0 catalogue metadata
-- Metadata only: no copyrighted standard text or unverified edition records are imported.

ALTER TABLE frameworks
  ADD COLUMN IF NOT EXISTS framework_type text NOT NULL DEFAULT 'requirements',
  ADD COLUMN IF NOT EXISTS domain text NOT NULL DEFAULT 'other_management_systems',
  ADD COLUMN IF NOT EXISTS tier text NOT NULL DEFAULT 'extended',
  ADD COLUMN IF NOT EXISTS sector text,
  ADD COLUMN IF NOT EXISTS official_source_url text,
  ADD COLUMN IF NOT EXISTS is_client_specific boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS catalogue_status text NOT NULL DEFAULT 'catalogue_only';

ALTER TABLE frameworks
  ADD CONSTRAINT frameworks_type_check CHECK (framework_type IN (
    'requirements','guidance','auditing','risk_guidance','vocabulary','scheme','client_specific'
  )),
  ADD CONSTRAINT frameworks_domain_check CHECK (domain IN (
    'core_qhse','audit_risk','sector_frameworks','other_management_systems','external_schemes','client_ims'
  )),
  ADD CONSTRAINT frameworks_tier_check CHECK (tier IN ('core','supporting','sector','extended','client_specific')),
  ADD CONSTRAINT frameworks_catalogue_status_check CHECK (catalogue_status IN (
    'catalogue_only','under_review','approved','retired'
  )),
  ADD CONSTRAINT frameworks_client_specific_check CHECK (
    (is_client_specific = true AND domain = 'client_ims' AND framework_type = 'client_specific')
    OR is_client_specific = false
  );

ALTER TABLE framework_versions
  ADD COLUMN IF NOT EXISTS supersedes_version_id uuid REFERENCES framework_versions(id) ON DELETE RESTRICT,
  ADD COLUMN IF NOT EXISTS change_notes text,
  ADD COLUMN IF NOT EXISTS source_verified_at timestamptz,
  ADD COLUMN IF NOT EXISTS withdrawn_at timestamptz;

CREATE INDEX IF NOT EXISTS idx_frameworks_catalogue_filters
  ON frameworks(domain, tier, framework_type, catalogue_status);
CREATE INDEX IF NOT EXISTS idx_framework_versions_supersedes
  ON framework_versions(supersedes_version_id) WHERE supersedes_version_id IS NOT NULL;

-- Framework identities and classifications. These rows are catalogue metadata only.
INSERT INTO frameworks (code,name,owner_name,description,framework_type,domain,tier,sector,is_client_specific,catalogue_status)
VALUES
 ('ISO 9000','Quality management — Fundamentals and vocabulary','International Organization for Standardization (ISO)','Fundamentals and vocabulary supporting quality management systems. Not a standalone certification requirements standard.','vocabulary','core_qhse','core',NULL,false,'catalogue_only'),
 ('ISO 9001','Quality management systems — Requirements','International Organization for Standardization (ISO)','Requirements standard for quality management systems. Register and verify the exact edition before engagement use.','requirements','core_qhse','core',NULL,false,'catalogue_only'),
 ('ISO 14001','Environmental management systems — Requirements with guidance for use','International Organization for Standardization (ISO)','Requirements standard for environmental management systems. Register and verify the exact edition before engagement use.','requirements','core_qhse','core',NULL,false,'catalogue_only'),
 ('ISO 14004','Environmental management systems — General guidelines','International Organization for Standardization (ISO)','Guidance for establishing, implementing, maintaining and improving environmental management systems.','guidance','core_qhse','supporting',NULL,false,'catalogue_only'),
 ('ISO 14005','Environmental management systems — Guidelines for a flexible approach to implementation','International Organization for Standardization (ISO)','Guidance for phased implementation of an environmental management system.','guidance','core_qhse','supporting',NULL,false,'catalogue_only'),
 ('ISO 45001','Occupational health and safety management systems — Requirements with guidance for use','International Organization for Standardization (ISO)','Requirements standard for occupational health and safety management systems. Register the current edition and amendments before engagement use.','requirements','core_qhse','core',NULL,false,'catalogue_only'),
 ('ISO 45002','Occupational health and safety management systems — General guidelines for implementation','International Organization for Standardization (ISO)','Implementation guidance supporting occupational health and safety management systems.','guidance','core_qhse','supporting',NULL,false,'catalogue_only'),
 ('ISO 19011','Guidelines for auditing management systems','International Organization for Standardization (ISO)','Guidance for management-system audit principles, audit programme management and audit conduct. Not a certification requirements standard.','auditing','audit_risk','supporting',NULL,false,'catalogue_only'),
 ('ISO 31000','Risk management — Guidelines','International Organization for Standardization (ISO)','Guidelines for risk management principles, framework and process.','risk_guidance','audit_risk','supporting',NULL,false,'catalogue_only'),
 ('ISO 31010','Risk management — Risk assessment techniques','International Organization for Standardization (ISO)','Guidance on risk assessment techniques.','risk_guidance','audit_risk','supporting',NULL,false,'catalogue_only'),
 ('ISO 22000','Food safety management systems — Requirements for any organization in the food chain','International Organization for Standardization (ISO)','Food safety management system requirements for organizations in the food chain.','requirements','sector_frameworks','sector','Food and agriculture',false,'catalogue_only'),
 ('ISO 50001','Energy management systems — Requirements with guidance for use','International Organization for Standardization (ISO)','Requirements standard for energy management systems.','requirements','sector_frameworks','sector','Energy and resource-intensive operations',false,'catalogue_only'),
 ('ISO 55001','Asset management — Asset management system — Requirements','International Organization for Standardization (ISO)','Requirements standard for asset management systems.','requirements','sector_frameworks','sector','Asset-intensive operations',false,'catalogue_only'),
 ('ISO/IEC 27001','Information security management systems — Requirements','International Organization for Standardization (ISO/IEC)','Requirements standard for information security management systems.','requirements','other_management_systems','extended','Information technology and data services',false,'catalogue_only'),
 ('ISO 22301','Security and resilience — Business continuity management systems — Requirements','International Organization for Standardization (ISO)','Requirements standard for business continuity management systems.','requirements','other_management_systems','extended','Business continuity and resilience',false,'catalogue_only')
ON CONFLICT (code) DO UPDATE SET
 name=EXCLUDED.name,
 owner_name=EXCLUDED.owner_name,
 description=EXCLUDED.description,
 framework_type=EXCLUDED.framework_type,
 domain=EXCLUDED.domain,
 tier=EXCLUDED.tier,
 sector=EXCLUDED.sector,
 is_client_specific=false,
 catalogue_status='catalogue_only';

UPDATE frameworks SET
 framework_type='scheme',domain='external_schemes',tier='sector',
 sector='Sustainability and supply chains',is_client_specific=false,catalogue_status='catalogue_only'
WHERE code IN ('ISCC','RSPO');

UPDATE frameworks SET
 framework_type='client_specific',domain='client_ims',tier='client_specific',
 sector=NULL,is_client_specific=true,catalogue_status='catalogue_only'
WHERE code='IMS';

-- A client IMS is a placeholder category only. Client-owned systems are registered
-- against the relevant client and never presented as a universal NIKO framework.
