"use client";

import * as React from "react";
import {
  announce,
  createChange,
  createController,
  definePrimitive,
  elements,
  isRTL,
  prepareAnnouncements,
  type ChangeDetails,
  type OptionsOf,
} from "@ui-sdk/core";
import { usePart, usePrimitive, type PartProps, type PrimitiveHandle } from "@ui-sdk/react/primitive";
import {
  Menu,
  MenuContent,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@ui-sdk/react/menu";
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
} from "@ui-sdk/react/slider";
import { Toggle } from "@ui-sdk/react/toggle";
import { Tooltip, TooltipContent, TooltipShortcut, TooltipTrigger } from "@ui-sdk/react/tooltip";
import {
  CaptionsIcon,
  CheckIcon,
  ChevronRightIcon,
  FastForwardIcon,
  GaugeIcon,
  Loader2Icon,
  MaximizeIcon,
  MinimizeIcon,
  PauseIcon,
  PictureInPicture2Icon,
  PlayIcon,
  RefreshCwIcon,
  RewindIcon,
  RotateCcwIcon,
  RotateCwIcon,
  SettingsIcon,
  TriangleAlertIcon,
  Volume1Icon,
  Volume2Icon,
  VolumeXIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { cn } from "@/lib/utils";

type VideoPlayerReason =
  | "press"
  | "shortcut"
  | "item-press"
  | "drag"
  | "track-press"
  | "step-key"
  | "imperative";

type VideoPlayerChangeOptions = { reason?: VideoPlayerReason; event?: Event };

type VideoPlayerTrack = { label: string; language: string };

type VideoPlayerFeedback = {
  kind: "play" | "pause" | "forward" | "backward" | "volume" | "mute" | "captions" | "speed";
  text: string;
  nonce: number;
};

type VideoPlayerController = {
  play: (options?: VideoPlayerChangeOptions) => void;
  pause: (options?: VideoPlayerChangeOptions) => void;
  toggle: (options?: VideoPlayerChangeOptions) => void;
  seek: (time: number, options?: VideoPlayerChangeOptions) => void;
  seekBy: (delta: number, options?: VideoPlayerChangeOptions) => void;
  setVolume: (volume: number, options?: VideoPlayerChangeOptions) => void;
  setMuted: (muted: boolean, options?: VideoPlayerChangeOptions) => void;
  toggleMuted: (options?: VideoPlayerChangeOptions) => void;
  setPlaybackRate: (rate: number, options?: VideoPlayerChangeOptions) => void;
  setCaptions: (captions: boolean, options?: VideoPlayerChangeOptions) => void;
  toggleCaptions: (options?: VideoPlayerChangeOptions) => void;
  setTrack: (track: number, options?: VideoPlayerChangeOptions) => void;
  toggleFullscreen: () => Promise<void>;
  togglePictureInPicture: () => Promise<void>;
  getCurrentTime: () => number;
  getDuration: () => number;
  isPaused: () => boolean;
};

type VideoPlayerOptions = {
  label?: string;
  volume?: number;
  defaultVolume?: number;
  onVolumeChange?: (volume: number, details: ChangeDetails<VideoPlayerReason>) => void;
  muted?: boolean;
  defaultMuted?: boolean;
  onMutedChange?: (muted: boolean, details: ChangeDetails<VideoPlayerReason>) => void;
  playbackRate?: number;
  defaultPlaybackRate?: number;
  onPlaybackRateChange?: (rate: number, details: ChangeDetails<VideoPlayerReason>) => void;
  captions?: boolean;
  defaultCaptions?: boolean;
  onCaptionsChange?: (captions: boolean, details: ChangeDetails<VideoPlayerReason>) => void;
  onPlayingChange?: (playing: boolean) => void;
  onTimeUpdate?: (time: number, duration: number) => void;
  onEnded?: () => void;
  autoHide?: number;
  seekStep?: number;
  keyboard?: boolean;
  controller?: VideoPlayerController;
};

type VideoPlayerState = {
  label: string;
  paused: boolean;
  started: boolean;
  ended: boolean;
  waiting: boolean;
  currentTime: number;
  duration: number;
  buffered: number;
  volume: number;
  muted: boolean;
  playbackRate: number;
  captions: boolean;
  track: number;
  tracks: VideoPlayerTrack[];
  cue: string;
  fullscreen: boolean;
  pip: boolean;
  canFullscreen: boolean;
  canPip: boolean;
  idle: boolean;
  held: boolean;
  error: string | null;
  feedback: VideoPlayerFeedback | null;
  keyboard: boolean;
};

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];

const ERRORS: Record<number, string> = {
  1: "Playback was stopped before the video loaded.",
  2: "A network error stopped the video from loading.",
  3: "The video could not be decoded.",
  4: "This video format or source is not supported.",
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function formatTime(seconds: number, guide = seconds) {
  const total = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, "0");
  if (h > 0 || guide >= 3600) return `${h}:${String(m).padStart(2, "0")}:${s}`;
  return `${m}:${s}`;
}

function speakTime(seconds: number) {
  const total = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const parts = [
    h ? `${h} ${h === 1 ? "hour" : "hours"}` : "",
    m ? `${m} ${m === 1 ? "minute" : "minutes"}` : "",
    s || (!h && !m) ? `${s} ${s === 1 ? "second" : "seconds"}` : "",
  ];
  return parts.filter(Boolean).join(" ");
}

function formatRate(rate: number) {
  return rate === 1 ? "Normal" : `${rate}x`;
}

function cueText(track: TextTrack | undefined) {
  const cues = track?.activeCues;
  if (!cues) return "";
  return Array.from(cues)
    .map((cue) => ((cue as VTTCue).text ?? "").replace(/<[^>]+>/g, ""))
    .join("\n")
    .trim();
}

function captionTracks(video: HTMLVideoElement) {
  return Array.from(video.textTracks).filter(
    (track) => track.kind === "subtitles" || track.kind === "captions",
  );
}

function controlsHidden(state: VideoPlayerState) {
  return !state.paused && state.idle && !state.held && !state.error;
}

