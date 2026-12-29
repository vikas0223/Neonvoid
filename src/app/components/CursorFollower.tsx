import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';

interface CursorFollowerProps {
  reducedMotion?: boolean;
}

/**
 * Preserved and optimized NEONVOID custom cursor.
 * - Active only on fine-pointer devices ((pointer: fine)).
 * - Suspends on touch interaction and restores on fine mouse movement.
 * - Disabled under OS prefers-reduced-motion or app reducedMotion preference.
 * - Hides over text inputs/editable elements so native text selection & I-beam remain intact.
 * - Uses motion values (no per-frame React state updates) and pointer-events: none.
 */
export function CursorFollower({ reducedMotion = false }: CursorFollowerProps) {
  const [isActive, setIsActive] = useState(false);
  const [isTextTarget, setIsTextTarget] = useState(false);
  const isActiveRef = useRef(false);
  const isTextRef = useRef(false);
  const touchSuspendedRef = useRef(false);

  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);

  const springConfig = { damping: 25, stiffness: 200 };
  const cursorXSpring = useSpring(cursorX, springConfig);
  const cursorYSpring = useSpring(cursorY, springConfig);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const finePointerMq = window.matchMedia('(pointer: fine)');
    const osReducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const isAllowed = () =>
      finePointerMq.matches && !osReducedMq.matches && !reducedMotion && !document.hidden;

    const setActiveSafe = (next: boolean) => {
      if (isActiveRef.current !== next) {
        isActiveRef.current = next;
        setIsActive(next);
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isAllowed()) {
        setActiveSafe(false);
        return;
      }
      if (touchSuspendedRef.current) {
        touchSuspendedRef.current = false;
      }
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);

      const target = e.target as HTMLElement | null;
      const onInput = Boolean(
        target?.closest('input, textarea, select, [contenteditable="true"]')
      );
      if (isTextRef.current !== onInput) {
        isTextRef.current = onInput;
        setIsTextTarget(onInput);
      }
      setActiveSafe(true);
    };

    const handleMouseLeave = () => setActiveSafe(false);

    const handleTouchStart = () => {
      touchSuspendedRef.current = true;
      setActiveSafe(false);
    };

    const handleVisibility = () => {
      if (document.hidden) setActiveSafe(false);
    };

    const handlePrefChange = () => {
      if (!isAllowed()) setActiveSafe(false);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);
    finePointerMq.addEventListener('change', handlePrefChange);
    osReducedMq.addEventListener('change', handlePrefChange);

    if (!isAllowed()) setActiveSafe(false);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('visibilitychange', handleVisibility);
      finePointerMq.removeEventListener('change', handlePrefChange);
      osReducedMq.removeEventListener('change', handlePrefChange);
    };
  }, [cursorX, cursorY, reducedMotion]);

  if (!isActive || isTextTarget || reducedMotion) return null;

  return (
    <div aria-hidden="true">
      {/* Main 8px cyan cursor dot */}
      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-[9999] mix-blend-difference"
        style={{
          x: cursorXSpring,
          y: cursorYSpring,
          translateX: '-50%',
          translateY: '-50%',
        }}
      >
        <div
          className="w-2 h-2 rounded-full bg-[var(--neon-blue)]"
          style={{
            boxShadow: '0 0 12px rgba(0, 212, 255, 0.75)',
          }}
        />
      </motion.div>

      {/* 32px trailing glow */}
      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-[9998]"
        style={{
          x: cursorXSpring,
          y: cursorYSpring,
          translateX: '-50%',
          translateY: '-50%',
        }}
      >
        <div
          className="w-8 h-8 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(0,212,255,0.22) 0%, transparent 70%)',
          }}
        />
      </motion.div>
    </div>
  );
}
