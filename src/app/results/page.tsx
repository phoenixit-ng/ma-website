import { Block } from "@/components/site/blocks";
import { PageBanner } from "@/components/site/page-banner";
import { ResultsLookup } from "@/components/results/results-lookup";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata("/results");

export default function ResultsPage() {
  return (
    <>
      <PageBanner
        lead="Check"
        accent="results"
        intro="Enter your child's registration number and date of birth to see the results the school has published."
        trail={[
          { name: "Parents", path: "/parents" },
          { name: "Check results", path: "/results" },
        ]}
        shape="sphere"
      />
      <Block className="pt-0">
        <ResultsLookup />
      </Block>
    </>
  );
}
