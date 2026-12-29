import { useState, useEffect } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'motion/react';
import { Disc3, Music, MapPin, Sparkles, ChevronRight, Pause, Play } from 'lucide-react';
import { Button } from './ui/button';

interface OnboardingProps {
  reducedMotion?: boolean;
  onComplete: () => void;
}

const SLIDES = [
  {
    icon: Music,
    title: 'NEONVOID',
    subtitle: "Berlin's Underground Electronic Music Hub",
    color: 'var(--neon-blue)',
  },
  {
    icon: Disc3,
    title: 'Curated Records',
    subtitle: 'Discover rare techno, house, and experimental vinyl',
    color: 'var(--neon-magenta)',
  },
  {
    icon: MapPin,
    title: 'Live Events',
    subtitle: 'In-store DJ sets in the heart of Kreuzberg',
    color: 'var(--neon-blue)',
  },
  {
    icon: Sparkles,
    title: 'Welcome to the Void',
    subtitle: 'Experience the future of music discovery',
    color: 'var(--neon-magenta)',
  },
] as const;

/**
 * Restored & modernized Figma Make 5-part onboarding sequence:
 * 0. Animated NEONVOID logo reveal (3000ms, rotating vinyl icon, gradient wordmark, animated underline)
 * 1. NEONVOID introduction (3500ms)
 * 2. Curated Records (3500ms)
 * 3. Live Events (3500ms)
 * 4. Welcome to the Void (user-controlled final slide with Enter The Void CTA)
 *
 * Uses MotionValues + springs (zero per-frame React state on mousemove),
 * viewport-relative 3D vinyl record sizing, lightweight blurs, hidden-tab suspension,
 * and full system + app reduced-motion compliance.
 */
