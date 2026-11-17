import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import LoginPage from "../pages/LoginPage";

const loginMock = vi.fn();

vi.mock("../auth/authContext", () => ({
  useAuth: () => ({
    login: loginMock,
  }),
}));

function renderLoginPage() {
  return render(
    <MemoryRouter initialEntries={["/login"]}>
      <LoginPage />
    </MemoryRouter>,
  );
}

describe("Bejelentkezési felület", () => {
  it("megjeleníti a bejelentkezési mezőket és a gombot", () => {
    renderLoginPage();

    expect(screen.getByLabelText("Felhasználónév")).toBeInTheDocument();

    expect(screen.getByLabelText("Jelszó")).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Bejelentkezés",
      }),
    ).toBeInTheDocument();
  });

  it("megjeleníti és ismét elrejti a jelszót", async () => {
    const user = userEvent.setup();

    renderLoginPage();

    const passwordInput = screen.getByLabelText("Jelszó");

    expect(passwordInput).toHaveAttribute("type", "password");

    await user.click(
      screen.getByRole("button", {
        name: "Jelszó megjelenítése",
      }),
    );

    expect(passwordInput).toHaveAttribute("type", "text");

    await user.click(
      screen.getByRole("button", {
        name: "Jelszó elrejtése",
      }),
    );

    expect(passwordInput).toHaveAttribute("type", "password");
  });

  it("üres mezők esetén hibaüzenetet jelenít meg", () => {
    renderLoginPage();

    const loginButton = screen.getByRole("button", {
      name: "Bejelentkezés",
    });

    const form = loginButton.closest("form");

    expect(form).not.toBeNull();

    fireEvent.submit(form!);

    expect(
      screen.getByText("A felhasználónév vagy a jelszó mező üres."),
    ).toBeInTheDocument();

    expect(loginMock).not.toHaveBeenCalled();
  });
});
