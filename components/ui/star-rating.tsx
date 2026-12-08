"use client";

import * as React from "react";
import { StarIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  value: number;
  onChange?: (value: number) => void;
  max?: number;
  readOnly?: boolean;
  size?: "sm" | "md" | "lg";
}

const sizeClasses = {
  sm: "size-4",
  md: "size-6",
  lg: "size-8",
};

function StarRating({
  value,
  onChange,
  max = 5,
  readOnly = false,
  size = "md",
  className,
  ...props
}: StarRatingProps) {
  const [hovered, setHovered] = React.useState<number | null>(null);
  const active = hovered ?? value;

  return (
    <div
      data-slot="star-rating"
      role={readOnly ? "img" : "radiogroup"}
      aria-label={`${value} out of ${max} stars`}
      className={cn("flex items-center gap-1", className)}
      onMouseLeave={() => setHovered(null)}
      {...props}
    >
      {Array.from({ length: max }, (_, i) => {
        const starValue = i + 1;
        const filled = starValue <= active;

        if (readOnly) {
          return (
            <StarIcon
              key={starValue}
              className={cn(
                sizeClasses[size],
                filled
                  ? "fill-yellow-500 text-yellow-500"
                  : "fill-muted text-muted-foreground/40",
              )}
            />
          );
        }

        return (
          <button
            key={starValue}
            type="button"
            role="radio"
            aria-checked={value === starValue}
            aria-label={`${starValue} star${starValue > 1 ? "s" : ""}`}
            className="rounded-sm outline-none transition-transform hover:scale-110 focus-visible:ring-3 focus-visible:ring-ring/30"
            onMouseEnter={() => setHovered(starValue)}
            onClick={() => onChange?.(starValue)}
          >
            <StarIcon
              className={cn(
                sizeClasses[size],
                "transition-colors",
                filled
                  ? "fill-yellow-500 text-yellow-500"
                  : "fill-muted text-muted-foreground/40",
              )}
            />
          </button>
        );
      })}
    </div>
  );
}

export { StarRating };
