import { useSyncExternalStore } from "react"
import {
  byId, records,
  IDLE_PLAYBACK_SNAPSHOT,
  sourceFor,
  type AudioSource,
} from "./catalogue"
import { current, send } from "./store"
import type { PlaybackStatus, UiPlaybackSnapshot } from "../types/ui"

interface Session extends UiPlaybackSnapshot {
  generation: number
  sourceId: string | null
  seekable: number[][]
  buffered: number[][]
  fullDurationLabel?: string
  hardwareVolume: boolean
}
const ranges = (r: TimeRanges) =>
  Array.from({ length: r.length }, (_, i) => [r.start(i), r.end(i)])
const empty = (): Session => ({
  ...IDLE_PLAYBACK_SNAPSHOT,
  generation: 0,
  sourceId: null,
  seekable: [],
  buffered: [],
  hardwareVolume: false,
})
const media = new Audio()
media.preload = "none"
let snapshot = empty(),
  generation = 0,
  attempt = 0
let events = new AbortController()
const listeners = new Set<() => void>()
const subscribe = (cb: () => void) => {
  listeners.add(cb)
  return () => {
    listeners.delete(cb)
  }
}
export const usePlayback = () => useSyncExternalStore(subscribe, () => snapshot)
export const usePlaying = () =>
  useSyncExternalStore(subscribe, () =>
    snapshot.status === "playing" ? snapshot.recordId : null,
  )
export const useTrack = () =>
  useSyncExternalStore(
    subscribe,
    () => snapshot.trackId + ":" + snapshot.status,
  )
