import { describe, it, expect } from "vitest";
import { ownedBy, verifiedCitation, messageSchema, messageText } from "@/lib/chat-contract";
describe("Institutional consultation rules", () => {
  it("allows only the conversation owner", () => {
    expect(ownedBy({ user_id: "institution-a" }, "institution-a")).toBe(true);
    expect(ownedBy({ user_id: "institution-a" }, "institution-b")).toBe(false);
  });
  it("only accepts secure source URLs", () => {
    expect(verifiedCitation("https://www.un.org/")).toBe(true);
    expect(verifiedCitation("javascript:alert(1)")).toBe(false);
    expect(verifiedCitation("not-a-source")).toBe(false);
  });
  it("restores distinct conversation message content", () => {
    const a = messageSchema.parse({
      id: "msg_a",
      role: "user",
      parts: [{ type: "text", text: "Colombia" }],
    });
    const b = messageSchema.parse({
      id: "msg_b",
      role: "user",
      parts: [{ type: "text", text: "Irlanda del Norte" }],
    });
    expect(messageText(a)).toBe("Colombia");
    expect(messageText(b)).toBe("Irlanda del Norte");
  });
});
