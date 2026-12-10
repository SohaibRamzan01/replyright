import type { RunResult } from "@/lib/lab/types";
import type { RunStatus } from "@/lib/lab/use-run";
import type { Reviewed, ReviewOutput, ReviewSample, Tone } from "./schema";

type RawReview = Pick<Reviewed, "id" | "author" | "date" | "stars" | "text"> & {
  sentiment?: undefined;
  flag?: undefined;
};

export function selectSampleView(
  sample: ReviewSample,
  tone: Tone,
  status: RunStatus,
  completed: RunResult<ReviewOutput> | null,
  variants: Record<Tone, RunResult<ReviewOutput>>,
) {
  // A completed run unlocks all recorded tones for this sample only.
  const analysed =
    status === "done" &&
    completed?.mode === "sample" &&
    completed.output.business.name === sample.input.business.name;

  const result = analysed ? variants[tone] : null;

  const reviews: (RawReview | Reviewed)[] =
    result?.output.reviews ??
    sample.input.reviews.map((review, index) => ({
      ...review,
      id: `review-${index}`,
      author: review.author ?? "Customer",
      date: review.date ?? "",
    }));

  return {
    result,
    reviews,
  };
}
