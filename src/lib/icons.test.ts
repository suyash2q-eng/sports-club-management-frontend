import { describe, expect, it } from "vitest";
import { iconClassFor } from "./icons";

describe("iconClassFor", () => {
  it("maps Material Symbols names to the local Bootstrap Icons font", () => {
    expect(iconClassFor("arrow_forward")).toBe("bi-arrow-right");
    expect(iconClassFor("visibility_off")).toBe("bi-eye-slash");
  });

  it("uses a visible fallback for unknown symbols", () => {
    expect(iconClassFor("not-a-symbol")).toBe("bi-question-circle");
  });
});
