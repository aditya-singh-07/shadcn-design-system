import { Badge } from "@/components/ui/badge";

export default function ShimmerBadges() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="outline">
        <span className="size-1.5 rounded-full bg-red-500" />
        <span className="shimmer">Live</span>
      </Badge>
      <Badge variant="secondary">
        <span className="shimmer">Syncing</span>
      </Badge>
      <Badge>
        <span className="shimmer">New</span>
      </Badge>
    </div>
  );
}
