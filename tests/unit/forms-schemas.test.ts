import { describe, expect, it } from "vitest";
import { visitSchema } from "@/lib/forms/schemas";

const valid = { name: "Amina Bello", phone: "0802 271 4004", email: "", sections: ["Primary"], message: "", company: "" };

describe("visitSchema", () => {
  it("accepts a name and a phone number", () => {
    expect(visitSchema.safeParse(valid).success).toBe(true);
  });

  it("asks for a name", () => {
    const result = visitSchema.safeParse({ ...valid, name: " " });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe("Enter your name");
  });

  it("asks for a phone number that can be dialled", () => {
    for (const phone of ["", "12345", "call me"]) {
      const result = visitSchema.safeParse({ ...valid, phone });
      expect(result.success).toBe(false);
      expect(result.error?.issues[0].message).toBe("Enter a phone number we can reach you on");
    }
    expect(visitSchema.safeParse({ ...valid, phone: "+234 802 271 4004" }).success).toBe(true);
  });

  it("allows an empty email but rejects a malformed one", () => {
    expect(visitSchema.safeParse({ ...valid, email: "" }).success).toBe(true);
    expect(visitSchema.safeParse({ ...valid, email: "amina@example" }).success).toBe(false);
  });

  it("limits the message to 5,000 characters", () => {
    expect(visitSchema.safeParse({ ...valid, message: "a".repeat(5000) }).success).toBe(true);
    expect(visitSchema.safeParse({ ...valid, message: "a".repeat(5001) }).success).toBe(false);
  });

  it("only accepts the school's own sections", () => {
    expect(visitSchema.safeParse({ ...valid, sections: ["Sixth form"] }).success).toBe(false);
  });

  it("trims what it accepts", () => {
    const result = visitSchema.safeParse({ ...valid, name: "  Amina Bello  " });
    expect(result.success && result.data.name).toBe("Amina Bello");
  });
});
