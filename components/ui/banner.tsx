"use client";

import * as React from "react";
import {
  Collapsible,
  CollapsiblePanel,
  createCollapsibleController,
} from "@ui-sdk/react/collapsible";
import { cva, type VariantProps } from "class-variance-authority";
import { XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const bannerVariants = cva(
  "group/banner flex w-full items-center gap-3 px-4 py-2.5 text-sm",
  {
    variants: {
      variant: {
        default: "border-b bg-background text-foreground",
        muted: "bg-muted text-foreground",
        inverted: "bg-primary text-primary-foreground",
        outline: "border bg-background text-foreground",
        info: "bg-info/10 text-foreground",
        success: "bg-success/10 text-foreground",
        warning: "bg-warning/15 text-foreground",
        destructive: "bg-destructive/10 text-destructive",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

type BannerContextValue = {
  dismiss: () => void;
};

const BannerContext = React.createContext<BannerContextValue | null>(null);

function useBanner() {
  const context = React.useContext(BannerContext);
  if (!context) {
    throw new Error("Banner parts must be used within <Banner>.");
  }
  return context;
}

const storageEvent = "banner-storage";

function subscribeToStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(storageEvent, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(storageEvent, callback);
  };
}

function readDismissed(storageKey: string) {
  try {
    return window.localStorage.getItem(storageKey) === "dismissed";
  } catch {
    return false;
  }
}

function writeDismissed(storageKey: string, dismissed: boolean) {
  try {
    if (dismissed) window.localStorage.setItem(storageKey, "dismissed");
    else window.localStorage.removeItem(storageKey);
  } catch {
    return;
  }
  window.dispatchEvent(new Event(storageEvent));
}

function useStoredOpen(storageKey: string | undefined) {
  return React.useSyncExternalStore(
    subscribeToStorage,
    () => (storageKey ? !readDismissed(storageKey) : true),
    () => !storageKey,
  );
}

function useBannerDismissed(storageKey: string) {
  const dismissed = React.useSyncExternalStore(
    subscribeToStorage,
    () => readDismissed(storageKey),
    () => false,
  );
  return {
    dismissed,
    reset: () => writeDismissed(storageKey, false),
  };
}

function Banner({
  variant = "default",
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  storageKey,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"div">, "onChange"> &
  VariantProps<typeof bannerVariants> & {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    storageKey?: string;
  }) {
  const [controller] = React.useState(createCollapsibleController);
  const [localOpen, setLocalOpen] = React.useState(defaultOpen);
  const storedOpen = useStoredOpen(storageKey);
  const open = openProp ?? (storageKey ? storedOpen : localOpen);

  const setOpen = (next: boolean) => {
    if (storageKey) writeDismissed(storageKey, !next);
    if (openProp === undefined) setLocalOpen(next);
    onOpenChange?.(next);
  };

  return (
    <BannerContext.Provider value={{ dismiss: () => controller.close() }}>
      <Collapsible
        controller={controller}
        open={open}
        onOpenChange={setOpen}
        className="w-full"
      >
        <CollapsiblePanel className="h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-300 ease-out data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0 motion-reduce:transition-none">
          <div
            data-slot="banner"
            data-variant={variant}
            className={cn(bannerVariants({ variant }), className)}
            {...props}
          >
            {children}
          </div>
        </CollapsiblePanel>
      </Collapsible>
    </BannerContext.Provider>
  );
}

function BannerIcon({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      aria-hidden
      data-slot="banner-icon"
      className={cn(
        "text-muted-foreground flex shrink-0 items-center [&_svg]:size-4",
        "group-data-[variant=inverted]/banner:text-primary-foreground",
        "group-data-[variant=info]/banner:text-info group-data-[variant=success]/banner:text-success group-data-[variant=warning]/banner:text-warning group-data-[variant=destructive]/banner:text-destructive",
        className,
      )}
      {...props}
    />
  );
}

function BannerContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="banner-content"
      className={cn(
        "flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-0.5",
        className,
      )}
      {...props}
    />
  );
}

function BannerTitle({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="banner-title"
      className={cn("font-medium", className)}
      {...props}
    />
  );
}

function BannerDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="banner-description"
      className={cn(
        "text-muted-foreground",
        "group-data-[variant=inverted]/banner:text-primary-foreground/70 group-data-[variant=destructive]/banner:text-destructive/80",
        className,
      )}
      {...props}
    />
  );
}

function BannerClose({
  className,
  children,
  onClick,
  ...props
}: React.ComponentProps<typeof Button>) {
  const { dismiss } = useBanner();

  return (
    <Button
      type="button"
      variant="ghost"
      size={children ? "sm" : "icon-sm"}
      aria-label={children ? undefined : "Dismiss announcement"}
      data-slot="banner-close"
      className={cn(
        "shrink-0",
        !children &&
          "-my-1 text-current opacity-70 hover:bg-current/10 hover:text-current hover:opacity-100 dark:hover:bg-current/10",
        className,
      )}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) dismiss();
      }}
      {...props}
    >
      {children ?? <XIcon />}
    </Button>
  );
}

export {
  Banner,
  BannerClose,
  BannerContent,
  BannerDescription,
  BannerIcon,
  BannerTitle,
  bannerVariants,
  useBanner,
  useBannerDismissed,
};
