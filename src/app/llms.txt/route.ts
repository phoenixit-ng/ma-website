import { getPages, getSite } from "@/lib/content";
import { absoluteUrl } from "@/lib/seo/metadata";

export const dynamic = "force-static";

// A plain-text guide to the site for AI assistants and search tools.
export function GET() {
  const site = getSite();
  const pages = getPages().filter((page) => page.published && page.index);
  const body = [
    `# ${site.name}, ${site.place}`,
    "",
    `> ${site.name} is a ${site.curriculum} school in Sabo GRA, Kaduna, Nigeria, teaching ${site.sections}. Motto: ${site.motto}.`,
    "",
    `Address: ${site.addressLines.join(", ")}`,
    `Phone: ${site.phones.join(", ")}`,
    `Email: ${site.email}`,
    "",
    "## Pages",
    "",
    ...pages.map((page) => `- [${page.title}](${absoluteUrl(page.path)}): ${page.description}`),
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
