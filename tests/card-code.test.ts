import { expect, it } from "vitest";
import { parseCardCode } from "@/lib/card-code";
import { renewedQrValue } from "@/lib/qr-value";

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

it("change le QR code toutes les 10 secondes, sans changer la carte", () => {
  const url = "https://comptoir.test/c/CHS-0012-K7Q2";
  expect(renewedQrValue(url, 0)).toBe(renewedQrValue(url, 9_999));
  expect(renewedQrValue(url, 10_000)).not.toBe(renewedQrValue(url, 0));
  for (const now of [0, 10_000, Date.now(), 36 ** 2 * 10_000 - 1])
    expect(parseCardCode(renewedQrValue(url, now))).toBe("CHS-0012-K7Q2");
});
