import { useState, useRef, useCallback, useMemo } from 'react';
import { MessageCircle, CalendarClock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { isTomorrow as checkIsTomorrow } from '@/utils/dateUtils';
import CommentItem from './CommentItem';
import Empty from '@/components/Empty';

const CONTAINER_HEIGHT = 500;
const ITEM_HEIGHT = 120;
const BUFFER_COUNT = 5;

export default function CommentWall() {
  const { comments, isLoading, currentDate } = useAppStore();
  const reducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const isTomorrowDate = checkIsTomorrow(currentDate);

  const sortedComments = useMemo(
    () => [...comments].sort((a, b) => b.createdAt - a.createdAt),
    [comments]
  );

  const totalHeight = sortedComments.length * ITEM_HEIGHT;

  const visibleStartIndex = Math.max(
    0,
    Math.floor(scrollTop / ITEM_HEIGHT) - BUFFER_COUNT
  );

  const visibleEndIndex = Math.min(
    sortedComments.length,
    Math.ceil((scrollTop + CONTAINER_HEIGHT) / ITEM_HEIGHT) + BUFFER_COUNT
  );

  const visibleComments = useMemo(
    () => sortedComments.slice(visibleStartIndex, visibleEndIndex),
    [sortedComments, visibleStartIndex, visibleEndIndex]
  );

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  if (isLoading) {
    return (
      <div className="w-full max-w-3xl mx-auto">
        <div className="bg-zen-cream rounded-2xl p-6 border border-zen-line shadow-zen">
          <div className="animate-pulse">
            <div className="h-5 w-32 bg-zen-line/50 rounded mb-4" />
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-4 border-b border-zen-line/50">
                <div className="flex gap-3">
                  <div className="w-10 h-10 rounded-full bg-zen-line/50" />
                  <div className="flex-1 space-y-2">
                    <div className="flex justify-between">
                      <div className="h-4 w-20 bg-zen-line/50 rounded" />
                      <div className="h-3 w-24 bg-zen-line/30 rounded" />
                    </div>
                    <div className="h-3 w-full bg-zen-line/30 rounded" />
                    <div className="h-3 w-4/5 bg-zen-line/30 rounded" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isTomorrowDate) {
    return (
      <div className="w-full max-w-3xl mx-auto">
        <div className="bg-zen-cream rounded-2xl border border-zen-line shadow-zen overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-zen-line/50 bg-zen-ochre/5">
            <h3 className="text-lg font-medium text-zen-ink flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-zen-ochre" />
              互动墙
            </h3>
          </div>
          <div className="flex flex-col items-center justify-center text-center py-16 opacity-60">
            <CalendarClock className="w-12 h-12 text-zen-ink-light mb-4" />
            <p className="text-sm text-zen-ink-light">明日偈语揭晓后即可查看同修心得</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="bg-zen-cream rounded-2xl border border-zen-line shadow-zen overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-zen-line/50 bg-zen-ochre/5">
          <h3 className="text-lg font-medium text-zen-ink flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-zen-ochre" />
            互动墙
          </h3>
          <span className="text-sm text-zen-ink-light">
            共 <span className="text-zen-ochre font-medium">{sortedComments.length}</span> 条心得
          </span>
        </div>

        {sortedComments.length === 0 ? (
          <div className="p-8">
            <Empty
              title="暂无心得"
              description="成为第一个分享修行心得的人吧"
            />
          </div>
        ) : (
          <div
            ref={containerRef}
            onScroll={handleScroll}
            className={cn(
              'overflow-y-auto',
              !reducedMotion && 'scroll-smooth'
            )}
            style={{ height: CONTAINER_HEIGHT }}
          >
            <div style={{ height: totalHeight, position: 'relative' }}>
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  transform: `translateY(${visibleStartIndex * ITEM_HEIGHT}px)`,
                }}
              >
                {visibleComments.map((comment) => (
                  <CommentItem
                    key={comment.id}
                    comment={comment}
                    style={{ height: ITEM_HEIGHT }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
