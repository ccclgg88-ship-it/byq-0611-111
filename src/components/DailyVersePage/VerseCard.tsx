import { Rows3, Columns3 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';
import type { Verse } from '@/types';
import { formatDisplayDate } from '@/utils/dateUtils';

interface VerseCardProps {
  verse: Verse;
}

export default function VerseCard({ verse }: VerseCardProps) {
  const { currentDate, writingMode, setWritingMode } = useAppStore();
  const isVertical = writingMode === 'vertical';

  return (
    <div className="w-full max-w-3xl mx-auto animate-fade-in">
      <div className="flex justify-end mb-3">
        <div className="flex items-center gap-1 bg-zen-cream rounded-full p-1 border border-zen-line">
          <button
            onClick={() => setWritingMode('horizontal')}
            className={cn(
              'p-2 rounded-full transition-all duration-300',
              !isVertical
                ? 'bg-zen-ochre text-white shadow-sm'
                : 'text-zen-ink-light hover:text-zen-ochre'
            )}
            title="横排"
          >
            <Rows3 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setWritingMode('vertical')}
            className={cn(
              'p-2 rounded-full transition-all duration-300',
              isVertical
                ? 'bg-zen-ochre text-white shadow-sm'
                : 'text-zen-ink-light hover:text-zen-ochre'
            )}
            title="竖排"
          >
            <Columns3 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="bg-zen-cream rounded-2xl p-8 border-2 border-zen-ochre/30 shadow-zen hover:shadow-zen-hover transition-shadow duration-500">
        <div className="text-center mb-6">
          <span className="text-sm text-zen-ochre font-medium tracking-wider">
            {formatDisplayDate(currentDate)}
          </span>
        </div>

        <div
          className={cn(
            'mb-8 transition-all duration-500',
            isVertical
              ? 'writing-vertical-rl h-64 mx-auto max-w-lg'
              : 'text-center'
          )}
        >
          <p
            className={cn(
              'font-serif text-zen-ink leading-relaxed',
              isVertical ? 'text-xl tracking-widest' : 'text-2xl mb-2'
            )}
          >
            {verse.original}
          </p>
          {verse.pinyin && !isVertical && (
            <p className="text-sm text-zen-ink-light mt-2 tracking-wide">
              {verse.pinyin}
            </p>
          )}
        </div>

        <div className="border-t border-zen-line pt-6 mb-6">
          <p className="text-zen-ink-light leading-relaxed text-sm">
            {verse.translation}
          </p>
        </div>

        <div className="text-right">
          <span className="text-sm text-zen-ochre font-medium">
            —— {verse.source}
          </span>
        </div>
      </div>
    </div>
  );
}
