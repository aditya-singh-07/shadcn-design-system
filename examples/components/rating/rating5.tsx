"use client";

import { Rating } from "@/components/ui/rating";

export default function RatingReadOnly() {
  return (
    <div className="flex items-center gap-3">
      <span className="text-3xl font-semibold tabular-nums">4.3</span>
      <div className="flex flex-col gap-1">
        <Rating
          value={4.3}
          readOnly
          size="sm"
          getValueLabel={(value, max) => `Rated ${value} out of ${max}`}
        />
        <span className="text-muted-foreground text-xs">Based on 1,284 reviews</span>
      </div>
    </div>
  );
}
