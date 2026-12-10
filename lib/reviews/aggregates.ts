import { topics, type Reviewed, type Topic } from "./schema";

export function topicChartData(reviews: Reviewed[]) {
  return topics
    .map((topic) => ({
      topic,
      positive: reviews.filter((r) =>
        r.topics.some((t) => t.topic === topic && t.sentiment === "positive"),
      ).length,
      negative: reviews.filter((r) =>
        r.topics.some((t) => t.topic === topic && t.sentiment === "negative"),
      ).length,
    }))
    .filter((t) => t.positive + t.negative > 0);
}

export function aggregateReviews(reviews: Reviewed[]) {
  const sentiment = {
    positive: 0,
    mixed: 0,
    negative: 0,
  };

  reviews.forEach((r) => sentiment[r.sentiment]++);
  const chart = topicChartData(reviews);
  const top = (key: "positive" | "negative"): Topic | null =>
    [...chart].sort((a, b) => b[key] - a[key])[0]?.[key]
      ? [...chart].sort((a, b) => b[key] - a[key])[0].topic
      : null;

  return {
    average: reviews.length ? reviews.reduce((n, r) => n + r.stars, 0) / reviews.length : 0,
    sentiment,
    held: reviews.filter((r) => r.flag === "held").length,
    needsYou: reviews.filter((r) => r.flag !== "ready").length,
    ready: reviews.filter((r) => r.flag === "ready").length,
    chart,
    topPraised: top("positive"),
    topComplaint: top("negative"),
  };
}
