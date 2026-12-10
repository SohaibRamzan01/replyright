import { describe, expect, it } from "vitest";
import { flagReview, prepareOutput } from "@/lib/reviews/rules";
import { aggregateReviews, topicChartData } from "@/lib/reviews/aggregates";
import {
  analysisSchema,
  reviewInput,
  reviewOutput,
  type Analysis,
  type ReviewOutput,
  type Tone,
} from "@/lib/reviews/schema";
import samples from "@/data/samples/reviews.json";
import recordings from "@/data/recorded/reviews.json";
import type { RunResult } from "@/lib/lab/types";

const analysis: Analysis = {
  sentiment: "positive",
  score: 0.8,

  topics: [
    {
      topic: "food",
      sentiment: "positive",
    },
  ],

  gist: "Good food",
  reply: "Thank you for your feedback.",
};

describe("review decisions", () => {
  it.each([1, 2, 3, 4, 5])("holds every negative review, including %i stars", (stars) =>
    expect(flagReview(stars, "negative")).toBe("held"),
  );

  it.each([1, 2])("holds %i stars even with positive sentiment", (stars) =>
    expect(flagReview(stars, "positive")).toBe("held"),
  );

  it.each(["mixed", "positive"] as const)(
    "requires review for three-star %s feedback",
    (sentiment) => expect(flagReview(3, sentiment)).toBe("review"),
  );

  it("only clears four or five stars when positive", () => {
    for (const stars of [4, 5]) {
      expect(flagReview(stars, "positive")).toBe("ready");
      expect(flagReview(stars, "mixed")).toBe("review");
    }
  });

  it("rejects incomplete AI batches", () =>
    expect(() => prepareOutput(reviewInput.parse(samples[0].input), [analysis])).toThrow(
      "Incomplete",
    ));
});

describe("validation and complete sample recordings", () => {
  it("contains all three valid variants for both businesses", () => {
    const data = recordings as Record<string, Record<Tone, RunResult<ReviewOutput>>>;
    expect(samples.map((s) => s.input.reviews.length)).toEqual([12, 8]);

    for (const sample of samples) {
      expect(reviewInput.safeParse(sample.input).success).toBe(true);

      for (const tone of ["warm", "professional", "short"] as const) {
        const run = data[sample.id][tone];
        expect(run.recorded).toBe("placeholder");
        expect(reviewOutput.safeParse(run.output).success).toBe(true);
        expect(run.output.tone).toBe(tone);
        expect(run.output.reviews).toHaveLength(sample.input.reviews.length);

        for (const r of run.output.reviews) expect(r.flag).toBe(flagReview(r.stars, r.sentiment));
      }
    }
  });

  it("rejects unknown topics, duplicate topics and out of range scores", () => {
    expect(
      analysisSchema.safeParse({
        ...analysis,
        score: 1.01,
      }).success,
    ).toBe(false);

    expect(
      analysisSchema.safeParse({
        ...analysis,

        topics: [
          {
            topic: "parking",
            sentiment: "negative",
          },
        ],
      }).success,
    ).toBe(false);

    expect(
      analysisSchema.safeParse({
        ...analysis,
        topics: [...analysis.topics, ...analysis.topics],
      }).success,
    ).toBe(false);
  });

  it("enforces nonempty capped batches and 1500 characters", () => {
    const input = samples[0].input;

    expect(
      reviewInput.safeParse({
        ...input,
        reviews: [],
      }).success,
    ).toBe(false);

    expect(
      reviewInput.safeParse({
        ...input,
        reviews: Array(13).fill(input.reviews[0]),
      }).success,
    ).toBe(false);

    expect(
      reviewInput.safeParse({
        ...input,

        reviews: [
          {
            stars: 6,
            text: "good",
          },
        ],
      }).success,
    ).toBe(false);

    expect(
      reviewInput.safeParse({
        ...input,

        reviews: [
          {
            stars: 5,
            text: "x".repeat(1501),
          },
        ],
      }).success,
    ).toBe(false);
  });
});

describe("aggregates and diverging topics", () => {
  const reviews = recordings["basil-and-brick"].warm.output.reviews as ReviewOutput["reviews"];

  it("calculates average, exact sentiment counts and routing totals", () => {
    const data = aggregateReviews(reviews);
    expect(data.average).toBe(45 / 12);

    expect(data.sentiment).toEqual({
      positive: 5,
      mixed: 4,
      negative: 3,
    });

    expect(data.held).toBe(3);
    expect(data.needsYou).toBe(7);
    expect(data.ready).toBe(5);
    expect(data.topPraised).toBe("food");
  });

  it("counts praise and complaint separately inside mixed reviews", () => {
    const chart = topicChartData([reviews[2]]);

    expect(chart).toEqual([
      {
        topic: "food",
        positive: 1,
        negative: 0,
      },
      {
        topic: "ambience",
        positive: 0,
        negative: 1,
      },
    ]);
  });

  it("handles no reviews without NaN or invented top topics", () => {
    const empty = aggregateReviews([]);
    expect(empty.average).toBe(0);
    expect(empty.topPraised).toBeNull();
    expect(empty.topComplaint).toBeNull();
    expect(empty.chart).toEqual([]);
  });
});
