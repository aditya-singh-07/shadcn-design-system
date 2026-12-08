"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

type TiltProps = React.ComponentProps<"div"> & {
  /** En fazla eğim (derece). */
  maxTilt?: number;
  /** Perspektif uzaklığı (px); küçüldükçe etki derinleşir. */
  perspective?: number;
  /** İmleç üzerindeyken ölçek. */
  scale?: number;
  /** İmleci takip eden yansıma. */
  glare?: boolean;
  /** Yansımanın en yüksek opaklığı (0-1). */
  glareOpacity?: number;
  /** Eğim yönünü ters çevirir (öğe imleçten kaçar). */
  reverse?: boolean;
  /** Geri dönüş ve geçiş süresi (ms). */
  speed?: number;
};

/**
 * İmleç hareketine göre içeriği 3B eğen kapsayıcı. Değerler CSS
 * değişkenleriyle yazılır, React yeniden render edilmez. Dokunmatik ve
 * hareket azaltma tercihinde eğim uygulanmaz.
 */
function Tilt({
  maxTilt = 10,
  perspective = 900,
  scale = 1.02,
  glare = false,
  glareOpacity = 0.25,
  reverse = false,
  speed = 400,
  className,
  style,
  children,
  onPointerMove,
  onPointerLeave,
  ...props
}: TiltProps) {
  const ref = React.useRef<HTMLDivElement>(null);

  const reset = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--tilt-x", "0deg");
    el.style.setProperty("--tilt-y", "0deg");
    el.style.setProperty("--tilt-scale", "1");
    el.style.setProperty("--tilt-glare", "0");
  };

  const handleMove = (event: React.PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(event);
    const el = ref.current;
    if (!el || event.pointerType === "touch") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    const direction = reverse ? -1 : 1;
    el.style.setProperty(
      "--tilt-x",
      `${(0.5 - py) * 2 * maxTilt * direction}deg`,
    );
    el.style.setProperty(
      "--tilt-y",
      `${(px - 0.5) * 2 * maxTilt * direction}deg`,
    );
    el.style.setProperty("--tilt-scale", String(scale));
    el.style.setProperty("--tilt-glare-x", `${px * 100}%`);
    el.style.setProperty("--tilt-glare-y", `${py * 100}%`);
    el.style.setProperty("--tilt-glare", String(glareOpacity));
  };

  return (
    <div
      ref={ref}
      data-slot="tilt"
      onPointerMove={handleMove}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        reset();
      }}
      className={cn("relative [transform-style:preserve-3d]", className)}
      style={{
        transform: `perspective(${perspective}px) rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg)) scale(var(--tilt-scale, 1))`,
        transition: `transform ${speed}ms cubic-bezier(0.03, 0.98, 0.52, 0.99)`,
        ...style,
      }}
      {...props}
    >
      {children}
      {glare && (
        <span
          aria-hidden="true"
          data-slot="tilt-glare"
          className="pointer-events-none absolute inset-0 rounded-[inherit] mix-blend-overlay"
          style={{
            background:
              "radial-gradient(circle at var(--tilt-glare-x, 50%) var(--tilt-glare-y, 50%), rgb(255 255 255 / 0.9), transparent 60%)",
            opacity: "var(--tilt-glare, 0)",
            transition: `opacity ${speed}ms ease-out`,
          }}
        />
      )}
    </div>
  );
}

export { Tilt };
export type { TiltProps };
