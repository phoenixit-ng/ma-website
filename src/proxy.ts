import { NextResponse, type NextRequest } from "next/server";
import { resolveLegacy } from "./lib/redirects";

// Answers addresses left over from the old WordPress site before any page is looked up.
export function proxy(request: NextRequest) {
  const answer = resolveLegacy(request.nextUrl.pathname);
  if (!answer) return NextResponse.next();

  if (answer.kind === "gone") {
    return new NextResponse("This page has been removed.", {
      status: 410,
      headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex" },
    });
  }

  const target = answer.to.startsWith("https://") ? new URL(answer.to) : new URL(answer.to, request.url);
  if (!answer.to.includes("#")) target.search = request.nextUrl.search;
  return NextResponse.redirect(target, 308);
}

export const config = {
  // Everything except Next.js internals, the API and files with an extension.
  matcher: ["/((?!_next/|api/|.*\\.[a-zA-Z0-9]+$).*)"],
};
