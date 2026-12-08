"use client";

import * as React from "react";
import {
  announce,
  css,
  definePrimitive,
  elements,
  prepareAnnouncements,
} from "@ui-sdk/core";
import { createParts } from "@ui-sdk/react/primitive";
import { encode, QrCodeDataType } from "uqr";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type QRCodeLevel = "L" | "M" | "Q" | "H";
type QRCodeShape = "square" | "rounded" | "dots";
type QRCodeImageFormat = "png" | "jpeg" | "webp";
type QRCodeFormat = QRCodeImageFormat | "svg";
type QRCodeCopyFormat = "image" | "text";

type QRCodeExportOptions = {
  format?: QRCodeFormat;
  filename?: string;
  size?: number;
  quality?: number;
};

type QRCodeOptions = {
  value: string;
  level?: QRCodeLevel;
  size?: number;
  margin?: number;
  shape?: QRCodeShape;
  boostLevel?: boolean;
  foreground?: string;
  background?: string;
  overlaySize?: number;
  excavate?: boolean;
  timeout?: number;
  onCopy?: (format: QRCodeCopyFormat) => void;
  onDownload?: (filename: string) => void;
  onError?: (error: Error) => void;
};

type QRCodeGeometry = {
  count: number;
  version: number;
  path: string;
  error: string | null;
};

type QRCodeState = QRCodeGeometry & {
  value: string;
  level: QRCodeLevel;
  size: number;
  margin: number;
  shape: QRCodeShape;
  foreground?: string;
  background?: string;
  overlaySize: number;
  excavate: boolean;
  ready: boolean;
  copied: QRCodeCopyFormat | null;
};

const geometryCache = new Map<string, QRCodeGeometry>();

function roundedRect(x: number, y: number, w: number, h: number, r: number) {
  const radius = Math.min(r, w / 2, h / 2);
  const iw = w - radius * 2;
  const ih = h - radius * 2;
  return `M${x + radius} ${y}h${iw}a${radius} ${radius} 0 0 1 ${radius} ${radius}v${ih}a${radius} ${radius} 0 0 1 ${-radius} ${radius}h${-iw}a${radius} ${radius} 0 0 1 ${-radius} ${-radius}v${-ih}a${radius} ${radius} 0 0 1 ${radius} ${-radius}z`;
}

function circle(cx: number, cy: number, r: number) {
  return `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0z`;
}

function buildGeometry(state: {
  value: string;
  level: QRCodeLevel;
  margin: number;
  shape: QRCodeShape;
  boostLevel: boolean;
  overlaySize: number;
  excavate: boolean;
}): QRCodeGeometry {
  const key = JSON.stringify(state);
  const cached = geometryCache.get(key);
  if (cached) return cached;

  let geometry: QRCodeGeometry;
  try {
    const qr = encode(state.value, {
      ecc: state.level,
      border: state.margin,
      boostEcc: state.boostLevel,
    });
    const count = qr.size;
    const hole = state.excavate ? Math.ceil(count * state.overlaySize) : 0;
    const holeStart = (count - hole) / 2;
    const inHole = (x: number, y: number) =>
      hole > 0 &&
      x + 1 > holeStart &&
      x < holeStart + hole &&
      y + 1 > holeStart &&
      y < holeStart + hole;
    const styled = state.shape !== "square";
    const parts: string[] = [];

    for (let y = 0; y < count; y++) {
      let run = 0;
      for (let x = 0; x <= count; x++) {
        const dark =
          x < count &&
          qr.data[y][x] &&
          !inHole(x, y) &&
          !(styled && qr.types[y][x] === QrCodeDataType.Position);
        if (dark && state.shape === "square") {
          run++;
          continue;
        }
        if (run > 0) {
          parts.push(`M${x - run} ${y}h${run}v1h${-run}z`);
          run = 0;
        }
        if (!dark) continue;
        parts.push(
          state.shape === "dots"
            ? circle(x + 0.5, y + 0.5, 0.42)
            : roundedRect(x, y, 1, 1, 0.35),
        );
      }
    }

    if (styled) {
      const m = state.margin;
      const far = count - m - 7;
      for (const [x, y] of [
        [m, m],
        [far, m],
        [m, far],
      ]) {
        parts.push(
          roundedRect(x, y, 7, 7, 2),
          roundedRect(x + 1, y + 1, 5, 5, 1.4),
          state.shape === "dots"
            ? circle(x + 3.5, y + 3.5, 1.5)
            : roundedRect(x + 2, y + 2, 3, 3, 0.9),
        );
      }
    }

    geometry = { count, version: qr.version, path: parts.join(""), error: null };
  } catch (cause) {
    geometry = {
      count: 0,
      version: 0,
      path: "",
      error: cause instanceof Error ? cause.message : "Could not encode value",
    };
  }

  if (geometryCache.size > 64) geometryCache.delete(geometryCache.keys().next().value!);
  geometryCache.set(key, geometry);
  return geometry;
}