const videoPlayer = definePrimitive({
  name: "video-player",
  options: {
    label: "string",
    volume: "number",
    defaultVolume: "number",
    onVolumeChange: "callback",
    muted: "boolean",
    defaultMuted: "boolean",
    onMutedChange: "callback",
    playbackRate: "number",
    defaultPlaybackRate: "number",
    onPlaybackRateChange: "callback",
    captions: "boolean",
    defaultCaptions: "boolean",
    onCaptionsChange: "callback",
    onPlayingChange: "callback",
    onTimeUpdate: "callback",
    onEnded: "callback",
    autoHide: "number",
    seekStep: "number",
    keyboard: "boolean",
    controller: "value",
  },
  controlled: ["volume", "muted", "playbackRate", "captions"],
  state: (options: VideoPlayerOptions): VideoPlayerState => ({
    label: options.label ?? "Video player",
    paused: true,
    started: false,
    ended: false,
    waiting: false,
    currentTime: 0,
    duration: 0,
    buffered: 0,
    volume: clamp(options.volume ?? options.defaultVolume ?? 1, 0, 1),
    muted: options.muted ?? options.defaultMuted ?? false,
    playbackRate: options.playbackRate ?? options.defaultPlaybackRate ?? 1,
    captions: options.captions ?? options.defaultCaptions ?? false,
    track: 0,
    tracks: [],
    cue: "",
    fullscreen: false,
    pip: false,
    canFullscreen: false,
    canPip: false,
    idle: false,
    held: false,
    error: null,
    feedback: null,
    keyboard: options.keyboard ?? true,
  }),
  sync: (options) => ({
    label: options.label ?? "Video player",
    keyboard: options.keyboard ?? true,
    ...(options.volume === undefined ? {} : { volume: clamp(options.volume, 0, 1) }),
    ...(options.muted === undefined ? {} : { muted: options.muted }),
    ...(options.playbackRate === undefined ? {} : { playbackRate: options.playbackRate }),
    ...(options.captions === undefined ? {} : { captions: options.captions }),
  }),
  api: (context) => {
    const change = createChange(context);
    const holds = new Set<string>();
    let idleTimer: ReturnType<typeof setTimeout> | undefined;
    let feedbackTimer: ReturnType<typeof setTimeout> | undefined;
    let nonce = 0;
    let lastPointer = "mouse";

    const media = () => elements(context, "media")[0]?.el as HTMLVideoElement | undefined;
    const root = () => elements(context, "root")[0]?.el as HTMLElement | undefined;
    const get = () => context.store.get();

    const patch = (next: Partial<VideoPlayerState>) => {
      const state = get() as Record<string, unknown>;
      const changed = Object.entries(next).some(([key, value]) => state[key] !== value);
      if (changed) context.store.set(next);
    };

    const details = (options?: VideoPlayerChangeOptions) => ({
      reason: options?.reason ?? "imperative",
      event: options?.event,
    });

    const say = (options: VideoPlayerChangeOptions | undefined, text: string, kind: VideoPlayerFeedback["kind"]) => {
      if (options?.reason !== "shortcut") return;
      announce(text);
      clearTimeout(feedbackTimer);
      patch({ feedback: { kind, text, nonce: ++nonce } });
      feedbackTimer = setTimeout(() => patch({ feedback: null }), 700);
    };

    const scheduleIdle = () => {
      clearTimeout(idleTimer);
      const delay = context.options().autoHide ?? 2500;
      if (delay <= 0) return;
      idleTimer = setTimeout(() => patch({ idle: true }), delay);
    };

    context.onDestroy(() => {
      clearTimeout(idleTimer);
      clearTimeout(feedbackTimer);
    });

    const api = {
      play(options?: VideoPlayerChangeOptions) {
        const video = media();
        if (!video) return;
        if (video.ended) video.currentTime = 0;
        void video.play().catch(() => {});
        say(options, "Playing", "play");
      },
      pause(options?: VideoPlayerChangeOptions) {
        media()?.pause();
        say(options, "Paused", "pause");
      },
      toggle(options?: VideoPlayerChangeOptions) {
        if (get().paused) api.play(options);
        else api.pause(options);
      },
      seek(time: number, options?: VideoPlayerChangeOptions) {
        const video = media();
        if (!video) return;
        const duration = get().duration || video.duration || 0;
        const next = clamp(time, 0, duration || time);
        video.currentTime = next;
        patch({ currentTime: next, ended: false });
        if (options?.reason === "shortcut") {
          announce(`${formatTime(next, duration)} of ${formatTime(duration)}`);
        }
      },
      seekBy(delta: number, options?: VideoPlayerChangeOptions) {
        const video = media();
        api.seek((video?.currentTime ?? get().currentTime) + delta, { ...options, reason: undefined });
        say(
          options,
          `${delta < 0 ? "Back" : "Forward"} ${Math.abs(delta)} seconds`,
          delta < 0 ? "backward" : "forward",
        );
      },
      setVolume(volume: number, options?: VideoPlayerChangeOptions) {
        const next = Math.round(clamp(volume, 0, 1) * 100) / 100;
        change("volume", next, details(options));
        if (next > 0 && get().muted) change("muted", false, details(options));
        say(options, `Volume ${Math.round(next * 100)}%`, "volume");
      },
      setMuted(muted: boolean, options?: VideoPlayerChangeOptions) {
        change("muted", muted, details(options));
        if (!muted && get().volume === 0) change("volume", 0.5, details(options));
        say(options, muted ? "Muted" : "Unmuted", "mute");
      },
      toggleMuted(options?: VideoPlayerChangeOptions) {
        api.setMuted(!get().muted, options);
      },
      setPlaybackRate(rate: number, options?: VideoPlayerChangeOptions) {
        change("playbackRate", rate, details(options));
        say(options, `Speed ${formatRate(rate)}`, "speed");
      },
      setCaptions(captions: boolean, options?: VideoPlayerChangeOptions) {
        if (captions && get().tracks.length === 0) return;
        change("captions", captions, details(options));
        say(options, captions ? "Captions on" : "Captions off", "captions");
      },
      toggleCaptions(options?: VideoPlayerChangeOptions) {
        api.setCaptions(!get().captions, options);
      },
      setTrack(track: number, options?: VideoPlayerChangeOptions) {
        patch({ track: clamp(track, 0, Math.max(0, get().tracks.length - 1)) });
        if (!get().captions) api.setCaptions(true, options);
      },
      async toggleFullscreen() {
        const el = root();
        const video = media();
        if (!el) return;
        const doc = el.ownerDocument;
        try {
          if (doc.fullscreenElement) await doc.exitFullscreen();
          else if (el.requestFullscreen) await el.requestFullscreen();
          else (video as HTMLVideoElement & { webkitEnterFullscreen?: () => void })?.webkitEnterFullscreen?.();
        } catch {
          announce("Fullscreen is not available", { priority: "assertive" });
        }
      },
      async togglePictureInPicture() {
        const video = media();
        if (!video) return;
        const doc = video.ownerDocument;
        try {
          if (doc.pictureInPictureElement) await doc.exitPictureInPicture();
          else await video.requestPictureInPicture();
        } catch {
          announce("Picture in picture is not available", { priority: "assertive" });
        }
      },
      reload() {
        const video = media();
        if (!video) return;
        const resumeAt = video.currentTime;
        patch({ error: null, waiting: true });
        video.load();
        if (resumeAt > 0) {
          video.addEventListener("loadedmetadata", () => (video.currentTime = resumeAt), { once: true });
        }
      },
      notify(kind: "playing" | "time" | "ended", ...args: number[] | boolean[]) {
        const options = context.options();
        if (kind === "playing") options.onPlayingChange?.(args[0] as boolean);
        else if (kind === "time") options.onTimeUpdate?.(args[0] as number, args[1] as number);
        else options.onEnded?.();
      },
      pointer(type?: string) {
        if (type) lastPointer = type;
        return lastPointer;
      },
      getCurrentTime: () => get().currentTime,
      getDuration: () => get().duration,
      isPaused: () => get().paused,
      hold(reason: string, on: boolean) {
        if (on) holds.add(reason);
        else holds.delete(reason);
        patch({ held: holds.size > 0, idle: false });
        if (!on) scheduleIdle();
      },
      activity() {
        patch({ idle: false });
        scheduleIdle();
      },
      rest() {
        clearTimeout(idleTimer);
        if (!get().paused) patch({ idle: true });
      },
      handleKey(event: KeyboardEvent, rootEl: HTMLElement) {
        if (!get().keyboard || event.defaultPrevented) return;
        if (event.metaKey || event.ctrlKey || event.altKey) return;
        const target = event.target as HTMLElement;
        if (target.closest('[role="menu"], [data-slot="menu-content"]')) return;
        const range = target instanceof HTMLInputElement && target.type === "range";
        if (
          target.isContentEditable ||
          (target instanceof HTMLInputElement && !range) ||
          target instanceof HTMLTextAreaElement ||
          target instanceof HTMLSelectElement
        ) {
          return;
        }
        const onButton = target !== rootEl && !!target.closest("button, a, [role='button']");
        const step = context.options().seekStep ?? 5;
        const rtl = isRTL(rootEl);
        const options: VideoPlayerChangeOptions = { reason: "shortcut", event };
        const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
        let handled = true;

        switch (key) {
          case " ":
          case "Enter":
            if (onButton || key === "Enter") {
              handled = false;
              break;
            }
            api.toggle(options);
            break;
          case "k":
            api.toggle(options);
            break;
          case "j":
            api.seekBy(-step * 2, options);
            break;
          case "l":
            api.seekBy(step * 2, options);
            break;
          case "ArrowLeft":
          case "ArrowRight":
            if (range) {
              handled = false;
              break;
            }
            api.seekBy((key === "ArrowRight") !== rtl ? step : -step, options);
            break;
          case "ArrowUp":
          case "ArrowDown":
            if (range) {
              handled = false;
              break;
            }
            api.setVolume(
              (get().muted ? 0 : get().volume) + (key === "ArrowUp" ? 0.05 : -0.05),
              options,
            );
            break;
          case "Home":
          case "End":
            if (range) {
              handled = false;
              break;
            }
            api.seek(key === "Home" ? 0 : get().duration, options);
            break;
          case "m":
            api.toggleMuted(options);
            break;
          case "f":
            void api.toggleFullscreen();
            break;
          case "c":
            if (get().tracks.length === 0) {
              handled = false;
              break;
            }
            api.toggleCaptions(options);
            break;
          case "i":
            if (!get().canPip) {
              handled = false;
              break;
            }
            void api.togglePictureInPicture();
            break;
          case "<":
          case ">": {
            const index = SPEEDS.indexOf(get().playbackRate);
            const nextIndex = clamp((index === -1 ? 2 : index) + (key === ">" ? 1 : -1), 0, SPEEDS.length - 1);
            api.setPlaybackRate(SPEEDS[nextIndex], options);
            break;
          }
          default:
            if (/^[0-9]$/.test(key) && !range) {
              api.seek((get().duration * Number(key)) / 10, options);
            } else {
              handled = false;
            }
        }

        if (!handled) return;
        event.preventDefault();
        api.activity();
      },
    };

    return api;
  },
  slots: (slot) => ({
    root: slot<
      {},
      { paused: boolean; ended: boolean; fullscreen: boolean; controlsHidden: boolean }
    >({
      role: "region",
      state: (state) => ({
        paused: state.paused,
        ended: state.ended,
        fullscreen: state.fullscreen,
        controlsHidden: controlsHidden(state),
      }),
      attrs: (state) => ({
        "aria-label": state.label,
        "aria-keyshortcuts": state.keyboard
          ? "Space K J L ArrowLeft ArrowRight ArrowUp ArrowDown M F C 0 1 2 3 4 5 6 7 8 9"
          : undefined,
        tabindex: "0",
        "data-paused": state.paused ? "" : undefined,
        "data-playing": state.paused ? undefined : "",
        "data-started": state.started ? "" : undefined,
        "data-ended": state.ended ? "" : undefined,
        "data-waiting": state.waiting ? "" : undefined,
        "data-error": state.error ? "" : undefined,
        "data-fullscreen": state.fullscreen ? "" : undefined,
        "data-controls-hidden": controlsHidden(state) ? "" : undefined,
      }),
      on: {
        keydown: (event, { api }) => {
          const rootEl = (event.target as HTMLElement).closest<HTMLElement>('[data-slot="video-player"]');
          if (rootEl) api.handleKey(event as KeyboardEvent, rootEl);
        },
        pointermove: (_event, { api }) => api.activity(),
        pointerdown: (_event, { api }) => api.activity(),
        pointerleave: (event, { api }) => {
          if ((event as PointerEvent).pointerType === "mouse") api.rest();
        },
        focusin: (event, { api }) => {
          const target = event.target as HTMLElement;
          if (target.dataset.slot !== "video-player" && target.matches(":focus-visible")) api.hold("focus", true);
        },
        focusout: (event, { api }) => {
          const next = (event as FocusEvent).relatedTarget as Node | null;
          const el = (event.target as HTMLElement).closest('[data-slot="video-player"]');
          if (!next || next === el || !el?.contains(next)) api.hold("focus", false);
        },
      },
      bind: (el, part) => {
        const doc = el.ownerDocument;
        prepareAnnouncements(doc);
        const video = el.querySelector("video") as
          | (HTMLVideoElement & { webkitEnterFullscreen?: () => void })
          | null;
        part.store.set({
          canFullscreen: !!doc.fullscreenEnabled || !!video?.webkitEnterFullscreen,
        });
        const onFullscreen = () => part.store.set({ fullscreen: doc.fullscreenElement === el });
        doc.addEventListener("fullscreenchange", onFullscreen);
        return () => doc.removeEventListener("fullscreenchange", onFullscreen);
      },
    }),
    media: slot({
      on: {
        click: (_event, { api, store }) => {
          const state = store.get();
          if (controlsHidden(state) && api.pointer() === "touch") {
            api.activity();
            return;
          }
          api.toggle({ reason: "press" });
        },
        pointerdown: (event, { api }) => api.pointer((event as PointerEvent).pointerType),
        dblclick: (_event, { api }) => void api.toggleFullscreen(),
      },
      bind: (el, part) => {
        const video = el as HTMLVideoElement;
        const store = part.store;
        const set = (next: Partial<VideoPlayerState>) => {
          const state = store.get() as Record<string, unknown>;
          if (Object.entries(next).some(([key, value]) => state[key] !== value)) store.set(next);
        };
        let frame = 0;
        let cueTrack = undefined as TextTrack | undefined;

        const readBuffered = () => {
          const { buffered, currentTime, duration } = video;
          let end = 0;
          for (let i = 0; i < buffered.length; i++) {
            if (buffered.start(i) <= currentTime + 0.5) end = Math.max(end, buffered.end(i));
          }
          return duration > 0 ? clamp(end / duration, 0, 1) : 0;
        };

        const tick = () => {
          set({ currentTime: video.currentTime, buffered: readBuffered() });
          frame = requestAnimationFrame(tick);
        };

        const onCue = () => set({ cue: cueText(cueTrack) });

        const applyTracks = () => {
          const tracks = captionTracks(video);
          const state = store.get();
          const list = tracks.map((track) => ({ label: track.label || track.language || "Captions", language: track.language }));
          const same =
            list.length === state.tracks.length &&
            list.every((t, i) => t.label === state.tracks[i]?.label && t.language === state.tracks[i]?.language);
          if (!same) set({ tracks: list });
          cueTrack?.removeEventListener("cuechange", onCue);
          cueTrack = undefined;
          for (const [index, track] of tracks.entries()) {
            const active = state.captions && index === state.track;
            track.mode = active ? "hidden" : "disabled";
            if (active) cueTrack = track;
          }
          cueTrack?.addEventListener("cuechange", onCue);
          set({ cue: cueText(cueTrack) });
        };

        const applySettings = () => {
          const state = store.get();
          if (video.volume !== state.volume) video.volume = state.volume;
          if (video.muted !== state.muted) video.muted = state.muted;
          if (video.playbackRate !== state.playbackRate) video.playbackRate = state.playbackRate;
        };

        const onPlay = () => {
          set({ paused: false, started: true, ended: false });
          part.api.activity();
          cancelAnimationFrame(frame);
          frame = requestAnimationFrame(tick);
          part.api.notify("playing", true);
        };
        const onPause = () => {
          cancelAnimationFrame(frame);
          set({ paused: true, idle: false, waiting: false, currentTime: video.currentTime });
          part.api.notify("playing", false);
        };
        const onTime = () => {
          set({ currentTime: video.currentTime, buffered: readBuffered() });
          part.api.notify("time", video.currentTime, video.duration || 0);
        };
        const onMeta = () =>
          set({
            duration: Number.isFinite(video.duration) ? video.duration : 0,
            buffered: readBuffered(),
            error: null,
          });
        const onWaiting = () => set({ waiting: true });
        const onReady = () => set({ waiting: false });
        const onEnded = () => {
          cancelAnimationFrame(frame);
          set({ ended: true, paused: true, idle: false, currentTime: video.duration || video.currentTime });
          part.api.notify("ended");
        };
        const onError = () => {
          const code = video.error?.code ?? 4;
          const message = ERRORS[code] ?? ERRORS[4];
          set({ error: message, waiting: false, paused: true });
        };
        const onPip = () => set({ pip: video.ownerDocument.pictureInPictureElement === video });
        const onProgress = () => set({ buffered: readBuffered() });
        const onEmptied = () => {
          cancelAnimationFrame(frame);
          set({ currentTime: 0, duration: 0, buffered: 0, ended: false, error: null, cue: "" });
        };

        const events: [string, EventListener][] = [
          ["play", onPlay],
          ["playing", onReady],
          ["pause", onPause],
          ["timeupdate", onTime],
          ["seeked", onTime],
          ["loadedmetadata", onMeta],
          ["durationchange", onMeta],
          ["progress", onProgress],
          ["emptied", onEmptied],
          ["waiting", onWaiting],
          ["seeking", onTime],
          ["canplay", onReady],
          ["ended", onEnded],
          ["error", onError],
          ["enterpictureinpicture", onPip],
          ["leavepictureinpicture", onPip],
        ];
        events.forEach(([name, handler]) => video.addEventListener(name, handler));
        video.textTracks.addEventListener("addtrack", applyTracks);
        video.textTracks.addEventListener("removetrack", applyTracks);
        const source = video.querySelector("source");
        source?.addEventListener("error", onError);

        const doc = video.ownerDocument;
        set({
          canPip:
            !!doc.pictureInPictureEnabled &&
            !video.disablePictureInPicture &&
            typeof video.requestPictureInPicture === "function",
        });
        applySettings();
        applyTracks();
        if (video.readyState >= 1) onMeta();
        if (video.error) onError();
        if (!video.paused) onPlay();
        else if (video.autoplay) void video.play().catch(() => {});

        let last = store.get();
        const unsubscribe = store.subscribe(() => {
          const next = store.get();
          if (
            next.volume !== last.volume ||
            next.muted !== last.muted ||
            next.playbackRate !== last.playbackRate
          ) {
            applySettings();
          }
          if (next.captions !== last.captions || next.track !== last.track) applyTracks();
          last = next;
        });

        return () => {
          cancelAnimationFrame(frame);
          unsubscribe();
          cueTrack?.removeEventListener("cuechange", onCue);
          events.forEach(([name, handler]) => video.removeEventListener(name, handler));
          video.textTracks.removeEventListener("addtrack", applyTracks);
          video.textTracks.removeEventListener("removetrack", applyTracks);
          source?.removeEventListener("error", onError);
        };
      },
    }),
    play: slot<{}, { paused: boolean; ended: boolean }>({
      role: "button",
      focus: "native",
      state: (state) => ({ paused: state.paused, ended: state.ended }),
      attrs: (state) => ({
        type: "button",
        "aria-label": state.ended ? "Replay" : state.paused ? "Play" : "Pause",
        "data-paused": state.paused ? "" : undefined,
        "data-ended": state.ended ? "" : undefined,
      }),
      press: ({ api }, event) => api.toggle({ reason: "press", event }),
    }),
    "big-play": slot<{}, { ended: boolean }>({
      present: (state) => state.paused && !state.waiting && !state.error,
      state: (state) => ({ ended: state.ended }),
      attrs: (state) => ({
        type: "button",
        tabindex: "-1",
        "aria-hidden": "true",
        "data-started": state.started ? "" : undefined,
        "data-ended": state.ended ? "" : undefined,
      }),
      on: {
        click: (event, { api }) => api.play({ reason: "press", event }),
      },
    }),
    "seek-button": slot<{ seconds: number }>({
      role: "button",
      focus: "native",
      props: { seconds: "number" },
      attrs: (_state, part) => ({
        type: "button",
        "aria-label": `${part.props.seconds < 0 ? "Back" : "Forward"} ${Math.abs(part.props.seconds)} seconds`,
      }),
      press: ({ api, props }, event) => api.seekBy(props.seconds, { reason: "press", event }),
    }),
    mute: slot<{}, { muted: boolean; volume: number }>({
      role: "button",
      focus: "native",
      state: (state) => ({ muted: state.muted, volume: state.volume }),
      attrs: (state) => ({
        type: "button",
        "aria-label": state.muted || state.volume === 0 ? "Unmute" : "Mute",
        "data-muted": state.muted || state.volume === 0 ? "" : undefined,
      }),
      press: ({ api }, event) => api.toggleMuted({ reason: "press", event }),
    }),
    pip: slot<{}, { pip: boolean }>({
      role: "button",
      focus: "native",
      present: (state) => state.canPip,
      state: (state) => ({ pip: state.pip }),
      attrs: (state) => ({
        type: "button",
        "aria-label": state.pip ? "Exit picture in picture" : "Picture in picture",
        "data-active": state.pip ? "" : undefined,
      }),
      press: ({ api }) => void api.togglePictureInPicture(),
    }),
    fullscreen: slot<{}, { fullscreen: boolean }>({
      role: "button",
      focus: "native",
      present: (state) => state.canFullscreen,
      state: (state) => ({ fullscreen: state.fullscreen }),
      attrs: (state) => ({
        type: "button",
        "aria-label": state.fullscreen ? "Exit fullscreen" : "Fullscreen",
        "data-active": state.fullscreen ? "" : undefined,
      }),
      press: ({ api }) => void api.toggleFullscreen(),
    }),
    time: slot<{ kind?: string }, { text: string }>({
      props: { kind: "string" },
      state: (state, part) => {
        const kind = part.props.kind ?? "current";
        if (kind === "duration") return { text: formatTime(state.duration) };
        if (kind === "remaining") {
          return { text: `-${formatTime(state.duration - state.currentTime, state.duration)}` };
        }
        return { text: formatTime(state.currentTime, state.duration) };
      },
      attrs: (_state, part) => ({ "data-kind": part.props.kind ?? "current" }),
    }),
    controls: slot({
      attrs: (state) => ({
        "data-hidden": controlsHidden(state) ? "" : undefined,
      }),
      on: {
        pointerenter: (event, { api }) => {
          if ((event as PointerEvent).pointerType === "mouse") api.hold("pointer", true);
        },
        pointerleave: (_event, { api }) => api.hold("pointer", false),
      },
    }),
    loading: slot({
      role: "status",
      present: (state) => state.waiting && !state.error,
      attrs: () => ({ "aria-label": "Loading" }),
    }),
    error: slot<{}, { error: string | null }>({
      role: "alert",
      present: (state) => state.error !== null,
      state: (state) => ({ error: state.error }),
    }),
    retry: slot({
      role: "button",
      focus: "native",
      attrs: () => ({ type: "button" }),
      press: ({ api }) => api.reload(),
    }),
    captions: slot<{}, { cue: string }>({
      present: (state) => state.captions && state.cue !== "",
      state: (state) => ({ cue: state.cue }),
      attrs: (state) => ({
        "data-controls-hidden": controlsHidden(state) ? "" : undefined,
      }),
    }),
    feedback: slot<{}, { feedback: VideoPlayerFeedback | null }>({
      present: (state) => state.feedback !== null,
      state: (state) => ({ feedback: state.feedback }),
      attrs: (state) => ({ "aria-hidden": "true", "data-kind": state.feedback?.kind }),
    }),
  }),
  agent: {
    actions: [
      "play",
      "pause",
      "toggle",
      "seek",
      "seekBy",
      "setVolume",
      "setMuted",
      "setPlaybackRate",
      "setCaptions",
      "toggleFullscreen",
    ],
  },
});

