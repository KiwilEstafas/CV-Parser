import { cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { createElement } from "react";
import { afterEach, vi } from "vitest";

vi.mock("lottie-react", () => ({
  Lottie: ({ className }: { className?: string }) =>
    createElement("div", {
      "data-testid": "lottie",
      className,
    }),
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
