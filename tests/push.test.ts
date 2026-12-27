import { describe, expect, it } from "vitest";
import { endpointSchema } from "@/lib/push/subscription";
import { createTestDb } from "./db";

describe("adresse de notification", () => {
  const accepts = (url: string) => endpointSchema.safeParse(url).success;

  it("accepte les services des navigateurs", () => {
    expect(accepts("https://fcm.googleapis.com/fcm/send/abc")).toBe(true);
    expect(accepts("https://web.push.apple.com/abc")).toBe(true);
    expect(accepts("https://updates.push.services.mozilla.com/wpush/v2/abc")).toBe(true);
    expect(accepts("https://wns2-par02p.notify.windows.com/w/?token=abc")).toBe(true);
  });

  it("refuse toute autre adresse", () => {
    expect(accepts("http://fcm.googleapis.com/abc")).toBe(false);
    expect(accepts("https://fcm.googleapis.com.pirate.test/abc")).toBe(false);
    expect(accepts("https://pirate.test/push.apple.com")).toBe(false);
    expect(accepts("https://fcm.googleapis.com@127.0.0.1/abc")).toBe(false);
    expect(accepts("https://127.0.0.1/abc")).toBe(false);
  });
});

it("les clés et les abonnements sont invisibles pour les cafés", async () => {
  const t = await createTestDb();
  const owner = await t.createStaff(await t.createBusiness("AAA"), "owner");
  for (const table of ["push_keys", "push_subscriptions"]) {
    await expect(t.as("authenticated", owner, `select * from ${table}`)).rejects.toThrow(/permission denied/);
    await expect(t.as("anon", null, `select * from ${table}`)).rejects.toThrow(/permission denied/);
  }
});
