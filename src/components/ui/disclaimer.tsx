/**
 * Inline (deliberately NOT footer) educational-use notice. Every wealth-
 * planning feature renders this next to its own content, so the framing is
 * visible exactly where a number or an example allocation appears.
 */
export function Disclaimer({
  children,
  className = "",
}: {
  /** Feature-specific addendum, appended after the standard text. */
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      role="note"
      data-testid="disclaimer"
      className={`rounded-md border border-white/15 bg-panel px-3 py-2 text-xs leading-relaxed text-muted ${className}`}
    >
      <span className="mr-1.5 font-medium uppercase tracking-wide text-ink">Educational only</span>
      This is a learning tool, not investment advice. It doesn&apos;t recommend any specific
      security or allocation for your actual situation, and it can&apos;t know your finances, goals,
      or tax position. {children}
    </div>
  );
}
