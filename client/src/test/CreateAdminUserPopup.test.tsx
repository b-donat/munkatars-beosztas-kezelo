import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import AdminUserCreatePopup from "../components/admin/CreateAdminUserPopup";
import { createAdminUser } from "../api/adminApi";

vi.mock("../api/adminApi", () => ({
  createAdminUser: vi.fn(),
}));

describe("AdminUserCreatePopup", () => {
  it("felhasználó létrehozva", async () => {
    const user = userEvent.setup();

    const onCreated = vi.fn();
    const onClose = vi.fn();

    const createAdminUserMock = vi.mocked(createAdminUser);

    createAdminUserMock.mockResolvedValue({
      id: 1,
      username: "teszt",
      lastName: "Teszt",
      firstName: "Elek",
      email: "teszt@example.com",
      role: "MAINTENANCE_WORKER",
      isActive: true,
    });

    render(
      <AdminUserCreatePopup open onClose={onClose} onCreated={onCreated} />,
    );

    await user.type(screen.getByLabelText("Felhasználónév"), "teszt");

    await user.type(screen.getByLabelText("Vezetéknév"), "Teszt");

    await user.type(screen.getByLabelText("Keresztnév"), "Elek");

    await user.type(screen.getByLabelText("E-mail"), "teszt@example.com");

    await user.click(
      screen.getByRole("button", {
        name: "Létrehozás",
      }),
    );

    expect(createAdminUserMock).toHaveBeenCalled();

    expect(onCreated).toHaveBeenCalled();
  });
});