function createVideoPlayerController() {
  return createController<VideoPlayerController>();
}

const VideoPlayerContext = React.createContext<PrimitiveHandle<typeof videoPlayer> | null>(null);

function useVideoPlayerHandle() {
  const handle = React.useContext(VideoPlayerContext);
  if (!handle) throw new Error("Video player parts must be used inside <VideoPlayer>.");
  return handle;
}

function useVideoPlayer<T>(select: (state: VideoPlayerState) => T) {
  const handle = useVideoPlayerHandle();
  const read = () => select(handle.instance.get() as VideoPlayerState);
  const value = React.useSyncExternalStore(handle.instance.subscribe, read, read);
  return [value, handle.api] as const;
}

type VideoPlayerProps = VideoPlayerOptions &
  Omit<PartProps<"div", StateOfRoot>, keyof VideoPlayerOptions>;

type StateOfRoot = {
  paused: boolean;
  ended: boolean;
  fullscreen: boolean;
  controlsHidden: boolean;
};

const optionKeys = Object.keys(videoPlayer.options ?? {}) as (keyof VideoPlayerOptions)[];

function VideoPlayer({ className, children, ...props }: VideoPlayerProps) {
  const options: Record<string, unknown> = {};
  const rest: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if ((optionKeys as string[]).includes(key)) options[key] = value;
    else rest[key] = value;
  }
  const handle = usePrimitive(videoPlayer, options as OptionsOf<typeof videoPlayer>);
  const root = usePart(
    handle,
    "root",
    {},
    {
      ...rest,
      className: cn(
        "group/video-player @container relative isolate flex aspect-video w-full flex-col overflow-hidden rounded-xl bg-black text-white outline-none select-none [--video-player-accent:var(--color-white)] [--video-player-fg:var(--color-white)]",
        "focus-visible:ring-ring/50 focus-visible:ring-[3px]",
        "data-controls-hidden:cursor-none data-fullscreen:aspect-auto data-fullscreen:h-full data-fullscreen:rounded-none",
        typeof className === "string" ? className : undefined,
      ),
      children: children as React.ReactNode,
    },
    "div",
  );
  return <VideoPlayerContext.Provider value={handle}>{root}</VideoPlayerContext.Provider>;
}

