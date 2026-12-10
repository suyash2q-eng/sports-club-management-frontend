export function legacyPathFor(pathname: string): string | null {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/accounts/login") return "/login";
  if (path === "/accounts/signup") return "/signup";

  const receiptMatch = path.match(/^\/payment\/receipt\/([^/]+)$/);
  if (receiptMatch) {
    try {
      return `/receipt/${encodeURIComponent(decodeURIComponent(receiptMatch[1]))}`;
    } catch {
      return `/receipt/${encodeURIComponent(receiptMatch[1])}`;
    }
  }
  return null;
}
