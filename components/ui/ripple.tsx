"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

type RippleProps = Omit<React.ComponentProps<"span">, "color"> & {
  /** Dalga rengi; CSS rengi ya da değişkeni. Varsayılan: içinde bulunduğu metnin rengi. */
  color?: string;
  /** Dalganın büyüyüp kaybolma süresi (ms). */
  duration?: number;
  /** Dalganın en yüksek opaklığı (0-1). */
  opacity?: number;
  /** true ise dalga tıklanan yerden değil ortadan başlar. */
  centered?: boolean;
  disabled?: boolean;
};

const keyframes = `@keyframes ui-ripple{from{transform:translate(-50%,-50%) scale(0);opacity:var(--ripple-opacity)}to{transform:translate(-50%,-50%) scale(1);opacity:0}}`;

/**
 * Üst öğesine tıklandığında, tıklanan noktadan yayılan bir dalga çizer.
 * Üst öğe `relative` ve `overflow-hidden` olmalı. Klavyeyle (Enter, Space)
 * tetiklenen tıklamalarda dalga ortadan başlar. Hareket azaltma tercihinde
 * dalga çizilmez.
 */
function Ripple({
  color = "currentColor",
  duration = 600,
  opacity = 0.25,
  centered = false,
  disabled = false,
  className,
  ...props
}: RippleProps) {
  const ref = React.useRef<HTMLSpanElement>(null);

  React.useEffect(() => {
    const layer = ref.current;
    const target = layer?.parentElement;
    if (!layer || !target || disabled) return;

    const spawn = (x: number, y: number) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const rect = target.getBoundingClientRect();
      // Dalga en uzak köşeye kadar ulaşsın.
      const radius = Math.hypot(
        Math.max(x, rect.width - x),
        Math.max(y, rect.height - y),
      );
      const wave = document.createElement("span");
      wave.setAttribute("data-slot", "ripple-wave");
      wave.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${radius * 2}px;height:${radius * 2}px;border-radius:9999px;background:${color};pointer-events:none;--ripple-opacity:${opacity};animation:ui-ripple ${duration}ms ease-out forwards`;
      layer.appendChild(wave);
      wave.addEventListener("animationend", () => wave.remove(), {
        once: true,
      });
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      const rect = target.getBoundingClientRect();
      if (centered) spawn(rect.width / 2, rect.height / 2);
      else spawn(event.clientX - rect.left, event.clientY - rect.top);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.target !== target || event.repeat) return;
      if (event.key !== "Enter" && event.key !== " ") return;
      const rect = target.getBoundingClientRect();
      spawn(rect.width / 2, rect.height / 2);
    };

    target.addEventListener("pointerdown", onPointerDown);
    target.addEventListener("keydown", onKeyDown);
    return () => {
      target.removeEventListener("pointerdown", onPointerDown);
      target.removeEventListener("keydown", onKeyDown);
    };
  }, [color, duration, opacity, centered, disabled]);

  return (
    <>
      <style href="ui-ripple-keyframes" precedence="default">
        {keyframes}
      </style>
      <span
        ref={ref}
        aria-hidden="true"
        data-slot="ripple"
        className={cn(
          "pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]",
          className,
        )}
        {...props}
      />
    </>
  );
}

export { Ripple };
export type { RippleProps };