function fromOptions(options: QRCodeOptions) {
  const input = {
    value: options.value ?? "",
    level: options.level ?? "M",
    margin: Math.max(0, Math.floor(options.margin ?? 2)),
    shape: options.shape ?? "square",
    boostLevel: options.boostLevel ?? false,
    overlaySize: Math.min(0.4, Math.max(0, options.overlaySize ?? 0.24)),
    excavate: options.excavate ?? false,
  };
  return {
    ...input,
    ...buildGeometry(input),
    size: options.size ?? 200,
    foreground: options.foreground,
    background: options.background,
  };
}

let probe: CanvasRenderingContext2D | null = null;

function toRgb(color: string) {
  probe ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!probe) return color;
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = color;
  probe.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = probe.getImageData(0, 0, 1, 1).data;
  return a === 255 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${(a / 255).toFixed(3)})`;
}

function readColors(el: Element) {
  const style = getComputedStyle(el);
  const pick = (name: string, fallback: string) =>
    toRgb(style.getPropertyValue(name).trim() || fallback);
  return {
    foreground: pick("--qr-code-foreground", "#000"),
    background: pick("--qr-code-background", "#fff"),
  };
}

function paint(
  canvas: HTMLCanvasElement,
  state: QRCodeState,
  colors: { foreground: string; background: string },
  pixels: number,
) {
  canvas.width = pixels;
  canvas.height = pixels;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.clearRect(0, 0, pixels, pixels);
  if (!state.count) return ctx;
  ctx.fillStyle = colors.background;
  ctx.fillRect(0, 0, pixels, pixels);
  ctx.save();
  ctx.scale(pixels / state.count, pixels / state.count);
  ctx.fillStyle = colors.foreground;
  ctx.fill(new Path2D(state.path), "evenodd");
  ctx.restore();
  return ctx;
}

function svgMarkup(state: QRCodeState, colors: { foreground: string; background: string }, size: number) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${state.count} ${state.count}" shape-rendering="${state.shape === "square" ? "crispEdges" : "geometricPrecision"}"><rect width="${state.count}" height="${state.count}" fill="${colors.background}"/><path fill="${colors.foreground}" fill-rule="evenodd" d="${state.path}"/></svg>`;
}

function watchTheme(el: Element, redraw: () => void) {
  const observer = new MutationObserver(redraw);
  observer.observe(el.ownerDocument.documentElement, {
    attributes: true,
    attributeFilter: ["class", "style", "data-theme"],
  });
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", redraw);
  return () => {
    observer.disconnect();
    media.removeEventListener("change", redraw);
  };
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Could not load overlay image"));
    image.src = src;
  });
}

