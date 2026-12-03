import "server-only";

import { auth, currentUser } from "@clerk/nextjs/server";
import { getDb } from "@/lib/db";

export type WorkspaceContext = {
  workspaceId: string;
  workspaceName: string;
  workspaceSlug: string;
  role: string;
};

const ROLE_MAP: Record<string, string> = {
  "org:admin": "admin",
  "org:member": "viewer",
};

export async function getCurrentWorkspace(): Promise<WorkspaceContext | null> {
  const session = await auth();
  if (!session.userId || !session.orgId) return null;

  const user = await currentUser();
  if (!user) return null;

  const email = user.primaryEmailAddress?.emailAddress ?? user.emailAddresses[0]?.emailAddress ?? null;
  const displayName = [user.firstName, user.lastName].filter(Boolean).join(" ") || user.username || email || "NIKO IMS user";
  const clerkRole = session.orgRole ?? "org:member";
  const role = ROLE_MAP[clerkRole] ?? (clerkRole.startsWith("org:") ? "consultant" : "viewer");
  const sql = getDb();

  const result = await sql.query(
    "WITH app_user AS (" +
      " INSERT INTO app_users (clerk_user_id, email, display_name) VALUES ($1, $2, $3)" +
      " ON CONFLICT (clerk_user_id) DO UPDATE SET email = EXCLUDED.email, display_name = EXCLUDED.display_name, updated_at = now() RETURNING id" +
      "), workspace AS (" +
      " INSERT INTO workspaces (clerk_organization_id, name, slug, kind) VALUES ($4, $5, $6, 'internal')" +
      " ON CONFLICT (clerk_organization_id) DO UPDATE SET updated_at = now() RETURNING id, name, slug" +
      "), membership AS (" +
      " INSERT INTO workspace_members (workspace_id, user_id, role) SELECT workspace.id, app_user.id, $7::workspace_member_role FROM workspace, app_user" +
      " ON CONFLICT (workspace_id, user_id) DO UPDATE SET role = EXCLUDED.role RETURNING workspace_id, role" +
      ") SELECT workspace.id AS \"workspaceId\", workspace.name AS \"workspaceName\", workspace.slug AS \"workspaceSlug\", membership.role AS role FROM workspace, membership",
    [session.userId, email, displayName, session.orgId, "NIKO CONSULT", "niko-consult", role]
  );

  return (result.rows[0] as WorkspaceContext | undefined) ?? null;
}
