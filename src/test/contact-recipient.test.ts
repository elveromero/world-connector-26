import { describe, expect, it } from "vitest";
import { contactRecipient } from "../lib/institution";

describe("Institutional contact recipient", () => {
  it("uses the address designated for advisory requests", () => {
    expect(contactRecipient).toBe("notifications@worldconnector.com");
  });
});