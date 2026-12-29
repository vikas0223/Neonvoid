import { useEffect, useState } from 'react';
import { motion } from 'motion/react';

interface BackgroundAtmosphereProps {
  reducedMotion?: boolean;
}

/**
 * Preserved and performance-optimized atmospheric background orbs.
 * - Uses transform and opacity only (no filter/box-shadow animation).
 * - Scales orb count by viewport: 1 on mobile, 2 on tablet/desktop.
 * - Pauses continuous animation when document.hidden or reducedMotion is active.
 */
export function BackgroundAtmosphere({ reducedMotion = false }: BackgroundAtmosphereProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [osReduced, setOsReduced] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setOsReduced(mq.matches);

    const onVisibility = () => setIsVisible(!document.hidden);
    const onMq = () => setOsReduced(mq.matches);

    document.addEventListener('visibilitychange', onVisibility);
    mq.addEventListener('change', onMq);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      mq.removeEventListener('change', onMq);
    };
  }, []);

  const shouldAnimate = isVisible && !reducedMotion && !osReduced;

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0" aria-hidden="true">
      {/* Primary Cyan Orb — visible across mobile, tablet & desktop */}
      <motion.div
        className="absolute -top-24 right-[10%] w-[340px] h-[340px] md:w-[460px] md:h-[460px] rounded-full blur-2xl"
        style={{
          background: 'radial-gradient(circle, rgba(0, 212, 255, 0.08) 0%, transparent 70%)',
        }}
        animate={
          shouldAnimate
            ? {
                scale: [1, 1.15, 1],
                opacity: [0.35, 0.55, 0.35],
                x: [0, 32, 0],
                y: [0, -20, 0],
              }
            : { scale: 1, opacity: 0.35, x: 0, y: 0 }
        }
        transition={
          shouldAnimate
            ? { duration: 16, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0 }
        }
      />

      {/* Secondary Magenta Orb — tablet and desktop */}
      <motion.div
        className="hidden md:block absolute bottom-[8%] left-[12%] w-[420px] h-[420px] rounded-full blur-2xl"
        style={{
          background: 'radial-gradient(circle, rgba(255, 0, 255, 0.06) 0%, transparent 70%)',
        }}
        animate={
          shouldAnimate
            ? {
                scale: [1.1, 0.95, 1.1],
                opacity: [0.28, 0.48, 0.28],
                x: [0, -36, 0],
                y: [0, 24, 0],
              }
            : { scale: 1, opacity: 0.28, x: 0, y: 0 }
        }
        transition={
          shouldAnimate
            ? { duration: 19, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0 }
        }
      />
    </div>
  );
}
