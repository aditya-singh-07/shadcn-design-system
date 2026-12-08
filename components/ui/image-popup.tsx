"use client";

import * as React from "react";
import {
  createDialogController,
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@ui-sdk/react/dialog";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
  createCarouselController,
} from "@ui-sdk/react/carousel";
import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ImagePopupImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: React.ReactNode;
};

type DialogController = ReturnType<
  typeof createDialogController<undefined, string>
>;

type ImagePopupContextValue = {
  images: ImagePopupImage[];
  index: number;
  setIndex: (index: number) => void;
  triggers: React.RefObject<Map<number, HTMLElement>>;
  frames: React.RefObject<Map<number, HTMLElement>>;
  dialog: DialogController;
  carousel: ReturnType<typeof createCarouselController>;
};

const ImagePopupContext = React.createContext<ImagePopupContextValue | null>(
  null,
);

function useImagePopup() {
  const context = React.useContext(ImagePopupContext);
  if (!context) {
    throw new Error("ImagePopup parts must be used within <ImagePopup>.");
  }
  return context;
}

function setZoomFrom(frame: HTMLElement, trigger: HTMLElement | undefined) {
  const viewport = frame.closest<HTMLElement>("[data-slot=carousel-viewport]");
  const box = viewport?.getBoundingClientRect();
  const left = (box?.left ?? 0) + frame.offsetLeft;
  const top = (box?.top ?? 0) + frame.offsetTop;
  const width = frame.offsetWidth;
  const height = frame.offsetHeight;
  const target = trigger?.getBoundingClientRect();
  const visible =
    target &&
    target.width > 0 &&
    target.bottom > 0 &&
    target.right > 0 &&
    target.top < window.innerHeight &&
    target.left < window.innerWidth;

  let x: number;
  let y: number;
  let scale: number;
  let insetX = 0;
  let insetY = 0;
  let radius = 0;

  if (visible && trigger) {
    scale = Math.max(target.width / width, target.height / height);
    x = target.left + target.width / 2 - (width * scale) / 2 - left;
    y = target.top + target.height / 2 - (height * scale) / 2 - top;
    insetX = (width - target.width / scale) / 2;
    insetY = (height - target.height / scale) / 2;
    radius =
      parseFloat(getComputedStyle(trigger).borderTopLeftRadius) / scale || 0;
  } else {
    scale = 0.92;
    x = (width * (1 - scale)) / 2;
    y = (height * (1 - scale)) / 2;
  }

  frame.style.setProperty("--zoom-x", `${x}px`);
  frame.style.setProperty("--zoom-y", `${y}px`);
  frame.style.setProperty("--zoom-scale", `${scale}`);
  frame.style.setProperty("--zoom-inset-x", `${insetX}px`);
  frame.style.setProperty("--zoom-inset-y", `${insetY}px`);
  frame.style.setProperty("--zoom-radius", `${radius}px`);
  frame.style.setProperty("--zoom-opacity", visible ? "1" : "0");
}

function ImagePopup({
  images,
  children,
}: {
  images: ImagePopupImage[];
  children: React.ReactNode;
}) {
  const [index, setIndex] = React.useState(0);
  const triggers = React.useRef(new Map<number, HTMLElement>());
  const frames = React.useRef(new Map<number, HTMLElement>());
  const [dialog] = React.useState(() => createDialogController<undefined, string>());
  const [carousel] = React.useState(() => createCarouselController());

  const indexRef = React.useRef(index);
  indexRef.current = index;

  return (
    <ImagePopupContext.Provider
      value={{ images, index, setIndex, triggers, frames, dialog, carousel }}
    >
      <Dialog
        controller={dialog}
        onOpenChange={(open) => {
          if (open) return;
          const frame = frames.current.get(indexRef.current);
          if (frame) setZoomFrom(frame, triggers.current.get(indexRef.current));
        }}
      >
        {children}
      </Dialog>
    </ImagePopupContext.Provider>
  );
}

