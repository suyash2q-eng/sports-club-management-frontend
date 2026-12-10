import { describe, expect, it } from "vitest";
import { legacyPathFor } from "./routes";

describe("legacyPathFor", () => {
  it("redirects Django login and signup paths", () => {
    expect(legacyPathFor("/accounts/login/")).toBe("/login");
    expect(legacyPathFor("/accounts/signup")).toBe("/signup");
  });

  it("preserves receipt identifiers when redirecting the old receipt URL", () => {
    expect(legacyPathFor("/payment/receipt/RCPT-A1B2C3D4/")).toBe(
      "/receipt/RCPT-A1B2C3D4",
    );
  });

  it("does not throw when an old receipt URL contains malformed escaping", () => {
    expect(legacyPathFor("/payment/receipt/%ZZ")).toBe("/receipt/%25ZZ");
  });

  it("returns null for paths that are already current or unrelated", () => {
    expect(legacyPathFor("/dashboard/")).toBeNull();
    expect(legacyPathFor("/unknown/")).toBeNull();
  });
});
