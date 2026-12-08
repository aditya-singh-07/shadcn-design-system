"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

type AnimatedBeamProps = Omit<React.ComponentProps<"svg">, "ref"> & {
  /** Işın çizgisinin konumlandığı kapsayıcı (relative olmalı). */
  containerRef: React.RefObject<HTMLElement | null>;
  /** Işının başladığı öğe. */
  fromRef: React.RefObject<HTMLElement | null>;
  /** Işının bittiği öğe. */
  toRef: React.RefObject<HTMLElement | null>;
  /** Eğrilik (px). Pozitif yukarı, negatif aşağı büker. */
  curvature?: number;
  /** Işını hedeften kaynağa doğru akıtır. */
  reverse?: boolean;
  /** Bir geçişin süresi (saniye). */
  duration?: number;
  /** Başlangıç gecikmesi (saniye); birden çok ışını sıraya koymak için. */
  delay?: number;
  /** Işının yolun yüzde kaçını kapladığı (0-100). */
  beamLength?: number;
  /** Arka plandaki sabit hat. */
  pathColor?: string;
  pathWidth?: number;
  pathOpacity?: number;
  /** Hareket eden ışının geçiş renkleri. */
  gradientStartColor?: string;
  gradientStopColor?: string;
  /** Uç noktaları öğe merkezinden kaydırır (px). */
  startXOffset?: number;
  startYOffset?: number;
  endXOffset?: number;
  endYOffset?: number;
};

const keyframes = `@keyframes ui-beam{from{stroke-dashoffset:var(--beam-from)}to{stroke-dashoffset:var(--beam-to)}}`;

/**
 * İki öğe arasına bir hat çizer ve üzerinde akan bir ışık gönderir.
 * Entegrasyon şemaları, veri akışları ve AI ajan diyagramları için.
 * Öğeler yer değiştirdiğinde (yeniden boyutlanma) hat yeniden hesaplanır.
 */
function AnimatedBeam({
  containerRef,
  fromRef,
  toRef,
  curvature = 0,
  reverse = false,
  duration = 2,
  delay = 0,
  beamLength = 20,
  pathColor = "var(--muted-foreground)",
  pathWidth = 2,
  pathOpacity = 0.2,
  gradientStartColor = "var(--color-violet-500)",
  gradientStopColor = "var(--color-sky-400)",
  startXOffset = 0,
  startYOffset = 0,
  endXOffset = 0,
  endYOffset = 0,
  className,
  ...props
}: AnimatedBeamProps) {
  const id = React.useId().replace(/:/g, "");
  const [geometry, setGeometry] = React.useState({
    d: "",
    width: 0,
    height: 0,
    x1: 0,
    y1: 0,
    x2: 0,
    y2: 0,
  });

  React.useEffect(() => {
    const update = () => {
      const container = containerRef.current;
      const from = fromRef.current;
      const to = toRef.current;
      if (!container || !from || !to) return;
      const box = container.getBoundingClientRect();
      const a = from.getBoundingClientRect();
      const b = to.getBoundingClientRect();
      const x1 = a.left - box.left + a.width / 2 + startXOffset;
      const y1 = a.top - box.top + a.height / 2 + startYOffset;
      const x2 = b.left - box.left + b.width / 2 + endXOffset;
      const y2 = b.top - box.top + b.height / 2 + endYOffset;
      const cx = (x1 + x2) / 2;
      const cy = (y1 + y2) / 2 - curvature;
      setGeometry({
        d: `M ${x1},${y1} Q ${cx},${cy} ${x2},${y2}`,
        width: box.width,
        height: box.height,
        x1,
        y1,
        x2,
        y2,
      });
    };

    update();
    const observer = new ResizeObserver(update);
    for (const el of [containerRef.current, fromRef.current, toRef.current]) {
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [
    containerRef,
    fromRef,
    toRef,
    curvature,
    startXOffset,
    startYOffset,
    endXOffset,
    endYOffset,
  ]);

  // pathLength=100 sayesinde ışın uzunluğu ve kayma yüzde olarak verilebiliyor.
  const gap = 100 - beamLength;
  // Işın yolun başından önce görünmez başlar, sonundan sonra kaybolur.
  const range = reverse
    ? { from: -100, to: beamLength }
    : { from: beamLength, to: -100 };

  return (
    <>
      <style href="ui-animated-beam-keyframes" precedence="default">
        {keyframes}
      </style>
      <svg
        aria-hidden="true"
        data-slot="animated-beam"
        width={geometry.width}
        height={geometry.height}
        viewBox={`0 0 ${geometry.width} ${geometry.height}`}
        fill="none"
        className={cn(
          "pointer-events-none absolute inset-0 overflow-visible",
          className,
        )}
        {...props}
      >
        <defs>
          <linearGradient
            id={`beam-${id}`}
            gradientUnits="userSpaceOnUse"
            x1={reverse ? geometry.x2 : geometry.x1}
            y1={reverse ? geometry.y2 : geometry.y1}
            x2={reverse ? geometry.x1 : geometry.x2}
            y2={reverse ? geometry.y1 : geometry.y2}
          >
            <stop offset="0" stopColor={gradientStartColor} />
            <stop offset="1" stopColor={gradientStopColor} />
          </linearGradient>
        </defs>
        <path
          d={geometry.d}
          stroke={pathColor}
          strokeWidth={pathWidth}
          strokeOpacity={pathOpacity}
          strokeLinecap="round"
        />
        <path
          d={geometry.d}
          pathLength={100}
          stroke={`url(#beam-${id})`}
          strokeWidth={pathWidth}
          strokeLinecap="round"
          strokeDasharray={`${beamLength} ${gap + 100}`}
          className="motion-reduce:hidden"
          style={
            {
              "--beam-from": range.from,
              "--beam-to": range.to,
              strokeDashoffset: range.from,
              animation: `ui-beam ${duration}s linear ${delay}s infinite`,
            } as React.CSSProperties
          }
        />
      </svg>
    </>
  );
}

export { AnimatedBeam };
export type { AnimatedBeamProps };