function update(p: Partial<Session>) {
  snapshot = { ...snapshot, ...p }
  listeners.forEach((cb) => cb())
}
export const labels: Record<PlaybackStatus, string> = {
  idle: "Select a track",
  loading: "Loading track…",
  playing: "Playing",
  paused: "Paused",
  buffering: "Buffering…",
  seeking: "Seeking…",
  ended: "Ended",
  "autoplay-blocked": "Play to resume",
  error: "Unable to play track",
  unavailable: "Audio unavailable",
}
export function applyVolume() {
  const { volume, muted } = current().preferences
  try {
    media.volume = volume
  } catch {
    /* Device-controlled volume */
  }
  media.muted = muted
  update({
    volume: media.volume,
    muted,
    hardwareVolume: Math.abs(media.volume - volume) > 0.01,
  })
}
export function setVolume(volume: number) {
  if (Number.isFinite(volume) && volume >= 0 && volume <= 1) {
    send({ kind: "preferences", value: { volume } })
    applyVolume()
  }
}
export function mute() {
  send({ kind: "preferences", value: { muted: !media.muted } })
  applyVolume()
}
function release() {
  generation++
  attempt++
  events.abort()
  events = new AbortController()
  media.pause()
  media.removeAttribute("src")
  media.load()
}
export function stop() {
  release()
  update({ ...empty(), volume: media.volume, muted: media.muted, generation })
}
function resume() {
  const token = ++attempt
  update({ status: "loading" })
  media.play().catch((err: DOMException) => {
    if (token === attempt)
      update({
        status: err.name === "NotAllowedError" ? "autoplay-blocked" : "error",
      })
  })
}
function attach(source: AudioSource) {
  const token = generation
  const delivery = source.opusUrl && media.canPlayType('audio/ogg; codecs="opus"')
    ? source.opusUrl : source.url
  const url = new URL(delivery, location.href).href
  const eventsToWatch = [
    "loadstart",
    "loadedmetadata",
    "durationchange",
    "canplay",
    "playing",
    "pause",
    "waiting",
    "stalled",
    "seeking",
    "seeked",
    "timeupdate",
    "progress",
    "ended",
    "error",
    "volumechange",
  ]
  let started = false
  for (const name of eventsToWatch)
    media.addEventListener(
      name,
      () => {
        if (
          token !== generation ||
          media.src !== url ||
          (media.currentSrc && media.currentSrc !== url)
        )
          return
        const durationSec = Number.isFinite(media.duration) ? media.duration : 0
        const buffered = ranges(media.buffered)
        let status = snapshot.status
        if (media.error) status = "error"
        else if (media.ended) status = "ended"
        else if (name === "playing" && !media.paused) {
          started = true
          status = "playing"
        } else if (name === "pause" && media.paused && started)
          status = "paused"
        else if (media.seeking) status = "seeking"
        else if (name === "seeked")
          status = media.paused
            ? "paused"
            : started && media.readyState >= 3
              ? "playing"
              : "buffering"
        else if (
          (name === "waiting" || name === "stalled") &&
          !media.paused &&
          media.readyState < 3
        )
          status = "buffering"
        update({
          status,
          durationSec,
          elapsedSec: media.currentTime || 0,
          buffered,
          seekable: ranges(media.seekable),
          bufferedPct: durationSec
            ? Math.min(100, (100 * (buffered.at(-1)?.[1] ?? 0)) / durationSec)
            : 0,
          volume: media.volume,
          muted: media.muted,
        })
      },
      { signal: events.signal },
    )
  media.src = url
  resume()
}
export function play(recordId: string, trackId?: string) {
  const r = byId(recordId)
  const tracks = r?.tracks.filter((t) => sourceFor(t.id)) ?? []
  const position = records.findIndex(item => item.id === recordId)
  const index = trackId ? tracks.findIndex((t) => t.id === trackId) : 0
  const track = tracks[index]
  const source = track && sourceFor(track.id)
  if (!source || !r) {
    if (!snapshot.trackId) update({ status: "unavailable" })
    return
  }
  release()
  update({
    ...empty(),
    status: "loading",
    recordId,
    trackId: track.id,
    trackTitle: track.title,
    artistName: r.artist,
    releaseTitle: r.title,
    sleeveVariant: r.sleeveVariant,
    extent: source.extent,
    sourceId: source.id,
    generation,
    fullDurationLabel: track.fullDurationLabel,
    canPrevious: position >= 0 ? position > 0 : index > 0,
    canNext: position >= 0 ? position < records.length - 1 : index < tracks.length - 1,
  })
  applyVolume()
  attach(source)
}
export function toggle() {
  if (!snapshot.trackId || !snapshot.recordId) return
  if (snapshot.status === "error")
    return play(snapshot.recordId, snapshot.trackId)
  if (media.paused) return resume()
  attempt++
  media.pause()
  update({ status: "paused" })
}
export function adjacent(delta: number) {
  const r = byId(snapshot.recordId ?? "")
  const position = records.findIndex(item => item.id === r?.id)
  if (position >= 0) {
    const target = records[position + delta]
    if (target) play(target.id)
    return
  }
  const list = r?.tracks.filter((t) => sourceFor(t.id)) ?? []
  const next = list[list.findIndex((t) => t.id === snapshot.trackId) + delta]
  if (next && r) play(r.id, next.id)
}
export function seek(n: number) {
  if (!Number.isFinite(n) || !media.seekable.length) return
  const candidates = ranges(media.seekable).map(([a, b]) =>
    Math.max(a, Math.min(n, b)),
  )
  media.currentTime = candidates.sort(
    (a, b) => Math.abs(a - n) - Math.abs(b - n),
  )[0]
  // Keep the controlled slider in sync before change fires and the async seeked event arrives.
  update({ elapsedSec: media.currentTime })
}
if (import.meta.hot) import.meta.hot.dispose(stop)

export function toggleRelease(id: string) {
  if (snapshot.recordId === id) toggle()
  else play(id)
}

export function demoAvailable() {
  return !!byId("studio-01")?.tracks.some(track => sourceFor(track.id))
}
export function startDemo() {
  if (demoAvailable()) play("studio-01")
}
