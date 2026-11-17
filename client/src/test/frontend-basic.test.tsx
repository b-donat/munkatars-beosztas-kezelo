import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

function TestComponent() {
  return <button type="button">Feladat mentése</button>;
}

describe("Frontend tesztkörnyezet", () => {
  it("megjeleníti a gombot", () => {
    render(<TestComponent />);

    expect(
      screen.getByRole("button", {
        name: "Feladat mentése",
      }),
    ).toBeInTheDocument();
  });
});
