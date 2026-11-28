import { cn } from "@/lib/utils";

// Adapted from the circular gauge concept in Magic UI.
// https://magicui.design/docs/components/animated-circular-progress-bar
// This gauge displays work completed, not a health or deliverability score.
export function AnimatedCircularProgressBar({ value, max, className, label = "DNS lookups completed" }: { value: number; max: number; className?: string; label?: string }) {
  const total = Math.max(1, max);
  const completed = Math.max(0, Math.min(total, value));
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={total} aria-valuenow={completed} aria-valuetext={completed + " of " + total + " " + label.toLowerCase()} className={cn("relative flex size-[60px] shrink-0 items-center justify-center", className)}>
      <svg aria-hidden="true" viewBox="0 0 64 64" className="absolute inset-0 size-full -rotate-90" fill="none">
        <circle cx="32" cy="32" r="27" stroke="currentColor" strokeWidth="4" className="text-border" />
        <circle cx="32" cy="32" r="27" stroke="currentColor" strokeWidth="4" strokeLinecap="round" pathLength="100" strokeDasharray="100" strokeDashoffset={100 - completed / total * 100} className="email-progress-arc text-[hsl(var(--note-accent))]" />
      </svg>
      <span aria-hidden="true" className="text-[14px] font-semibold tabular-nums tracking-tight">{completed}/{total}</span>
    </div>
  );
}
