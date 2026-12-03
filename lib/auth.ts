import "server-only";
import { auth } from "@clerk/nextjs/server";

/**
 * Returns the authenticated Clerk identity.
 * Domain-level workspace and engagement authorization must be checked separately.
 */
export async function requireIdentity() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || !process.env.CLERK_SECRET_KEY) {
    throw new Error("Clerk is not configured. Add development keys to .env.local.");
  }

  const session = await auth();
  await session.protect();

  if (!session.userId) {
    throw new Error("Unauthenticated request.");
  }

  return { clerkUserId: session.userId };
}