function VideoPlayerVideo({
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"video">, "muted" | "controls">) {
  const [muted] = useVideoPlayer((state) => state.muted);
  return usePart(
    videoPlayer,
    "media",
    {},
    {
      preload: "metadata",
      playsInline: true,
      ...props,
      muted,
      className: cn("absolute inset-0 size-full bg-black object-contain", className),
      children,
    } as PartProps<"video">,
    "video",
  );
}

type VideoPlayerPartProps<Tag extends keyof React.JSX.IntrinsicElements> = Omit<
  React.ComponentProps<Tag>,
  "children"
> & { children?: React.ReactNode };

function VideoPlayerOverlay({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="video-player-overlay"
      className={cn(
        "pointer-events-none absolute inset-0 z-10 flex flex-col p-3 transition-opacity duration-300 motion-reduce:transition-none",
        "group-data-controls-hidden/video-player:opacity-0",
        "[&_a]:pointer-events-auto [&_button]:pointer-events-auto",
        className,
      )}
      {...props}
    />
  );
}

function VideoPlayerControls({ className, ...props }: VideoPlayerPartProps<"div">) {
  return usePart(
    videoPlayer,
    "controls",
    {},
    {
      ...props,
      className: cn(
        "absolute inset-x-0 bottom-0 z-20 flex flex-col gap-1 bg-linear-to-t from-black/80 via-black/40 to-transparent px-2 pt-10 pb-1.5 @md:px-3 @md:pb-2",
        "transition-opacity duration-300 motion-reduce:transition-none",
        "data-hidden:pointer-events-none data-hidden:opacity-0",
        className,
      ),
    },
    "div",
  );
}

function VideoPlayerControlBar({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="video-player-control-bar"
      className={cn("flex items-center gap-0.5 @md:gap-1", className)}
      {...props}
    />
  );
}

function VideoPlayerSpacer({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="video-player-spacer" className={cn("flex-1", className)} {...props} />;
}

const controlButton =
  "text-(--video-player-fg) hover:bg-(--video-player-fg)/15 hover:text-(--video-player-fg) focus-visible:border-transparent focus-visible:ring-(--video-player-fg)/50 aria-pressed:bg-(--video-player-fg)/15 dark:hover:bg-(--video-player-fg)/15 [&_svg:not([class*='size-'])]:size-5";

function ControlTooltip({
  label,
  shortcut,
  closeOnPress = false,
  children,
}: {
  label: string;
  shortcut?: string;
  closeOnPress?: boolean;
  children: React.ReactElement;
}) {
  return (
    <Tooltip type="label" shortcut={shortcut} closeOnPress={closeOnPress}>
      <TooltipTrigger render={children} />
      <TooltipContent
        sideOffset={10}
        className={cn(
          "bg-foreground text-background z-50 inline-flex w-fit max-w-xs items-center gap-1.5 rounded-md px-2.5 py-1 text-xs",
          "origin-(--transform-origin) data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:opacity-0 transition-[opacity,scale] duration-100 motion-reduce:transition-none",
        )}
      >
        {label}
        {shortcut ? <TooltipShortcut render={<Kbd className="bg-background/20 text-background h-4 min-w-4 text-[10px]" />} /> : null}
      </TooltipContent>
    </Tooltip>
  );
}

type ControlButtonProps = Omit<React.ComponentProps<typeof Button>, "children"> & {
  tooltip?: boolean;
};

function VideoPlayerPlayButton({ className, tooltip = true, variant = "ghost", size = "icon", ...props }: ControlButtonProps) {
  const [label] = useVideoPlayer((state) => (state.ended ? "Replay" : state.paused ? "Play" : "Pause"));
  const button = usePart(
    videoPlayer,
    "play",
    {},
    {
      ...props,
      render: <Button variant={variant} size={size} />,
      className: cn(controlButton, className),
      children: ({ paused, ended }: { paused: boolean; ended: boolean }) =>
        ended ? (
          <RotateCcwIcon aria-hidden="true" />
        ) : paused ? (
          <PlayIcon aria-hidden="true" className="fill-current" />
        ) : (
          <PauseIcon aria-hidden="true" className="fill-current" />
        ),
    } as PartProps<"button", { paused: boolean; ended: boolean }>,
    "button",
  );
  if (!button || !tooltip) return button;
  return (
    <ControlTooltip label={label} shortcut="k">
      {button}
    </ControlTooltip>
  );
}

function VideoPlayerBigPlayButton({ className, ...props }: React.ComponentProps<"button">) {
  return usePart(
    videoPlayer,
    "big-play",
    {},
    {
      ...props,
      className: cn(
        "absolute top-1/2 left-1/2 z-20 flex size-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition-[scale,background-color] hover:scale-105 hover:bg-black/70 motion-reduce:transition-none motion-reduce:hover:scale-100 @md:size-16",
        "[&_svg]:size-6 @md:[&_svg]:size-7",
        className,
      ),
      children: ({ ended }: { ended: boolean }) =>
        ended ? (
          <RotateCcwIcon aria-hidden="true" />
        ) : (
          <PlayIcon aria-hidden="true" className="translate-x-0.5 fill-current" />
        ),
    } as PartProps<"button", { ended: boolean }>,
    "button",
  );
}

function VideoPlayerSeekButton({
  seconds,
  className,
  tooltip = true,
  variant = "ghost",
  size = "icon",
  ...props
}: ControlButtonProps & { seconds: number }) {
  const label = `${seconds < 0 ? "Back" : "Forward"} ${Math.abs(seconds)} seconds`;
  const button = usePart(
    videoPlayer,
    "seek-button",
    { seconds },
    {
      ...props,
      render: <Button variant={variant} size={size} />,
      className: cn(controlButton, "relative", className),
      children: (
        <>
          {seconds < 0 ? <RotateCcwIcon aria-hidden="true" /> : <RotateCwIcon aria-hidden="true" />}
          <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center pt-px text-[8px] font-semibold tabular-nums">
            {Math.abs(seconds)}
          </span>
        </>
      ),
    } as PartProps<"button">,
    "button",
  );
  if (!button || !tooltip) return button;
  return (
    <ControlTooltip label={label} shortcut={seconds < 0 ? "j" : "l"}>
      {button}
    </ControlTooltip>
  );
}

function VideoPlayerMuteButton({ className, tooltip = true, variant = "ghost", size = "icon", ...props }: ControlButtonProps) {
  const [label] = useVideoPlayer((state) => (state.muted || state.volume === 0 ? "Unmute" : "Mute"));
  const button = usePart(
    videoPlayer,
    "mute",
    {},
    {
      ...props,
      render: <Button variant={variant} size={size} />,
      className: cn(controlButton, className),
      children: ({ muted, volume }: { muted: boolean; volume: number }) =>
        muted || volume === 0 ? (
          <VolumeXIcon aria-hidden="true" />
        ) : volume < 0.5 ? (
          <Volume1Icon aria-hidden="true" />
        ) : (
          <Volume2Icon aria-hidden="true" />
        ),
    } as PartProps<"button", { muted: boolean; volume: number }>,
    "button",
  );
  if (!button || !tooltip) return button;
  return (
    <ControlTooltip label={label} shortcut="m">
      {button}
    </ControlTooltip>
  );
}

function VideoPlayerVolumeSlider({ className }: { className?: string }) {
  const [value, api] = useVideoPlayer((state) => (state.muted ? 0 : state.volume));
  return (
    <Slider
      value={value}
      min={0}
      max={1}
      step={0.05}
      format={{ style: "percent" }}
      onValueChange={(next, details) =>
        api.setVolume(next, { reason: details.reason as VideoPlayerReason, event: details.event })
      }
      className={cn("w-16 @md:w-20", className)}
    >
      <SliderControl className="group/volume relative flex h-8 w-full cursor-pointer touch-none items-center">
        <SliderTrack className="relative h-1 w-full rounded-full bg-(--video-player-fg)/30">
          <SliderIndicator className="h-full rounded-full bg-(--video-player-accent)" />
          <SliderThumb
            aria-label="Volume"
            className="top-1/2 block size-3 -translate-y-1/2 rounded-full bg-(--video-player-accent) shadow-sm transition-[box-shadow] has-focus-visible:ring-[3px] has-focus-visible:ring-(--video-player-accent)/50 motion-reduce:transition-none"
          />
        </SliderTrack>
      </SliderControl>
    </Slider>
  );
}

function VideoPlayerVolume({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="video-player-volume"
      className={cn("group/volume flex items-center gap-1", className)}
      {...props}
    >
      <VideoPlayerMuteButton />
      <VideoPlayerVolumeSlider className="hidden @sm:flex" />
    </div>
  );
}

function VideoPlayerTime({
  kind = "current",
  className,
  ...props
}: Omit<React.ComponentProps<"span">, "children"> & { kind?: "current" | "duration" | "remaining" }) {
  return usePart(
    videoPlayer,
    "time",
    { kind },
    {
      dir: "ltr",
      ...props,
      className: cn("px-1 text-xs font-medium tabular-nums text-(--video-player-fg)/90 @md:text-sm", className),
      children: ({ text }: { text: string }) => text,
    } as PartProps<"span", { text: string }>,
    "span",
  );
}

function VideoPlayerTimeDisplay({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="video-player-time-display"
      dir="ltr"
      className={cn("flex items-center px-1 text-xs font-medium tabular-nums text-(--video-player-fg)/90 @md:text-sm", className)}
      {...props}
    >
      <VideoPlayerTime className="px-0 text-inherit" />
      <span aria-hidden="true" className="px-1 opacity-60">
        /
      </span>
      <VideoPlayerTime kind="duration" className="px-0 text-inherit opacity-60" />
    </div>
  );
}

type VideoPlayerChapter = { start: number; title: string };

function VideoPlayerSeek({
  chapters,
  className,
}: {
  chapters?: VideoPlayerChapter[];
  className?: string;
}) {
  const [time, api] = useVideoPlayer((state) => state.currentTime);
  const [duration] = useVideoPlayer((state) => state.duration);
  const [buffered] = useVideoPlayer((state) => state.buffered);
  const [hover, setHover] = React.useState<number | null>(null);
  const resume = React.useRef(false);

  const chapterAt = (at: number) =>
    chapters?.reduce<VideoPlayerChapter | undefined>((found, chapter) => (chapter.start <= at ? chapter : found), undefined);

  const onPointerMove = (event: React.PointerEvent) => {
    const track = event.currentTarget.querySelector<HTMLElement>('[data-slot="slider-track"]');
    if (!track || !duration || event.pointerType === "touch") return;
    const rect = track.getBoundingClientRect();
    let ratio = clamp((event.clientX - rect.left) / rect.width, 0, 1);
    if (isRTL(track)) ratio = 1 - ratio;
    setHover(ratio * duration);
  };

  const preview = hover ?? null;

  return (
    <Slider
      value={Math.min(time, duration || 0)}
      min={0}
      max={duration || 1}
      step={0.01}
      disabled={!duration}
      format={(value: number) => `${speakTime(value)} of ${speakTime(duration)}`}
      onValueChange={(next, details) => {
        if (details.reason === "step-key") {
          const key = (details.event as KeyboardEvent | undefined)?.key;
          if (key === "Home" || key === "End") {
            api.seek(next, { reason: "step-key", event: details.event });
            return;
          }
          const size = key === "PageUp" || key === "PageDown" || (details.event as KeyboardEvent)?.shiftKey ? 10 : 5;
          api.seekBy(next > time ? size : -size, { reason: "step-key", event: details.event });
          return;
        }
        if (details.reason === "drag" && !resume.current && !api.isPaused()) {
          resume.current = true;
          api.hold("scrub", true);
        }
        api.seek(next, { reason: details.reason as VideoPlayerReason, event: details.event });
      }}
      onValueCommit={() => {
        if (resume.current) {
          resume.current = false;
          api.hold("scrub", false);
        }
      }}
      className={cn("group/seek w-full data-disabled:opacity-60", className)}
    >
      <SliderControl
        onPointerMove={onPointerMove}
        onPointerLeave={() => setHover(null)}
        className="relative flex h-5 w-full cursor-pointer touch-none items-center data-disabled:cursor-default"
      >
        <SliderTrack
          style={{ "--video-buffered": `${buffered * 100}%` } as React.CSSProperties}
          className="relative h-1 w-full rounded-full bg-(--video-player-fg)/25 transition-[height] group-hover/seek:h-1.5 group-data-dragging/seek:h-1.5 motion-reduce:transition-none"
        >
          <div
            aria-hidden="true"
            className="absolute inset-y-0 start-0 w-(--video-buffered) rounded-full bg-(--video-player-fg)/35"
          />
          {chapters && duration
            ? chapters.slice(1).map((chapter) => (
                <span
                  key={chapter.start}
                  aria-hidden="true"
                  style={{ "--chapter-at": `${(chapter.start / duration) * 100}%` } as React.CSSProperties}
                  className="absolute inset-y-0 start-(--chapter-at) z-10 w-0.5 -translate-x-1/2 bg-black/70 rtl:translate-x-1/2"
                />
              ))
            : null}
          <SliderIndicator className="h-full rounded-full bg-(--video-player-accent)" />
          <SliderThumb
            aria-label="Seek"
            className={cn(
              "top-1/2 z-20 block size-3.5 -translate-y-1/2 scale-0 rounded-full bg-(--video-player-accent) shadow transition-[scale,box-shadow] motion-reduce:transition-none",
              "group-hover/seek:scale-100 group-data-dragging/seek:scale-100 has-focus-visible:scale-100 has-focus-visible:ring-[3px] has-focus-visible:ring-(--video-player-accent)/50",
            )}
          />
          {preview !== null ? (
            <span
              aria-hidden="true"
              style={{ "--preview-at": `${(preview / (duration || 1)) * 100}%` } as React.CSSProperties}
              className="pointer-events-none absolute start-(--preview-at) bottom-full z-30 mb-3 flex -translate-x-1/2 flex-col items-center gap-0.5 rounded-md bg-black/85 px-2 py-1 text-xs font-medium whitespace-nowrap text-white tabular-nums shadow-md rtl:translate-x-1/2"
            >
              {chapterAt(preview) ? (
                <span className="max-w-40 truncate text-[11px] text-white/75">{chapterAt(preview)?.title}</span>
              ) : null}
              {formatTime(preview, duration)}
            </span>
          ) : null}
        </SliderTrack>
      </SliderControl>
    </Slider>
  );
}

function VideoPlayerCaptionsButton({ className, tooltip = true, variant = "ghost", size = "icon", ...props }: ControlButtonProps) {
  const [captions, api] = useVideoPlayer((state) => state.captions);
  const [available] = useVideoPlayer((state) => state.tracks.length > 0);
  if (!available) return null;
  const button = (
    <Toggle
      pressed={captions}
      onPressedChange={(pressed, details) =>
        api.setCaptions(pressed, { reason: "press", event: details.event })
      }
      aria-label="Captions"
      render={<Button variant={variant} size={size} />}
      className={cn(controlButton, "relative", className)}
      {...(props as object)}
    >
      <CaptionsIcon aria-hidden="true" />
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-x-2 bottom-1 h-0.5 rounded-full bg-(--video-player-accent) transition-transform motion-reduce:transition-none",
          captions ? "scale-x-100" : "scale-x-0",
        )}
      />
    </Toggle>
  );
  if (!tooltip) return button;
  return (
    <ControlTooltip label={captions ? "Captions off" : "Captions on"} shortcut="c">
      {button}
    </ControlTooltip>
  );
}

