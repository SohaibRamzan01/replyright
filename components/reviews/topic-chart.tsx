import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { aggregateReviews } from "@/lib/reviews/aggregates";
import type { Reviewed } from "@/lib/reviews/schema";

export function TopicChart({ reviews }: { reviews: Reviewed[] }) {
  const data = aggregateReviews(reviews);
  const max = Math.max(1, ...data.chart.flatMap((t) => [t.positive, t.negative]));

  return (
    <section className="border-t p-5 sm:p-7" aria-labelledby="topics-heading">
      <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 id="topics-heading" className="font-display text-2xl font-semibold">
            What keeps coming up
          </h3>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            Topic mentions, counted once per review. A review can include both.
          </p>
        </div>
        <div className="flex gap-4 text-xs">
          <span className="flex items-center gap-1 text-bad">
            <ArrowDownLeft className="size-3.5" />
            Complaints
          </span>
          <span className="flex items-center gap-1 text-ok">
            <ArrowUpRight className="size-3.5" />
            Praise
          </span>
        </div>
      </div>
      <div
        className="space-y-3"
        role="img"
        aria-label={data.chart
          .map((t) => `${t.topic}: ${t.negative} complaints, ${t.positive} praise`)
          .join(". ")}
      >
        {data.chart.map((t) => (
          <div
            key={t.topic}
            className="grid grid-cols-[76px_1fr] items-center gap-2 sm:grid-cols-[105px_1fr]"
          >
            <span className="text-xs capitalize text-muted-foreground">{t.topic}</span>
            <div className="grid grid-cols-2">
              <div className="flex h-6 items-center justify-end border-r border-foreground/25">
                <span className="mr-2 w-4 text-right text-xs tabular-nums text-bad">
                  {t.negative}
                </span>
                <div
                  className="h-3 rounded-l-sm bg-bad"
                  style={{
                    width: `${(t.negative / max) * 76}%`,
                  }}
                />
              </div>
              <div className="flex h-6 items-center">
                <div
                  className="h-3 rounded-r-sm bg-ok"
                  style={{
                    width: `${(t.positive / max) * 76}%`,
                  }}
                />
                <span className="ml-2 w-4 text-xs tabular-nums text-ok">{t.positive}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2 border-t pt-4 text-xs text-muted-foreground">
        <p>
          Most praised:{" "}
          <strong className="font-medium capitalize text-ok">
            {data.topPraised ?? "No praise yet"}
          </strong>
        </p>
        <p>
          Most complained about:{" "}
          <strong className="font-medium capitalize text-bad">
            {data.topComplaint ?? "No complaints"}
          </strong>
        </p>
      </div>
    </section>
  );
}
