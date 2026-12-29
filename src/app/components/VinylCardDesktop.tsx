import {NowPlaying} from "./RecordMotion"
import {toggleRelease} from '../data/audio'
import {Link} from 'react-router'
import React, { useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { Heart, Play, Pause, ShoppingBag, Check } from 'lucide-react';
import { UiVinylRecord } from '../types/ui';
import { PlaceholderSleeve } from './OpenSleeve';

interface VinylCardDesktopProps {
  record: UiVinylRecord;
  variant?: 'grid' | 'archive';
  isInWantlist?: boolean;
  isOwned?: boolean;
  isPlaying?: boolean;
  reducedMotion?: boolean;
  onOpenRecord: (recordId: string) => void;
  onToggleWantlist?: (recordId: string) => void;
  onPlayTrack?: (recordId: string) => void;
  onAddToCart?: (recordId: string, source?: HTMLElement) => void;
}

/**
 * Consolidated responsive record card & archive row.
 * Preserves NEONVOID's 3D tilt (±7°), spring lift/tap, artwork zoom,
 * diagonal shine sweep, cyan tint, and heart bounce while keeping
 * separates intentional navigation from cover controls.
 */
export function VinylCardDesktop({
  record,
  variant = 'grid',
  isInWantlist = false,
  isOwned = false,
  isPlaying = false,
  reducedMotion = false,
  onOpenRecord,
  onToggleWantlist,
  onPlayTrack,
  onAddToCart,
}: VinylCardDesktopProps) {
  const metadataId = React.useId();
  const [isHovered, setIsHovered] = useState(false);

  const wantActive = isInWantlist;
  const hasPlayableAudio = record.tracks.some((t) => t.audioAvailable);

  // Preserved 3D tilt motion values
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 30 });
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 30 });
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], [7, -7]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], [-7, 7]);

  const pendingFrame = React.useRef(0);
  const cancelTilt = () => {
    cancelAnimationFrame(pendingFrame.current);
    pendingFrame.current = 0;
  };
  React.useEffect(() => {
    const suspend = () => {
      cancelTilt();
      x.set(0);
      y.set(0);
    };
    if (reducedMotion) suspend();
    document.addEventListener('visibilitychange', suspend);
    return () => {
      document.removeEventListener('visibilitychange', suspend);
      cancelTilt();
    };
  }, [reducedMotion, x, y]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || variant === 'archive' || document.hidden || !matchMedia('(pointer: fine)').matches) return;
    const { currentTarget, clientX, clientY } = e;
    cancelTilt();
    pendingFrame.current = requestAnimationFrame(() => {
      const rect = currentTarget.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      x.set((clientX - rect.left) / rect.width - 0.5);
      y.set((clientY - rect.top) / rect.height - 0.5);
    });
  };

  const handleMouseLeave = () => {
    cancelTilt();
    x.set(0);
    y.set(0);
    setIsHovered(false);
  };

  const handleWantClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleWantlist?.(record.id);
  };

  const handlePlayClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (hasPlayableAudio && !onPlayTrack) {
      toggleRelease(record.id);
    } else if (hasPlayableAudio && onPlayTrack) {
      onPlayTrack(record.id);
    }
  };

  const handleCartClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart?.(record.id,e.currentTarget as HTMLElement);
  };

  if (variant === 'archive') {
    return (
      <motion.div data-record={record.id}
        whileHover={reducedMotion ? undefined : { x: 2 }}
        whileTap={reducedMotion ? undefined : { scale: 0.995 }}
        className={`bg-[#121316] border rounded-lg p-3 sm:px-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 transition-colors ${
          isPlaying ? 'border-[#00D4FF]' : 'border-white/10 hover:border-white/25'
        }`}
      >
        <Link
          
          state={{inside:true}} to={"/records/"+record.id}
          className="flex items-center gap-3.5 flex-1 min-w-0 text-left group rounded focus-visible:outline-2 focus-visible:outline-[#00D4FF]"
        >
          <div data-cover className="w-14 h-14 rounded overflow-hidden border border-white/10 shrink-0">
            <PlaceholderSleeve size={160} variant={record.sleeveVariant} title={record.title} />
          </div>
          <div className="min-w-0 flex-1 grid grid-cols-1 md:grid-cols-[90px_1.4fr_1fr] gap-1 md:gap-3 items-center">
            <div className="font-mono-meta text-[11px] text-[#00D4FF]">
              {record.catalogueNumber}
              <span className="text-[#9CA3AF] block text-[10px]">{record.format}</span>
            </div>
            <div className="min-w-0">
              <div className="font-heading font-semibold text-sm text-[#F5F5F5] group-hover:text-[#00D4FF] truncate transition-colors">
                {record.title}
              </div>
              <div className="text-xs text-[#D1D5DB] truncate">{record.artist}</div>
              {isPlaying && <NowPlaying/>}
            </div>
            <div className="font-mono-meta text-[11px] text-[#9CA3AF] hidden md:block">
              {record.genre}
              {isOwned && <span className="ml-2 text-[#22C55E]">✓ OWNED</span>}
            </div>
          </div>
        </Link>

        <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/10">
          <span className="font-mono-meta text-xs text-[#00D4FF]">
            Demo {record.demoPriceFormatted}
          </span>
          <div className="flex items-center gap-1.5">
            {hasPlayableAudio ? (
              <button
                type="button"
                onClick={handlePlayClick}
                aria-label={`${isPlaying ? 'Pause' : 'Play'} ${record.title}`}
                className="min-w-[44px] min-h-[44px] px-2.5 rounded-md border border-white/15 bg-[#1A1C21] text-[#F5F5F5] hover:border-[#00D4FF] flex items-center justify-center"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
            ) : (
              <span className="font-mono-meta text-[10px] text-[#9CA3AF] px-2">Audio N/A</span>
            )}
            <button
              type="button"
              onClick={handleWantClick}
              aria-pressed={wantActive}
              aria-label={wantActive ? `Remove ${record.title} from Wantlist` : `Add ${record.title} to Wantlist`}
              className={`min-w-[44px] min-h-[44px] rounded-md border flex items-center justify-center transition-colors ${
                wantActive
                  ? 'border-[#ff79ae]/60 bg-[#ff79ae]/10 text-[#ff79ae]'
                  : 'border-white/15 text-[#9CA3AF] hover:text-[#F5F5F5]'
              }`}
            >
              <Heart className={`w-4 h-4 ${wantActive ? 'fill-[#ff79ae]' : ''}`} />
            </button>
            <button
              type="button"
              onClick={handleCartClick}
              aria-label={`Add ${record.title} to Demo Cart`}
              className="min-w-[44px] min-h-[44px] rounded-md border border-white/15 text-[#D1D5DB] hover:border-[#00D4FF] hover:text-[#00D4FF] flex items-center justify-center transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      style={reducedMotion ? undefined : { perspective: 1000 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={() => setIsHovered(true)}
      whileHover={reducedMotion ? undefined : { scale: 1.02, y: -2 }}
      whileTap={reducedMotion ? undefined : { scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      <motion.div
        style={
          reducedMotion
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }
        }
      >
        <article data-record={record.id}
          className={`bg-[#121316] border rounded-lg overflow-hidden group relative flex flex-col transition-colors ${
            isPlaying
              ? 'border-[#00D4FF]'
              : isHovered
                ? 'border-[#00D4FF]/60'
                : 'border-white/12'
          }`}
        >
          {/* The link covers the sleeve and title, but sibling actions stay independent. */}
          <div className="relative w-full text-left">
            <div data-cover className="pointer-events-none aspect-square relative overflow-hidden bg-[#101216] border-b border-white/10">
              <div
                className={`w-full h-full transition-all duration-500 ${
                  !reducedMotion ? 'group-hover:scale-105 group-hover:brightness-110' : ''
                }`}
              >
                <PlaceholderSleeve variant={record.sleeveVariant} title={record.title} />
              </div>

              {!reducedMotion && (
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent transition-opacity duration-300 ${
                    isHovered ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              )}

              {/* Owned Badge */}
              {isOwned && (
                <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#0A0A0A]/90 border border-[#22C55E]/50 font-mono-meta text-[10px] text-[#22C55E]">
                  <Check className="w-3 h-3" aria-hidden="true" />
                  OWNED
                </span>
              )}

              {/* Preserved Diagonal Shine Sweep */}
              {!reducedMotion && (
                <motion.div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-br from-white/0 via-white/15 to-white/0 pointer-events-none"
                  initial={{ x: '-100%' }}
                  animate={isHovered ? { x: '100%' } : { x: '-100%' }}
                  transition={{ duration: 0.6 }}
                />
              )}
            </div>
            {isPlaying && <div className="nv-playing-badge"><NowPlaying/></div>}
              <button
                type="button"
                onClick={handleWantClick}
                aria-pressed={wantActive}
                aria-label={
                  wantActive
                    ? `Remove ${record.title} from Wantlist`
                    : `Add ${record.title} to Wantlist`
                }
                className="nv-want">
                <Heart size={20} aria-hidden="true"/>

              </button>
            <div className="nv-cover-tools" data-active={isPlaying}>
              {hasPlayableAudio && <button type="button" onClick={handlePlayClick}
                aria-label={`${isPlaying ? 'Pause' : 'Play'} ${record.title}`}>
                {isPlaying ? <Pause size={22}/> : <Play size={22}/>}
              </button>}
              <button type="button" onClick={handleCartClick} aria-label={`Add ${record.title} to Demo Cart`}>
                <ShoppingBag size={19}/>
              </button>
            </div>

            <div
              className={`p-3.5 pb-2 space-y-1 transition-colors duration-300 ${
                isHovered ? 'bg-[#00D4FF]/[0.03]' : ''
              }`}
            >
              <div id={metadataId} className="font-mono-meta text-[10px] text-[#9CA3AF] truncate">
                {record.catalogueNumber} · {record.format} · {record.genre.toUpperCase()}
              </div>
              <h3
                className={`font-heading font-semibold text-[15px] leading-snug truncate transition-colors duration-200 ${
                  isHovered ? 'text-[#00D4FF]' : 'text-[#F5F5F5]'
                }`}
              >
                {record.title}
              </h3>
              <p className="text-[13px] text-[#D1D5DB] truncate">{record.artist}</p>
            </div>
            <Link
              state={{ inside: true }}
              to={"/records/" + record.id}
              aria-label={`Open ${record.title} by ${record.artist}`}
              aria-describedby={metadataId}
              className="absolute inset-0 z-10 focus-visible:-outline-offset-2"
            />
          </div>

          <div className="px-3.5 py-2.5 mt-auto border-t border-white/10">
            <div className="flex items-center justify-between gap-2">
              <motion.span
                className="font-mono-meta text-xs text-[#00D4FF] font-medium origin-left inline-block"
                animate={
                  !reducedMotion && isHovered
                    ? { scale: 1.05 }
                    : { scale: 1 }
                }
                transition={{ duration: 0.2 }}
              >
                Demo {record.demoPriceFormatted}
              </motion.span>

            </div>

          </div>

          {/* Controlled Cyan Hover Glow (GPU-friendly opacity overlay) */}
          {!reducedMotion && (
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 rounded-lg transition-opacity duration-300 ${
                isHovered ? 'opacity-100' : 'opacity-0'
              }`}
              style={{
                border: '1px solid rgba(0, 212, 255, 0.55)',
                background:
                  'radial-gradient(circle at 50% 0%, rgba(0, 212, 255, 0.08), transparent 65%)',
              }}
            />
          )}
        </article>
      </motion.div>
    </motion.div>
  );
}
