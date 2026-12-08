import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const dividerLineVariants = cva("border-border flex-1", {
  variants: {
    orientation: {
      horizontal: "h-0 min-w-4 border-t",
      vertical: "min-h-4 w-0 border-s",
    },
    variant: {
      solid: "border-solid",
      dashed: "border-dashed",
      dotted: "border-dotted",
    },
  },
  compoundVariants: [
    { orientation: "horizontal", variant: "dotted", className: "border-t-2" },
    { orientation: "vertical", variant: "dotted", className: "border-s-2" },
  ],
  defaultVariants: {
    orientation: "horizontal",
    variant: "solid",
  },
});

type DividerProps = React.ComponentProps<"div"> &
  VariantProps<typeof dividerLineVariants> & {
    align?: "start" | "center" | "end";
    contentClassName?: string;
  };

function Divider({
  align = "center",
  orientation = "horizontal",
  variant,
  className,
  contentClassName,
  children,
  ...props
}: DividerProps) {
  const line = dividerLineVariants({ orientation, variant });
  const vertical = orientation === "vertical";

  if (!children) {
    return (
      <div
        role="separator"
        aria-orientation={vertical ? "vertical" : "horizontal"}
        data-slot="divider"
        data-orientation={orientation}
        className={cn(vertical ? "flex self-stretch" : "flex w-full", className)}
        {...props}
      >
        <span aria-hidden="true" className={line} />
      </div>
    );
  }

  return (
    <div
      data-slot="divider"
      data-orientation={orientation}
      data-align={align}
      className={cn(
        "flex items-center",
        vertical ? "flex-col gap-2 self-stretch" : "w-full gap-3",
        className,
      )}
      {...props}
    >
      {align !== "start" && <span aria-hidden="true" className={line} />}
      <div
        data-slot="divider-content"
        className={cn(
          "text-muted-foreground flex shrink-0 items-center gap-1.5 text-sm [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
          vertical && "flex-col",
          contentClassName,
        )}
      >
        {children}
      </div>
      {align !== "end" && <span aria-hidden="true" className={line} />}
    </div>
  );
}

export { Divider, dividerLineVariants };
export type { DividerProps };
