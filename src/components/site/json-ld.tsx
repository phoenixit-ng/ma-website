const LESS_THAN = String.fromCharCode(92) + "u003c";

/** Renders structured data. "<" is escaped so content can never close the script element. */
export function JsonLd({ data }: { data: object | object[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replaceAll("<", LESS_THAN) }}
    />
  );
}
