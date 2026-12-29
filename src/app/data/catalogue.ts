import { UiMusicEvent, UiPlaybackSnapshot, UiVinylRecord } from "../types/ui"

export const PROTOTYPE_GENRES = [
  "All",
  "Techno",
  "House",
  "Ambient",
  "Experimental",
  "Minimal",
  "IDM",
] as const

export type Artist = { id: string; name: string }
export type Label = { id: string; name: string }
type Genre = typeof PROTOTYPE_GENRES[number]
export type ArtworkAsset = { id: string; kind: "original-sleeve" }
export type Track = UiVinylRecord["tracks"][number]
export type MusicEvent = UiMusicEvent & { startsAt?: string }
export type VinylRecord = UiVinylRecord & {
  artistId: string
  labelId?: string
  artworkId: string
  genre: Genre
  provenance: "illustrative" | "documented" | "original"
}
export const money = (minor: number) => "€" + (minor / 100).toFixed(2)
import { artists, labels, artwork, editions, licensed } from './openEdition'
export { credits } from './openEdition'
export type Edition = Omit<VinylRecord, "artist" | "artworkId" | "demoPriceFormatted" | "provenance">
export const originals: Edition = {
  id: "studio-01",
  artistId: "studio",
  legacyId: 0,
  catalogueNumber: "NV STUDIO",
  title: "Afterimage",
  format: "Original demo",
  genre: "Experimental",
  priceMinor: 0,
  sleeveVariant: "studio-01",
  tracks: ["Signal Bloom", "Night Relay"].map((title, i) => ({
    id: i ? "relay" : "bloom",
    title,
    number: i ? "02" : "01",
    fullDurationLabel: "0:24",
    playableExtent: "full",
    audioAvailable: true,
  })),
}
export type AudioSource = {
  id: string
  trackId: string
  url: string
  opusUrl?: string
  extent: "full" | "excerpt"
  origin: "original" | "owner" | "licensed"
  cleared: boolean
}
export const sources: AudioSource[] = originals.tracks.map((track) => ({
  id: "source-" + track.id,
  trackId: track.id,
  url: "/audio/" + track.id + ".wav",
  opusUrl: "/audio/" + track.id + ".ogg",
  extent: "full",
  origin: "original",
  cleared: true,
}))
sources.push(...licensed)
export const sourceFor = (trackId: string) =>
  sources.find((x) => x.trackId === trackId && x.cleared)
function resolve(r: Edition): VinylRecord {
  const artist = artists.find((a) => a.id === r.artistId)
  const label = labels.find((l) => l.id === r.labelId)
  if (!artist || (r.labelId && !label)) throw Error("Unknown credit")
  return {
    ...r,
    artist: artist.name,
    label: label?.name,
    artworkId: r.sleeveVariant,
    demoPriceFormatted: money(r.priceMinor),
    provenance:
      r === originals ? "original" : "documented",
  }
}
export const records = editions.map(resolve)
export const studio = resolve(originals)
export const library = [...records, studio]
export const byId = (id: string) => library.find((r) => r.id === id)

export const events: MusicEvent[] = [
  {
    id: "evt-001",
    title: "Deep Techno Sessions",
    dateLabel: "Nov 8",
    timeLabel: "23:00",
    timeZoneLabel: "CET",
    venue: "NEONVOID Store",
    city: "Kreuzberg, Berlin",
    description:
      "Intimate in-store DJ set featuring local Berlin techno selectors.",
    statusLabel: "Demo event · NEONVOID illustration",
  },
  {
    id: "evt-002",
    title: "Modular Synthesis",
    dateLabel: "Nov 10",
    timeLabel: "19:00",
    timeZoneLabel: "CET",
    venue: "NEONVOID Store",
    city: "Kreuzberg, Berlin",
    description:
      "Illustrative modular synthesis listening session.",
    statusLabel: "Demo event · NEONVOID illustration",
  },
  {
    id: "evt-003",
    title: "Ambient Sundays",
    dateLabel: "Nov 12",
    timeLabel: "16:00",
    timeZoneLabel: "CET",
    venue: "NEONVOID Store",
    city: "Kreuzberg, Berlin",
    description: "Afternoon ambient and experimental listening session.",
    statusLabel: "Demo event · NEONVOID illustration",
  },
  {
    id: "evt-004",
    title: "Berlin Underground",
    dateLabel: "Nov 15",
    timeLabel: "22:00",
    timeZoneLabel: "CET",
    venue: "NEONVOID Store",
    city: "Kreuzberg, Berlin",
    description: "Late-evening underground electronic showcase.",
    statusLabel: "Demo event · NEONVOID illustration",
  },
]

export const IDLE_PLAYBACK_SNAPSHOT: UiPlaybackSnapshot = {
  status: "idle",
  recordId: null,
  trackId: null,
  trackTitle: null,
  artistName: null,
  releaseTitle: null,
  sleeveVariant: null,
  extent: null,
  elapsedSec: 0,
  durationSec: 0,
  bufferedPct: 0,
  volume: 0.8,
  muted: false,
  canPrevious: false,
  canNext: false,
}

export function validate(list = library) {
  const tracks = list.flatMap((r) => r.tracks)
  for (const group of [
    list,
    artists,
    labels,
    tracks,
    artwork,
    sources,
    events,
  ]) {
    if (
      new Set(group.map((x) => x.id)).size !== group.length ||
      group.some((x) => !x.id)
    )
      throw Error("Invalid or duplicate identity")
  }
  for (const r of list) {
    if (
      !r.title.trim() ||
      !r.catalogueNumber.trim() ||
      r.genre === "All" ||
      r.tracks.some((t) => !t.title.trim()) ||
      !artists.some((x) => x.id === r.artistId) ||
      (r.labelId && !labels.some((x) => x.id === r.labelId)) ||
      !artwork.some((x) => x.id === r.artworkId) ||
      !PROTOTYPE_GENRES.includes(r.genre) ||
      !Number.isSafeInteger(r.priceMinor) ||
      (r.id !== studio.id && r.priceMinor <= 0)
    )
      throw Error("Invalid edition " + r.id)
  }
  if (
    sources.some((x) => !tracks.some((t) => t.id === x.trackId)) ||
    tracks.some((t) => t.audioAvailable !== Boolean(sourceFor(t.id)))
  )
    throw Error("Invalid audio reference")
}
validate()
