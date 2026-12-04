"use client";

import { usePathname } from "next/navigation";
import { WorkspaceAppShell } from "@/components/workspace-app-shell";

export function WorkspaceShellRouter({ children, clerkEnabled }: { children: React.ReactNode; clerkEnabled: boolean }) {
  const pathname = usePathname();
  const appRoute = ["/dashboard", "/clients", "/engagements", "/standards", "/assessments", "/evidence", "/actions", "/reports", "/settings"].some(
    route => pathname === route || pathname.startsWith(route + "/")
  );
  return appRoute
    ? <WorkspaceAppShell clerkEnabled={clerkEnabled}>{children}</WorkspaceAppShell>
    : <>{children}</>;
}
