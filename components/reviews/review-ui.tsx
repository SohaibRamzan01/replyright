"use client";
import { useId } from "react";
import { Star, Check, ShieldAlert, Clock3, CircleCheck, Smile, Meh, Frown } from "lucide-react";
import { tones, type Tone, type Reviewed } from "@/lib/reviews/schema";
import { cn } from "@/lib/utils";

export function Stars({ value, small = false }: { value: number; small?: boolean }) {
  return (
    <span aria-label={`${value} out of 5 stars`} className="inline-flex gap-0.5 text-[var(--star)]">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          aria-hidden="true"
          className={cn(
            small ? "size-3" : "size-4",
            n <= Math.round(value) ? "fill-current" : "opacity-25",
          )}
        />
      ))}
    </span>
  );
}

export const flagLabels = {
  held: "Held for you",
  review: "Review before posting",
  ready: "Ready to post",
};

export function Flag({ flag, approved = false }: { flag: Reviewed["flag"]; approved?: boolean }) {
  const Icon = approved
    ? Check
    : flag === "held"
      ? ShieldAlert
      : flag === "review"
        ? Clock3
        : CircleCheck;

  return (
    <span
      className={cn(
        "status-chip",
        approved || flag === "ready"
          ? "bg-ok/8 text-ok"
          : flag === "held"
            ? "bg-bad/8 text-bad"
            : "bg-warn/8 text-warn",
      )}
    >
      <Icon aria-hidden="true" className="size-3.5" />
      {approved ? "Approved" : flagLabels[flag]}
    </span>
  );
}

export function SentimentChip({ sentiment }: { sentiment: Reviewed["sentiment"] }) {
  const Icon = sentiment === "positive" ? Smile : sentiment === "mixed" ? Meh : Frown;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-xs capitalize",
        sentiment === "positive" ? "text-ok" : sentiment === "negative" ? "text-bad" : "text-warn",
      )}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {sentiment}
    </span>
  );
}

export function ToneControl({
  tone,
  onChange,
  disabled = false,
}: {
  tone: Tone;
  onChange: (tone: Tone) => void;
  disabled?: boolean;
}) {
  const name = useId();

  return (
    <fieldset disabled={disabled} className="min-w-0">
      <legend className="mb-2 text-xs font-medium text-muted-foreground">Reply tone</legend>
      <div className="flex rounded-lg border bg-background p-1">
        {tones.map((t) => (
          <label
            key={t}
            className={cn(
              "relative flex min-h-11 flex-1 cursor-pointer items-center " +
                "justify-center rounded-md px-2 text-sm capitalize " +
                "has-focus-visible:ring-2 has-focus-visible:ring-ring",
              tone === t ? "bg-card font-medium text-brand shadow-sm" : "text-muted-foreground",
              disabled && "cursor-wait opacity-60",
            )}
          >
            <input
              className="sr-only"
              type="radio"
              name={name}
              checked={tone === t}
              onChange={() => onChange(t)}
            />
            {t}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
