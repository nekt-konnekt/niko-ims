import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { WorkspaceShellRouter } from "@/components/workspace-shell-router";
import "./globals.css";

export const metadata: Metadata = {
  title: "NIKO CONSULT Management System",
  description:
    "Consulting management workspace for NIKO CONSULT, its consultants and client organisations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

  return (
    <html lang="en">
      <body>
        {publishableKey ? (
          <ClerkProvider publishableKey={publishableKey}><WorkspaceShellRouter clerkEnabled>{children}</WorkspaceShellRouter></ClerkProvider>
        ) : (
          <WorkspaceShellRouter clerkEnabled={false}>{children}</WorkspaceShellRouter>
        )}
      </body>
    </html>
  );
}
