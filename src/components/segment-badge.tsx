import { SEGMENTS, type Segment } from "@/config/segments";
import { cn } from "@/lib/utils";

export function SegmentBadge({ segment, className }: { segment: Segment; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 whitespace-nowrap", className)}>
      <span className={cn("size-3 rounded-[3px]", SEGMENTS[segment].swatch)} aria-hidden />
      {SEGMENTS[segment].label}
    </span>
  );
}
