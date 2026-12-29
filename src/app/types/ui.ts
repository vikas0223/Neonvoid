export type UiScreenId =
  | 'home'
  | 'collection'
  | 'events'
  | 'event-detail'
  | 'profile'
  | 'detail'
  | 'moodboard'
  | 'cart'
  | 'checkout'
  | 'confirmation'
  | 'not-found';

export type DiscoverViewMode = 'grid' | 'archive';
export type SortOption = 'curated' | 'title' | 'artist' | 'newest';
export type CollectionTab = 'wantlist' | 'owned';
export type EventsViewMode = 'all' | 'saved';

export type PlaybackStatus =
  | 'idle'
  | 'loading'
  | 'playing'
  | 'paused'
  | 'buffering'
  | 'seeking'
  | 'ended'
  | 'autoplay-blocked'
  | 'error'
  | 'unavailable';

export interface UiTrack {
  id: string;
  side?: string;
  number: string;
  title: string;
  fullDurationLabel: string;
  playableExtent?: 'excerpt' | 'full';
  playableDurationLabel?: string;
  audioAvailable: boolean;
  externalUrl?: string;
  externalProvider?: string;
}

export interface UiVinylRecord {
  id: string;
  legacyId: number;
  catalogueNumber: string;
  title: string;
  artist: string;
  label?: string;
  format: string;
  genre: string;
  releasedOn?: string;
  priceMinor: number;
  demoPriceFormatted: string;
  curatorialNote?: string;
  sleeveVariant: string;
  artistBio?: string;
  tracks: UiTrack[];
}

export interface UiMusicEvent {
  id: string;
  title: string;
  dateLabel: string;
  timeLabel: string;
  timeZoneLabel: string;
  venue: string;
  city: string;
  description?: string;
  statusLabel: string;
}

export interface UiPlaybackSnapshot {
  status: PlaybackStatus;
  recordId: string | null;
  trackId: string | null;
  trackTitle: string | null;
  artistName: string | null;
  releaseTitle: string | null;
  sleeveVariant: string | null;
  extent: 'excerpt' | 'full' | null;
  elapsedSec: number;
  durationSec: number;
  bufferedPct: number;
  volume: number;
  muted: boolean;
  canPrevious: boolean;
  canNext: boolean;
  errorMessage?: string;
  externalUrl?: string;
  externalProvider?: string;
}

export interface UiCartItem {
  recordId: string;
  quantity: number;
}

