import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Panel({
  title,
  icon,
  actions,
  children,
  flush = false,
  className,
}: {
  title: ReactNode;
  icon?: string;
  actions?: ReactNode;
  children: ReactNode;
  flush?: boolean;
  className?: string;
}) {
  return (
    <section className={cn("panel", className)}>
      <div className="panel-head">
        <span className="d-inline-flex align-items-center gap-2">
          {icon ? <i className={icon} aria-hidden="true" /> : null}
          {title}
        </span>
        {actions ? (
          <div className="d-flex align-items-center gap-2">{actions}</div>
        ) : null}
      </div>
      {flush ? children : <div className="panel-body">{children}</div>}
    </section>
  );
}
