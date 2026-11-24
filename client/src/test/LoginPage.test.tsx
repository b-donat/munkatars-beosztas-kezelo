import { describe, expect, it, vi, beforeEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

import LoginPage from "../pages/LoginPage";

const loginMock = vi.fn();

beforeEach(() => {
  loginMock.mockClear();
});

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

describe("LoginPage", () => {
  it("oldal elemei betöltöttek", () => {
    renderLoginPage();

    expect(screen.getByLabelText("Felhasználónév")).toBeInTheDocument();

    expect(screen.getByLabelText("Jelszó")).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Bejelentkezés",
      }),
    ).toBeInTheDocument();
  });

  it("működik a jelszó megjelenítés", async () => {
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

  it("beviteli mezők hibaüzenet, ha üres", () => {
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

  it("login függvény meghívva", async () => {
    const user = userEvent.setup();

    renderLoginPage();

    await user.type(screen.getByLabelText("Felhasználónév"), "teszt");

    await user.type(screen.getByLabelText("Jelszó"), "Titkos123");

    await user.click(
      screen.getByRole("button", {
        name: "Bejelentkezés",
      }),
    );

    expect(loginMock).toHaveBeenCalled();
  });
});