async function drawOverlay(
  ctx: CanvasRenderingContext2D,
  overlay: HTMLElement,
  code: HTMLElement,
  pixels: number,
) {
  const box = code.getBoundingClientRect();
  if (!box.width) return;
  const scale = pixels / box.width;
  const rect = overlay.getBoundingClientRect();
  const style = getComputedStyle(overlay);
  const x = (rect.left - box.left) * scale;
  const y = (rect.top - box.top) * scale;
  const background = toRgb(style.backgroundColor);
  if (!background.endsWith(", 0.000)")) {
    ctx.fillStyle = background;
    ctx.fill(
      new Path2D(
        roundedRect(x, y, rect.width * scale, rect.height * scale, (parseFloat(style.borderTopLeftRadius) || 0) * scale),
      ),
    );
  }

  const media = overlay.querySelector<HTMLImageElement | SVGSVGElement>("img, svg");
  if (!media) return;
  const area = media.getBoundingClientRect();
  let src: string;
  if (media instanceof HTMLImageElement) {
    src = media.currentSrc || media.src;
  } else {
    const clone = media.cloneNode(true) as SVGSVGElement;
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("width", String(area.width));
    clone.setAttribute("height", String(area.height));
    clone.setAttribute("color", toRgb(getComputedStyle(media).color));
    src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(clone))}`;
  }
  const image = await loadImage(src);
  ctx.drawImage(
    image,
    (area.left - box.left) * scale,
    (area.top - box.top) * scale,
    area.width * scale,
    area.height * scale,
  );
}

const mime: Record<QRCodeImageFormat, string> = {
  png: "image/png",
  jpeg: "image/jpeg",
  webp: "image/webp",
};

const qrCode = definePrimitive({
  name: "qr-code",
  options: {
    value: "string",
    level: "string",
    size: "number",
    margin: "number",
    shape: "string",
    boostLevel: "boolean",
    foreground: "string",
    background: "string",
    overlaySize: "number",
    excavate: "boolean",
    timeout: "number",
    onCopy: "callback",
    onDownload: "callback",
    onError: "callback",
  },
  state: (options: QRCodeOptions): QRCodeState => ({
    ...fromOptions(options),
    ready: false,
    copied: null,
  }),
  sync: (options) => fromOptions(options),
  api: (context) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    context.onDestroy(() => clearTimeout(timer));

    const codeElement = () =>
      elements(context, "canvas")[0]?.el ??
      elements(context, "svg")[0]?.el ??
      elements(context, "image")[0]?.el ??
      elements(context, "root")[0]?.el;

    const colors = () => {
      const el = codeElement();
      return el ? readColors(el) : { foreground: "#000", background: "#fff" };
    };

    const fail = (cause: unknown) => {
      const error = cause instanceof Error ? cause : new Error("QR code export failed");
      announce(error.message, { priority: "assertive" });
      context.options().onError?.(error);
      return error;
    };

    const toCanvas = async (size?: number) => {
      const state = context.store.get();
      if (state.error) throw new Error(state.error);
      const pixels = Math.round(size ?? state.size * 2);
      const canvas = document.createElement("canvas");
      const ctx = paint(canvas, state, colors(), pixels);
      const overlay = elements(context, "overlay")[0]?.el;
      const code = codeElement();
      if (ctx && overlay && code) {
        try {
          await drawOverlay(ctx, overlay, code, pixels);
        } catch (cause) {
          fail(cause);
        }
      }
      return canvas;
    };

    const toSVG = (size?: number) => {
      const state = context.store.get();
      if (state.error) throw new Error(state.error);
      return svgMarkup(state, colors(), Math.round(size ?? state.size));
    };

    const toBlob = async ({ format = "png", size, quality }: QRCodeExportOptions = {}) => {
      if (format === "svg") return new Blob([toSVG(size)], { type: "image/svg+xml" });
      const canvas = await toCanvas(size);
      return new Promise<Blob>((resolve, reject) =>
        canvas.toBlob(
          (blob) => (blob ? resolve(blob) : reject(new Error("Could not create image"))),
          mime[format],
          quality,
        ),
      );
    };

    const flag = (format: QRCodeCopyFormat) => {
      context.store.set({ copied: format });
      clearTimeout(timer);
      const timeout = context.options().timeout ?? 2000;
      if (timeout > 0) timer = setTimeout(() => context.store.set({ copied: null }), timeout);
    };

    return {
      toCanvas,
      toSVG,
      toBlob,
      async toDataURL(options: QRCodeExportOptions = {}) {
        if (options.format === "svg") {
          return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(toSVG(options.size))}`;
        }
        const canvas = await toCanvas(options.size);
        return canvas.toDataURL(mime[options.format ?? "png"], options.quality);
      },
      async download(options: QRCodeExportOptions = {}) {
        const format = options.format ?? "png";
        const filename = options.filename ?? `qr-code.${format === "jpeg" ? "jpg" : format}`;
        try {
          const blob = await toBlob({ ...options, format });
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = filename;
          link.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          announce(`Downloaded ${filename}`);
          context.options().onDownload?.(filename);
          return true;
        } catch (cause) {
          fail(cause);
          return false;
        }
      },
      async copy(format: QRCodeCopyFormat = "image") {
        try {
          const clipboard = globalThis.navigator?.clipboard;
          if (!clipboard) throw new Error("Clipboard is unavailable in this browser");
          if (format === "text") {
            await clipboard.writeText(context.store.get().value);
          } else {
            if (typeof ClipboardItem === "undefined" || !clipboard.write) {
              throw new Error("Copying images is not supported in this browser");
            }
            await clipboard.write([new ClipboardItem({ "image/png": toBlob({ format: "png" }) })]);
          }
          flag(format);
          announce(format === "text" ? "Link copied to clipboard" : "QR code copied to clipboard");
          context.options().onCopy?.(format);
          return true;
        } catch (cause) {
          fail(cause);
          return false;
        }
      },
      markReady() {
        if (!context.store.get().ready) context.store.set({ ready: true });
      },
    };
  },
  slots: (slot) => ({
    root: slot({
      attrs: (state) => ({
        "data-level": state.level,
        "data-shape": state.shape,
        "data-error": state.error ? "" : undefined,
        style: css({
          "--qr-code-size": `${state.size}px`,
          "--qr-code-overlay-size": `${state.overlaySize * 100}%`,
          "--qr-code-foreground": state.foreground,
          "--qr-code-background": state.background,
        }),
      }),
      bind: (el) => prepareAnnouncements(el.ownerDocument),
    }),
    frame: slot({
      attrs: (state) => ({
        "data-ready": state.ready ? "" : undefined,
        "data-error": state.error ? "" : undefined,
      }),
    }),
    canvas: slot({
      role: "img",
      attrs: (state) => ({
        "aria-label": state.error ? "QR code unavailable" : `QR code for ${state.value}`,
        "data-ready": state.ready ? "" : undefined,
      }),
      bind: (el, part) => {
        const canvas = el as HTMLCanvasElement;
        const draw = () => {
          const state = part.store.get();
          const ratio = Math.min(3, window.devicePixelRatio || 1);
          paint(canvas, state, readColors(canvas), Math.round(state.size * ratio));
          part.api.markReady();
        };
        draw();
        const stop = part.store.subscribe(draw);
        const unwatch = watchTheme(el, draw);
        return () => {
          stop();
          unwatch();
        };
      },
    }),
    svg: slot<{}, { count: number; path: string; shape: QRCodeShape; error: string | null }>({
      role: "img",
      state: (state) => ({
        count: state.count,
        path: state.path,
        shape: state.shape,
        error: state.error,
      }),
      attrs: (state) => ({
        "aria-label": state.error ? "QR code unavailable" : `QR code for ${state.value}`,
        viewBox: `0 0 ${state.count || 1} ${state.count || 1}`,
        width: String(state.size),
        height: String(state.size),
      }),
      bind: (_el, part) => part.api.markReady(),
    }),
    image: slot({
      role: "img",
      attrs: (state) => ({
        alt: state.error ? "QR code unavailable" : `QR code for ${state.value}`,
        width: String(state.size),
        height: String(state.size),
        "data-ready": state.ready ? "" : undefined,
      }),
      bind: (el, part) => {
        const image = el as HTMLImageElement;
        const draw = () => {
          const state = part.store.get();
          if (state.error) {
            image.removeAttribute("src");
            return;
          }
          const markup = svgMarkup(state, readColors(image), state.size);
          image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
          part.api.markReady();
        };
        draw();
        const stop = part.store.subscribe(draw);
        const unwatch = watchTheme(el, draw);
        return () => {
          stop();
          unwatch();
          image.removeAttribute("src");
        };
      },
    }),
    overlay: slot({
      attrs: (state) => ({ "data-excavate": state.excavate ? "" : undefined }),
    }),
    skeleton: slot({
      present: (state) => !state.ready,
      attrs: () => ({ "aria-hidden": "true" }),
    }),
    download: slot<{
      value?: string;
      format?: QRCodeFormat;
      filename?: string;
      resolution?: number;
    }>({
      props: { value: "string", format: "string", filename: "string", resolution: "number" },
      attrs: (state) => ({
        type: "button",
        "aria-disabled": state.error ? "true" : undefined,
      }),
      press: ({ api, store, props }) => {
        if (store.get().error) return;
        void api.download({
          format: props.format,
          filename: props.filename,
          size: props.resolution,
        });
      },
    }),
    copy: slot<{ value?: string; format?: QRCodeCopyFormat }, { copied: boolean }>({
      props: { value: "string", format: "string" },
      state: (state, part) => ({ copied: state.copied === (part.props.format ?? "image") }),
      attrs: (state, part) => ({
        type: "button",
        "aria-disabled": state.error ? "true" : undefined,
        "data-copied": state.copied === (part.props.format ?? "image") ? "" : undefined,
      }),
      press: ({ api, store, props }) => {
        if (store.get().error) return;
        void api.copy(props.format ?? "image");
      },
    }),
  }),
  agent: { actions: ["download", "copy"] },
});

