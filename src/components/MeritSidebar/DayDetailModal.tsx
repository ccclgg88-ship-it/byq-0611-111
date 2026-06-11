import { useMemo } from 'react';
import { X, Flower2, BookOpen, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';
import { formatDisplayDate } from '@/utils/dateUtils';
import { pickVerse } from '@/utils/versePicker';
import verses from '@/../mock/verses.json';
import type { Verse, DayDetail } from '@/types';

interface DayDetailModalProps {
  date: string;
  onClose: () => void;
  onNavigate: (date: string) => void;
}

export default function DayDetailModal({ date, onClose, onNavigate }: DayDetailModalProps) {
  const { userPractice, getDayDetailForDate } = useAppStore();

  const dayDetail: DayDetail | null = useMemo(
    () => getDayDetailForDate(date),
    [date, userPractice, getDayDetailForDate]
  );

  const verse: Verse | null = useMemo(() => {
    try {
      return pickVerse(date, verses as Verse[]);
    } catch {
      return null;
    }
  }, [date]);

  const merited = !!dayDetail?.meritVerseId;
  const copyingEntries = dayDetail?.copyingEntries || [];

  const handleNavigate = () => {
    onNavigate(date);
  };

  return (
    <div className="fixed inset-0 bg-zen-ink/40 z-[60] flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-zen-bg rounded-2xl shadow-zen-hover w-full max-w-md max-h-[80vh] overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-zen-line/50">
          <div>
            <h3 className="text-lg font-serif font-bold text-zen-ink">
              {formatDisplayDate(date)}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-zen-ink-light hover:text-zen-ink hover:bg-zen-ochre/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-4 space-y-4 max-h-[60vh]">
          <div className="flex gap-3">
            <div className={cn(
              'flex items-center gap-2 px-3 py-2 rounded-lg text-sm',
              merited ? 'bg-zen-ochre/10 text-zen-ochre' : 'bg-zen-line/20 text-zen-ink-light'
            )}>
              <Flower2 className="w-4 h-4" />
              <span>{merited ? '已随喜' : '未随喜'}</span>
            </div>
            <div className={cn(
              'flex items-center gap-2 px-3 py-2 rounded-lg text-sm',
              copyingEntries.length > 0 ? 'bg-zen-vermillion/10 text-zen-vermillion' : 'bg-zen-line/20 text-zen-ink-light'
            )}>
              <BookOpen className="w-4 h-4" />
              <span>{copyingEntries.length > 0 ? `抄经 ${copyingEntries.length} 次` : '未抄经'}</span>
            </div>
          </div>

          {verse && (
            <div className="bg-zen-cream rounded-xl p-4 border border-zen-line/50">
              <div className="text-xs text-zen-ink-light mb-2 font-medium">当日偈语</div>
              <p className="text-zen-ink font-serif leading-relaxed mb-2">{verse.original}</p>
              <p className="text-zen-ink-light text-sm leading-relaxed">{verse.translation}</p>
              <p className="text-xs text-zen-ink-light/60 mt-2">—— {verse.source}</p>
            </div>
          )}

          {copyingEntries.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs text-zen-ink-light font-medium">抄经心得</div>
              {copyingEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="bg-zen-cream rounded-lg p-3 border border-zen-line/30"
                >
                  <p className="text-sm text-zen-ink leading-relaxed">{entry.content}</p>
                  <div className="text-xs text-zen-ink-light/60 mt-2">
                    {new Date(entry.createdAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {!merited && copyingEntries.length === 0 && (
            <div className="text-center py-4 text-sm text-zen-ink-light">
              当日尚无修行记录
            </div>
          )}
        </div>

        <div className="p-4 border-t border-zen-line/50">
          <button
            onClick={handleNavigate}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-zen-ochre text-white text-sm font-medium hover:bg-zen-ochre-dark transition-colors shadow-md"
          >
            前往此日
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
