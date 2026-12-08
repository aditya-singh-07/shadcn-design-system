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
import { CookieIcon, XIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

type CookieConsentValue = {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  functional: boolean;
};

type CookieCategoryId = keyof CookieConsentValue;

type CookieCategory = {
  id: CookieCategoryId;
  title: string;
  description: string;
  required?: boolean;
};

const defaultCookieCategories: CookieCategory[] = [
  {
    id: "necessary",
    title: "Strictly necessary",
    description:
      "Keep the site secure and working, like signing in and remembering this choice.",
    required: true,
  },
  {
    id: "functional",
    title: "Functional",
    description:
      "Remember settings such as language, region and layout between visits.",
  },
  {
    id: "analytics",
    title: "Analytics",
    description:
      "Help us understand which pages are used so we can improve them.",
  },
  {
    id: "marketing",
    title: "Marketing",
    description:
      "Show more relevant offers here and on other sites you visit.",
  },
];

const rejectedConsent: CookieConsentValue = {
  necessary: true,
  analytics: false,
  marketing: false,
  functional: false,
};

const acceptedConsent: CookieConsentValue = {
  necessary: true,
  analytics: true,
  marketing: true,
  functional: true,
};

type CookieConsentContextValue = {
  consent: CookieConsentValue;
  decided: boolean;
  ready: boolean;
  inline: boolean;
  categories: CookieCategory[];
  acceptAll: () => void;
  rejectAll: () => void;
  save: (consent: CookieConsentValue) => void;
  reset: () => void;
  dialog: ReturnType<typeof createDialogController<undefined, string>>;
};

const CookieConsentContext =
  React.createContext<CookieConsentContextValue | null>(null);

function useCookieConsent() {
  const context = React.useContext(CookieConsentContext);
  if (!context) {
    throw new Error("useCookieConsent must be used within <CookieConsent>.");
  }
  return context;
}

function readStored(storageKey: string) {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CookieConsentValue>;
    return {
      necessary: true,
      analytics: parsed.analytics === true,
      marketing: parsed.marketing === true,
      functional: parsed.functional === true,
    } satisfies CookieConsentValue;
  } catch {
    return null;
  }
}

