"use client";

import * as React from "react";
import { announce } from "@ui-sdk/core";
import confetti from "canvas-confetti";
import type {
  CreateTypes as ConfettiInstance,
  Options as ConfettiOptions,
  Shape as ConfettiShape,
} from "canvas-confetti";

import { Button } from "@/components/ui/button";

type ConfettiPreset =
  | "burst"
  | "realistic"
  | "side-cannons"
  | "school-pride"
  | "fireworks"
  | "stars";

type ConfettiFireOptions = Omit<ConfettiOptions, "origin" | "colors"> & {
  preset?: ConfettiPreset;
  from?: Element | null;
  origin?: { x: number; y: number };
  colors?: string[];
  duration?: number;
  announcement?: string;
};

type UseConfettiOptions = {
  colors?: string[];
};

type Shot = (options: ConfettiOptions) => void;

const defaultColors = [
  "--primary",
  "--chart-1",
  "--chart-2",
  "--chart-3",
  "--chart-4",
  "--chart-5",
];

let colorContext: CanvasRenderingContext2D | null = null;

function toHex(value: string) {
  const color = value.startsWith("--")
    ? getComputedStyle(document.documentElement).getPropertyValue(value).trim()
    : value;
  colorContext ??= document
    .createElement("canvas")
    .getContext("2d", { willReadFrequently: true });
  if (!colorContext || !color) return null;
  colorContext.clearRect(0, 0, 1, 1);
  colorContext.fillStyle = color;
  colorContext.fillRect(0, 0, 1, 1);
  const [r, g, b] = colorContext.getImageData(0, 0, 1, 1).data;
  return `#${[r, g, b].map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}

function resolveColors(colors: string[]) {
  return colors.map(toHex).filter((color): color is string => color !== null);
}

function originOf(element: Element) {
  const rect = element.getBoundingClientRect();
  return {
    x: (rect.left + rect.width / 2) / window.innerWidth,
    y: (rect.top + rect.height / 2) / window.innerHeight,
  };
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function randomInRange(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

function useConfetti({ colors = defaultColors }: UseConfettiOptions = {}) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const instanceRef = React.useRef<ConfettiInstance | null>(null);
  const timersRef = React.useRef(new Set<() => void>());
  const pendingRef = React.useRef(0);
  const generationRef = React.useRef(0);

  const teardown = React.useCallback(() => {
    timersRef.current.forEach((cancel) => cancel());
    timersRef.current.clear();
    pendingRef.current = 0;
    generationRef.current += 1;
    instanceRef.current?.reset();
    instanceRef.current = null;
    canvasRef.current?.remove();
    canvasRef.current = null;
  }, []);

  const settle = React.useCallback(
    (generation: number) => {
      if (generation !== generationRef.current) return;
      pendingRef.current = Math.max(0, pendingRef.current - 1);
      if (pendingRef.current === 0 && timersRef.current.size === 0) teardown();
    },
    [teardown],
  );

  const getInstance = React.useCallback(() => {
    if (instanceRef.current) return instanceRef.current;
    const canvas = document.createElement("canvas");
    canvas.dataset.slot = "confetti-canvas";
    canvas.setAttribute("aria-hidden", "true");
    canvas.className = "pointer-events-none fixed inset-0 z-100 size-full";
    document.body.appendChild(canvas);
    canvasRef.current = canvas;
    instanceRef.current = confetti.create(canvas, {
      resize: true,
      disableForReducedMotion: true,
    });
    return instanceRef.current;
  }, []);

  const schedule = React.useCallback(
    (callback: () => void, delay: number) => {
      const generation = generationRef.current;
      const id = window.setTimeout(() => {
        timersRef.current.delete(cancel);
        callback();
        settle(generation);
      }, delay);
      const cancel = () => window.clearTimeout(id);
      pendingRef.current += 1;
      timersRef.current.add(cancel);
    },
    [settle],
  );

  const loop = React.useCallback(
    (duration: number, frame: () => void) => {
      const generation = generationRef.current;
      const start = performance.now();
      let id = 0;
      const cancel = () => cancelAnimationFrame(id);
      const tick = (now: number) => {
        if (now - start >= duration) {
          timersRef.current.delete(cancel);
          settle(generation);
          return;
        }
        frame();
        id = requestAnimationFrame(tick);
      };
      pendingRef.current += 1;
      timersRef.current.add(cancel);
      id = requestAnimationFrame(tick);
    },
    [settle],
  );

  const fire = React.useCallback(
    ({
      preset = "burst",
      from,
      origin,
      colors: colorsOverride,
      duration,
      announcement,
      ...options
    }: ConfettiFireOptions = {}) => {
      if (announcement) announce(announcement);
      if (prefersReducedMotion()) return;

      const instance = getInstance();
      const generation = generationRef.current;
      const palette = resolveColors(colorsOverride ?? colors);
      const center = origin ?? (from ? originOf(from) : { x: 0.5, y: 0.6 });
      const shot: Shot = (shotOptions) => {
        const result = instance({
          colors: palette,
          ...shotOptions,
          ...options,
        });
        if (!result) return;
        pendingRef.current += 1;
        result.finally(() => settle(generation));
      };

      switch (preset) {
        case "burst":
          shot({ particleCount: 90, spread: 70, startVelocity: 38, origin: center });
          break;
        case "realistic": {
          const layers: [number, ConfettiOptions][] = [
            [0.25, { spread: 26, startVelocity: 55 }],
            [0.2, { spread: 60 }],
            [0.35, { spread: 100, decay: 0.91, scalar: 0.8 }],
            [0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 }],
            [0.1, { spread: 120, startVelocity: 45 }],
          ];
          layers.forEach(([ratio, layer]) =>
            shot({ ...layer, particleCount: Math.floor(200 * ratio), origin: center }),
          );
          break;
        }
        case "side-cannons":
          loop(duration ?? 1600, () => {
            shot({ particleCount: 3, angle: 60, spread: 55, startVelocity: 60, origin: { x: 0, y: 0.55 } });
            shot({ particleCount: 3, angle: 120, spread: 55, startVelocity: 60, origin: { x: 1, y: 0.55 } });
          });
          break;
        case "school-pride": {
          const half = Math.max(1, Math.ceil(palette.length / 2));
          const left = palette.slice(0, half);
          const right = palette.slice(half).length ? palette.slice(half) : left;
          loop(duration ?? 2200, () => {
            shot({ particleCount: 2, angle: 60, spread: 55, origin: { x: 0, y: 0.7 }, colors: left });
            shot({ particleCount: 2, angle: 120, spread: 55, origin: { x: 1, y: 0.7 }, colors: right });
          });
          break;
        }
        case "fireworks": {
          const total = duration ?? 3000;
          const steps = Math.floor(total / 250);
          for (let step = 0; step < steps; step++) {
            schedule(() => {
              const particleCount = Math.round(50 * (1 - step / steps)) + 10;
              const base = { particleCount, spread: 360, startVelocity: 30, ticks: 60 };
              shot({ ...base, origin: { x: randomInRange(0.1, 0.3), y: randomInRange(0.1, 0.4) } });
              shot({ ...base, origin: { x: randomInRange(0.7, 0.9), y: randomInRange(0.1, 0.4) } });
            }, step * 250);
          }
          break;
        }
        case "stars": {
          const base: ConfettiOptions = {
            spread: 360,
            ticks: 60,
            gravity: 0,
            decay: 0.94,
            startVelocity: 26,
            shapes: ["star"],
            origin: center,
          };
          [0, 120, 240].forEach((delay) =>
            schedule(() => {
              shot({ ...base, particleCount: 30, scalar: 1.2 });
              shot({ ...base, particleCount: 10, scalar: 0.75, shapes: ["circle"] });
            }, delay),
          );
          break;
        }
      }
    },
    [colors, getInstance, loop, schedule, settle],
  );

  React.useEffect(() => teardown, [teardown]);

  return { fire, reset: teardown };
}

type ConfettiTriggerProps = React.ComponentProps<typeof Button> & {
  confetti?: ConfettiFireOptions;
  colors?: string[];
};

function ConfettiTrigger({
  confetti: fireOptions,
  colors,
  onClick,
  ...props
}: ConfettiTriggerProps) {
  const { fire } = useConfetti({ colors });

  return (
    <Button
      data-slot="confetti-trigger"
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) {
          fire({ from: event.currentTarget, ...fireOptions });
        }
      }}
      {...props}
    />
  );
}

function shapeFromEmoji(emoji: string, scalar = 2): ConfettiShape {
  return confetti.shapeFromText({ text: emoji, scalar });
}

function shapeFromPath(path: string): ConfettiShape {
  return confetti.shapeFromPath({ path });
}

export {
  useConfetti,
  ConfettiTrigger,
  shapeFromEmoji,
  shapeFromPath,
  type ConfettiPreset,
  type ConfettiFireOptions,
};
