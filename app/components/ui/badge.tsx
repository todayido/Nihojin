import { cn } from "@/lib/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: "info" | "accent" | "muted";
}

export function Badge({ className, tone = "info", ...props }: BadgeProps) {
  const tones: Record<BadgeProps["tone"], string> = {
    info: "bg-primary/10 text-primary border border-primary/20",
    accent: "bg-accent/20 text-orange-700 border border-orange-200",
    muted: "bg-slate-100 text-slate-700 border border-slate-200"
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium",
        tones[tone],
        className
      )}
      {...props}
    />
  );
}

