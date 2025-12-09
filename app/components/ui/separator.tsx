import { cn } from "@/lib/utils";

export function Separator({
  className,
  orientation = "horizontal",
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  orientation?: "horizontal" | "vertical";
}) {
  return (
    <div
      className={cn(
        "shrink-0 bg-slate-200",
        orientation === "vertical" ? "w-px h-full" : "h-px w-full",
        className
      )}
      role="separator"
      aria-orientation={orientation}
      {...props}
    />
  );
}

