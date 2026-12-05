import type { ReactNode } from "react";
import { publicSourceUrl } from "@/src/lib/content-library/publicSourceUrl";

/**
 * A source's name, as a link to the page a person can open, or as plain text where there is no page we can stand behind
 * (owner, 6 Dec 2026: no CanLII address is shown unless it is the court's own page or the owner has clicked it;
 * src/lib/content-library/publicSourceUrl.ts decides). The name stays either way, so a citation never loses its words.
 */
export function SourceLink({ url, className, children }: { url: string | undefined | null; className?: string; children: ReactNode }) {
  const href = publicSourceUrl(url);
  if (!href) return <span className={className?.replace(/\bunderline\b/, "").trim() || undefined}>{children}</span>;
  return (
    <a href={href} target="_blank" rel="noreferrer" className={className}>
      {children}
    </a>
  );
}
