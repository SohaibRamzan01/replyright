"use client";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Check, MessageSquareText, ShieldAlert } from "lucide-react";
import { Stars } from "./review-ui";

export function HeroVisual() {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (reduced) return;

    const timer = setInterval(() => setPhase((p) => (p + 1) % 3), 3200);
    return () => clearInterval(timer);
  }, [reduced]);

  const ease = [0.2, 0, 0, 1] as const;

  return (
    <div
      className="hero-scene"
      aria-label={
        "Illustrative preview: a five-star review gets a reply, while a " +
        "one-star review is held for the owner."
      }
    >
      <div className="mb-6 flex items-center justify-between text-xs text-muted-foreground">
        <span className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-brand" />
          Your reputation, looked after
        </span>
        <span className="font-medium text-brand">Basil & Brick</span>
      </div>
      <div className="hero-back-card">
        <span className="avatar">SP</span>
        <div>
          <p className="text-sm font-medium">S. P.</p>
          <Stars value={3} small />
        </div>
        <span className="ml-auto text-xs text-muted-foreground">Good food, too loud.</span>
      </div>
      <motion.div
        className="hero-review"
        initial={false}
        animate={{
          y: !reduced && phase === 2 ? -8 : 0,
        }}
        transition={{
          duration: reduced ? 0 : 0.4,
          ease,
        }}
      >
        <div className="flex items-center gap-3">
          <span className="avatar">AM</span>
          <div>
            <p className="text-sm font-semibold">A. M.</p>
            <Stars value={5} small />
          </div>
          <span className="ml-auto text-xs text-muted-foreground">Google review</span>
        </div>
        <p className="my-5 text-[17px] leading-7">
          “The sourdough pizza was spot on. Marco made our little boy feel so welcome.”
        </p>
        <div className="flex gap-2">
          <span className="status-chip bg-ok/8 text-ok">
            <Check className="size-3.5" />
            Ready to post
          </span>
          <span className="status-chip border text-muted-foreground">food · staff</span>
        </div>
        <div className="hero-reply">
          <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-brand">
            <MessageSquareText className="size-3.5" />
            Response from the owner
          </p>
          <motion.p
            className="text-sm leading-6"
            initial={false}
            animate={{
              clipPath: !reduced && phase === 0 ? "inset(0 55% 0 0)" : "inset(0 0% 0 0)",
            }}
            transition={{
              duration: reduced ? 0 : 0.4,
              ease,
            }}
          >
            It is lovely to hear you enjoyed the pizza and that Marco made your family feel welcome.
          </motion.p>
          <p className="mt-2 text-xs text-muted-foreground">Giulia, Basil & Brick</p>
        </div>
      </motion.div>
      <motion.div
        className="hero-held"
        initial={false}
        animate={{
          x: !reduced && phase === 1 ? 12 : 0,
        }}
        transition={{
          duration: reduced ? 0 : 0.4,
          ease,
        }}
      >
        <div className="flex items-center gap-3">
          <span className="avatar bg-bad/8 text-bad">DK</span>
          <div>
            <p className="text-sm font-medium">D. K.</p>
            <Stars value={1} small />
          </div>
          <span className="ml-auto status-chip bg-bad/8 text-bad">
            <ShieldAlert className="size-3.5" />
            Held for you
          </span>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">“50 minutes. Cold pasta. No check-in.”</p>
      </motion.div>
      <div className="mt-6 flex items-center justify-between border-t pt-4">
        <p className="text-xs leading-5 text-muted-foreground">
          A thoughtful reply.
          <br />A human when it matters.
        </p>
        <div className="flex items-center gap-2">
          <motion.span
            key={reduced ? "static" : phase}
            initial={
              reduced
                ? false
                : {
                    y: 8,
                    opacity: 0.5,
                  }
            }
            animate={{
              y: 0,
              opacity: 1,
            }}
            transition={{
              duration: reduced ? 0 : 0.24,
              ease,
            }}
            className="font-display text-3xl font-semibold"
          >
            {phase === 2 && !reduced ? "4.9" : "4.8"}
          </motion.span>
          <ArrowUpRight className="size-4 text-brand" />
        </div>
      </div>
      <p className="mt-3 text-[11px] text-muted-foreground">
        Illustrative animation · fictional reviews and rating
      </p>
    </div>
  );
}
