import type { Analysis, ReviewInput, ReviewOutput } from "./schema";

export function flagReview(
  stars: number,
  sentiment: Analysis["sentiment"],
): "held" | "review" | "ready" {
  if (stars <= 2 || sentiment === "negative") return "held";

  if (stars === 3 || sentiment !== "positive") return "review";

  return "ready";
}

export function prepareOutput(input: ReviewInput, analyses: Analysis[]): ReviewOutput {
  if (analyses.length !== input.reviews.length) throw new Error("Incomplete review batch");

  return {
    business: input.business,
    tone: input.tone,

    reviews: input.reviews.map((review, index) => {
      const analysis = analyses[index];
      const flag = flagReview(review.stars, analysis.sentiment);

      return {
        ...review,
        ...analysis,
        id: `review-${index}`,
        author: review.author ?? "Customer",
        date: review.date ?? "",
        flag,
        alert:
          flag === "held"
            ? `Held for you: ${review.stars}-star review. ${analysis.gist}` +
              " Suggested: review the details and contact the customer privately " +
              "if you have their details. Never auto-post."
            : null,
      };
    }),
  };
}
