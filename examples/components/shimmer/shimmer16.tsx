import { ArrowRightIcon } from "lucide-react";

export default function ShimmerAnnouncement() {
  return (
    <a
      href="#"
      className="bg-background hover:bg-muted/50 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm transition-colors"
    >
      <span className="shimmer shimmer-color-violet-500/80 font-medium">
        What{"'"}s new in v4
      </span>
      <ArrowRightIcon className="text-muted-foreground size-3.5" />
    </a>
  );
}
