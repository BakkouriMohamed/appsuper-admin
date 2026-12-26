import { expect, it } from "vitest";
import { parseCardCode } from "@/lib/card-code";

it.each([
  ["https://comptoir.test/c/CHS-0012-K7Q2", "CHS-0012-K7Q2"],
  ["https://comptoir.test/c/chs-0012-k7q2?wallet=erreur", "CHS-0012-K7Q2"],
  [" CHS-10012-K7Q2 ", "CHS-10012-K7Q2"],
  ["https://comptoir.test/rejoindre/chamss-coffee", null],
  ["https://exemple.com/menu", null],
  ["CHS-0012", null],
  ["", null],
])("lit %s", (scanned, expected) => {
  expect(parseCardCode(scanned)).toBe(expected);
});
