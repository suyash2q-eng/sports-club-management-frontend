import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { useFacilitiesQuery, useSessionsQuery, useEquipmentQuery, useTournamentsQuery } =
  vi.hoisted(() => ({
    useFacilitiesQuery: vi.fn(),
    useSessionsQuery: vi.fn(),
    useEquipmentQuery: vi.fn(),
    useTournamentsQuery: vi.fn(),
  }));

vi.mock("@/features/auth/AuthContext", () => ({
  useAuth: () => ({ isStaff: false, isAuthenticated: true }),
}));

vi.mock("@/config/env", () => ({ env: { seedEnabled: false } }));

vi.mock("@/hooks/queries", () => ({
  useFacilitiesQuery,
  useSessionsQuery,
  useEquipmentQuery,
  useTournamentsQuery,
}));

import { EquipmentExplorer } from "./EquipmentExplorer";
import { FacilitiesExplorer } from "./FacilitiesExplorer";
import { TournamentExplorer } from "./TournamentExplorer";

describe("club directory visibility for members", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useFacilitiesQuery.mockReturnValue({ data: [], isLoading: false, isError: false });
    useSessionsQuery.mockReturnValue({ data: [], isLoading: false, isError: false });
    useEquipmentQuery.mockReturnValue({ data: [], isLoading: false, isError: false });
    useTournamentsQuery.mockReturnValue({ data: [], isLoading: false, isError: false });
  });

  it("loads facility records without a staff role", () => {
    render(<FacilitiesExplorer />);

    expect(useFacilitiesQuery).toHaveBeenCalledWith();
    expect(screen.queryByText(/does not expose facility records/i)).toBeNull();
  });

  it("loads equipment records without a staff role", () => {
    render(<EquipmentExplorer />);

    expect(useEquipmentQuery).toHaveBeenCalledWith();
    expect(screen.queryByText(/does not expose equipment records/i)).toBeNull();
  });

  it("loads tournament records without a staff role", () => {
    render(<TournamentExplorer />);

    expect(useTournamentsQuery).toHaveBeenCalledWith();
    expect(screen.queryByText(/does not expose tournament records/i)).toBeNull();
  });
});
