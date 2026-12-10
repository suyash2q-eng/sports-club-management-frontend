import { useEffect } from "react";

export function useDocumentTitle(title: string): void {
  useEffect(() => {
    document.title = title
      ? `${title} · Matchday FC`
      : "Sports Club · Matchday FC";
  }, [title]);
}
