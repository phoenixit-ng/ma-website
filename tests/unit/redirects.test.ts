import { describe, expect, it } from "vitest";
import gone from "../../gone.json";
import redirects from "../../redirects.json";
import { isPublished, sanitiseBody } from "@/lib/content";
import { resolveLegacy } from "@/lib/redirects";

const PORTAL = "https://portal.mannaacademy.sch.ng/site/login";

describe("redirect map", () => {
  it("sends every old address to a published page or to the portal", () => {
    for (const { to } of redirects) {
      if (to.startsWith("https://")) expect(to).toBe(PORTAL);
      else expect(isPublished(to.split("#")[0]), to).toBe(true);
    }
  });

  it("lists each old address once and never chains", () => {
    const sources = redirects.map((entry) => entry.from);
    expect(new Set(sources).size).toBe(sources.length);
    for (const { to } of redirects) expect(sources).not.toContain(to.split("#")[0]);
  });

  it("covers every page the old site published", () => {
    const old = ["/home", "/admission", "/apply-now", "/portal", "/about-us", "/contact-us", "/rules-and-regulations", "/curriculum", "/school-menu", "/profiles", "/edit-profiles", "/dashboard", "/popup"];
    const sources = redirects.map((entry) => entry.from);
    for (const path of old) expect(sources, path).toContain(path);
  });

  it("lets the old results address reach the new results page, and sends the old result screens there", () => {
    expect(resolveLegacy("/results")).toBeNull();
    for (const path of ["/profiles", "/edit-profiles", "/dashboard"]) expect(resolveLegacy(path)).toEqual({ kind: "redirect", to: "/results" });
  });

  it("marks exactly the five spam posts as gone, and none of them redirects", () => {
    expect(gone).toHaveLength(5);
    const sources = redirects.map((entry) => entry.from);
    for (const path of gone) expect(sources).not.toContain(path);
  });
});

describe("resolveLegacy", () => {
  it("redirects an old address in one hop, with or without the trailing slash", () => {
    expect(resolveLegacy("/about-us")).toEqual({ kind: "redirect", to: "/about" });
    expect(resolveLegacy("/about-us/")).toEqual({ kind: "redirect", to: "/about" });
  });

  it("answers gone for a spam address", () => {
    expect(resolveLegacy(gone[0])).toEqual({ kind: "gone" });
    expect(resolveLegacy(`${gone[0]}/`)).toEqual({ kind: "gone" });
  });

  it("strips a trailing slash from a current address", () => {
    expect(resolveLegacy("/admissions/")).toEqual({ kind: "redirect", to: "/admissions" });
  });

  it("sends old WordPress listing addresses to the news page", () => {
    expect(resolveLegacy("/category/uncategorized/")).toEqual({ kind: "redirect", to: "/news" });
    expect(resolveLegacy("/feed/")).toEqual({ kind: "redirect", to: "/news" });
  });

  it("leaves current pages and the home page alone", () => {
    expect(resolveLegacy("/")).toBeNull();
    expect(resolveLegacy("/admissions")).toBeNull();
    expect(resolveLegacy("/facilities")).toBeNull();
  });
});

describe("sanitiseBody", () => {
  it("keeps simple formatting and removes scripts, styles and event handlers", () => {
    const dirty = '<p onclick="steal()">Hello <strong>there</strong></p><script>alert(1)</script><style>p{}</style><iframe src="x"></iframe>';
    const clean = sanitiseBody(dirty);
    expect(clean).toContain("<p>Hello <strong>there</strong></p>");
    expect(clean).not.toMatch(/script|onclick|iframe|style/);
  });

  it("drops javascript links", () => {
    expect(sanitiseBody('<a href="javascript:alert(1)">x</a>')).not.toContain("javascript:");
  });
});
