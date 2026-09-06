export function Panel({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`rounded-lg border border-white/10 bg-panel2 ${className}`}>
      {children}
    </div>
  );
}