function ImagePopupTrigger({
  index = 0,
  className,
  imageClassName,
  children,
  ...props
}: Omit<React.ComponentProps<typeof DialogTrigger>, "className"> & {
  index?: number;
  className?: string;
  imageClassName?: string;
}) {
  const { images, setIndex, triggers, dialog } = useImagePopup();
  const image = images[index];

  return (
    <DialogTrigger
      controller={dialog}
      ref={(node: HTMLElement | null) => {
        if (node) triggers.current.set(index, node);
        else triggers.current.delete(index);
      }}
      aria-label={`View ${image?.alt ?? "image"}`}
      onClick={() => setIndex(index)}
      className={cn(
        "group/trigger relative block overflow-hidden rounded-lg bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring/50 cursor-zoom-in",
        className,
      )}
      {...props}
    >
      {children ??
        (image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image.src}
            alt=""
            width={image.width}
            height={image.height}
            draggable={false}
            className={cn(
              "size-full object-cover transition-opacity duration-300 group-hover/trigger:opacity-85 motion-reduce:transition-none",
              imageClassName,
            )}
          />
        ))}
    </DialogTrigger>
  );
}

function ImagePopupSlide({
  image,
  index,
}: {
  image: ImagePopupImage;
  index: number;
}) {
  const { frames, dialog } = useImagePopup();

  return (
    <CarouselItem
      className="relative flex h-full basis-full items-center justify-center px-4 pt-16 pb-20 [container-type:size] sm:px-20 sm:py-16"
      onClick={(event) => {
        if (event.target === event.currentTarget) dialog.close();
      }}
    >
      <div
        ref={(node) => {
          if (node) frames.current.set(index, node);
          else frames.current.delete(index);
        }}
        style={
          { "--ratio": `${image.width} / ${image.height}` } as React.CSSProperties
        }
        className={cn(
          "aspect-(--ratio) w-[min(100cqw,calc(100cqh*var(--ratio)))] origin-top-left overflow-hidden rounded-xl bg-muted shadow-2xl [clip-path:inset(0_round_0)]",
          "transition-[translate,scale,clip-path,opacity] duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
          // data-closed outlives data-ending-style by a few frames before unmount, so the frame holds the thumbnail pose.
          "group-data-closed/popup:duration-300",
          "group-data-starting-style/popup:translate-x-(--zoom-x) group-data-starting-style/popup:translate-y-(--zoom-y) group-data-starting-style/popup:scale-(--zoom-scale) group-data-starting-style/popup:opacity-(--zoom-opacity) group-data-starting-style/popup:[clip-path:inset(var(--zoom-inset-y)_var(--zoom-inset-x)_round_var(--zoom-radius))]",
          "group-data-closed/popup:translate-x-(--zoom-x) group-data-closed/popup:translate-y-(--zoom-y) group-data-closed/popup:scale-(--zoom-scale) group-data-closed/popup:opacity-(--zoom-opacity) group-data-closed/popup:[clip-path:inset(var(--zoom-inset-y)_var(--zoom-inset-x)_round_var(--zoom-radius))]",
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          draggable={false}
          className="size-full object-cover select-none"
        />
      </div>
    </CarouselItem>
  );
}

function ImagePopupStage() {
  const { images, index, setIndex, triggers, frames, carousel } =
    useImagePopup();

  React.useLayoutEffect(() => {
    const frame = frames.current.get(index);
    if (frame) setZoomFrom(frame, triggers.current.get(index));
    // Only the opening frame needs measuring; later moves come from the carousel.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Carousel
      aria-label="Image gallery"
      controller={carousel}
      page={index + 1}
      onPageChange={(page) => setIndex(page - 1)}
      className="size-full"
    >
      <CarouselViewport className="size-full outline-none [scrollbar-width:none]">
        <CarouselContent className="h-full">
          {images.map((image, i) => (
            <ImagePopupSlide key={image.src} image={image} index={i} />
          ))}
        </CarouselContent>
      </CarouselViewport>
      {images.length > 1 && (
        <>
          <CarouselPrevious
            aria-label="Previous image"
            render={<Button variant="secondary" size="icon-lg" />}
            className={cn(
              "absolute bottom-5 left-4 rounded-full shadow-sm transition-[opacity,translate] sm:top-1/2 sm:bottom-auto sm:left-6 sm:-translate-y-1/2",
              "data-disabled:pointer-events-none data-disabled:opacity-40",
              "group-data-starting-style/popup:opacity-0 group-data-closed/popup:opacity-0",
            )}
          >
            <ChevronLeftIcon className="rtl:rotate-180" />
          </CarouselPrevious>
          <CarouselNext
            aria-label="Next image"
            render={<Button variant="secondary" size="icon-lg" />}
            className={cn(
              "absolute right-4 bottom-5 rounded-full shadow-sm transition-[opacity,translate] sm:top-1/2 sm:right-6 sm:bottom-auto sm:-translate-y-1/2",
              "data-disabled:pointer-events-none data-disabled:opacity-40",
              "group-data-starting-style/popup:opacity-0 group-data-closed/popup:opacity-0",
            )}
          >
            <ChevronRightIcon className="rtl:rotate-180" />
          </CarouselNext>
        </>
      )}
    </Carousel>
  );
}

function ImagePopupContent({ className }: { className?: string }) {
  const { images, index, carousel } = useImagePopup();
  const image = images[index];
  const chrome =
    "transition-opacity duration-300 group-data-starting-style/popup:opacity-0 group-data-closed/popup:opacity-0";

  return (
    <>
      <DialogBackdrop className="fixed inset-0 m-0 bg-background/70 backdrop-blur-xl transition-[opacity,backdrop-filter] duration-400 data-closed:opacity-0 data-closed:backdrop-blur-none data-starting-style:opacity-0 data-starting-style:backdrop-blur-none motion-reduce:transition-none" />
      <DialogContent
        initialFocus="[data-slot=carousel-viewport]"
        onKeyDown={(event) => {
          if (event.defaultPrevented) return;
          const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
          if (event.key === "ArrowRight") {
            event.preventDefault();
            if (rtl) carousel.previous();
            else carousel.next();
          } else if (event.key === "ArrowLeft") {
            event.preventDefault();
            if (rtl) carousel.next();
            else carousel.previous();
          }
        }}
        className={cn(
          "group/popup fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden bg-transparent p-0 text-foreground outline-none",
          className,
        )}
      >
        <DialogTitle className="sr-only">{image?.alt}</DialogTitle>
        <DialogDescription className="sr-only">
          Use the arrow keys or swipe to browse the gallery.
        </DialogDescription>
        <ImagePopupStage />
        <div
          className={cn(
            "pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between gap-4 p-4 sm:px-6",
            chrome,
          )}
        >
          {images.length > 1 ? (
            <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground tabular-nums shadow-sm">
              {index + 1} / {images.length}
            </span>
          ) : (
            <span />
          )}
          <DialogClose
            aria-label="Close"
            render={<Button variant="secondary" size="icon-lg" />}
            className="pointer-events-auto rounded-full shadow-sm"
          >
            <XIcon />
          </DialogClose>
        </div>
        {image?.caption && (
          <div
            className={cn(
              "pointer-events-none absolute inset-x-16 bottom-5 flex min-h-9 items-center justify-center text-center text-sm text-muted-foreground sm:inset-x-24 sm:bottom-6",
              chrome,
            )}
          >
            <p className="line-clamp-2 text-balance">{image.caption}</p>
          </div>
        )}
      </DialogContent>
    </>
  );
}

export {
  ImagePopup,
  ImagePopupContent,
  ImagePopupTrigger,
  useImagePopup,
  type ImagePopupImage,
};