function CookieConsent({
  storageKey,
  categories = defaultCookieCategories,
  inline = false,
  onChange,
  children,
}: {
  storageKey?: string;
  categories?: CookieCategory[];
  inline?: boolean;
  onChange?: (consent: CookieConsentValue) => void;
  children: React.ReactNode;
}) {
  const [consent, setConsent] = React.useState(rejectedConsent);
  const [decided, setDecided] = React.useState(false);
  const [ready, setReady] = React.useState(false);
  const [dialog] = React.useState(() =>
    createDialogController<undefined, string>(),
  );

  const onChangeRef = React.useRef(onChange);
  onChangeRef.current = onChange;

  React.useEffect(() => {
    const stored = storageKey ? readStored(storageKey) : null;
    if (stored) {
      setConsent(stored);
      setDecided(true);
    }
    setReady(true);
  }, [storageKey]);

  const save = React.useCallback(
    (next: CookieConsentValue) => {
      setConsent(next);
      setDecided(true);
      if (storageKey) {
        try {
          window.localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {}
      }
      onChangeRef.current?.(next);
    },
    [storageKey],
  );

  const reset = React.useCallback(() => {
    setConsent(rejectedConsent);
    setDecided(false);
    if (storageKey) {
      try {
        window.localStorage.removeItem(storageKey);
      } catch {}
    }
  }, [storageKey]);

  const value = React.useMemo<CookieConsentContextValue>(
    () => ({
      consent,
      decided,
      ready,
      inline,
      categories,
      acceptAll: () => save(acceptedConsent),
      rejectAll: () => save(rejectedConsent),
      save,
      reset,
      dialog,
    }),
    [consent, decided, ready, inline, categories, save, reset, dialog],
  );

  return (
    <CookieConsentContext.Provider value={value}>
      <Dialog controller={dialog} modal={inline ? "trap-focus" : true}>
        {children}
      </Dialog>
    </CookieConsentContext.Provider>
  );
}

const bannerVariants = {
  bar: "inset-x-0 bottom-0 border-t px-4 py-3 sm:px-6",
  card: "bottom-4 left-4 w-[calc(100%-2rem)] max-w-sm rounded-xl border p-4 shadow-lg",
  pill: "bottom-4 left-1/2 w-max max-w-[calc(100%-2rem)] -translate-x-1/2 rounded-full border py-1.5 pr-1.5 pl-4 shadow-lg",
};

function CookieConsentBanner({
  variant = "bar",
  className,
  ...props
}: React.ComponentProps<"section"> & {
  variant?: keyof typeof bannerVariants;
}) {
  const { decided, ready, inline } = useCookieConsent();
  const open = ready && !decided;

  return (
    <section
      data-slot="cookie-consent-banner"
      data-variant={variant}
      data-open={open ? "" : undefined}
      aria-label="Cookie consent"
      className={cn(
        "z-40 bg-background text-sm text-foreground transition-[opacity,translate,display] duration-300 ease-out transition-discrete starting:translate-y-4 starting:opacity-0 motion-reduce:transition-none",
        inline ? "absolute" : "fixed",
        bannerVariants[variant],
        "not-data-open:hidden not-data-open:translate-y-4 not-data-open:opacity-0",
        className,
      )}
      {...props}
    />
  );
}

function CookieConsentAccept({
  children = "Accept all",
  onClick,
  ...props
}: React.ComponentProps<typeof Button>) {
  const { acceptAll } = useCookieConsent();
  return (
    <Button
      onClick={(event) => {
        onClick?.(event);
        acceptAll();
      }}
      {...props}
    >
      {children}
    </Button>
  );
}

function CookieConsentReject({
  children = "Reject all",
  onClick,
  ...props
}: React.ComponentProps<typeof Button>) {
  const { rejectAll } = useCookieConsent();
  return (
    <Button
      onClick={(event) => {
        onClick?.(event);
        rejectAll();
      }}
      {...props}
    >
      {children}
    </Button>
  );
}

function CookieConsentCustomize({
  children = "Customize",
  variant = "ghost",
  size,
  className,
}: Pick<
  React.ComponentProps<typeof Button>,
  "children" | "variant" | "size" | "className"
>) {
  return (
    <DialogTrigger
      render={<Button variant={variant} size={size} className={className} />}
    >
      {children}
    </DialogTrigger>
  );
}

function CookieConsentPreferences({
  className,
  onDone,
}: {
  className?: string;
  onDone?: () => void;
}) {
  const { consent, categories, save, acceptAll, rejectAll } =
    useCookieConsent();
  const [draft, setDraft] = React.useState(consent);
  const id = React.useId();

  React.useEffect(() => setDraft(consent), [consent]);

  const finish = (action: () => void) => {
    action();
    onDone?.();
  };

  return (
    <div
      data-slot="cookie-consent-preferences"
      className={cn("flex flex-col gap-4", className)}
    >
      <ul className="divide-y rounded-lg border">
        {categories.map((category) => {
          const switchId = `${id}-${category.id}`;
          return (
            <li key={category.id} className="flex items-start gap-4 p-3.5">
              <div className="grid flex-1 gap-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <Label htmlFor={switchId}>{category.title}</Label>
                  {category.required && (
                    <Badge variant="secondary">Always on</Badge>
                  )}
                </div>
                <p
                  id={`${switchId}-description`}
                  className="text-xs leading-relaxed text-muted-foreground"
                >
                  {category.description}
                </p>
              </div>
              <Switch
                id={switchId}
                aria-describedby={`${switchId}-description`}
                checked={category.required ? true : draft[category.id]}
                disabled={category.required}
                onCheckedChange={(checked) =>
                  setDraft((current) => ({
                    ...current,
                    [category.id]: checked,
                  }))
                }
                className="mt-0.5"
              />
            </li>
          );
        })}
      </ul>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" onClick={() => finish(rejectAll)}>
          Reject all
        </Button>
        <Button variant="outline" onClick={() => finish(acceptAll)}>
          Accept all
        </Button>
        <Button
          className="col-span-2"
          onClick={() => finish(() => save(draft))}
        >
          Save preferences
        </Button>
      </div>
    </div>
  );
}

function CookieConsentDialog({
  title = "Cookie preferences",
  description = "Choose which cookies you allow. You can change this at any time.",
  className,
}: {
  title?: React.ReactNode;
  description?: React.ReactNode;
  className?: string;
}) {
  const { inline, dialog } = useCookieConsent();

  return (
    <>
      <DialogBackdrop
        className={cn(
          "inset-0 z-50 bg-black/10 transition-opacity duration-300 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none supports-backdrop-filter:backdrop-blur-xs",
          inline ? "absolute rounded-[inherit]" : "fixed",
        )}
      />
      <DialogContent
        inline={inline}
        initialFocus="content"
        className={cn(
          "z-50 m-auto flex max-h-[calc(100%-2rem)] w-[calc(100%-2rem)] max-w-lg flex-col gap-4 overflow-y-auto rounded-xl border bg-background p-5 text-sm text-foreground shadow-xl outline-none",
          "transition-[opacity,translate,scale] duration-300 ease-out data-ending-style:translate-y-2 data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-ending-style:duration-200 data-starting-style:translate-y-2 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none",
          inline ? "absolute inset-0 h-fit" : "fixed inset-0 h-fit",
          className,
        )}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="grid gap-1">
            <DialogTitle className="text-base font-medium">{title}</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              {description}
            </DialogDescription>
          </div>
          <DialogClose
            aria-label="Close"
            render={<Button variant="ghost" size="icon-sm" />}
            className="-mt-1 -mr-1"
          >
            <XIcon />
          </DialogClose>
        </div>
        <CookieConsentPreferences onDone={() => dialog.close()} />
      </DialogContent>
    </>
  );
}

function CookieConsentModal({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const { decided, ready, inline } = useCookieConsent();

  return (
    <Dialog
      open={ready && !decided}
      modal={inline ? "trap-focus" : true}
      dismissible={false}
    >
      <DialogBackdrop
        className={cn(
          "inset-0 z-40 bg-black/10 transition-opacity duration-300 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none supports-backdrop-filter:backdrop-blur-xs",
          inline ? "absolute rounded-[inherit]" : "fixed",
        )}
      />
      <DialogContent
        inline={inline}
        initialFocus="content"
        className={cn(
          "inset-0 z-40 m-auto flex h-fit max-h-[calc(100%-2rem)] w-[calc(100%-2rem)] max-w-md flex-col gap-4 overflow-y-auto rounded-xl border bg-background p-5 text-sm text-foreground shadow-xl outline-none",
          "transition-[opacity,translate,scale] duration-300 ease-out data-ending-style:translate-y-2 data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-ending-style:duration-200 data-starting-style:translate-y-2 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none",
          inline ? "absolute" : "fixed",
          className,
        )}
      >
        {children}
      </DialogContent>
    </Dialog>
  );
}

function CookieConsentTrigger({
  className,
  children,
  "aria-label": ariaLabel = "Cookie preferences",
}: {
  className?: string;
  children?: React.ReactNode;
  "aria-label"?: string;
}) {
  const { decided, ready, inline } = useCookieConsent();
  const visible = ready && decided;

  return (
    <DialogTrigger
      aria-label={ariaLabel}
      data-visible={visible ? "" : undefined}
      render={<Button variant="outline" size="icon-lg" />}
      className={cn(
        "bottom-4 left-4 z-30 rounded-full bg-background shadow-md transition-[opacity,scale,display] duration-300 ease-out transition-discrete starting:scale-75 starting:opacity-0 motion-reduce:transition-none",
        inline ? "absolute" : "fixed",
        "not-data-visible:hidden not-data-visible:scale-75 not-data-visible:opacity-0",
        className,
      )}
    >
      {children ?? <CookieIcon />}
    </DialogTrigger>
  );
}

export {
  CookieConsent,
  CookieConsentAccept,
  CookieConsentBanner,
  CookieConsentCustomize,
  CookieConsentDialog,
  CookieConsentModal,
  CookieConsentPreferences,
  CookieConsentReject,
  CookieConsentTrigger,
  defaultCookieCategories,
  useCookieConsent,
  type CookieCategory,
  type CookieConsentValue,
};
