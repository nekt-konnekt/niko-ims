# NIKO CMS — Tenant Query and Authorization Audit

Updated: 2026-12-07
Branch: development
Scope: read-only inspection of current TypeScript application paths

## Shared database and workspace context

### `lib/db.ts`

- Uses `@neondatabase/serverless` `neon(DATABASE_URL)`.
- Exposes a new HTTP SQL client from `getDb()`.
- No transaction helper, request context, or workspace context is established here.
- This helper is the central migration point for introducing a safe transaction-aware boundary, but existing callers currently issue independent SQL requests.

### `lib/workspace.ts`

- Requires both a Clerk user ID and active Clerk organisation ID.
- Loads the Clerk user and organisation server-side.
- Determines internal workspace status only by matching the trusted `NIKO_INTERNAL_CLERK_ORGANIZATION_ID`.
- Maps unknown Clerk roles to viewer; internal `org:member` maps to consultant.
- Upserts `app_users`, `workspaces` and `workspace_members` in a single SQL statement.
- This bootstrap currently runs through the same unrestricted `getDb()` client as ordinary application data access. A future restricted runtime role must account for this bootstrap path without creating a privilege-escalation route.

## Route and action authorization observations

### Consistent internal-only checks observed

- Engagement actions check `workspace.kind === "internal"` and an allowed role.
- Assessment actions check internal workspace and role.
- Corrective-action operations check internal workspace and role.
- Evidence metadata actions and evidence upload/download routes check internal workspace and role.
- Reports actions check internal workspace and reviewer roles.
- Standards-library editing checks internal workspace and an allowed role.

### CRM permission boundary requiring product confirmation

- `app/clients/actions.ts` checks role membership but does not explicitly require `workspace.kind === "internal"`.
- Since `getCurrentWorkspace()` maps non-trusted Clerk organisations to `client`, this means a client workspace member who has a matching editor role could pass the CRM editor check.
- Do not assume this is intended or safe. The product must decide whether CRM records are NIKO-only or whether client workspaces manage their own client/site records. Until confirmed, do not silently change the product behaviour in this audit increment.

### Standards catalogue boundary

- Standards actions are restricted to internal workspace roles.
- The catalogue tables do not carry `workspace_id`; this matches a shared-library model, not tenant-owned catalogue data.
- The database policy design must distinguish shared catalogue reads, NIKO governance writes and framework-version audit history.

### Evidence API boundary

- Upload-intent, upload-complete and download handlers require internal workspace access.
- The download handler issues a short-lived signed object URL after checking evidence workspace scope.
- Portal users currently have no demonstrated access path through these routes; client-facing evidence access must remain a separate, explicit released-record capability.

## Query-scope observations

- The inspected action modules generally include `workspace_id` in tenant-owned SQL predicates and inserts.
- Several multi-step workflows issue multiple independent SQL requests: for example, create/update a business record, then insert audit history or update a related status. These are not automatically atomic.
- RLS request context cannot be set in one standalone HTTP request and assumed to persist into another. The entire protected operation must run within one transaction with transaction-local context.
- A number of application pages and routes also query the database directly; the migration inventory must include read paths, not only server actions.

## Immediate engineering decisions

1. Preserve the existing internal-only controls in engagement, assessment, evidence, action, report and standards modules.
2. Do not change CRM access until the client-vs-internal product boundary is confirmed.
3. Keep shared standards catalogue policy separate from workspace row policies.
4. Design a separate bootstrap path for workspace/user synchronisation before changing the database role.
5. Inventory all page and route-handler reads before introducing RLS.
6. Introduce a transaction-aware database service and migrate one complete vertical slice at a time; do not enable RLS before every required path uses it.
7. Add integration tests using a restricted non-owner role and at least two synthetic workspaces.

## Not changed

- No source-code authorization behaviour was changed.
- No SQL schema, role, grant, RLS policy or data was changed.
- No production environment was touched.