const menuContent =
  "bg-popover text-popover-foreground z-50 min-w-48 overflow-hidden rounded-lg p-1 shadow-md ring-1 ring-foreground/10 outline-none origin-(--transform-origin) transition-[opacity,scale] duration-100 data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 motion-reduce:transition-none";

const menuItem =
  "relative flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";

function VideoPlayerSettings({
  speeds = SPEEDS,
  className,
  tooltip = true,
}: {
  speeds?: number[];
  className?: string;
  tooltip?: boolean;
}) {
  const [rate, api] = useVideoPlayer((state) => state.playbackRate);
  const [captions] = useVideoPlayer((state) => state.captions);
  const [track] = useVideoPlayer((state) => state.track);
  const [tracks] = useVideoPlayer((state) => state.tracks);

  const trigger = (
    <MenuTrigger
      aria-label="Settings"
      render={<Button variant="ghost" size="icon" />}
      className={cn(controlButton, "[&_svg]:transition-transform data-open:[&_svg]:rotate-45 motion-reduce:[&_svg]:transition-none", className)}
    >
      <SettingsIcon aria-hidden="true" />
    </MenuTrigger>
  );

  return (
    <Menu onOpenChange={(open) => api.hold("menu", open)}>
      {tooltip ? (
        <ControlTooltip label="Settings" closeOnPress>
          {trigger}
        </ControlTooltip>
      ) : (
        trigger
      )}
      <MenuContent side="top" align="end" sideOffset={10} className={menuContent}>
        <MenuSub>
          <MenuSubTrigger className={cn(menuItem, "data-open:bg-accent")}>
            <GaugeIcon aria-hidden="true" className="text-muted-foreground" />
            Playback speed
            <span className="text-muted-foreground ms-auto ps-4 text-xs">{formatRate(rate)}</span>
            <ChevronRightIcon aria-hidden="true" className="text-muted-foreground rtl:rotate-180" />
          </MenuSubTrigger>
          <MenuSubContent className={menuContent}>
            <MenuRadioGroup
              value={String(rate)}
              onValueChange={(value, details) =>
                api.setPlaybackRate(Number(value), { reason: "item-press", event: details.event })
              }
            >
              {speeds.map((speed) => (
                <MenuRadioItem key={speed} value={String(speed)} className={cn(menuItem, "ps-8")}>
                  <MenuItemIndicator className="absolute start-2 flex size-4 items-center justify-center">
                    <CheckIcon aria-hidden="true" />
                  </MenuItemIndicator>
                  {formatRate(speed)}
                </MenuRadioItem>
              ))}
            </MenuRadioGroup>
          </MenuSubContent>
        </MenuSub>
        {tracks.length > 0 ? (
          <MenuSub>
            <MenuSubTrigger className={cn(menuItem, "data-open:bg-accent")}>
              <CaptionsIcon aria-hidden="true" className="text-muted-foreground" />
              Subtitles
              <span className="text-muted-foreground ms-auto ps-4 text-xs">
                {captions ? tracks[track]?.label : "Off"}
              </span>
              <ChevronRightIcon aria-hidden="true" className="text-muted-foreground rtl:rotate-180" />
            </MenuSubTrigger>
            <MenuSubContent className={menuContent}>
              <MenuRadioGroup
                value={captions ? String(track) : "off"}
                onValueChange={(value, details) => {
                  const options = { reason: "item-press" as const, event: details.event };
                  if (value === "off") api.setCaptions(false, options);
                  else api.setTrack(Number(value), options);
                }}
              >
                <MenuRadioItem value="off" className={cn(menuItem, "ps-8")}>
                  <MenuItemIndicator className="absolute start-2 flex size-4 items-center justify-center">
                    <CheckIcon aria-hidden="true" />
                  </MenuItemIndicator>
                  Off
                </MenuRadioItem>
                {tracks.map((item, index) => (
                  <MenuRadioItem key={`${item.language}-${item.label}`} value={String(index)} className={cn(menuItem, "ps-8")}>
                    <MenuItemIndicator className="absolute start-2 flex size-4 items-center justify-center">
                      <CheckIcon aria-hidden="true" />
                    </MenuItemIndicator>
                    {item.label}
                  </MenuRadioItem>
                ))}
              </MenuRadioGroup>
            </MenuSubContent>
          </MenuSub>
        ) : null}
      </MenuContent>
    </Menu>
  );
}

