export function Logo({ wordmark = true }: { wordmark?: boolean }) {
  return (
    <span
      className="inline-flex items-center gap-2.5 text-xl font-semibold tracking-[-0.03em]"
      style={{
        fontFamily: "var(--font-display)",
      }}
    >
      <svg width="31" height="31" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M5 4h22v18H15l-7 6v-6H5V4Z" fill="currentColor" className="text-brand" />
        <path
          d="m11 13 4 4 7-7"
          stroke="var(--brand-foreground)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {wordmark && "ReplyRight"}
    </span>
  );
}
