import { expect, it } from "vitest";
import { safeRedirectPath } from "@/lib/redirect";

it("garde les chemins internes", () => {
  expect(safeRedirectPath("/c/CHS-0001-K7Q2")).toBe("/c/CHS-0001-K7Q2");
});

it.each(["https://evil.test", "//evil.test", "/\\evil.test", "/\t/evil.test", null])("refuse %s", (value) => {
  expect(safeRedirectPath(value)).toBe("/dashboard");
});
