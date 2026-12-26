import { expect, it } from "vitest";
import { formatPhone, normalizePhone } from "@/lib/phone";

it.each([
  ["06 12 34 56 78", "+212612345678"],
  ["0712345678", "+212712345678"],
  ["+212 6 12-34-56-78", "+212612345678"],
  ["+212 0612345678", "+212612345678"],
  ["00212612345678", "+212612345678"],
  ["+33 6 12 34 56 78", "+33612345678"],
  ["061234567", null],
  ["+2126123", null],
  ["bonjour", null],
  ["", null],
])("met %s au format international", (input, expected) => {
  expect(normalizePhone(input)).toBe(expected);
});

it("affiche les numéros marocains comme on les écrit", () => {
  expect(formatPhone("+212612345678")).toBe("06 12 34 56 78");
  expect(formatPhone("+33612345678")).toBe("+33612345678");
});
