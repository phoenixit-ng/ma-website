import { describe, expect, it } from "vitest";
import { reportFileName } from "@/lib/results/filename";

describe("reportFileName", () => {
  it("uses the first and last name, joined by a hyphen", () => {
    expect(reportFileName("Ada Ngozi Test")).toBe("Ada-Test.pdf");
  });

  it("title-cases names stored in capitals", () => {
    expect(reportFileName("ADA TEST")).toBe("Ada-Test.pdf");
  });

  it("keeps a single name and drops characters that do not belong in a file name", () => {
    expect(reportFileName("  O'NEIL  ")).toBe("Oneil.pdf");
    expect(reportFileName("ada / test?")).toBe("Ada-Test.pdf");
  });

  it("keeps hyphens inside a name", () => {
    expect(reportFileName("ada bello-test")).toBe("Ada-Bello-Test.pdf");
  });

  it("falls back when there is no usable name", () => {
    expect(reportFileName("")).toBe("report-card.pdf");
    expect(reportFileName(" ?? ")).toBe("report-card.pdf");
  });
});
