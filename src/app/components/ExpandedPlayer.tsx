import { Credits } from './Credits'
import {Seek} from './Seek'
import {labels,demoAvailable,startDemo,setVolume} from '../data/audio'
import {useDialog} from '../navigation'
import { useEffect, useRef } from 'react';
import { X, Minimize2, Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Disc3 } from 'lucide-react';
import { UiPlaybackSnapshot } from '../types/ui';
import { PlaceholderSleeve } from './OpenSleeve';

interface ExpandedPlayerProps {
  open: boolean;
  snapshot: UiPlaybackSnapshot & {hardwareVolume: boolean};
  onMinimize: () => void;
  onStopAndClose: () => void;
  onTogglePlayPause: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onToggleMute: () => void;
  onOpenRelease?: (recordId: string) => void;
}

export function ExpandedPlayer({
  open,
  snapshot,
  onMinimize,
  onStopAndClose,
  onTogglePlayPause,
  onPrevious,
  onNext,
  onToggleMute,
  onOpenRelease,
}: ExpandedPlayerProps) {

  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useDialog(open,onMinimize)
  if (!open) return null;

  const isIdle = snapshot.status === 'idle' || snapshot.status === 'unavailable';
  const isPlaying = snapshot.status === 'playing';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Expanded audio player"
      className="fixed inset-0 z-50 bg-[#0A0A0A]/90 backdrop-blur-md flex items-center justify-center md:p-6"
    >
      <div className="w-full h-[100dvh] md:h-auto md:max-h-[95dvh] md:max-w-[960px] bg-[#121316] md:border md:border-white/15 md:rounded-xl p-5 md:p-8 flex flex-col justify-between md:block overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/10">
          <span className="font-mono-meta text-[11px] px-2.5 py-1 rounded border border-[#00D4FF]/40 text-[#00D4FF]">
            {labels[snapshot.status] + (snapshot.extent?' · '+snapshot.extent:'')}
          </span>
          <div className="flex items-center gap-2">
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onMinimize}
              aria-label="Minimize player"
              className="min-h-[44px] px-3 rounded-md border border-white/15 text-xs font-mono-meta text-[#D1D5DB] hover:text-[#F5F5F5] inline-flex items-center gap-1.5"
            >
              <Minimize2 className="w-4 h-4" aria-hidden="true" />
              <span>Minimize</span>
            </button>
            <button
              type="button"
              onClick={onStopAndClose}
              aria-label="Stop and close player"
              className="min-h-[44px] px-3 rounded-md border border-white/15 text-xs font-mono-meta text-[#F87171] hover:border-[#F87171]/60 inline-flex items-center gap-1.5"
            >
              <X className="w-4 h-4" aria-hidden="true" />
              <span>Close</span>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="grid grid-cols-1 md:grid-cols-[320px_1fr] gap-6 md:gap-10 items-center py-6">
          <div className="aspect-square w-full max-w-[320px] mx-auto rounded-lg overflow-hidden border border-white/15 bg-[#1A1C21] flex items-center justify-center">
            {snapshot.sleeveVariant ? (
              <PlaceholderSleeve size={800}
                variant={snapshot.sleeveVariant}
                title={snapshot.releaseTitle ?? 'Track'}
              />
            ) : (
              <Disc3 className="w-20 h-20 text-[#9CA3AF]" aria-hidden="true" />
            )}
          </div>

          <div className="space-y-6">
            <div>
              <h2 className="font-heading text-2xl md:text-3xl font-bold text-[#F5F5F5]">
                {snapshot.trackTitle ?? 'Select a track'}
              </h2>
              <p className="text-sm md:text-base text-[#D1D5DB] mt-1">
                {isIdle
                  ? (demoAvailable()?'Listen to original electronic tracks.':'Audio unavailable')
                  : snapshot.releaseTitle === snapshot.trackTitle ? snapshot.artistName : `${snapshot.artistName ?? ''} — ${snapshot.releaseTitle ?? ''}`}
              </p>
            </div>

            {snapshot.recordId && <Credits id={snapshot.recordId} />}
            {isIdle ? <span>Afterimage · Original demo</span> : <Seek expanded/>}
            {snapshot.status==='error'&&<button className="min-h-11" onClick={onTogglePlayPause}>Retry playback</button>}
            <label className="flex items-center gap-3">Volume
              {snapshot.hardwareVolume?'Use device volume':<input className="h-11 accent-[#00D4FF] min-w-0 flex-1" type="range" min="0" max="1" step=".01" value={snapshot.volume} onChange={e=>setVolume(e.target.valueAsNumber)}/>}
            </label>
            {/* Transport */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onPrevious}
                  disabled={!snapshot.canPrevious || isIdle}
                  aria-label="Previous playable track"
                  className="min-w-[44px] min-h-[44px] rounded-md border border-white/15 flex items-center justify-center text-[#D1D5DB] disabled:opacity-35"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={isIdle ? startDemo : onTogglePlayPause}
                  disabled={isIdle && !demoAvailable()}
                  aria-label={isIdle ? (demoAvailable() ? 'Play original demo' : 'Audio unavailable') : isPlaying ? 'Pause' : 'Play'}
                  className="w-14 h-14 rounded-full bg-[#00D4FF] text-[#0A0A0A] disabled:opacity-35 flex items-center justify-center"
                >
                  {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  disabled={!snapshot.canNext || isIdle}
                  aria-label="Next playable track"
                  className="min-w-[44px] min-h-[44px] rounded-md border border-white/15 flex items-center justify-center text-[#D1D5DB] disabled:opacity-35"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={onToggleMute}
                aria-label={snapshot.muted ? 'Unmute' : 'Mute'}
                className="min-w-[44px] min-h-[44px] px-3 rounded-md border border-white/15 text-xs font-mono-meta text-[#D1D5DB] inline-flex items-center gap-1.5"
              >
                {snapshot.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                <span>{snapshot.muted ? 'Muted' : `${Math.round(snapshot.volume * 100)}%`}</span>
              </button>
            </div>

            {snapshot.recordId && onOpenRelease && (
              <div className="pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    onOpenRelease(snapshot.recordId!);
                    onMinimize();
                  }}
                  className="min-h-[44px] px-4 rounded-md border border-white/20 text-xs font-mono-meta text-[#F5F5F5] hover:border-[#00D4FF]"
                >
                  View Release →
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
