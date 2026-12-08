"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

type MasonryColumns = number | Record<number, number>;

type MasonryProps = Omit<React.ComponentProps<"div">, "children"> & {
  columns?: MasonryColumns;
  columnWidth?: number;
  maxColumns?: number;
  gap?: number;
  ordering?: "balanced" | "sequential";
  onEndReached?: () => void;
  endReachedOffset?: number;
  itemClassName?: string;
  children?: React.ReactNode;
};

type Placement = { x: number; y: number };

function resolveColumns(
  width: number,
  gap: number,
  columns: MasonryColumns,
  columnWidth: number | undefined,
  maxColumns: number,
) {
  if (columnWidth) {
    const count = Math.floor((width + gap) / (columnWidth + gap));
    return Math.min(Math.max(count, 1), maxColumns);
  }
  if (typeof columns === "number") return Math.max(columns, 1);
  let count = 1;
  for (const [minWidth, value] of Object.entries(columns)
    .map(([key, value]) => [Number(key), value] as const)
    .sort((a, b) => a[0] - b[0])) {
    if (width >= minWidth) count = value;
  }
  return Math.max(count, 1);
}

function Masonry({
  columns = { 0: 2, 640: 3, 1024: 4 },
  columnWidth,
  maxColumns = Infinity,
  gap = 16,
  ordering = "balanced",
  onEndReached,
  endReachedOffset = 200,
  itemClassName,
  className,
  style,
  children,
  ...props
}: MasonryProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const sentinelRef = React.useRef<HTMLDivElement>(null);
  const elements = React.useRef(new Map<string, HTMLElement>());
  const delays = React.useRef(new Map<string, number>());
  const settled = React.useRef(new Set<string>());
  const [width, setWidth] = React.useState(0);
  const [rtl, setRtl] = React.useState(false);
  const [heights, setHeights] = React.useState<Record<string, number>>({});

  const items = React.Children.toArray(children).filter(React.isValidElement);
  const keys = items.map((item) => String(item.key));

  const count = width
    ? resolveColumns(width, gap, columns, columnWidth, maxColumns)
    : 1;
  const size = width ? (width - gap * (count - 1)) / count : 0;

  const placements = new Map<string, Placement>();
  const offsets = Array.from({ length: count }, () => 0);
  let measuredIndex = 0;
  for (const key of keys) {
    const height = heights[key];
    if (height === undefined || !width) continue;
    const column =
      ordering === "sequential"
        ? measuredIndex % count
        : offsets.indexOf(Math.min(...offsets));
    const x = column * (size + gap);
    placements.set(key, { x: rtl ? width - size - x : x, y: offsets[column] });
    offsets[column] += height + gap;
    measuredIndex++;
  }
  const total = Math.max(0, Math.max(...offsets) - gap);

  React.useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const sync = () => {
      setWidth(root.clientWidth);
      setRtl(getComputedStyle(root).direction === "rtl");
    };
    sync();
    const widthObserver = new ResizeObserver(sync);
    widthObserver.observe(root);
    return () => widthObserver.disconnect();
  }, []);

  const observer = React.useRef<ResizeObserver | null>(null);

  React.useLayoutEffect(() => {
    const resize = new ResizeObserver((entries) => {
      setHeights((current) => {
        let next = current;
        for (const entry of entries) {
          const key = (entry.target as HTMLElement).dataset.key;
          const height = entry.borderBoxSize[0]?.blockSize;
          if (!key || height === undefined || current[key] === height) continue;
          if (next === current) next = { ...current };
          next[key] = height;
        }
        return next;
      });
    });
    observer.current = resize;
    elements.current.forEach((element) => resize.observe(element));
    return () => {
      resize.disconnect();
      observer.current = null;
    };
  }, []);

  const refs = React.useRef(new Map<string, React.RefCallback<HTMLElement>>());
  const getRef = (key: string) => {
    let ref = refs.current.get(key);
    if (!ref) {
      ref = (node) => {
        if (!node) return;
        elements.current.set(key, node);
        observer.current?.observe(node);
        return () => {
          observer.current?.unobserve(node);
          elements.current.delete(key);
          refs.current.delete(key);
        };
      };
      refs.current.set(key, ref);
    }
    return ref;
  };

  React.useLayoutEffect(() => {
    if (!width) return;
    const fresh: Record<string, number> = {};
    let batch = 0;
    for (const key of keys) {
      if (heights[key] !== undefined) continue;
      const element = elements.current.get(key);
      if (!element) continue;
      fresh[key] = element.getBoundingClientRect().height;
      delays.current.set(key, Math.min(batch++, 8) * 60);
    }
    if (batch) setHeights((current) => ({ ...current, ...fresh }));
  });

  React.useEffect(() => {
    settled.current = new Set(placements.keys());
  });

  React.useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !onEndReached) return;
    const intersection = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) onEndReached();
      },
      { rootMargin: `0px 0px ${endReachedOffset}px 0px` },
    );
    intersection.observe(sentinel);
    return () => intersection.disconnect();
  }, [onEndReached, endReachedOffset, keys.length]);

  return (
    <div
      ref={rootRef}
      role="list"
      data-slot="masonry"
      data-columns={count}
      className={cn("relative w-full", className)}
      style={{ height: total, ...style }}
      {...props}
    >
      {items.map((item, index) => {
        const key = keys[index];
        const placement = placements.get(key);
        return (
          <div
            key={key}
            role="listitem"
            data-key={key}
            data-slot="masonry-item"
            data-placed={placement ? "" : undefined}
            ref={getRef(key)}
            className={cn(
              "invisible absolute top-0 left-0",
              "data-placed:fill-mode-both data-placed:animate-in data-placed:fade-in-0 data-placed:slide-in-from-bottom-3 data-placed:animation-duration-500 data-placed:visible motion-reduce:animate-none",
              settled.current.has(key) &&
                "transition-[translate] duration-300 ease-out motion-reduce:transition-none",
              itemClassName,
            )}
            style={{
              width: size || "100%",
              translate: placement
                ? `${placement.x}px ${placement.y}px`
                : undefined,
              animationDelay: placement
                ? `${delays.current.get(key) ?? 0}ms`
                : undefined,
            }}
          >
            {item}
          </div>
        );
      })}
      {onEndReached && (
        <div
          ref={sentinelRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px"
        />
      )}
    </div>
  );
}

export { Masonry, type MasonryColumns, type MasonryProps };
