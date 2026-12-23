import type { FormattedCaseStudy } from "@/data/bulkCaseStudiesAdapter";

/** True for made-up studies: all the built-in ones, and uploads whose Data Status says so. */
export const isIllustrative = (dataStatus?: string) => /mock|illustrative|sample|example|demo/i.test(dataStatus || "");

export const IllustrativeBadge = ({ status }: { status?: string }) =>
  isIllustrative(status) ? (
    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 whitespace-nowrap">
      Illustrative example
    </span>
  ) : null;

/** Shown above a list that contains illustrative studies. */
export const IllustrativeNote = ({ studies }: { studies: FormattedCaseStudy[] }) =>
  studies.some((s) => isIllustrative(s.dataStatus)) ? (
    <p className="mt-4 text-sm text-slate-500 max-w-2xl mx-auto">
      Studies labelled "Illustrative example" show how we approach a situation. The brands and figures in them are not
      from a real client account.
    </p>
  ) : null;
