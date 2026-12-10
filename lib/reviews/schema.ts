import { z } from "zod";
export const tones = ["warm", "professional", "short"] as const;
export const topics = [
  "food",
  "service",
  "staff",
  "wait time",
  "price",
  "cleanliness",
  "ambience",
  "delivery",
  "other",
] as const;

export const businessSchema = z.object({
  name: z.string().trim().min(1).max(100),
  type: z.string().trim().max(100).optional(),
  signOff: z.string().trim().max(150).optional(),
  offers: z.array(z.string().trim().max(250)).max(5).optional(),
});

export const reviewSchema = z.object({
  id: z.string().max(80).optional(),
  author: z.string().max(50).optional(),
  date: z.iso.date().optional(),
  stars: z.number().int().min(1).max(5),
  text: z.string().trim().min(1).max(1500),
});

export const reviewInput = z.object({
  business: businessSchema,
  tone: z.enum(tones),
  reviews: z.array(reviewSchema).min(1).max(12),
});

export const analysisSchema = z.object({
  sentiment: z.enum(["positive", "mixed", "negative"]),
  score: z.number().min(-1).max(1),

  topics: z
    .array(
      z.object({
        topic: z.enum(topics),
        sentiment: z.enum(["positive", "negative"]),
      }),
    )
    .min(1)
    .max(3)
    .refine(
      (items) => new Set(items.map((x) => x.topic)).size === items.length,
      "Topics must be unique",
    ),

  gist: z.string().min(1).max(240),
  reply: z.string().min(1).max(1800),
});

export const aiOutput = z.object({
  reviews: z.array(analysisSchema).min(1).max(12),
});

export const reviewedSchema = analysisSchema.extend({
  id: z.string(),
  stars: z.number().int().min(1).max(5),
  text: z.string(),
  author: z.string(),
  date: z.string(),
  flag: z.enum(["held", "review", "ready"]),
  alert: z.string().nullable(),
});

export const reviewOutput = z.object({
  business: businessSchema,
  tone: z.enum(tones),
  reviews: z.array(reviewedSchema).min(1).max(12),
});

export type Tone = (typeof tones)[number];
export type Topic = (typeof topics)[number];
export type ReviewInput = z.infer<typeof reviewInput>;
export type Analysis = z.infer<typeof analysisSchema>;
export type Reviewed = z.infer<typeof reviewedSchema>;
export type ReviewOutput = z.infer<typeof reviewOutput>;

export type ReviewSample = {
  id: string;
  title: string;
  meta: string;
  input: ReviewInput;
};
