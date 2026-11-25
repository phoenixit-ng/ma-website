import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

/**
 * Reads every JSON file in a folder. A missing folder is an empty list; a file that cannot be read
 * or parsed is logged and skipped, so one bad item never empties a page without a trace.
 */
export async function loadItems<T>(dir: string): Promise<T[]> {
  let files: string[];
  try {
    files = (await readdir(dir)).filter((file) => file.endsWith(".json"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") console.error(`[content] cannot read ${dir}:`, error);
    return [];
  }
  const items: T[] = [];
  for (const file of files) {
    try {
      const parsed: unknown = JSON.parse(await readFile(path.join(dir, file), "utf8"));
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed) && "slug" in parsed) items.push(parsed as T);
      else console.error(`[content] ${file} is not a content item; skipped`);
    } catch (error) {
      console.error(`[content] cannot load ${file}:`, error);
    }
  }
  return items;
}
