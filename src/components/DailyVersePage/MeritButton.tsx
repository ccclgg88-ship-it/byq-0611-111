import { useState } from 'react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';

function LotusIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M12 3c-1.5 2-3 3.5-5 3.5S4 6.5 3 8c1.5 1 3 1.5 5 1.5s3-.5 4-1.5c1 1 2.5 1.5 4 1.5s3.5-.5 5-1.5c-1-1.5-2.5-3-4.5-3.5S13.5 5 12 3z" />
      <path d="M12 21v-6" />
      <path d="M8 15c-1 2-2.5 3.5-4.5 4" />
      <path d="M16 15c1 2 2.5 3.5 4.5 4" />
      <path d="M12 15c-2 1-4 2.5-6 3" />
      <path d="M12 15c2 1 4 2.5 6 3" />
      <ellipse cx="12" cy="12" rx="3" ry="1.5" />
    </svg>
  );
}

export default function MeritButton() {
  const { meritCount, handleMerit, hasTodayMerited, isLoading, selectedVerse } =
    useAppStore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const hasMerited = hasTodayMerited();
  const isDisabled = hasMerited || isSubmitting || isLoading || !selectedVerse;

  const handleClick = async () => {
    if (isDisabled) return;
    setIsSubmitting(true);
    try {
      await handleMerit();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        onClick={handleClick}
        disabled={isDisabled}
        className={cn(
          'relative w-16 h-16 rounded-full transition-all duration-500',
          'flex items-center justify-center',
          'shadow-lg hover:shadow-xl active:scale-95',
          hasMerited
            ? 'bg-zen-line text-zen-ink-light cursor-not-allowed'
            : 'bg-zen-vermillion text-white hover:bg-zen-vermillion-light'
        )}
        aria-label={hasMerited ? '已随喜' : '随喜'}
      >
        <LotusIcon className="w-7 h-7" />
        {meritCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1.5 bg-zen-pine text-white text-xs font-medium rounded-full flex items-center justify-center">
            {meritCount}
          </span>
        )}
      </button>
      <span
        className={cn(
          'text-sm font-medium transition-colors duration-300',
          hasMerited ? 'text-zen-ink-light' : 'text-zen-vermillion'
        )}
      >
        {hasMerited ? '已随喜' : '随喜赞叹'}
      </span>
    </div>
  );
}
