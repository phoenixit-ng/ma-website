import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/cn";
import type { NewsCategory, NewsItem } from "@/lib/content/types";
import { formatDate } from "@/lib/dates";

export const CATEGORY_LABELS: Record<NewsCategory, string> = {
  news: "News",
  blog: "Blog",
  announcement: "Announcements",
};

const tabs: { href: string; label: string; category?: NewsCategory }[] = [
  { href: "/news", label: "All" },
  { href: "/news/category/news", label: CATEGORY_LABELS.news, category: "news" },
  { href: "/news/category/blog", label: CATEGORY_LABELS.blog, category: "blog" },
  { href: "/news/category/announcement", label: CATEGORY_LABELS.announcement, category: "announcement" },
];

/** Category links. Each is its own page, so the filter works without JavaScript and can be indexed. */
export function NewsFilter({ active }: { active?: NewsCategory }) {
  return (
    <nav aria-label="News categories">
      <ul className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const current = tab.category === active;
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "inline-flex h-11 items-center rounded-full border px-5 text-[0.9375rem] font-semibold transition-colors duration-150",
                  current ? "border-brand bg-brand text-white" : "border-border-input bg-white text-ink hover:border-brand hover:text-brand",
                )}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function NewsList({ items, empty }: { items: NewsItem[]; empty: string }) {
  if (!items.length) {
    return (
      <div className="rounded-3xl bg-tint p-[clamp(1.75rem,5vw,3.5rem)]">
        <p className="type-title text-ink">{empty}</p>
        <p className="mt-3 max-w-[52ch] text-ink-soft">
          When the school publishes something, it will appear here. For anything urgent, please call the school office.
        </p>
      </div>
    );
  }
  return (
    <ul className="divide-y divide-blue-200 border-y border-blue-200">
      {items.map((item, index) => (
        <Reveal as="li" key={item.slug} order={index % 4} className="grid gap-3 py-8 md:grid-cols-[12rem_1fr] md:gap-10">
          <div className="text-[0.9375rem] font-semibold text-brand">
            <time dateTime={item.date}>{formatDate(item.date)}</time>
            <span className="block font-normal text-ink-soft">{CATEGORY_LABELS[item.category]}</span>
          </div>
          <div>
            <h2 className="type-title text-ink">
              <Link href={`/news/${item.slug}`} className="underline-offset-4 hover:text-brand hover:underline">
                {item.title}
              </Link>
            </h2>
            <p className="mt-2 max-w-[64ch] text-[1.0625rem] leading-[1.6] text-ink-soft">{item.excerpt}</p>
          </div>
        </Reveal>
      ))}
    </ul>
  );
}
