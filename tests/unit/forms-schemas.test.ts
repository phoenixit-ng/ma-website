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

import { applicationSchema, enquirySchema } from "@/lib/forms/schemas";

const application = {
  firstName: "Zainab",
  lastName: "Lawal",
  dob: "2019-03-14",
  gender: "Female",
  classApplying: "Basic 2",
  guardianName: "Hauwa Lawal",
  relationship: "Mother",
  guardianPhone: "0809 044 4402",
  guardianEmail: "",
  address: "12 Example Close, Kaduna",
  previousSchool: "",
  notes: "",
  consent: true,
  company: "",
};

describe("applicationSchema", () => {
  it("accepts a complete application", () => {
    expect(applicationSchema.safeParse(application).success).toBe(true);
  });

  it("names each missing field", () => {
    const result = applicationSchema.safeParse({ ...application, firstName: "", classApplying: "", address: "", consent: false });
    expect(result.success).toBe(false);
    const messages = Object.fromEntries(result.error!.issues.map((issue) => [issue.path[0], issue.message]));
    expect(messages.firstName).toBe("Enter the child's first name");
    expect(messages.classApplying).toBe("Choose a class");
    expect(messages.address).toBe("Enter your home address");
    expect(messages.consent).toBe("Tick the box to confirm the details are correct");
  });

  it("rejects a date of birth in the future or one that is not a date", () => {
    expect(applicationSchema.safeParse({ ...application, dob: "2999-01-01" }).success).toBe(false);
    expect(applicationSchema.safeParse({ ...application, dob: "14/03/2019" }).success).toBe(false);
  });

  it("only accepts classes the school teaches", () => {
    expect(applicationSchema.safeParse({ ...application, classApplying: "Year 13" }).success).toBe(false);
  });
});

const enquiry = { name: "Ibrahim Musa", phone: "", email: "ibrahim@example.com", category: "Admissions", message: "Do you have places in Basic 4 for January?", company: "" };

describe("enquirySchema", () => {
  it("accepts an enquiry with an email address only", () => {
    expect(enquirySchema.safeParse(enquiry).success).toBe(true);
  });

  it("needs a phone number or an email address", () => {
    const result = enquirySchema.safeParse({ ...enquiry, email: "" });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe("Enter a phone number or an email address so we can reply");
  });

  it("needs a category and a message", () => {
    expect(enquirySchema.safeParse({ ...enquiry, category: "" }).error?.issues[0].message).toBe("Choose what your enquiry is about");
    expect(enquirySchema.safeParse({ ...enquiry, message: "Hi" }).error?.issues[0].message).toBe("Write your message");
  });
});