function VideoPlayerPipButton({ className, tooltip = true, variant = "ghost", size = "icon", ...props }: ControlButtonProps) {
  const [label] = useVideoPlayer((state) => (state.pip ? "Exit picture in picture" : "Picture in picture"));
  const button = usePart(
    videoPlayer,
    "pip",
    {},
    {
      ...props,
      render: <Button variant={variant} size={size} />,
      className: cn(controlButton, "data-active:bg-(--video-player-fg)/15", className),
      children: <PictureInPicture2Icon aria-hidden="true" />,
    } as PartProps<"button">,
    "button",
  );
  if (!button || !tooltip) return button;
  return (
    <ControlTooltip label={label} shortcut="i">
      {button}
    </ControlTooltip>
  );
}

function VideoPlayerFullscreenButton({ className, tooltip = true, variant = "ghost", size = "icon", ...props }: ControlButtonProps) {
  const [label] = useVideoPlayer((state) => (state.fullscreen ? "Exit fullscreen" : "Fullscreen"));
  const button = usePart(
    videoPlayer,
    "fullscreen",
    {},
    {
      ...props,
      render: <Button variant={variant} size={size} />,
      className: cn(controlButton, className),
      children: ({ fullscreen }: { fullscreen: boolean }) =>
        fullscreen ? <MinimizeIcon aria-hidden="true" /> : <MaximizeIcon aria-hidden="true" />,
    } as PartProps<"button", { fullscreen: boolean }>,
    "button",
  );
  if (!button || !tooltip) return button;
  return (
    <ControlTooltip label={label} shortcut="f">
      {button}
    </ControlTooltip>
  );
}

