import { cleanup, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Outlet, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { authState } = vi.hoisted(() => ({
  authState: {
    user: {
      id: 1,
      username: "member",
      email: "member@example.test",
      name: "Member User",
      role: "member" as "member" | "staff",
      isStaff: false,
      isSuperuser: false,
    },
    isReady: true,
    isAuthenticated: true,
    isStaff: false,
    logout: vi.fn(),
  },
}));

vi.mock("@/features/auth/AuthContext", () => ({
  useAuth: () => authState,
}));

vi.mock("@/features/theme/ThemeContext", () => ({
  useTheme: () => ({ mode: "dark", setMode: vi.fn() }),
}));

vi.mock("@/components/ThemeToggle", () => ({
  ThemeToggle: () => null,
}));

import { AppShell } from "./AppShell";
import App from "@/App";

function resetAsMember() {
  authState.user = {
    id: 1,
    username: "member",
    email: "member@example.test",
    name: "Member User",
    role: "member",
    isStaff: false,
    isSuperuser: false,
  };
  authState.isStaff = false;
}

describe("member and staff navigation access", () => {
  beforeEach(resetAsMember);
  afterEach(cleanup);

  it("shows the member directory but hides equipment from regular members", () => {
    render(
      <MemoryRouter initialEntries={["/dashboard"]}>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/dashboard" element={<Outlet />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByRole("link", { name: "Members" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Equipment" })).toBeNull();
  });

  it("shows equipment to staff", () => {
    authState.isStaff = true;
    authState.user = { ...authState.user, role: "staff", isStaff: true };

    render(
      <MemoryRouter initialEntries={["/dashboard"]}>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/dashboard" element={<Outlet />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByRole("link", { name: "Equipment" })).toBeTruthy();
  });

  it("blocks regular members from opening equipment by URL", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={["/equipment"]}>
          <App />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByText("Staff access required")).toBeTruthy();
  });
});
