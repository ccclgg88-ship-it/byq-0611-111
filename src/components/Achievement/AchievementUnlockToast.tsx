import { useEffect, useState } from 'react';
import { X, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import AchievementBadge from './AchievementBadge';

const TOAST_DURATION_MS = 4500;

export default function AchievementUnlockToast() {
  const { unlockToastQueue, dismissUnlockToast } = useAppStore();
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);

  const current = unlockToastQueue[0] ?? null;

  useEffect(() => {
    if (!current) {
      setVisible(false);
      return;
    }

    setVisible(true);
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(dismissUnlockToast, reducedMotion ? 0 : 300);
    }, TOAST_DURATION_MS);

    return () => clearTimeout(timer);
  }, [current, dismissUnlockToast, reducedMotion]);

  if (!current) return null;

  return (
    <div
      className={cn(
        'fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] w-full max-w-md px-4',
        'transition-all duration-300',
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
      )}
      role="alert"
      aria-live="polite"
    >
      <div className="bg-zen-cream border-2 border-zen-ochre/40 rounded-2xl shadow-zen-hover p-4 flex items-start gap-4">
        <div className="relative flex-shrink-0">
          <AchievementBadge
            icon={current.icon}
            tier={current.tier}
            unlocked
            size="md"
          />
          <Sparkles className="absolute -top-1 -right-1 w-5 h-5 text-zen-ochre animate-pulse-soft" />
        </div>

        <div className="flex-1 min-w-0 pt-1">
          <div className="text-xs text-zen-ochre font-medium tracking-wide mb-1">
            🎉 功德成就解锁
          </div>
          <h4 className="font-serif font-bold text-zen-ink text-lg">{current.title}</h4>
          <p className="text-sm text-zen-ink-light mt-1 leading-relaxed">
            {current.description}
          </p>
        </div>

        <button
          onClick={() => {
            setVisible(false);
            setTimeout(dismissUnlockToast, 200);
          }}
          className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-zen-ink-light hover:text-zen-ink hover:bg-zen-ochre/10 transition-colors"
          aria-label="关闭提示"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