function VideoPlayerLoading({ className, ...props }: VideoPlayerPartProps<"div">) {
  return usePart(
    videoPlayer,
    "loading",
    {},
    {
      ...props,
      className: cn("pointer-events-none absolute inset-0 z-10 flex items-center justify-center", className),
      children: (
        <span className="flex size-14 items-center justify-center rounded-full bg-black/40">
          <Loader2Icon aria-hidden="true" className="size-8 animate-spin text-white motion-reduce:animate-[spin_2s_linear_infinite]" />
        </span>
      ),
    } as PartProps<"div">,
    "div",
  );
}

function VideoPlayerError({
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children">) {
  return usePart(
    videoPlayer,
    "error",
    {},
    {
      ...props,
      className: cn(
        "absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-black/85 p-6 text-center",
        className,
      ),
      children: ({ error }: { error: string | null }) => (
        <>
          <span className="flex size-10 items-center justify-center rounded-full bg-white/10">
            <TriangleAlertIcon aria-hidden="true" className="size-5 text-white" />
          </span>
          <div className="space-y-1">
            <p className="text-sm font-medium text-white">Video unavailable</p>
            <p className="max-w-xs text-xs text-white/70">{error}</p>
          </div>
          <VideoPlayerRetry />
        </>
      ),
    } as PartProps<"div", { error: string | null }>,
    "div",
  );
}

function VideoPlayerRetry() {
  return usePart(
    videoPlayer,
    "retry",
    {},
    {
      render: <Button variant="secondary" size="sm" />,
      children: (
        <>
          <RefreshCwIcon aria-hidden="true" />
          Try again
        </>
      ),
    } as PartProps<"button">,
    "button",
  );
}

function VideoPlayerCaptions({ className, ...props }: Omit<React.ComponentProps<"div">, "children">) {
  return usePart(
    videoPlayer,
    "captions",
    {},
    {
      ...props,
      className: cn(
        "pointer-events-none absolute inset-x-0 bottom-16 z-10 flex justify-center px-4 transition-[bottom] duration-300 motion-reduce:transition-none @md:bottom-20",
        "data-controls-hidden:bottom-4 @md:data-controls-hidden:bottom-6",
        className,
      ),
      children: ({ cue }: { cue: string }) => (
        <p className="max-w-[90%] rounded-md bg-black/75 px-2.5 py-1 text-center text-sm leading-snug font-medium whitespace-pre-line text-white @md:text-base @2xl:text-xl">
          {cue}
        </p>
      ),
    } as PartProps<"div", { cue: string }>,
    "div",
  );
}

const feedbackIcons = {
  play: PlayIcon,
  pause: PauseIcon,
  forward: FastForwardIcon,
  backward: RewindIcon,
  volume: Volume2Icon,
  mute: VolumeXIcon,
  captions: CaptionsIcon,
  speed: GaugeIcon,
};

function VideoPlayerFeedback({ className, ...props }: Omit<React.ComponentProps<"div">, "children">) {
  return usePart(
    videoPlayer,
    "feedback",
    {},
    {
      ...props,
      className: cn("pointer-events-none absolute inset-0 z-20 flex items-center justify-center", className),
      children: ({ feedback }: { feedback: VideoPlayerFeedback | null }) => {
        if (!feedback) return null;
        const Icon = feedbackIcons[feedback.kind];
        return (
          <span
            key={feedback.nonce}
            className="animate-out fade-out-0 zoom-out-110 fill-mode-forwards flex flex-col items-center gap-1 rounded-2xl bg-black/55 px-4 py-3 text-xs font-medium text-white delay-300 duration-400 motion-reduce:animate-none"
          >
            <Icon aria-hidden="true" className={cn("size-6", (feedback.kind === "play" || feedback.kind === "pause") && "fill-current")} />
            {feedback.kind === "play" || feedback.kind === "pause" ? null : feedback.text}
          </span>
        );
      },
    } as PartProps<"div", { feedback: VideoPlayerFeedback | null }>,
    "div",
  );
}

function VideoPlayerDefaultOverlays() {
  return (
    <>
      <VideoPlayerLoading />
      <VideoPlayerBigPlayButton />
      <VideoPlayerCaptions />
      <VideoPlayerFeedback />
      <VideoPlayerError />
    </>
  );
}

export {
  VideoPlayer,
  VideoPlayerBigPlayButton,
  VideoPlayerCaptions,
  VideoPlayerCaptionsButton,
  VideoPlayerControlBar,
  VideoPlayerControls,
  VideoPlayerDefaultOverlays,
  VideoPlayerError,
  VideoPlayerFeedback,
  VideoPlayerFullscreenButton,
  VideoPlayerLoading,
  VideoPlayerMuteButton,
  VideoPlayerOverlay,
  VideoPlayerPipButton,
  VideoPlayerPlayButton,
  VideoPlayerSeek,
  VideoPlayerSeekButton,
  VideoPlayerSettings,
  VideoPlayerSpacer,
  VideoPlayerTime,
  VideoPlayerTimeDisplay,
  VideoPlayerVideo,
  VideoPlayerVolume,
  VideoPlayerVolumeSlider,
  createVideoPlayerController,
  formatTime,
  useVideoPlayer,
  videoPlayer,
};
export type {
  VideoPlayerChapter,
  VideoPlayerController,
  VideoPlayerOptions,
  VideoPlayerProps,
  VideoPlayerReason,
  VideoPlayerState,
};
