"use client";

import * as React from "react";
import {
  Tree as TreePrimitive,
  TreeGroup as TreeGroupPrimitive,
  TreeItem as TreeItemPrimitive,
  TreeItemCheckbox as TreeItemCheckboxPrimitive,
  TreeItemIndicator as TreeItemIndicatorPrimitive,
  TreeItemLabel as TreeItemLabelPrimitive,
  createTreeController,
  treeFromPaths,
  visibleTreeRows,
  type TreeItemData,
  type TreeMode,
  type TreeProps as TreePrimitiveProps,
} from "@ui-sdk/react/tree";
import { CheckIcon, ChevronRightIcon, MinusIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type WithClassName<T> = Omit<T, "className"> & { className?: string };

type TreeProps<Mode extends TreeMode = "single"> = WithClassName<TreePrimitiveProps<Mode>>;

function Tree<Mode extends TreeMode = "single">({ className, ...props }: TreeProps<Mode>) {
  return (
    <TreePrimitive<Mode>
      className={cn("flex w-full flex-col gap-px text-sm outline-none", className)}
      {...(props as TreePrimitiveProps<Mode>)}
    />
  );
}

function TreeItem({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof TreeItemPrimitive>>) {
  return (
    <TreeItemPrimitive
      className={cn("group/tree-item flex flex-col gap-px outline-none", className)}
      {...props}
    />
  );
}

function TreeItemLabel({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof TreeItemLabelPrimitive>>) {
  return (
    <TreeItemLabelPrimitive
      className={cn(
        "group/tree-label text-foreground flex h-8 min-w-0 cursor-pointer items-center gap-2 rounded-md pe-2 select-none transition-colors",
        "ps-[calc((var(--tree-level,1)-1)*1rem+0.5rem)] not-data-branch:ps-[calc((var(--tree-level,1)-1)*1rem+1.75rem)]",
        "hover:bg-accent hover:text-accent-foreground",
        "data-[selected]:bg-accent data-[selected]:text-accent-foreground data-[selected]:font-medium",
        "data-current:bg-accent data-current:font-medium",
        "data-disabled:text-muted-foreground data-disabled:cursor-not-allowed data-disabled:hover:bg-transparent",
        "group-focus-visible/tree-item:ring-ring/50 group-focus-visible/tree-item:ring-[3px] group-focus-visible/tree-item:ring-inset",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground",
        "[&>span]:truncate",
        className,
      )}
      {...props}
    />
  );
}

function TreeItemIndicator({
  className,
  children,
  ...props
}: WithClassName<React.ComponentProps<typeof TreeItemIndicatorPrimitive>>) {
  return (
    <TreeItemIndicatorPrimitive
      className={cn(
        "text-muted-foreground -me-1 flex size-4 shrink-0 items-center justify-center transition-transform duration-150",
        "data-expanded:rotate-90 rtl:rotate-180 rtl:data-expanded:rotate-90",
        className,
      )}
      {...props}
    >
      {children ?? <ChevronRightIcon aria-hidden="true" />}
    </TreeItemIndicatorPrimitive>
  );
}

function TreeItemCheckbox({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof TreeItemCheckboxPrimitive>>) {
  return (
    <TreeItemCheckboxPrimitive
      className={cn(
        "border-input dark:bg-input/30 flex size-4 shrink-0 items-center justify-center rounded-[4px] border shadow-xs transition-colors",
        "data-checked:bg-primary data-checked:border-primary data-checked:text-primary-foreground",
        "data-[indeterminate]:bg-primary data-[indeterminate]:border-primary data-[indeterminate]:text-primary-foreground",
        "[&_svg]:size-3.5 [&_svg]:text-current",
        className,
      )}
      {...props}
    >
      {(state) =>
        state.checked === "indeterminate" ? (
          <MinusIcon aria-hidden="true" />
        ) : state.checked ? (
          <CheckIcon aria-hidden="true" />
        ) : null
      }
    </TreeItemCheckboxPrimitive>
  );
}

function TreeGroup({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof TreeGroupPrimitive>>) {
  return (
    <TreeGroupPrimitive
      className={cn(
        "flex h-(--tree-group-height) flex-col gap-px overflow-hidden transition-[height] duration-150 ease-out",
        "data-[starting-style]:h-0 data-[ending-style]:h-0",
        className,
      )}
      {...props}
    />
  );
}

export {
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemCheckbox,
  TreeItemIndicator,
  TreeItemLabel,
  createTreeController,
  treeFromPaths,
  visibleTreeRows,
};
export type { TreeItemData, TreeProps };
