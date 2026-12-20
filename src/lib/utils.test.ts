import { describe, expect, it } from "vitest";
import { cn } from "./utils";

describe("cn", () => {
  it("lets later Tailwind utilities override earlier utilities", () => {
    expect(cn("h-10 w-10", "h-12 w-12")).toBe("h-12 w-12");
  });
});
