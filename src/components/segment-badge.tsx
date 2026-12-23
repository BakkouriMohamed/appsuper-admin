import { Badge } from "@/components/ui/badge";
import { SEGMENTS, type Segment } from "@/config/segments";

export function SegmentBadge({ segment }: { segment: Segment }) {
  return <Badge className={SEGMENTS[segment].className}>{SEGMENTS[segment].label}</Badge>;
}
