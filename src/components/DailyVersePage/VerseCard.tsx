import { Rows3, Columns3, Heart } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';
import type { Verse } from '@/types';
import { FONT_SIZE_CONFIG, FONT_SIZE_VERTICAL_CONFIG } from '@/types';
import { formatDisplayDate } from '@/utils/dateUtils';
import FontSizeSelector from '@/components/shared/FontSizeSelector';

interface VerseCardProps {
  verse: Verse;
}

export default function VerseCard({ verse }: VerseCardProps) {
  const { currentDate, writingMode, setWritingMode, isLoading, fontSize, isFavorited, toggleFavorite } = useAppStore();
  const isVertical = writingMode === 'vertical';
  const favorited = isFavorited(verse.id);
  const showFavorite = !isLoading && verse;

  const sizeConfig = isVertical ? FONT_SIZE_VERTICAL_CONFIG[fontSize] : FONT_SIZE_CONFIG[fontSize];
  const horizontalConfig = FONT_SIZE_CONFIG[fontSize];

  return (
    <div className="w-full max-w-3xl mx-auto animate-fade-in">
      <div className="flex justify-end mb-3">
        <div className="flex items-center gap-2">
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
          <FontSizeSelector />
        </div>
      </div>

      <div className="bg-zen-cream rounded-2xl p-8 border-2 border-zen-ochre/30 shadow-zen hover:shadow-zen-hover transition-shadow duration-500">
        <div className="text-center mb-6">
          <span className="text-sm text-zen-ochre font-medium tracking-wider">
            {formatDisplayDate(currentDate)}
          </span>
          {showFavorite && (
            <div className="mt-3 flex justify-center">
              <button
                onClick={() => toggleFavorite(verse)}
                className={cn(
                  'p-2 rounded-full transition-all duration-300 hover:scale-110',
                  favorited
                    ? 'text-red-500 hover:text-red-600'
                    : 'text-gray-400 hover:text-gray-500'
                )}
                title={favorited ? '取消收藏' : '收藏'}
              >
                <Heart className={cn('w-5 h-5', favorited && 'fill-current')} />
              </button>
            </div>
          )}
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
              isVertical
                ? cn(sizeConfig.original, 'tracking-widest')
                : cn(sizeConfig.original, 'mb-2')
            )}
          >
            {verse.original}
          </p>
          {verse.pinyin && !isVertical && (
            <p className={cn('text-zen-ink-light mt-2 tracking-wide', horizontalConfig.pinyin)}>
              {verse.pinyin}
            </p>
          )}
        </div>

        <div className="border-t border-zen-line pt-6 mb-6">
          <p className={cn('text-zen-ink-light leading-relaxed', horizontalConfig.translation)}>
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
