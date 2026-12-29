import {Vinyl} from "./RecordMotion"
import {Seek} from './Seek'
import {labels,demoAvailable,startDemo,setVolume,usePlayback} from '../data/audio'
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Maximize2, Disc3 } from 'lucide-react';
import { UiPlaybackSnapshot } from '../types/ui';


interface PersistentMiniPlayerProps {
  snapshot: UiPlaybackSnapshot & {hardwareVolume: boolean};
  onTogglePlayPause: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onToggleMute: () => void;
  onExpand: () => void;
  onOpenRelease?: (recordId: string) => void;
}

function formatSec(sec: number) {
  if (!Number.isFinite(sec) || sec <= 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Persistent adaptive mini-player (Desktop 106px 3-zone, Tablet adaptive, Mobile 68px above tabs).
 * Shared transport for the native audio session.
 * Never displays simulated moving progress or fake waveforms.
 */
export function PersistentMiniPlayer({
  snapshot,
  onTogglePlayPause,
  onPrevious,
  onNext,
  onToggleMute,
  onExpand,
  onOpenRelease,
}: PersistentMiniPlayerProps) {
  const isIdle = snapshot.status === 'idle' || snapshot.status === 'unavailable';
  const isPlaying = snapshot.status === 'playing';
  const progressPct =
    snapshot.durationSec > 0
      ? Math.min(100, Math.max(0, (snapshot.elapsedSec / snapshot.durationSec) * 100))
      : 0;

  return (
    <section data-running={isPlaying}
      aria-label="Audio player bar"
      className="fixed left-0 right-0 z-40 bg-[#121316]/95 backdrop-blur-md border-t border-white/15 bottom-[calc(64px+env(safe-area-inset-bottom))] md:bottom-0"
    >
      <span className="sr-only" role="status">{labels[snapshot.status]} {snapshot.trackTitle}</span>
      {/* Mobile Top 2px Progress Indicator */}
      <div className="md:hidden h-[2px] w-full bg-[#2A2D34]" aria-hidden="true">
        <div
          className="h-full bg-[#00D4FF] transition-[width] duration-150"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Mobile Layout (< 768px): 66px + 2px = 68px */}
      <div className="md:hidden h-[66px] px-2 flex items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={onExpand}
          aria-label={`Expand player · ${snapshot.trackTitle ?? "Studio"}`}
          title={`Expand player · ${snapshot.trackTitle ?? "Studio"}`}
          className="flex items-center gap-2.5 min-w-0 flex-1 text-left"

        >
          <span className="sr-only">Expand audio player </span>
          <div aria-hidden="true" className="nv-small-disc w-11 h-11 rounded border border-white/15 bg-[#1A1C21] flex items-center justify-center shrink-0 overflow-hidden">
            {snapshot.sleeveVariant ? (
              <Vinyl id={snapshot.recordId!} title={snapshot.trackTitle ?? ""} playing={isPlaying}/>
            ) : (
              <Disc3 className="w-5 h-5 text-[#9CA3AF]" aria-hidden="true" />
            )}
          </div>
          <div className="min-w-0">
            <div className="text-xs leading-tight font-semibold text-[#F5F5F5] line-clamp-2">
              {snapshot.trackTitle ?? 'Select a track'}
            </div>
            <div aria-hidden={!isIdle} className="font-mono-meta text-[10px] text-[#9CA3AF] truncate">
              {isIdle
                ? (demoAvailable()?'Original demos':'Audio unavailable')
                : `${labels[snapshot.status]} · ${snapshot.artistName} · ${formatSec(snapshot.elapsedSec)}/${formatSec(snapshot.durationSec)}`}
            </div>
          </div>
          <Maximize2 size={13} aria-hidden="true" className="shrink-0 text-[#9ca3af]"/>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={isIdle && !demoAvailable()} onClick={isIdle ? startDemo : onTogglePlayPause}
            
            aria-label={isPlaying ? 'Pause' : isIdle?(demoAvailable()?'Play original demo':'Audio unavailable'):snapshot.status==='error'?'Retry playback':'Play'}
            title={isPlaying ? 'Pause' : isIdle?(demoAvailable()?'Play original demo':'Audio unavailable'):snapshot.status==='error'?'Retry playback':'Play'}
            className="w-11 h-11 rounded-full bg-[#00D4FF] text-[#0A0A0A] disabled:opacity-35 flex items-center justify-center font-bold"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
          </button>

        </div>
      </div>

      {/* Tablet Adaptive Layout (768px - 1023px): 76px */}
      <div className="hidden md:flex lg:hidden h-[76px] px-5 items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="nv-small-disc w-12 h-12 rounded border border-white/15 bg-[#1A1C21] flex items-center justify-center shrink-0 overflow-hidden">
            {snapshot.sleeveVariant ? (
              <Vinyl id={snapshot.recordId!} title={snapshot.trackTitle ?? ""} playing={isPlaying}/>
            ) : (
              <Disc3 className="w-5 h-5 text-[#9CA3AF]" aria-hidden="true" />
            )}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-[#F5F5F5] truncate">
              {snapshot.trackTitle ?? 'Select a track'}
            </div>
            <div className="font-mono-meta text-[11px] text-[#9CA3AF] truncate">
              {isIdle
                ? (demoAvailable()?'Original demos':'Audio unavailable')
                : `${labels[snapshot.status]} · ${snapshot.artistName} · ${formatSec(snapshot.elapsedSec)} / ${formatSec(snapshot.durationSec)}`}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onPrevious}
            disabled={!snapshot.canPrevious || isIdle}
            aria-label="Previous track"
            title="Previous track"
            className="min-w-[44px] min-h-[44px] rounded-md text-[#D1D5DB] disabled:opacity-35 flex items-center justify-center hover:bg-white/5"
          >
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={isIdle && !demoAvailable()} onClick={isIdle ? startDemo : onTogglePlayPause}
            
            aria-label={isPlaying ? 'Pause' : isIdle?(demoAvailable()?'Play original demo':'Audio unavailable'):snapshot.status==='error'?'Retry playback':'Play'}
            title={isPlaying ? 'Pause' : isIdle?(demoAvailable()?'Play original demo':'Audio unavailable'):snapshot.status==='error'?'Retry playback':'Play'}
            className="w-11 h-11 rounded-full bg-[#00D4FF] text-[#0A0A0A] disabled:opacity-35 flex items-center justify-center"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={!snapshot.canNext || isIdle}
            aria-label="Next track"
            title="Next track"
            className="min-w-[44px] min-h-[44px] rounded-md text-[#D1D5DB] disabled:opacity-35 flex items-center justify-center hover:bg-white/5"
          >
            <SkipForward className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onExpand}
            aria-label="Expand audio player"
            title="Expand audio player"
            className="min-h-[44px] px-3 rounded-md border border-[#00D4FF]/40 font-mono-meta text-xs text-[#00D4FF] hover:bg-[#00D4FF]/10 inline-flex items-center gap-1.5"
          >
            <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
            
          </button>
        </div>
      </div>

      <div className="hidden lg:grid nv-deck">
        {/* Left Zone */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="nv-small-disc w-[52px] h-[52px] rounded border border-white/15 bg-[#1A1C21] flex items-center justify-center shrink-0 overflow-hidden">
            {snapshot.sleeveVariant ? (
              <Vinyl id={snapshot.recordId!} title={snapshot.trackTitle ?? ""} playing={isPlaying}/>
            ) : (
              <Disc3 className="w-6 h-6 text-[#9CA3AF]" aria-hidden="true" />
            )}
          </div>
          <div className="min-w-0">
            <div className="nv-track-title" title={snapshot.trackTitle ?? undefined}>
              {snapshot.trackTitle ?? 'Select a track'}
            </div>
            <div className="text-xs text-[#9CA3AF] mt-1">
              {isIdle ? (demoAvailable()?'Original demos':'Audio unavailable')
                : `${labels[snapshot.status]} · ${snapshot.artistName} · ${snapshot.extent ?? ''}`}
            </div>
          </div>
        </div>

        {/* Center Zone */}
        <div className="flex min-w-0 flex-col items-center gap-1">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onPrevious}
              disabled={!snapshot.canPrevious || isIdle}
              aria-label="Previous playable track"
              title="Previous playable track"
              className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded text-[#D1D5DB] disabled:opacity-35 hover:text-[#F5F5F5]"
            >
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={isIdle && !demoAvailable()} onClick={isIdle ? startDemo : onTogglePlayPause}
              
              aria-label={isPlaying ? 'Pause playback' : isIdle?(demoAvailable()?'Play original demo':'Audio unavailable'):snapshot.status==='error'?'Retry playback':'Play'}
              title={isPlaying ? 'Pause playback' : isIdle?(demoAvailable()?'Play original demo':'Audio unavailable'):snapshot.status==='error'?'Retry playback':'Play'}
              className="w-[38px] h-[38px] rounded-full bg-[#00D4FF] text-[#0A0A0A] disabled:opacity-35 flex items-center justify-center hover:bg-[#33DDFF] transition-colors"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={!snapshot.canNext || isIdle}
              aria-label="Next playable track"
              title="Next playable track"
              className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded text-[#D1D5DB] disabled:opacity-35 hover:text-[#F5F5F5]"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-center gap-2.5 w-full max-w-[420px]">
            <span className="font-mono-meta text-[11px] text-[#9CA3AF]">
              {formatSec(snapshot.elapsedSec)}
            </span>
            <Seek/>
            <span className="font-mono-meta text-[11px] text-[#9CA3AF]">
              {formatSec(snapshot.durationSec)}
            </span>
          </div>
        </div>

        {/* Right Zone */}
        <div className="nv-options">
          <div className="flex items-center">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={snapshot.muted ? 'Unmute audio' : 'Mute audio'}
            title={snapshot.muted ? 'Unmute audio' : 'Mute audio'}
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded text-[#9CA3AF] hover:text-[#F5F5F5]"
          >
            {snapshot.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          {!snapshot.hardwareVolume && <input type="range" aria-label="Volume" className="w-16 h-10 accent-[#00D4FF]" min={0} max={1} step={0.01} value={snapshot.volume} onChange={e=>setVolume(e.currentTarget.valueAsNumber)}/>}
          <button
            type="button"
            onClick={onExpand}
            aria-label="Expand audio player"
            title="Expand audio player"
            className="min-h-[36px] px-3 rounded border border-[#00D4FF]/40 font-mono-meta text-[11px] text-[#00D4FF] hover:bg-[#00D4FF]/10 inline-flex items-center gap-1.5"
          >
            <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          </div>
          <button type="button" className="nv-view" disabled={!snapshot.recordId || !onOpenRelease}
            onClick={() => snapshot.recordId && onOpenRelease?.(snapshot.recordId)}>
            View release
          </button>
        </div>
      </div>
    </section>
  );
}
