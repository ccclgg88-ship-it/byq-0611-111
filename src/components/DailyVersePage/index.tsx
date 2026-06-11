import { Share2, AlignHorizontalSpaceAround, AlignVerticalSpaceAround, CalendarClock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useVerse } from '@/hooks/useVerse';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { isTomorrow as checkIsTomorrow, formatDisplayDate } from '@/utils/dateUtils';
import DateNavigator from './DateNavigator';
import VerseCard from './VerseCard';
import VerseSkeleton from './VerseSkeleton';
import MeritButton from './MeritButton';
import CopyingForm from './CopyingForm';
import CommentWall from './CommentWall';

interface DailyVersePageProps {
  onShare?: () => void;
}

export default function DailyVersePage({ onShare }: DailyVersePageProps) {
  const { selectedVerse, isLoading, writingMode, setWritingMode, currentDate } = useVerse();
  const reducedMotion = useReducedMotion();
  const isTomorrowDate = checkIsTomorrow(currentDate);

  const toggleWritingMode = () => {
    setWritingMode(writingMode === 'horizontal' ? 'vertical' : 'horizontal');
  };

  return (
    <div className={cn('space-y-8 pb-12', !reducedMotion && 'animate-fade-in')}>
      <div className="flex items-center justify-between flex-wrap gap-4">
        <DateNavigator />
        <div className="flex items-center gap-2">
          <button
            onClick={toggleWritingMode}
            disabled={isTomorrowDate}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium',
              'bg-zen-cream border border-zen-line text-zen-ink',
              !isTomorrowDate && 'hover:bg-zen-ochre/10 hover:border-zen-ochre/30',
              'transition-all duration-300',
              isTomorrowDate && 'opacity-50 cursor-not-allowed'
            )}
            title={writingMode === 'horizontal' ? '切换竖排' : '切换横排'}
          >
            {writingMode === 'horizontal' ? (
              <>
                <AlignVerticalSpaceAround className="w-4 h-4" />
                <span className="hidden sm:inline">竖排</span>
              </>
            ) : (
              <>
                <AlignHorizontalSpaceAround className="w-4 h-4" />
                <span className="hidden sm:inline">横排</span>
              </>
            )}
          </button>
          {onShare && (
            <button
              onClick={onShare}
              disabled={isTomorrowDate}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium',
                'bg-zen-ochre text-white transition-all duration-300',
                !isTomorrowDate && 'hover:bg-zen-ochre-dark shadow-md hover:shadow-lg',
                isTomorrowDate && 'opacity-50 cursor-not-allowed'
              )}
            >
              <Share2 className="w-4 h-4" />
              <span className="hidden sm:inline">分享偈语</span>
            </button>
          )}
        </div>
      </div>

      {isLoading ? (
        <VerseSkeleton />
      ) : selectedVerse ? (
        <VerseCard verse={selectedVerse} />
      ) : isTomorrowDate ? (
        <div className="w-full max-w-3xl mx-auto animate-fade-in">
          <div className="bg-zen-cream rounded-2xl p-8 md:p-12 border-2 border-zen-line/50 shadow-zen">
            <div className="text-center mb-8">
              <span className="text-sm text-zen-ink-light font-medium tracking-wider">
                {formatDisplayDate(currentDate)}
              </span>
            </div>
            <div className="flex flex-col items-center justify-center text-center py-12">
              <CalendarClock className="w-16 h-16 text-zen-ochre/50 mb-6" />
              <h3 className="text-xl font-serif text-zen-ink mb-4">明日偈语，届时揭晓</h3>
              <p className="text-zen-ink-light max-w-md leading-relaxed">
                佛陀的法语如光明，每日滋养善根。<br/>
                请于明日黎明，再来领取今日的智慧开示。
              </p>
            </div>
            <div className="border-t border-zen-line pt-6 mt-8">
              <div className="flex items-center justify-center gap-2 opacity-50">
                <span className="text-3xl">☸</span>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <div className="flex flex-col items-center gap-6">
        <MeritButton />
      </div>

      <CopyingForm />

      <CommentWall />
    </div>
  );
}
