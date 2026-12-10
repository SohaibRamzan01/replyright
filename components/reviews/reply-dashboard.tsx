"use client";
import { useState } from "react";

import {
  CircleCheck,
  Clock3,
  MessageSquareText,
  ShieldCheck,
  ShieldAlert,
  SlidersHorizontal,
  Star,
  Store,
  Stethoscope,
  ChartNoAxesCombined,
  ChevronRight,
} from "lucide-react";

import {
  SiteHeader,
  Hero,
  Section,
  InputTabs,
  SamplePicker,
  RunButton,
  PipelineStrip,
  ModeBadge,
  JsonDrawer,
  ErrorState,
  UnderTheHood,
  CtaFooter,
} from "@/components/lab";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Logo } from "@/components/brand/Logo";
import { useRun } from "@/lib/lab/use-run";
import type { RunResult } from "@/lib/lab/types";
import type { ReviewInput, ReviewOutput, ReviewSample, Tone } from "@/lib/reviews/schema";
import { aggregateReviews } from "@/lib/reviews/aggregates";
import { selectSampleView } from "@/lib/reviews/sample-view";
import sampleData from "@/data/samples/reviews.json";
import recordingData from "@/data/recorded/reviews.json";
import { Stars, Flag, SentimentChip, ToneControl } from "./review-ui";
import { HeroVisual } from "./hero-visual";
import { TopicChart } from "./topic-chart";
import { ReplyPanel } from "./reply-panel";
import { cn } from "@/lib/utils";
const samples = sampleData as ReviewSample[];
const recordings = recordingData as Record<string, Record<Tone, RunResult<ReviewOutput>>>;

const pipeline = [
  {
    id: "fetched",
    label: "Fetch reviews",
  },
  {
    id: "sentiment",
    label: "Read sentiment",
  },
  {
    id: "topics",
    label: "Tag topics",
  },
  {
    id: "drafts",
    label: "Draft replies",
  },
  {
    id: "rules",
    label: "Hold the risky ones",
  },
];

