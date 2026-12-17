type SkeletonProps = {
  /** Size, shape and spacing, e.g. "h-4 w-32" or "h-10 w-10 rounded-full". */
  className?: string;
  style?: React.CSSProperties;
};

/** A grey placeholder block that gently pulses while content loads. Hidden from screen readers. */
export function Skeleton({ className = "", style }: SkeletonProps) {
  return <span aria-hidden style={style} className={`block animate-pulse rounded-md bg-zinc-200/70 ${className}`} />;
}

/** Wraps a page-shaped skeleton so assistive tech hears one "Loading" instead of many blocks. */
export function SkeletonPage({ label, className = "", children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <div role="status" aria-busy="true" aria-label={label} className={className}>
      {children}
    </div>
  );
}
