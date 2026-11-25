import { cn } from "@/lib/cn";

type SectionHeadingProps = {
  lead: string;
  accent?: string;
  as?: "h1" | "h2" | "h3";
  size?: "lg" | "sm";
  className?: string;
  id?: string;
};

/** Uppercase two-tone heading: the lead line in navy, the accent line in Manna Blue. */
export function SectionHeading({ lead, accent, as: Tag = "h2", size = "lg", className, id }: SectionHeadingProps) {
  return (
    <Tag id={id} className={cn(size === "lg" ? "type-caps" : "type-caps-sm", "text-ink", className)}>
      {lead}
      {accent ? " " : null}
      {accent ? <span className="block text-brand">{accent}</span> : null}
    </Tag>
  );
}
