import { pages } from "../../src/content/pages";

/** Every page a visitor can reach. */
export const PUBLISHED = pages.filter((page) => page.published).map((page) => page.path);
