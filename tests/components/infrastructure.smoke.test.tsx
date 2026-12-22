// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

it("renders with the Testing Library matchers configured", () => {
  render(<p>Test environment ready</p>);

  expect(screen.getByText("Test environment ready")).toBeInTheDocument();
});