export function ReplyDashboard({ liveEnabled }: { liveEnabled: boolean }) {
  const [source, setSource] = useState("samples");
  const [sampleId, setSampleId] = useState(samples[0].id);
  const [tone, setTone] = useState<Tone>("warm");
  const [businessName, setBusinessName] = useState("");
  const [stars, setStars] = useState(5);
  const [text, setText] = useState("");
  const [selectedId, setSelectedId] = useState("review-0");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("newest");
  const [mobilePane, setMobilePane] = useState("feed");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [approved, setApproved] = useState<Record<string, boolean>>({});

  const { steps, status, result, error, runSample, runLive, reset } = useRun<
    ReviewInput,
    ReviewOutput
  >(pipeline);

  const sample = samples.find((s) => s.id === sampleId)!;
  const busy = status === "running";
  const sampleResult = recordings[sampleId][tone];
  const sampleView = selectSampleView(sample, tone, status, result, recordings[sampleId]);
  const shownResult =
    source === "samples"
      ? sampleView.result
      : status === "done" && result?.mode === "live"
        ? result
        : null;
  const output = shownResult?.output;
  const reviews = output?.reviews ?? (source === "samples" ? sampleView.reviews : []);
  const aggregates = aggregateReviews(output?.reviews ?? []);
  const average = reviews.length
    ? reviews.reduce((total, review) => total + review.stars, 0) / reviews.length
    : 0;

  const filtered = [...reviews]
    .filter(
      (r) =>
        !output ||
        filter === "all" ||
        (filter === "needs" ? r.flag !== "ready" : r.flag === "ready"),
    )
    .sort((a, b) => (sort === "lowest" ? a.stars - b.stars : b.date.localeCompare(a.date)));

  const selectedReviewId = (filtered.find((r) => r.id === selectedId) ?? filtered[0])?.id;
  const selected = output?.reviews.find((r) => r.id === selectedReviewId);
  const draftKey = selected
    ? `${source}:${sampleId}:${output?.tone}:${selected.id}:${selected.reply}`
    : "";
  const draft = selected ? (drafts[draftKey] ?? selected.reply) : "";
  const localApproved = !!approved[draftKey];

  const ownInput = (nextTone: Tone): ReviewInput => ({
    business: {
      name: businessName.trim(),
    },

    tone: nextTone,

    reviews: [
      {
        stars,
        text: text.trim(),
      },
    ],
  });

  function changeSource(next: string) {
    reset();
    setSource(next);
    setSelectedId("review-0");
    setFilter("all");
    setMobilePane("feed");
    setDrafts({});
    setApproved({});
  }

  function selectSample(id: string) {
    reset();
    setSampleId(id);
    setSelectedId("review-0");
    setFilter("all");
    setMobilePane("feed");
    setDrafts({});
    setApproved({});
  }

  function run() {
    setDrafts({});
    setApproved({});

    if (source === "samples") void runSample(sampleResult);
    else void runLive(ownInput(tone));
  }

  function changeTone(next: Tone) {
    setTone(next);

    if (source === "own" && output)
      void runLive({
        business: output.business,
        tone: next,

        reviews: output.reviews.map(({ stars, text, author, date }) => ({
          stars,
          text,
          author,

          ...(date
            ? {
                date,
              }
            : {}),
        })),
      });
  }

  const displaySteps = steps.map((step, index) => ({
    ...step,
    label:
      index === 0 && step.status === "done"
        ? `Fetched ${source === "samples" ? sample.input.reviews.length : 1} reviews`
        : step.label,
  }));

  const runLabel =
    source === "samples" ? `Draft ${sample.input.reviews.length} replies` : "Draft reply";
  const announcement = busy
    ? "Drafting reviews. Please wait."
    : output
      ? `${reviews.length} reviews. ${aggregates.needsYou} need your attention. ` +
        `${aggregates.ready} ready to post.`
      : source === "samples"
        ? `${reviews.length} reviews ready. Run to see the analysis.`
        : "Add a review above to begin.";
  const emptyReply = output
    ? "Select a review from All to see its draft."
    : busy
      ? "Reading every review and drafting the answers..."
      : `Press '${runLabel}' to read every review and draft the answers.`;

  return (
    <>
      <SiteHeader>
        <Logo />
      </SiteHeader>
      <main id="main">
        <Hero
          title="A little care. In every reply."
          subtitle={
            "Every review answered in your voice. The bad ones reach you first. " +
            "Thoughtful drafts for local businesses, with you in control."
          }
          primaryCta="Try ReplyRight"
          visual={<HeroVisual />}
        />
        <Section id="try" className="pt-8 md:pt-12">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
            <div>
              <h2 className="text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">
                Good reviews. Better replies.
              </h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                Try it with a fictional business, or bring a review of your own.
              </p>
            </div>
            <span className="flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="size-4 text-brand" aria-hidden="true" />
              No sign-up. Nothing auto-posts.
            </span>
          </div>
          <div className="dashboard-shell">
            <div className="border-b p-5 sm:p-7">
              <InputTabs
                value={source}
                onValueChange={changeSource}
                disabled={busy}
                liveEnabled={liveEnabled}
                samples={
                  <SamplePicker
                    samples={samples.map((s, i) => ({
                      ...s,
                      icon:
                        i === 0 ? <Store className="size-4" /> : <Stethoscope className="size-4" />,
                    }))}
                    selected={sampleId}
                    onSelect={selectSample}
                    disabled={busy}
                  />
                }
                own={
                  <div className="grid items-start gap-5 sm:grid-cols-[1fr_1.5fr]">
                    <div>
                      <label htmlFor="business-name" className="mb-2 block text-sm font-medium">
                        Business name
                      </label>
                      <Input
                        id="business-name"
                        maxLength={100}
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder="Your business"
                        disabled={busy}
                      />
                      <fieldset className="mt-5" disabled={busy}>
                        <legend className="mb-2 text-sm font-medium">Star rating</legend>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <label
                              key={n}
                              className={
                                "relative flex size-11 cursor-pointer items-center justify-center " +
                                "rounded-md has-focus-visible:ring-2 has-focus-visible:ring-ring"
                              }
                            >
                              <input
                                type="radio"
                                name="star-rating"
                                className="sr-only"
                                checked={stars === n}
                                onChange={() => setStars(n)}
                              />
                              <span className="sr-only">
                                {n} {n === 1 ? "star" : "stars"}
                              </span>
                              <Star
                                aria-hidden="true"
                                className={cn("size-6 text-warn", n <= stars && "fill-current")}
                              />
                            </label>
                          ))}
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">{stars} out of 5 stars</p>
                      </fieldset>
                      <div className="mt-4">
                        <ToneControl tone={tone} onChange={changeTone} disabled={busy} />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="review-text" className="mb-2 block text-sm font-medium">
                        Customer review
                      </label>
                      <Textarea
                        id="review-text"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        maxLength={1500}
                        placeholder="Paste one review to draft a reply..."
                        disabled={busy}
                        className="min-h-40 bg-background text-base"
                        aria-describedby="review-help"
                      />
                      <p id="review-help" className="mt-2 text-xs leading-5 text-muted-foreground">
                        {text.length} / 1,500 characters. Use fictional details. Live reviews are
                        sent to Google Gemini; inputs are not saved.
                      </p>
                    </div>
                  </div>
                }
              />
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                <RunButton
                  onRun={run}
                  loading={busy}
                  disabled={
                    source === "own" && (!liveEnabled || !businessName.trim() || !text.trim())
                  }
                  label={runLabel}
                />
                {source === "samples" && (
                  <p className="max-w-72 text-xs leading-5 text-muted-foreground">
                    Hand-written placeholder replies. Real AI recordings will replace these
                    examples.
                  </p>
                )}
              </div>
            </div>
            <div className="pipeline-wrap border-b px-5 py-6 sm:px-7">
              <PipelineStrip steps={displaySteps} />
            </div>
            {error && (
              <div className="p-5">
                <ErrorState
                  message={error}
                  onRetry={run}
                  onSample={() => {
                    changeSource("samples");
                    void runSample(sampleResult);
                  }}
                />
              </div>
            )}
            <div aria-live="polite" aria-busy={busy}>
              <p className="sr-only">{announcement}</p>
            </div>
            {output || source === "samples" ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-7 sm:px-7">
                  <div>
                    <h3 className="text-lg font-semibold">
                      {output?.business.name ?? sample.input.business.name}
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {reviews.length} reviews
                      {source === "samples" ? " · Fictional business" : " · Your latest run"}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    {shownResult && (
                      <>
                        <ModeBadge
                          mode={shownResult.mode}
                          model={shownResult.model}
                          recorded={shownResult.recorded}
                        />
                        <JsonDrawer result={shownResult} />
                      </>
                    )}
                  </div>
                </div>
                <div className="kpi-grid">
                  <div className="kpi">
                    <p className="kpi-label">Average rating</p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <strong className="kpi-number">{average.toFixed(1)}</strong>
                      <Stars value={average} />
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">
                      Across {reviews.length} reviews
                    </p>
                  </div>
                  <div className="kpi">
                    <p className="kpi-label">
                      <ShieldAlert className="size-3.5" />
                      Reviews needing you
                    </p>
                    <strong
                      className={cn(
                        "mt-3 block",
                        output ? "kpi-number text-bad" : "text-sm text-muted-foreground",
                      )}
                    >
                      {output ? aggregates.needsYou : "Run to see"}
                    </strong>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {output && (
                        <>
                          {aggregates.held} held · {aggregates.needsYou - aggregates.held} to review
                        </>
                      )}
                    </p>
                  </div>
                  <div className="kpi">
                    <p className="kpi-label">
                      <CircleCheck className="size-3.5" />
                      Ready to post
                    </p>
                    <strong
                      className={cn(
                        "mt-3 block",
                        output ? "kpi-number text-ok" : "text-sm text-muted-foreground",
                      )}
                    >
                      {output ? aggregates.ready : "Run to see"}
                    </strong>
                    <p className="mt-2 text-xs text-muted-foreground">
                      A final look, then your call
                    </p>
                  </div>
                  <div className="kpi">
                    <p className="kpi-label">The overall feeling</p>
                    {output ? (
                      <>
                        <div
                          className="my-5 flex h-2.5 overflow-hidden rounded-full"
                          aria-hidden="true"
                        >
                          {(["positive", "mixed", "negative"] as const).map((s) => (
                            <span
                              key={s}
                              className={
                                s === "positive" ? "bg-ok" : s === "mixed" ? "bg-warn" : "bg-bad"
                              }
                              style={{
                                width: `${(aggregates.sentiment[s] / reviews.length) * 100}%`,
                              }}
                            />
                          ))}
                        </div>
                        <div className="space-y-1.5">
                          {(["positive", "mixed", "negative"] as const).map((s) => (
                            <div key={s} className="flex items-center justify-between gap-1">
                              <SentimentChip sentiment={s} />
                              <span className="text-xs tabular-nums">
                                {aggregates.sentiment[s]}
                              </span>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : (
                      <p className="mt-3 text-sm text-muted-foreground">Run to see</p>
                    )}
                  </div>
                </div>
                <Tabs
                  value={mobilePane}
                  onValueChange={setMobilePane}
                  className="workspace-tabs gap-0"
                >
                  <TabsList aria-label="Review workspace" className="mx-5 mb-4 h-12 lg:hidden">
                    <TabsTrigger value="feed" className="min-h-11 flex-1">
                      Reviews ({filtered.length})
                    </TabsTrigger>
                    <TabsTrigger value="reply" className="min-h-11 flex-1">
                      Reply draft
                    </TabsTrigger>
                  </TabsList>
                  <div className="workspace-grid">
                    <TabsContent
                      value="feed"
                      forceMount
                      className="workspace-pane feed-pane m-0 min-w-0"
                    >
                      <section aria-labelledby="feed-heading">
                        <div className="flex flex-wrap items-center justify-between gap-2 p-5 pb-3 sm:px-7">
                          <h3 id="feed-heading" className="text-sm font-semibold">
                            Your review inbox{" "}
                            <span className="ml-1 text-muted-foreground">{reviews.length}</span>
                          </h3>
                          <label className="flex items-center gap-1 text-xs text-muted-foreground">
                            <SlidersHorizontal className="size-3.5" aria-hidden="true" />
                            <span className="sr-only">Sort reviews</span>
                            <select
                              value={sort}
                              onChange={(e) => setSort(e.target.value)}
                              className="min-h-11 max-w-32 rounded-md bg-transparent px-1"
                            >
                              <option value="newest">Newest first</option>
                              <option value="lowest">Lowest rating</option>
                            </select>
                          </label>
                        </div>
                        <div
                          className="flex gap-1 border-b px-5 pb-3 sm:px-7"
                          role="group"
                          aria-label="Filter reviews"
                        >
                          {(output
                            ? [
                                {
                                  id: "all",
                                  label: "All",
                                  count: reviews.length,
                                },
                                {
                                  id: "needs",
                                  label: "Needs you",
                                  count: aggregates.needsYou,
                                },
                                {
                                  id: "ready",
                                  label: "Ready",
                                  count: aggregates.ready,
                                },
                              ]
                            : [
                                {
                                  id: "all",
                                  label: "All",
                                  count: reviews.length,
                                },
                              ]
                          ).map((f) => (
                            <button
                              key={f.id}
                              onClick={() => setFilter(f.id)}
                              aria-pressed={filter === f.id}
                              className={cn(
                                "min-h-11 rounded-md px-3 text-xs font-medium",
                                filter === f.id
                                  ? "bg-brand/8 text-brand"
                                  : "text-muted-foreground hover:bg-muted",
                              )}
                            >
                              {f.label}
                              <span className="ml-1.5 opacity-75">{f.count}</span>
                            </button>
                          ))}
                        </div>
                        <div className="review-feed">
                          {filtered.length ? (
                            filtered.map((r, index) => (
                              <button
                                key={`${output ? "analysed" : "raw"}:${r.id}`}
                                onClick={() => {
                                  setSelectedId(r.id);
                                  setMobilePane("reply");
                                }}
                                className={cn(
                                  "review-card text-left",
                                  selected?.id === r.id && "is-selected",
                                )}
                                aria-pressed={selected?.id === r.id}
                                style={{
                                  animationDelay: `${Math.min(index * 30, 120)}ms`,
                                }}
                              >
                                <div className="flex items-center gap-2.5">
                                  <span className="avatar">
                                    {r.author.replace(/[^a-zA-Z]/g, "").slice(0, 2)}
                                  </span>
                                  <div>
                                    <p className="text-sm font-semibold">{r.author}</p>
                                    <div className="mt-1">
                                      <Stars value={r.stars} small />
                                    </div>
                                  </div>
                                  <span className="ml-auto text-[11px] text-muted-foreground">
                                    {r.date
                                      ? new Intl.DateTimeFormat("en-GB", {
                                          day: "numeric",
                                          month: "short",
                                          timeZone: "UTC",
                                        }).format(new Date(r.date))
                                      : "Just added"}
                                  </span>
                                  <ChevronRight
                                    className="size-4 text-muted-foreground"
                                    aria-hidden="true"
                                  />
                                </div>
                                <p className="mt-3 text-sm leading-6">{r.text}</p>
                                {r.sentiment !== undefined && (
                                  <>
                                    <p className="mt-3 text-xs leading-5 text-muted-foreground">
                                      {r.gist}
                                    </p>
                                    <div className="mt-3 flex flex-wrap items-center gap-2">
                                      <SentimentChip sentiment={r.sentiment} />
                                      {r.topics.map((t) => (
                                        <span
                                          key={t.topic}
                                          className="rounded border px-1.5 py-0.5 text-[11px] text-muted-foreground"
                                        >
                                          {t.topic}
                                        </span>
                                      ))}
                                    </div>
                                    <div className="mt-3">
                                      <Flag
                                        flag={r.flag}
                                        approved={
                                          !!approved[
                                            `${source}:${sampleId}:${output?.tone}:${r.id}:${r.reply}`
                                          ]
                                        }
                                      />
                                    </div>
                                  </>
                                )}
                              </button>
                            ))
                          ) : (
                            <p className="px-7 py-16 text-center text-sm text-muted-foreground">
                              No reviews in this filter. Try All.
                            </p>
                          )}
                        </div>
                      </section>
                    </TabsContent>
                    <TabsContent value="reply" forceMount className="workspace-pane m-0 min-w-0">
                      {selected ? (
                        <ReplyPanel
                          key={draftKey}
                          review={selected}
                          tone={tone}
                          onTone={changeTone}
                          busy={busy}
                          draft={draft}
                          approved={localApproved}
                          onDraft={(v) => {
                            setDrafts((d) => ({
                              ...d,
                              [draftKey]: v,
                            }));

                            setApproved((a) => ({
                              ...a,
                              [draftKey]: false,
                            }));
                          }}
                          onApprove={() =>
                            setApproved((a) => ({
                              ...a,
                              [draftKey]: true,
                            }))
                          }
                        />
                      ) : (
                        <div className="p-7">
                          <MessageSquareText className="mb-3 size-6 text-brand" />
                          <p className="text-sm text-muted-foreground">{emptyReply}</p>
                        </div>
                      )}
                    </TabsContent>
                  </div>
                </Tabs>
                {output && <TopicChart reviews={output.reviews} />}
              </>
            ) : (
              <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-7 text-center">
                <MessageSquareText className="size-7 text-brand" />
                <h3 className="font-display text-2xl">Your next reply starts here.</h3>
                <p className="max-w-sm text-sm leading-6 text-muted-foreground">
                  Add a business name, a star rating and a review, then choose Draft reply.
                </p>
              </div>
            )}
          </div>
          <p className="mt-5 flex items-start gap-2 text-xs leading-6 text-muted-foreground">
            <Clock3 className="mt-1 size-4 shrink-0" aria-hidden="true" />
            About 40 min a week of replying → 5 min of approving (estimate: 12 reviews × 3 min by
            hand, rounded to 40; 25 sec each to approve).
          </p>
        </Section>
        <Section className="border-t">
          <div className="grid gap-10 lg:grid-cols-[.9fr_1.3fr]">
            <div>
              <h2 className="text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">
                What it handles.
                <br />
                <span className="text-brand">What stays with you.</span>
              </h2>
              <p className="mt-5 max-w-sm text-sm leading-7 text-muted-foreground">
                For restaurants, cafes, hotels, clinics, salons and local shops. More care for your
                customers, less time staring at a blank reply.
              </p>
            </div>
            <div className="divide-y">
              {[
                {
                  Icon: MessageSquareText,
                  title: "Your voice, with the details that matter.",
                  text: "Warm, professional or short. Each draft picks up on what the customer actually said.",
                },
                {
                  Icon: ShieldAlert,
                  title: "The tricky ones come to you first.",
                  text:
                    "Low ratings and negative reviews are held for a person. No refund " +
                    "promises. No invented fixes.",
                },
                {
                  Icon: ChartNoAxesCombined,
                  title: "See the patterns behind the stars.",
                  text:
                    "Find what customers praise and what needs attention, with topics " +
                    "counted from your reviews.",
                },
              ].map(({ Icon, title, text }) => (
                <div key={title} className="flex gap-5 py-6 first:pt-0">
                  <Icon className="mt-1 size-5 shrink-0 text-brand" aria-hidden="true" />
                  <div>
                    <h3 className="text-base font-semibold">{title}</h3>
                    <p className="mt-2 text-sm leading-7 text-muted-foreground">{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Section>
        <div className="border-t bg-muted/35">
          <UnderTheHood
            steps={[
              {
                title: "Bring in new reviews",
                description:
                  "A production setup can use a Google Business Profile API connection " +
                  "and an n8n schedule. This demo uses fictional samples or one pasted " +
                  "review.",
              },
              {
                title: "Understand, then draft",
                description:
                  "Gemini reads sentiment, tags topics and drafts a reply. Zod validates " +
                  "strict JSON. Sample playback stays entirely local.",
              },
              {
                title: "Let the rules make the call",
                description:
                  "1–2 stars or negative sentiment: held. 3 stars or mixed sentiment: " +
                  "review first. Positive 4–5 stars: ready for approval.",
              },
              {
                title: "You approve. The workflow follows.",
                description:
                  "In production, approved replies can be posted back and held reviews " +
                  "sent to email or Slack. Here, approval is local only; nothing is " +
                  "connected or posted.",
              },
            ]}
            stack={["Next.js", "Gemini", "Zod", "n8n", "Google Business Profile API", "Slack"]}
          />
        </div>
      </main>
      <CtaFooter />
    </>
  );
}
