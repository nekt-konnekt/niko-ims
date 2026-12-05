import type { ReactNode } from "react";
import Link from "next/link";

export function ModulePage({ children }: { children: ReactNode }) {
  return <div className="module-page">{children}</div>;
}

export function ModuleHeader({ eyebrow, title, description, action }: {
  eyebrow: string; title: string; description: string; action?: ReactNode;
}) {
  return <header className="module-header">
    <div className="module-header-copy">
      <div className="module-eyebrow">{eyebrow}</div>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
    {action ? <div className="module-header-action">{action}</div> : null}
  </header>;
}

export function ModuleCard({ title, meta, children, className = "" }: {
  title?: string; meta?: ReactNode; children: ReactNode; className?: string;
}) {
  return <section className={`module-card ${className}`}>
    {title || meta ? <div className="module-card-heading">{title ? <h2>{title}</h2> : <span/>}{meta ? <div>{meta}</div> : null}</div> : null}
    {children}
  </section>;
}

export function ModuleActionLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} className="module-primary-action">{children}</Link>;
}

export function ModuleEmptyState({ title, description }: { title: string; description: string }) {
  return <div className="module-empty-state"><strong>{title}</strong><p>{description}</p></div>;
}
