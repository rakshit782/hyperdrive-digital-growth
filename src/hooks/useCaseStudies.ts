import { useSiteContent } from "@/services/siteContent";
import { allBulkCaseStudies, FormattedCaseStudy } from "@/data/bulkCaseStudiesAdapter";

/** Case studies published from the dashboard, or the built-in ones. */
export const useCaseStudies = (): FormattedCaseStudy[] =>
  useSiteContent<FormattedCaseStudy[]>("case_studies")?.value ?? allBulkCaseStudies;