export function Onboarding({ reducedMotion = false, onComplete }: OnboardingProps) {
  const [step, setStep] = useState(reducedMotion ? 1 : 0);
  const [showLogo, setShowLogo] = useState(!reducedMotion);
  const [isPaused, setIsPaused] = useState(reducedMotion);
  const [isHidden, setIsHidden] = useState(
    typeof document !== 'undefined' ? document.hidden : false
  );

  // Motion-value pointer parallax (-10..10 normalized delta; zero React rerenders)
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const bgX = useSpring(useTransform(rawX, (v) => v * -2), { stiffness: 75, damping: 20 });
  const bgY = useSpring(useTransform(rawY, (v) => v * -2), { stiffness: 75, damping: 20 });
  const bgRotateX = useSpring(useTransform(rawY, (v) => v * 0.45), { stiffness: 75, damping: 20 });
  const bgRotateY = useSpring(useTransform(rawX, (v) => v * 0.45), { stiffness: 75, damping: 20 });

  const vinylRotateX = useSpring(useTransform(rawY, (v) => 42 + v * 0.8), {
    stiffness: 50,
    damping: 18,
  });
  const vinylRotateY = useSpring(useTransform(rawX, (v) => v * 1.6), {
    stiffness: 50,
    damping: 18,
  });

  useEffect(() => {
    const onVisibility = () => {
      const hidden = document.hidden;
      setIsHidden(hidden);
      if (hidden) {
        rawX.set(0);
        rawY.set(0);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [rawX, rawY]);

  useEffect(() => {
    if (reducedMotion) {
      rawX.set(0);
      rawY.set(0);
      return;
    }
    const fineMq = window.matchMedia('(pointer: fine)');
    const handleMouseMove = (e: MouseEvent) => {
      if (!fineMq.matches || document.hidden || reducedMotion) return;
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      rawX.set((e.clientX / vw - 0.5) * 20);
      rawY.set((e.clientY / vh - 0.5) * 20);
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [reducedMotion, rawX, rawY]);

  useEffect(() => {
    if (reducedMotion) {
      setShowLogo(false);
      setStep(1);
      setIsPaused(true);
      return;
    }
    if (!showLogo || isHidden || isPaused) return;
    const logoTimer = window.setTimeout(() => {
      setShowLogo(false);
      setStep(1);
    }, 3000);
    return () => window.clearTimeout(logoTimer);
  }, [reducedMotion, showLogo, isHidden, isPaused]);

  useEffect(() => {
    if (showLogo || isPaused || reducedMotion || isHidden) return;
    if (step > 0 && step < 4) {
      const timer = window.setTimeout(() => {
        setStep((s) => Math.min(4, s + 1));
      }, 3500);
      return () => window.clearTimeout(timer);
    }
  }, [showLogo, step, isPaused, reducedMotion, isHidden]);

  const currentSlide = SLIDES[Math.max(0, step - 1)];
  const SlideIcon = currentSlide.icon;
  const suspendMotion = reducedMotion || isHidden;

  return (
    <div
      className="fixed inset-0 z-50 min-h-[100dvh] bg-[#0A0A0A] text-[#F5F5F5] overflow-y-auto overflow-x-hidden flex flex-col justify-between p-4 sm:p-8 md:p-12"
      style={suspendMotion ? undefined : { perspective: '1000px' }}
    >
      {/* 3D Immersive Background Layer (MotionValue parallax + Perspective Grid) */}
      <motion.div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none overflow-hidden"
        style={
          suspendMotion
            ? undefined
            : {
                x: bgX,
                y: bgY,
                rotateX: bgRotateX,
                rotateY: bgRotateY,
              }
        }
      >
        <motion.div
          className="absolute -top-12 left-[10%] md:left-1/4 w-[min(90vw,560px)] h-[min(90vw,560px)] rounded-full blur-2xl"
          style={{
            background: 'radial-gradient(circle, rgba(0,212,255,0.16) 0%, transparent 70%)',
          }}
          animate={
            suspendMotion
              ? { scale: 1, opacity: 0.28 }
              : {
                  scale: [1, 1.25, 1],
                  opacity: [0.3, 0.6, 0.3],
                  x: [0, 48, 0],
                  y: [0, 28, 0],
                }
          }
          transition={
            suspendMotion ? { duration: 0 } : { duration: 12, repeat: Infinity, ease: 'easeInOut' }
          }
        />
        <motion.div
          className="absolute -bottom-16 right-[8%] md:right-1/4 w-[min(90vw,560px)] h-[min(90vw,560px)] rounded-full blur-2xl"
          style={{
            background: 'radial-gradient(circle, rgba(255,0,255,0.14) 0%, transparent 70%)',
          }}
          animate={
            suspendMotion
              ? { scale: 1, opacity: 0.22 }
              : {
                  scale: [1.15, 0.95, 1.15],
                  opacity: [0.25, 0.55, 0.25],
                  x: [0, -48, 0],
                  y: [0, -28, 0],
                }
          }
          transition={
            suspendMotion ? { duration: 0 } : { duration: 15, repeat: Infinity, ease: 'easeInOut' }
          }
        />

        {/* Perspective Grid */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
            transform: 'perspective(500px) rotateX(60deg) translateY(80px) translateZ(-160px)',
          }}
        />
      </motion.div>

      {/* Large Persistent 3D Spinning Vinyl Record behind slide content */}
      <AnimatePresence>
        {!showLogo && (
          <motion.div
            aria-hidden="true"
            initial={suspendMotion ? { opacity: 0.9, scale: 1 } : { opacity: 0, scale: 0.65, y: 120 }}
            animate={{ opacity: 0.95, scale: 1, y: 48 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            style={
              suspendMotion
                ? undefined
                : {
                    rotateX: vinylRotateX,
                    rotateY: vinylRotateY,
                    transformStyle: 'preserve-3d',
                  }
            }
            className="fixed left-1/2 top-[56%] -translate-x-1/2 -translate-y-1/2 w-[min(92vw,720px)] h-[min(92vw,720px)] pointer-events-none z-0"
          >
            <div
              className={`w-full h-full rounded-full border border-white/10 bg-black/45 relative flex items-center justify-center ${
                suspendMotion ? 'nv-vinyl-spin-paused' : 'nv-vinyl-spin'
              }`}
            >
              {/* Concentric Record Grooves */}
              <div className="absolute inset-[4%] rounded-full border border-white/[0.06]" />
              <div className="absolute inset-[8%] rounded-full border border-white/[0.06]" />
              <div className="absolute inset-[12%] rounded-full border border-white/10" />
              <div className="absolute inset-[17%] rounded-full border border-white/[0.06]" />
              <div className="absolute inset-[22%] rounded-full border border-white/[0.06]" />
              <div className="absolute inset-[27%] rounded-full border border-white/10" />

              {/* Center Label (visible through translucent slide card) */}
              <div
                className="w-[33%] h-[33%] rounded-full border-4 border-[#111111] flex items-center justify-center relative"
                style={{
                  background: 'linear-gradient(135deg, #22252C 0%, #111216 100%)',
                }}
              >
                <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#00D4FF]/25 to-[#FF00FF]/25" />
                <Disc3 className="w-10 h-10 sm:w-14 sm:h-14 text-white/25 relative z-10" />
                <div className="absolute w-3.5 h-3.5 bg-[#0A0A0A] rounded-full border border-white/15 z-20" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Navigation & Controls */}
      <div className="relative z-30 flex items-center justify-between gap-3">
        <span className="font-mono-meta text-[11px] text-[#9CA3AF] uppercase tracking-wider">
          Kreuzberg • Berlin
        </span>
        <div className="flex items-center gap-2">
          {!showLogo && !reducedMotion && (
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? 'Resume intro slides' : 'Pause intro slides'}
              className="min-h-[44px] px-3 rounded-md border border-white/15 bg-black/40 backdrop-blur-sm text-xs font-mono-meta text-[#D1D5DB] hover:text-[#F5F5F5] inline-flex items-center gap-1.5"
            >
              {isPaused ? <Play className="w-3.5 h-3.5" aria-hidden="true" /> : <Pause className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>{isPaused ? 'Resume' : 'Pause'}</span>
            </button>
          )}
          {showLogo && (
            <Button
              variant="ghost"
              onClick={onComplete}
              className="min-h-[44px] px-4 text-sm text-[#D1D5DB] hover:text-[#F5F5F5] hover:bg-white/10"
            >
              Skip Intro
            </Button>
          )}
        </div>
      </div>

      {/* Main Sequence Area */}
      <div className="relative z-20 flex-1 flex items-center justify-center py-4">
        <AnimatePresence mode="wait">
          {showLogo ? (
            <motion.div
              key="logo"
              exit={suspendMotion ? { opacity: 0 } : { opacity: 0, scale: 1.25 }}
              transition={{ duration: 0.7, ease: 'easeIn' }}
              className="text-center space-y-6 relative px-4"
            >
              <motion.div
                initial={suspendMotion ? false : { scale: 0, rotateZ: -180, opacity: 0 }}
                animate={{ scale: 1, rotateZ: 0, opacity: 1 }}
                transition={{
                  type: 'spring',
                  stiffness: 70,
                  damping: 15,
                  duration: 1.8,
                }}
                className="relative inline-block"
              >
                <div
                  aria-hidden="true"
                  className="absolute -inset-4 blur-2xl bg-[#00D4FF]/25 rounded-full"
                />
                <Disc3
                  className="w-28 h-28 sm:w-36 sm:h-36 mx-auto text-[#00D4FF] relative z-10"
                  strokeWidth={1}
                  aria-hidden="true"
                />
              </motion.div>

              <motion.div
                initial={suspendMotion ? false : { opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.85, duration: 1, ease: 'easeOut' }}
                className="space-y-4"
              >
                <h1 className="font-wordmark text-5xl sm:text-7xl md:text-8xl font-bold tracking-tighter bg-gradient-to-r from-[#00D4FF] via-[#F5F5F5] to-[#FF00FF] bg-clip-text text-transparent">
                  NEONVOID
                </h1>
                <motion.div
                  aria-hidden="true"
                  className="h-1 mx-auto bg-gradient-to-r from-transparent via-[#00D4FF] to-transparent"
                  initial={suspendMotion ? { width: 200, opacity: 1 } : { width: 0, opacity: 0 }}
                  animate={{ width: 200, opacity: 1 }}
                  transition={{ delay: 1.4, duration: 0.9, ease: 'easeOut' }}
                />
              </motion.div>
            </motion.div>
          ) : (
            <motion.div
              key={`slide-${step}`}
              initial={suspendMotion ? false : { opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={suspendMotion ? undefined : { opacity: 0, scale: 1.05 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              className="text-center space-y-6 sm:space-y-8 [@media(max-height:520px)]:space-y-2 max-w-2xl w-full px-2 sm:px-6 relative"
            >
              {/* Floating Icon Entrance */}
              <motion.div
                initial={suspendMotion ? false : { scale: 0, rotateY: 90 }}
                animate={{ scale: 1, rotateY: 0 }}
                transition={{
                  type: 'spring',
                  stiffness: 100,
                  damping: 20,
                  delay: 0.15,
                }}
              >
                <div className="relative inline-block">
                  <SlideIcon
                    className="w-20 h-20 sm:w-28 sm:h-28 [@media(max-height:520px)]:w-12 [@media(max-height:520px)]:h-12 mx-auto relative z-10"
                    style={{ color: currentSlide.color }}
                    strokeWidth={1.1}
                    aria-hidden="true"
                  />
                  <motion.div
                    aria-hidden="true"
                    className="absolute -inset-4 rounded-full blur-2xl -z-10"
                    style={{
                      background: `radial-gradient(circle, ${currentSlide.color}55 0%, transparent 70%)`,
                    }}
                    animate={
                      suspendMotion
                        ? { scale: 1, opacity: 0.4 }
                        : { scale: [1, 1.35, 1], opacity: [0.35, 0.7, 0.35] }
                    }
                    transition={
                      suspendMotion ? { duration: 0 } : { duration: 3, repeat: Infinity, ease: 'easeInOut' }
                    }
                  />
                </div>
              </motion.div>

              {/* Slide Content Card (translucent so 3D vinyl center label remains visible underneath) */}
              <motion.div
                initial={suspendMotion ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25, duration: 0.6, ease: 'easeOut' }}
                className="space-y-4 sm:space-y-5 [@media(max-height:520px)]:space-y-2 bg-black/20 backdrop-blur-md p-6 sm:p-10 [@media(max-height:520px)]:p-4 rounded-3xl border border-white/10 shadow-2xl"
              >
                <h1
                  className="font-heading text-3xl sm:text-5xl md:text-6xl [@media(max-height:520px)]:text-2xl font-bold tracking-tight"
                  style={{ color: currentSlide.color }}
                >
                  {currentSlide.title}
                </h1>
                <p className="text-base sm:text-xl [@media(max-height:520px)]:text-sm text-[#D1D5DB] font-normal max-w-xl mx-auto">
                  {currentSlide.subtitle}
                </p>

                {step === 4 && (
                  <motion.div
                    initial={suspendMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.45 }}
                    className="pt-3 [@media(max-height:520px)]:pt-1"
                  >
                    <Button
                      onClick={onComplete}
                      className="min-h-[48px] [@media(max-height:520px)]:min-h-[44px] px-8 rounded-full bg-[#00D4FF] text-[#0A0A0A] hover:bg-[#33DDFF] font-bold text-base [@media(max-height:520px)]:text-sm inline-flex items-center gap-2 transition-colors"
                    >
                      <span>Enter The Void</span>
                      <ChevronRight className="w-5 h-5" aria-hidden="true" />
                    </Button>
                  </motion.div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Progress Dots (left) & Skip Intro (right), matching Figma Make */}
      {!showLogo ? (
        <motion.div
          initial={suspendMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="relative z-30 flex items-center justify-between gap-4 sm:px-6 pb-1"
        >
          <div className="flex items-center gap-1.5 sm:gap-2">
            {[1, 2, 3, 4].map((dot) => {
              const active = dot === step;
              return (
                <button
                  key={dot}
                  type="button"
                  onClick={() => {
                    setIsPaused(true);
                    setStep(dot);
                  }}
                  aria-label={`Go to slide ${dot}: ${SLIDES[dot - 1].title}`}
                  aria-current={active ? 'step' : undefined}
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center group"
                >
                  <span
                    className="block h-3 rounded-full transition-all duration-300"
                    style={{
                      width: active ? 44 : 12,
                      backgroundColor: active ? currentSlide.color : 'rgba(255,255,255,0.18)',
                    }}
                  />
                </button>
              );
            })}
          </div>

          <Button
            variant="ghost"
            onClick={onComplete}
            className="min-h-[44px] px-4 sm:px-6 rounded-full text-sm sm:text-base font-medium text-[#D1D5DB] hover:text-[#F5F5F5] hover:bg-white/10"
          >
            Skip Intro
          </Button>
        </motion.div>
      ) : (
        <div className="h-[44px]" aria-hidden="true" />
      )}
    </div>
  );
}
