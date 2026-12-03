"use client";

import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    return <div className="auth-card"><h1>Authentication setup required</h1><p className="page-description">Configure Clerk development keys in your local environment to enable account creation.</p></div>;
  }
  return <div className="auth-card"><SignUp /></div>;
}
