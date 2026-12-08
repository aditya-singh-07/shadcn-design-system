"use client";

import * as React from "react";
import {
  Rating as RatingPrimitive,
  RatingItem as RatingItemPrimitive,
  createRatingController,
} from "@ui-sdk/react/rating";
import { cva, type VariantProps } from "class-variance-authority";
import { StarIcon, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

const ratingVariants = cva(
  "group/rating inline-flex items-center data-disabled:opacity-50",
  {
    variants: {
      size: {
        sm: "gap-0.5 [--rating-size:--spacing(4)]",
        default: "gap-1 [--rating-size:--spacing(5)]",
        lg: "gap-1 [--rating-size:--spacing(7)]",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

type RatingProps = Omit<
  React.ComponentProps<typeof RatingPrimitive>,
  "className"
> &
  VariantProps<typeof ratingVariants> & {
    className?: string;
    icon?: LucideIcon;
    itemClassName?: string;
  };

function Rating({
  className,
  itemClassName,
  size,
  icon,
  max = 5,
  step = 0.5,
  children,
  ...props
}: RatingProps) {
  return (
    <RatingPrimitive
      data-size={size ?? "default"}
      max={max}
      step={step}
      className={cn(ratingVariants({ size }), className)}
      {...props}
    >
      {children ?? <RatingItem icon={icon} className={itemClassName} />}
    </RatingPrimitive>
  );
}

type RatingItemProps = Omit<
  React.ComponentProps<typeof RatingItemPrimitive>,
  "className" | "children"
> & {
  className?: string;
  icon?: LucideIcon;
};

function RatingItem({ className, icon: Icon = StarIcon, ...props }: RatingItemProps) {
  return (
    <RatingItemPrimitive
      className={cn(
        "text-warning relative inline-flex size-(--rating-size) shrink-0 rounded-sm transition-transform",
        "**:data-[slot=rating-radio]:absolute **:data-[slot=rating-radio]:inset-0 **:data-[slot=rating-radio]:cursor-pointer **:data-[slot=rating-radio]:rounded-sm **:data-[slot=rating-radio]:outline-none",
        "**:data-[slot=rating-radio]:focus-visible:ring-ring/50 **:data-[slot=rating-radio]:focus-visible:ring-[3px]",
        "group-data-disabled/rating:**:data-[slot=rating-radio]:cursor-not-allowed group-data-readonly/rating:**:data-[slot=rating-radio]:cursor-default",
        "data-highlighted:scale-110 group-data-readonly/rating:data-highlighted:scale-100",
        className,
      )}
      {...props}
    >
      <Icon
        aria-hidden="true"
        className="fill-muted text-muted-foreground/40 pointer-events-none size-full"
        strokeWidth={1.5}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 inset-s-0 w-[calc(var(--rating-fill,0)*100%)] overflow-hidden"
      >
        <Icon
          className="size-(--rating-size) max-w-none fill-current"
          strokeWidth={1.5}
        />
      </span>
    </RatingItemPrimitive>
  );
}

export { Rating, RatingItem, ratingVariants, createRatingController };
export type { RatingProps, RatingItemProps };
