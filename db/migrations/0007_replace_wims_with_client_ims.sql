-- 0007: replace the Wilmar-specific WIMS catalogue entry with optional client IMS
-- IMS is not a universal certification scheme. It is a client-owned integrated
-- management system and is only included in an engagement when the client has one.
UPDATE frameworks
SET code = 'IMS',
    name = 'Integrated Management System (client-specific)',
    owner_name = 'Client-defined',
    description = 'Optional client-owned integrated management system. Add this framework only when the client has an established IMS and provides the applicable controlled documents, scope, edition and usage permissions.'
WHERE code = 'WIMS';
