import { cn } from "@/lib/utils";
import { iconClassFor } from "@/lib/icons";

export function Icon({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  return (
    <i className={cn("bi", iconClassFor(name), className)} aria-hidden="true" />
  );
}
