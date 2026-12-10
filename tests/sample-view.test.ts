import { describe, expect, it } from "vitest";
import { selectSampleView } from "@/lib/reviews/sample-view";
import type { ReviewOutput, ReviewSample, Tone } from "@/lib/reviews/schema";
import type { RunResult } from "@/lib/lab/types";
import sampleData from "@/data/samples/reviews.json";
import recordingData from "@/data/recorded/reviews.json";
const samples = sampleData as ReviewSample[];
const recordings = recordingData as Record<string, Record<Tone, RunResult<ReviewOutput>>>;
const sample = samples[0];
const variants = recordings[sample.id];

describe("sample analysis visibility", () => {
  it.each(["warm", "professional", "short"] as const)("starts unanalysed in %s tone", (tone) => {
    const view = selectSampleView(sample, tone, "idle", null, variants);
    expect(view.result).toBeNull();
    expect(view.reviews).toHaveLength(sample.input.reviews.length);
    expect(view.reviews.reduce((total, review) => total + review.stars, 0)).toBe(45);

    view.reviews.forEach((review, index) => {
      const { stars, text, author, date } = sample.input.reviews[index];

      expect(review).toMatchObject({
        stars,
        text,
        author,
        date,
      });

      expect(review.id).toBe(`review-${index}`);

      for (const key of ["sentiment", "topics", "flag", "reply", "gist", "score", "alert"]) {
        expect(review).not.toHaveProperty(key);
      }
    });
  });

  it.each(["idle", "running", "error"] as const)("hides previous analysis while %s", (status) => {
    expect(selectSampleView(sample, "warm", status, variants.warm, variants).result).toBeNull();
  });

  it("reveals the completed recording and changes tone immediately", () => {
    for (const tone of ["warm", "professional", "short"] as const) {
      const view = selectSampleView(sample, tone, "done", variants.warm, variants);
      expect(view.result).toBe(variants[tone]);
      expect(view.reviews).toBe(variants[tone].output.reviews);
    }
  });

  it("does not unlock another sample with a previous completed run", () => {
    const other = samples[1];
    const view = selectSampleView(other, "warm", "done", variants.warm, recordings[other.id]);
    expect(view.result).toBeNull();
    expect(view.reviews).toHaveLength(other.input.reviews.length);
  });

  it("resets to raw reviews when switching samples, including switching back", () => {
    for (const selected of [samples[1], sample]) {
      const view = selectSampleView(selected, "short", "idle", null, recordings[selected.id]);
      expect(view.result).toBeNull();
      expect(view.reviews[0].text).toBe(selected.input.reviews[0].text);
    }
  });
});
