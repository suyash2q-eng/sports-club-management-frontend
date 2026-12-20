import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PublicMembersDirectory } from "./PublicMembersDirectory";

describe("PublicMembersDirectory", () => {
  it("renders only member names and linked sports", () => {
    render(
      <PublicMembersDirectory
        members={[
          { name: "Aarav Mehta", sports: ["Football", "Swimming"] },
          { name: "Diya Sharma", sports: [] },
        ]}
        search=""
        onSearchChange={vi.fn()}
        loading={false}
        error={false}
        onRetry={vi.fn()}
      />,
    );

    expect(screen.getByText("Aarav Mehta")).toBeTruthy();
    expect(screen.getByText("Football / Swimming")).toBeTruthy();
    expect(screen.getByText("Diya Sharma")).toBeTruthy();
    expect(screen.getByText("No sport recorded")).toBeTruthy();
    expect(screen.queryByText(/phone|email|address|age|gender/i)).toBeNull();
  });
});