const Parts = createParts(qrCode, {
  root: "div",
  frame: "div",
  canvas: "canvas",
  svg: "svg",
  image: "img",
  overlay: "div",
  skeleton: "div",
  download: "button",
  copy: "button",
});

type PartClassName<T> = Omit<
  React.ComponentProps<T extends React.ElementType ? T : never>,
  "className" | "children"
> & {
  className?: string;
  children?: React.ReactNode;
};

type ButtonStyleProps = Pick<React.ComponentProps<typeof Button>, "variant" | "size">;

function QRCode({ className, ...props }: PartClassName<typeof Parts.Root>) {
  return (
    <Parts.Root
      className={cn(
        "flex w-fit max-w-full flex-col items-center gap-4 [--qr-code-background:var(--background)] [--qr-code-foreground:var(--foreground)]",
        className,
      )}
      {...props}
    />
  );
}

const frameClass =
  "relative aspect-square w-(--qr-code-size) max-w-full overflow-hidden rounded-md data-error:border data-error:border-dashed";

const codeClass = "block size-full";

function QRCodeFrame({ className, children }: { className?: string; children?: React.ReactNode }) {
  return <Parts.Frame className={cn(frameClass, className)}>{children}</Parts.Frame>;
}

function QRCodeCanvas({
  className,
  frameClassName,
  children,
  ...props
}: PartClassName<typeof Parts.Canvas> & { frameClassName?: string }) {
  return (
    <QRCodeFrame className={frameClassName}>
      <Parts.Canvas className={cn(codeClass, className)} {...props} />
      {children}
    </QRCodeFrame>
  );
}

