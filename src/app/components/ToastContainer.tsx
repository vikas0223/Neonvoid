import { motion, AnimatePresence, MotionConfigContext, useReducedMotion } from 'motion/react';
import { X, Check, Info, AlertCircle } from 'lucide-react';
import { useContext, useState, useEffect, forwardRef, useCallback } from 'react';

type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastNotificationProps {
  toast: Toast;
  onClose: (id: string) => void;
}

const ToastNotification = forwardRef<HTMLDivElement, ToastNotificationProps>(
  ({ toast, onClose }, ref) => {
    const systemReduced = useReducedMotion();
    const reduced = useContext(MotionConfigContext).reducedMotion === 'always' || systemReduced;
    const icons = {
      success: Check,
      error: AlertCircle,
      info: Info,
    };

    const colors = {
      success: 'var(--neon-blue)',
      error: '#f87171',
      info: 'var(--neon-magenta)',
    };

    const Icon = icons[toast.type];
    const color = colors[toast.type];

    useEffect(() => {
      const timer = setTimeout(() => {
        onClose(toast.id);
      }, 4000);
      return () => clearTimeout(timer);
    }, [toast.id, onClose]);

    return (
      <motion.div
        ref={ref}
        initial={reduced ? false : { y: 8 }}
        animate={{ y: 0, scale: 1 }}
        exit={reduced ? undefined : { y: 6, scale: 0.98, transition: { duration: 0.16, ease: 'easeIn' } }}
        transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 32 }}
        className="bg-[#22252C] border border-white/15 rounded-lg px-1 lg:p-3.5 shadow-xl relative overflow-hidden"
        style={{ borderColor: `${color}45` }}
      >
        {!reduced && (
          <motion.span
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-px"
            style={{ background: `linear-gradient(90deg, transparent 20%, ${color}, transparent 80%)` }}
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{ duration: 0.55, ease: 'easeInOut' }}
          />
        )}
        <div className="relative z-10 flex items-center gap-1 lg:gap-3">
          {toast.type === 'success' ? (
            <svg className="w-3 h-3 md:w-4 md:h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <motion.path d="M4 12l5 5L20 6" initial={reduced ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }} transition={reduced ? { duration: 0 } : { delay: 0.09, duration: 0.26, ease: 'easeOut' }} />
            </svg>
          ) : (
            <Icon className="hidden md:block w-4 h-4 shrink-0 mt-0.5" style={{ color }} aria-hidden="true" />
          )}
          <p className="flex-1 text-xs lg:text-sm text-[#F5F5F5]"><span className="sm:hidden">Welcome!</span><span className="hidden sm:inline">{toast.message}</span></p>
          <button
            type="button"
            onClick={() => onClose(toast.id)}
            aria-label="Dismiss notification"
            className="pointer-events-auto min-w-[32px] min-h-[40px] lg:-m-1 flex items-center justify-center rounded text-[#9CA3AF] hover:text-[#F5F5F5] hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </motion.div>
    );
  }
);

ToastNotification.displayName = 'ToastNotification';

let welcomed = false

export function ToastContainer() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (welcomed) return
      welcomed = true
      try {
        if (sessionStorage.getItem('nv:public:welcome-shown') === '1') return
        sessionStorage.setItem('nv:public:welcome-shown', '1')
      } catch {
        // The in-memory flag still deduplicates within this page.
      }
      setToasts([
        {
          id: '1',
          message: 'Welcome to NEONVOID! Explore our collection.',
          type: 'success',
        },
      ]);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      className="nv-toast-stack lg:fixed lg:bottom-[calc(var(--nv-mini-player-h)+16px)] lg:right-4 z-[60] space-y-2.5 max-w-sm pointer-events-none"
      role="status"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <div key={toast.id} className="pointer-events-none">
            <ToastNotification toast={toast} onClose={removeToast} />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}
