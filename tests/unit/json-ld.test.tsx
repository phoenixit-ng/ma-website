import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { JsonLd } from "@/components/site/json-ld";

describe("JsonLd", () => {
  it("escapes markup so content cannot close the script element", () => {
    const html = renderToStaticMarkup(<JsonLd data={{ name: "</script><script>alert(1)</script>" }} />);
    expect(html.match(/<\/script>/g)).toHaveLength(1);
    expect(html).toContain("u003c/script>");
  });

  it("stays valid JSON after escaping", () => {
    const html = renderToStaticMarkup(<JsonLd data={{ name: "a < b" }} />);
    const json = html.replace(/^<script[^>]*>/, "").replace(/<\/script>$/, "");
    expect(JSON.parse(json)).toEqual({ name: "a < b" });
  });
});
