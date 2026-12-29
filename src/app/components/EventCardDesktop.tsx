import {Link} from 'react-router'
import { useState } from 'react';
import { motion } from 'motion/react';
import { MapPin, Clock, Bookmark, ArrowRight } from 'lucide-react';
import { UiMusicEvent } from '../types/ui';

interface EventCardDesktopProps {
  event: UiMusicEvent;
  isSaved?: boolean;
  reducedMotion?: boolean;
  onToggleSave?: (eventId: string) => void;
  onOpenDetail?: (eventId: string) => void;
}

/**
 * Preserved EventCardDesktop with hover lift (-4px), tactile tap (0.98),
 * shine sweep, and row hover shift, updated for honest Save Event semantics
 * (no fabricated attendance counts or live/sold-out claims).
 */
export function EventCardDesktop({
  event,
  isSaved = false,
  reducedMotion = false,
  onToggleSave,
  onOpenDetail,
}: EventCardDesktopProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.article
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={reducedMotion ? undefined : { y: -4 }}
      whileTap={reducedMotion ? undefined : { scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      className={`bg-[#121316] border rounded-lg p-5 relative overflow-hidden transition-colors ${
        isHovered ? 'border-[#00D4FF]/60' : 'border-white/12'
      }`}
    >
      {/* Preserved Shine Sweep */}
      {!reducedMotion && (
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none"
          initial={{ x: '-100%' }}
          animate={isHovered ? { x: '100%' } : { x: '-100%' }}
          transition={{ duration: 0.7 }}
        />
      )}

      <div className="relative z-10 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-md bg-[#1A1C21] border border-[#00D4FF]/35 flex flex-col items-center justify-center shrink-0">
              <span className="font-mono-meta text-[10px] text-[#00D4FF] uppercase leading-none">
                {event.dateLabel.split(' ')[0]}
              </span>
              <span className="font-heading text-base font-bold text-[#F5F5F5] leading-tight">
                {event.dateLabel.split(' ')[1]?.replace(',', '') ?? '—'}
              </span>
            </div>
            <div className="space-y-0.5">
              <span className="font-mono-meta text-[10px] text-[#00D4FF] uppercase block">
                {event.dateLabel}
              </span>
              <span className="font-mono-meta text-[10px] text-[#9CA3AF] uppercase block">
                {event.statusLabel}
              </span>
            </div>
          </div>
          <span
            aria-hidden="true"
            className="w-2 h-8 rounded-full bg-gradient-to-b from-[#00D4FF] to-[#FF00FF]/70 shrink-0"
          />
        </div>

        <div>
          <img src={'/art/'+event.id+'.png'} alt="" width={1200} height={760} className="w-full rounded mb-3" loading="lazy" decoding="async" onError={e=>{e.currentTarget.hidden=true}} />
          <h2
            className={`font-heading text-xl font-bold transition-colors duration-200 ${
              isHovered ? 'text-[#00D4FF]' : 'text-[#F5F5F5]'
            }`}
          >
            {event.title}
          </h2>
          <div className="mt-2 space-y-1 text-sm text-[#D1D5DB]">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#00D4FF] shrink-0" aria-hidden="true" />
              <span>
                {event.timeLabel} {event.timeZoneLabel}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#FF00FF] shrink-0" aria-hidden="true" />
              <span>
                {event.venue} · {event.city}
              </span>
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-white/10 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onToggleSave?.(event.id)}
            aria-pressed={isSaved}
            className={`min-h-[44px] px-4 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
              isSaved
                ? 'bg-[#00D4FF] text-[#0A0A0A]'
                : 'border border-white/20 text-[#F5F5F5] hover:border-[#00D4FF]'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-[#0A0A0A]' : ''}`} aria-hidden="true" />
            <span>{isSaved ? 'Saved Event' : 'Save Event'}</span>
          </button>

          <Link
            
            state={{inside:true}} to={"/events/"+event.id}
            className="min-h-[44px] px-3.5 rounded-md border border-white/15 text-xs font-mono-meta text-[#D1D5DB] hover:text-[#F5F5F5] hover:border-white/35 inline-flex items-center gap-1.5"
          >
            <span>Event Details</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