function QRCodeSvg({
  className,
  frameClassName,
  children,
  ...props
}: PartClassName<typeof Parts.Svg> & { frameClassName?: string }) {
  return (
    <QRCodeFrame className={frameClassName}>
      <Parts.Svg className={cn(codeClass, className)} {...props}>
        {({ count, path, shape, error }) =>
          error ? null : (
            <>
              <rect width={count} height={count} className="fill-(--qr-code-background)" />
              <path
                d={path}
                fillRule="evenodd"
                shapeRendering={shape === "square" ? "crispEdges" : "geometricPrecision"}
                className="fill-(--qr-code-foreground)"
              />
            </>
          )
        }
      </Parts.Svg>
      {children}
    </QRCodeFrame>
  );
}

function QRCodeImage({
  className,
  frameClassName,
  children,
  ...props
}: PartClassName<typeof Parts.Image> & { frameClassName?: string }) {
  return (
    <QRCodeFrame className={frameClassName}>
      <Parts.Image className={cn(codeClass, "not-data-ready:invisible", className)} {...props} />
      {children}
    </QRCodeFrame>
  );
}

function QRCodeOverlay({ className, ...props }: PartClassName<typeof Parts.Overlay>) {
  return (
    <Parts.Overlay
      className={cn(
        "bg-background text-foreground absolute top-1/2 left-1/2 flex size-(--qr-code-overlay-size) -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-md p-1 [&_img]:size-full [&_img]:object-contain [&_svg:not([class*='size-'])]:size-3/4",
        className,
      )}
      {...props}
    />
  );
}

function QRCodeSkeleton({ className, ...props }: PartClassName<typeof Parts.Skeleton>) {
  return (
    <Parts.Skeleton
      render={<Skeleton />}
      className={cn("absolute inset-0 rounded-md", className)}
      {...props}
    />
  );
}

function QRCodeDownload({
  className,
  variant = "outline",
  size = "default",
  value,
  ...props
}: PartClassName<typeof Parts.Download> & ButtonStyleProps) {
  const id = React.useId();
  return (
    <Parts.Download
      value={value ?? id}
      render={<Button variant={variant} size={size} />}
      className={cn("aria-disabled:pointer-events-none aria-disabled:opacity-50", className)}
      {...props}
    />
  );
}

function QRCodeCopy({
  className,
  variant = "outline",
  size = "default",
  value,
  children,
  ...props
}: Omit<PartClassName<typeof Parts.Copy>, "children"> &
  ButtonStyleProps & {
    children?: React.ReactNode | ((state: { copied: boolean }) => React.ReactNode);
  }) {
  const id = React.useId();
  return (
    <Parts.Copy
      value={value ?? id}
      render={<Button variant={variant} size={size} />}
      className={cn("aria-disabled:pointer-events-none aria-disabled:opacity-50", className)}
      {...props}
    >
      {(state) => (typeof children === "function" ? children(state) : children)}
    </Parts.Copy>
  );
}

export {
  QRCode,
  QRCodeCanvas,
  QRCodeCopy,
  QRCodeDownload,
  QRCodeImage,
  QRCodeOverlay,
  QRCodeSkeleton,
  QRCodeSvg,
  qrCode,
};
export type {
  QRCodeCopyFormat,
  QRCodeExportOptions,
  QRCodeFormat,
  QRCodeLevel,
  QRCodeOptions,
  QRCodeShape,
};
