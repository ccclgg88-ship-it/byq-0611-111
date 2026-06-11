import { Share2, AlignHorizontalSpaceAround, AlignVerticalSpaceAround } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useVerse } from '@/hooks/useVerse';
import { useReducedMotion } from '@/hooks/useReducedMotion';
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
  const { selectedVerse, isLoading, writingMode, setWritingMode } = useVerse();
  const reducedMotion = useReducedMotion();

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
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium',
              'bg-zen-cream border border-zen-line text-zen-ink',
              'hover:bg-zen-ochre/10 hover:border-zen-ochre/30',
              'transition-all duration-300'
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
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium
                         bg-zen-ochre text-white
                         hover:bg-zen-ochre-dark transition-all duration-300
                         shadow-md hover:shadow-lg"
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
      ) : null}

      <div className="flex flex-col items-center gap-6">
        <MeritButton />
      </div>

      <CopyingForm />

      <CommentWall />
    </div>
  );
}
