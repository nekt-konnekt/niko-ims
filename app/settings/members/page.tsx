import { OrganizationProfile } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import { ModuleHeader, ModulePage } from "@/components/module-ui";
import { getCurrentWorkspace } from "@/lib/workspace";

export default async function WorkspaceMembersPage() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || !process.env.CLERK_SECRET_KEY) redirect("/dashboard");
  const workspace = await getCurrentWorkspace();
  if (!workspace || workspace.kind !== "internal") redirect("/dashboard");
  if (!["owner", "admin"].includes(workspace.role)) redirect("/settings");

  return (
    <ModulePage>
      <ModuleHeader
        eyebrow="NIKO CONSULT · ADMINISTRATION"
        title="Workspace members & roles"
        description="Invite consultants, manage organisation membership and assign the roles configured for this Clerk workspace."
      />
      <section className="rounded-2xl border border-purple-100 bg-white p-3 shadow-sm sm:p-6">
        <OrganizationProfile routing="hash" />
      </section>
      <p className="text-xs leading-5 text-slate-500">
        Membership and role changes are handled by Clerk. Configure NIKO-specific custom roles and permissions in Clerk Dashboard before assigning them. Changes to a member&apos;s role may require that member to refresh their session.
      </p>
    </ModulePage>
  );
}
