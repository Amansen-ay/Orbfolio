import { useSyncExternalStore } from "react";

/**
 * One <audio> element for the whole page: starting a track stops whatever else was playing.
 * Players read the state below and only show it as theirs when `id` matches.
 */
type AudioState = { id: string | null; playing: boolean; time: number; duration: number; loading: boolean };

let state: AudioState = { id: null, playing: false, time: 0, duration: 0, loading: false };
let element: HTMLAudioElement | null = null;
const listeners = new Set<() => void>();

function set(patch: Partial<AudioState>) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

function audio(): HTMLAudioElement {
  if (element) return element;
  element = new Audio();
  element.preload = "metadata";
  element.addEventListener("timeupdate", () => set({ time: element!.currentTime }));
  element.addEventListener("durationchange", () => set({ duration: Number.isFinite(element!.duration) ? element!.duration : 0 }));
  element.addEventListener("playing", () => set({ playing: true, loading: false }));
  element.addEventListener("waiting", () => set({ loading: true }));
  element.addEventListener("pause", () => set({ playing: false }));
  element.addEventListener("ended", () => set({ playing: false, time: 0 }));
  element.addEventListener("error", () => set({ playing: false, loading: false }));
  return element;
}

export function toggleTrack(id: string, src: string) {
  const player = audio();
  if (state.id === id) {
    if (player.paused) void player.play().catch(() => set({ playing: false, loading: false }));
    else player.pause();
    return;
  }
  player.pause();
  player.src = src;
  set({ id, playing: false, time: 0, duration: 0, loading: true });
  void player.play().catch(() => set({ playing: false, loading: false }));
}

/** Jumps within the current track. Ignored for a track that isn't loaded. */
export function seekTrack(id: string, seconds: number) {
  if (state.id !== id || !element) return;
  element.currentTime = Math.max(0, Math.min(seconds, state.duration || seconds));
  set({ time: element.currentTime });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** This track's playback state (all zeros when another track, or none, is loaded). */
export function useTrack(id: string) {
  const current = useSyncExternalStore(subscribe, () => state);
  const mine = current.id === id;
  return {
    playing: mine && current.playing,
    loading: mine && current.loading,
    time: mine ? current.time : 0,
    duration: mine ? current.duration : 0,
    active: mine,
  };
}
