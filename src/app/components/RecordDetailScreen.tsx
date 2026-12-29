import {useEffect} from "react"
import {Pressing} from "./RecordMotion"
import { Credits } from './Credits'
import {play,toggle,useTrack} from '../data/audio'
import { motion } from 'motion/react';
import { ArrowLeft, Heart, ShoppingBag, Check, Disc3 } from 'lucide-react';
import { UiVinylRecord } from '../types/ui';

interface RecordDetailScreenProps {
  record: UiVinylRecord | null;
  isInWantlist: boolean;
  isOwned: boolean;
  reducedMotion?: boolean;
  onBack: () => void;
  onToggleWantlist: (recordId: string) => void;
  onMarkOwned: (recordId: string) => void;
  onAddToCart: (recordId: string, source?: HTMLElement) => void;
}

export function RecordDetailScreen({
  record,
  isInWantlist,
  isOwned,
  reducedMotion = false,
  onBack,
  onToggleWantlist,
  onMarkOwned,
  onAddToCart,
}: RecordDetailScreenProps) {
  const active=useTrack()
  useEffect(()=>{
    function escape(event: KeyboardEvent) {
      if (event.key==='Escape' && !event.defaultPrevented && !document.querySelector('[role=dialog],dialog[open]')) onBack()
    }
    window.addEventListener('keydown',escape)
    return ()=>window.removeEventListener('keydown',escape)
  },[onBack])
  const demo=record?.id==='studio-01'
  if (!record) {
    return (
      <div className="bg-[#121316] border border-white/12 rounded-lg p-8 text-center space-y-4 max-w-lg mx-auto my-8">
        <p className="font-mono-meta text-xs text-[#F87171] uppercase">Unavailable Release</p>
        <h1 className="font-heading text-2xl font-bold text-[#F5F5F5]">
          Release not found
        </h1>
        <p className="text-sm text-[#9CA3AF]">
          The requested record could not be resolved in the current prototype catalogue.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-4 rounded-md bg-[#00D4FF] text-[#0A0A0A] font-semibold text-sm inline-flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Discover
        </button>
      </div>
    );
  }

  return (
    <motion.div data-record={record.id}
      initial={reducedMotion ? false : { y: 12 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-3.5 rounded-md border border-white/15 bg-[#121316] text-xs font-mono-meta text-[#D1D5DB] hover:text-[#F5F5F5] hover:border-white/30 inline-flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back</span>
        </button>

      </div>

      {/* 50/50 Desktop Split / Single-Column Mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] gap-6 lg:gap-9 items-start">
        <div className="space-y-3">
          <Pressing key={record.id} record={record}/>
          <div className="bg-[#121316] border border-white/12 rounded-lg p-3.5 space-y-1.5">
            <div className="font-mono-meta text-[10px] text-[#9CA3AF] uppercase">
              {demo?'Original demo':'NEONVOID editorial illustration'}
            </div>
            <p className="text-xs text-[#D1D5DB]">
              <span className="font-mono-meta text-[#F5F5F5]">{record.catalogueNumber}</span> ·
              Format: <span className="text-[#F5F5F5]">{record.format}</span> · Genre:{' '}
              <span className="text-[#F5F5F5]">{record.genre}</span>
            </p>
            <Credits id={record.id} />
          </div>
        </div>

        <div className="space-y-6 min-w-0">
          <div className="space-y-2">
            <span className="inline-block font-mono-meta text-[11px] px-2.5 py-0.5 rounded border border-[#FF00FF]/40 text-[#FF00FF]">
              {record.catalogueNumber} · {record.genre.toUpperCase()}
            </span>
            <h1 className="font-heading text-3xl lg:text-4xl font-bold italic [overflow-wrap:anywhere] tracking-tight text-[#F5F5F5]">
              {record.title}
            </h1>
            <p className="text-lg text-[#D1D5DB]">{record.artist}</p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <span className="font-mono-meta text-2xl font-semibold text-[#00D4FF]">
                {demo?'Original demo':record.demoPriceFormatted}
              </span>
              <span className="font-mono-meta text-[11px] px-2 py-0.5 rounded border border-[#00D4FF]/40 text-[#00D4FF]">
                {demo?'LISTEN ONLY':'DEMO PRICE · NO REAL CHECKOUT'}
              </span>
            </div>
          </div>

          {/* Collection & Demo Commerce Actions */}
          <div className="flex flex-wrap gap-2.5">
            {!demo&&<button
              type="button"
                onClick={e => onAddToCart(record.id,e.currentTarget)}
              className="min-h-[44px] px-5 rounded-md bg-[#00D4FF] text-[#0A0A0A] font-semibold text-sm inline-flex items-center gap-2 hover:bg-[#33DDFF] transition-colors"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>Add to Demo Cart</span>
            </button>}

            <button
              type="button"
              onClick={() => onToggleWantlist(record.id)}
              aria-pressed={isInWantlist}
              className={`min-h-[44px] px-4 rounded-md border text-sm inline-flex items-center gap-2 transition-colors ${
                isInWantlist
                  ? 'border-[#ff79ae] bg-[#ff79ae]/10 text-[#ff79ae] font-semibold'
                  : 'border-white/20 text-[#F5F5F5] hover:border-[#ff79ae]/60'
              }`}
            >
              <Heart className={`w-4 h-4 ${isInWantlist ? 'fill-[#ff79ae]' : ''}`} aria-hidden="true" />
              <span>Add to Wantlist</span>
            </button>

            <button
              type="button"
              onClick={() => onMarkOwned(record.id)}
              aria-pressed={isOwned}
              className={`min-h-[44px] px-4 rounded-md border text-sm inline-flex items-center gap-2 transition-colors ${
                isOwned
                  ? 'border-[#22C55E] bg-[#22C55E]/10 text-[#22C55E] font-semibold'
                  : 'border-white/20 text-[#F5F5F5] hover:border-[#22C55E]/60'
              }`}
            >
              {isOwned ? <Check className="w-4 h-4" aria-hidden="true" /> : <Disc3 className="w-4 h-4" aria-hidden="true" />}
              <span>{isOwned ? 'Owned' : 'Mark as Owned'}</span>
            </button>
          </div>

          {/* Tracklist */}
          <div className="bg-[#121316] border border-white/12 rounded-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-heading font-semibold text-base text-[#F5F5F5]">
              Tracklist · Side A
              </h2>
              <span className="font-mono-meta text-[10px] text-[#9CA3AF]">
                {demo?'ORIGINAL · FULL TRACKS':record.tracks.some(t=>t.audioAvailable)?'LISTEN':'AUDIO UNAVAILABLE'}
              </span>
            </div>

            {record.tracks.length === 0 ? (
              <div className="p-4 text-sm text-[#9CA3AF]">
                Tracklist metadata unavailable for this preview.
              </div>
            ) : (
              <div className="divide-y divide-white/10">
                {record.tracks.map((track) => (
                  <div
                    key={track.id}
                    className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 hover:bg-white/[0.03] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono-meta text-xs text-[#9CA3AF] w-7 shrink-0">
                        {track.number}
                      </span>
                      <span className="text-sm text-[#F5F5F5] break-words">{track.title}</span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono-meta text-[11px] text-[#9CA3AF]">
                        {track.audioAvailable?<button className="min-h-11 min-w-11 text-[#00D4FF]" onClick={()=>active.startsWith(track.id+':')?toggle():play(record.id,track.id)}>{active===track.id+':playing'?'Pause':'Play'} {track.number} · {track.playableExtent}</button>:'Audio unavailable'}
                      </span>
                      <span className="font-mono-meta text-xs text-[#D1D5DB]">
                        {track.fullDurationLabel}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Artist / Curatorial Notes */}
          {(record.artistBio || record.curatorialNote) && (
            <div className="bg-[#121316] border border-white/12 rounded-lg p-4 space-y-2">
              <h2 className="font-heading font-semibold text-base text-[#F5F5F5]">
                Release Notes
              </h2>
              <p className="text-sm text-[#D1D5DB] leading-relaxed">
                {record.artistBio || record.curatorialNote}
              </p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
