"use client";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, Copy, Pencil, ShieldAlert, MessageSquareText, CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { StreamText } from "@/components/lab/stream-text";
import type { Reviewed, Tone } from "@/lib/reviews/schema";
import { Flag, ToneControl } from "./review-ui";

export function ReplyPanel({
  review,
  tone,
  onTone,
  busy,
  draft,
  approved,
  onDraft,
  onApprove,
}: {
  review: Reviewed;
  tone: Tone;
  onTone: (t: Tone) => void;
  busy: boolean;
  draft: string;
  approved: boolean;
  onDraft: (s: string) => void;
  onApprove: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [copyState, setCopyState] = useState("");
  const reduced = useReducedMotion();

  async function copy() {
    try {
      await navigator.clipboard.writeText(draft);
      setCopyState("Copied");
    } catch {
      setCopyState("Copy unavailable. Select the reply text.");
    }
  }

  return (
    <section className="reply-panel" aria-labelledby="reply-heading">
      <div className="mb-6 flex items-start justify-between gap-2">
        <div>
          <h3 id="reply-heading" className="font-display text-2xl font-semibold">
            A reply that sounds like you.
          </h3>
          <p className="mt-2 text-xs text-muted-foreground">
            For {review.author} · {review.stars}
            -star review
          </p>
        </div>
        <MessageSquareText className="mt-1 size-5 shrink-0 text-brand" aria-hidden="true" />
      </div>
      <ToneControl tone={tone} onChange={onTone} disabled={busy} />
      <div className="mt-5 flex items-center justify-between gap-2">
        <Flag flag={review.flag} approved={approved} />
        <span className="text-xs tabular-nums text-muted-foreground">
          Score {review.score.toFixed(2)}
        </span>
      </div>
      {review.alert && (
        <div
          role="note"
          className={
            "my-5 flex items-start gap-2 rounded-lg border border-bad/20 bg-bad/5 " +
            "p-3 text-xs leading-5 text-bad"
          }
        >
          <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>{review.alert}</p>
        </div>
      )}
      <motion.div
        key={review.id + tone}
        initial={
          reduced
            ? false
            : {
                scale: 0.98,
                opacity: 0.6,
              }
        }
        animate={{
          scale: 1,
          opacity: 1,
        }}
        transition={{
          duration: reduced ? 0 : 0.24,
          ease: [0.2, 0, 0, 1],
        }}
        className="draft-box mt-5"
        aria-live="polite"
        aria-atomic="true"
      >
        <p className="mb-4 flex items-center gap-2 text-xs font-semibold text-brand">
          <span className="flex size-6 items-center justify-center rounded-full bg-brand/10">
            <MessageSquareText className="size-3" aria-hidden="true" />
          </span>
          Response from the owner
        </p>
        {editing ? (
          <>
            <label htmlFor="reply-edit" className="sr-only">
              Edit reply draft
            </label>
            <Textarea
              id="reply-edit"
              value={draft}
              onChange={(e) => {
                onDraft(e.target.value);
                setCopyState("");
              }}
              maxLength={2000}
              className="min-h-56 bg-card text-sm leading-7"
            />
          </>
        ) : (
          <p className="select-text text-sm leading-7">
            <StreamText text={draft} />
          </p>
        )}
      </motion.div>
      <div className="mt-5 flex flex-wrap gap-2">
        <Button disabled={busy || !draft.trim() || approved} onClick={onApprove} className="flex-1">
          {approved ? (
            <motion.span
              initial={
                reduced
                  ? false
                  : {
                      scale: 0.98,
                    }
              }
              animate={{
                scale: 1,
              }}
              transition={{
                duration: reduced ? 0 : 0.12,
                ease: [0.2, 0, 0, 1],
              }}
              className="flex items-center gap-2"
            >
              <CircleCheck className="size-4" />
              Approved
            </motion.span>
          ) : (
            <>
              <Check aria-hidden="true" />
              Approve
            </>
          )}
        </Button>
        <Button
          disabled={busy}
          variant="outline"
          onClick={() => void copy()}
          aria-label="Copy reply"
        >
          <Copy aria-hidden="true" />
          Copy
        </Button>
        <Button
          disabled={busy}
          variant="outline"
          onClick={() => setEditing((v) => !v)}
          aria-pressed={editing}
        >
          <Pencil aria-hidden="true" />
          {editing ? "Done" : "Edit"}
        </Button>
      </div>
      <p role="status" className="mt-3 text-xs leading-5 text-muted-foreground">
        {copyState ||
          (approved
            ? "Approved in this browser. Nothing has been posted."
            : "You have the final say. Approval stays in this browser; this demo never posts.")}
      </p>
    </section>
  );
}
