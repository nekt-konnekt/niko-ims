import "server-only";

import { auth, clerkClient, currentUser } from "@clerk/nextjs/server";
import { getDb } from "@/lib/db";

export type WorkspaceContext = {
  workspaceId: string;
  workspaceName: string;
  workspaceSlug: string;
  kind: "internal" | "client";
  role: string;
};

export async function getCurrentWorkspace(): Promise<WorkspaceContext | null> {
  const session = await auth();
  if (!session.userId || !session.orgId) return null;

  const [user, organization] = await Promise.all([
    currentUser(),
    (await clerkClient()).organizations.getOrganization({ organizationId: session.orgId }),
  ]);
  if (!user) return null;

  const email = user.primaryEmailAddress?.emailAddress ?? user.emailAddresses[0]?.emailAddress ?? null;
  const displayName = [user.firstName, user.lastName].filter(Boolean).join(" ") || user.username || email || "NIKO IMS user";
  const clerkRole = session.orgRole ?? "org:member";
  // Internal access is tied to a trusted Clerk organisation ID, never a user-controlled name or slug.
  const internalOrganizationId = process.env.NIKO_INTERNAL_CLERK_ORGANIZATION_ID;
  const kind = internalOrganizationId && organization.id === internalOrganizationId ? "internal" : "client";
  // Preserve explicit Clerk organisation roles. Unknown roles fail closed to viewer.
  // Default org:member is consultant for NIKO staff and viewer for client users.
  const roleName = clerkRole.replace(/^org:/, "");
  const allowedRoles = new Set(["owner", "admin", "lead_consultant", "consultant", "reviewer", "client_manager", "action_owner", "viewer"]);
  const role = roleName === "admin"
    ? "admin"
    : allowedRoles.has(roleName)
      ? roleName
      : kind === "internal" && roleName === "member"
        ? "consultant"
        : "viewer";
  const sql = getDb();

  const rows = await sql.query(
    "WITH app_user AS (" +
      " INSERT INTO app_users (clerk_user_id, email, display_name) VALUES ($1, $2, $3)" +
      " ON CONFLICT (clerk_user_id) DO UPDATE SET email = EXCLUDED.email, display_name = EXCLUDED.display_name, updated_at = now() RETURNING id" +
      "), workspace AS (" +
      " INSERT INTO workspaces (clerk_organization_id, name, slug, kind) VALUES ($4, $5, $6, $7::workspace_kind)" +
      " ON CONFLICT (clerk_organization_id) DO UPDATE SET name = EXCLUDED.name, slug = EXCLUDED.slug, updated_at = now() RETURNING id, name, slug, kind" +
      "), membership AS (" +
      " INSERT INTO workspace_members (workspace_id, user_id, role) SELECT workspace.id, app_user.id, $8::workspace_member_role FROM workspace, app_user" +
      " ON CONFLICT (workspace_id, user_id) DO UPDATE SET role = EXCLUDED.role RETURNING workspace_id, role" +
      ") SELECT workspace.id AS \"workspaceId\", workspace.name AS \"workspaceName\", workspace.slug AS \"workspaceSlug\", workspace.kind AS kind, membership.role AS role FROM workspace, membership",
    [session.userId, email, displayName, session.orgId, organization.name, organization.slug, kind, role]
  );

  return (rows[0] as WorkspaceContext | undefined) ?? null;
}
