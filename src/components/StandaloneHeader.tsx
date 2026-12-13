import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ThemeToggle } from "@/components/ThemeToggle";

export function StandaloneHeader({ actions }: { actions?: ReactNode }) {
  return (
    <header className="standalone-header">
      <nav className="standalone-nav" aria-label="Page navigation">
        <Link className="standalone-brand" to="/" aria-label="Sports Club home">
          <span className="standalone-brand-mark" aria-hidden="true" />
          <span>SPORTS CLUB</span>
        </Link>
        <div className="standalone-actions">
          <ThemeToggle className="standalone-theme-toggle" />
          {actions}
        </div>
      </nav>
    </header>
  );
}
