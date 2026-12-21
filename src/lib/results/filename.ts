const FALLBACK = "report-card.pdf";

function titleCase(word: string): string {
  return word
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join("-");
}

/** "ADA NGOZI TEST" gives "Ada-Test.pdf": first and last name only, safe for any operating system. */
export function reportFileName(fullName: string): string {
  const words = fullName
    .split(/\s+/)
    .map((word) => word.replace(/[^\p{L}\p{N}-]/gu, "").replace(/^-+|-+$/g, ""))
    .filter(Boolean);
  if (words.length === 0) return FALLBACK;
  const parts = words.length === 1 ? words : [words[0], words[words.length - 1]];
  return `${parts.map(titleCase).join("-")}.pdf`;
}
