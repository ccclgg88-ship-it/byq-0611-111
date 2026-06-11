import { useEffect, useState, useMemo } from 'react';
import { X, Flower2, BookOpen, CalendarCheck, Calendar, Flame, Hash } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';
import { formatDisplayDate, getTodayString } from '@/utils/dateUtils';
import { hasMeritedToday } from '@/utils/storageSchema';
import StatItem from './StatItem';
import PracticeHeatmap from './PracticeHeatmap';
import DayDetailModal from './DayDetailModal';
import AchievementSummary from '@/components/Achievement/AchievementSummary';

export default function MeritSidebar() {
  const {
    sidebarOpen,
    toggleSidebar,
    userPractice,
    currentDate,
    streakDays,
    navigateToDate,
  } = useAppStore();

  const [isMobile, setIsMobile] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const todayMerited = useMemo(
    () => hasMeritedToday(currentDate, userPractice),
    [currentDate, userPractice]
  );

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedDate) {
          setSelectedDate(null);
        } else if (sidebarOpen) {
          toggleSidebar();
        }
      }
    };
    if (sidebarOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [sidebarOpen, toggleSidebar, selectedDate]);

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget && sidebarOpen) toggleSidebar();
  };

  const handleClose = () => {
    if (sidebarOpen) toggleSidebar();
  };

  const handleDateClick = (date: string) => {
    setSelectedDate(date);
  };

  const handleNavigateToDate = (date: string) => {
    setSelectedDate(null);
    navigateToDate(date);
  };

  const today = getTodayString();

  return (
    <>
      <div
        className={cn(
          'fixed inset-0 bg-zen-ink/40 z-40 transition-opacity duration-300',
          prefersReducedMotion && 'transition-none',
          sidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        onClick={handleOverlayClick}
      />

      <aside
        className={cn(
          'fixed top-0 right-0 h-full bg-zen-bg z-50 shadow-zen-hover border-l border-zen-line',
          isMobile ? 'w-full' : 'w-80 md:w-96',
          'transform transition-transform duration-300 ease-out',
          prefersReducedMotion && 'transition-none',
          sidebarOpen ? 'translate-x-0' : 'translate-x-full'
        )}
        role="dialog"
        aria-modal="true"
        aria-label="修行统计"
      >
        <div className="flex flex-col h-full">
          <header className="flex items-center justify-between p-5 border-b border-zen-line/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-zen-ochre/10 flex items-center justify-center">
                <Flower2 className="w-5 h-5 text-zen-ochre" />
              </div>
              <h2 className="text-xl font-serif font-bold text-zen-ink">修行日历</h2>
            </div>
            <button
              onClick={handleClose}
              className={cn(
                'w-10 h-10 rounded-full flex items-center justify-center',
                'text-zen-ink-light hover:text-zen-ink hover:bg-zen-ochre/10',
                'transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-zen-ochre/50'
              )}
              aria-label="关闭侧栏"
            >
              <X className="w-5 h-5" />
            </button>
          </header>

          <div className="flex-1 overflow-y-auto p-5 space-y-6">
            <div
              className={cn(
                'p-5 rounded-xl border',
                todayMerited
                  ? 'bg-gradient-to-br from-zen-ochre/15 to-zen-pine/10 border-zen-ochre/30'
                  : 'bg-zen-cream border-zen-line/50'
              )}
            >
              <div className="flex items-start gap-3">
                <div
                  className={cn(
                    'w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0',
                    todayMerited ? 'bg-zen-pine text-white' : 'bg-zen-line/30 text-zen-ink-light'
                  )}
                >
                  {todayMerited ? <CalendarCheck className="w-6 h-6" /> : <Calendar className="w-6 h-6" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-zen-ink-light mb-1">{formatDisplayDate(today)}</div>
                  <div className={cn('text-lg font-serif font-bold', todayMerited ? 'text-zen-pine' : 'text-zen-ink')}>
                    {todayMerited ? '今日已随喜' : '今日尚未随喜'}
                  </div>
                  <div className="text-sm text-zen-ink-light mt-1">
                    {todayMerited ? '随喜功德，善根增长' : '至诚随喜，获福无量'}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-medium text-zen-ink-light tracking-wide">累计修行</h3>
              <div className="grid grid-cols-2 gap-3">
                <StatItem
                  icon={Flower2}
                  value={userPractice.meritDays.length}
                  label="随喜天数"
                  highlighted={todayMerited}
                />
                <StatItem
                  icon={BookOpen}
                  value={userPractice.copyingCount}
                  label="抄经次数"
                />
                <StatItem
                  icon={Flame}
                  value={streakDays}
                  label="连续随喜"
                  highlighted={streakDays >= 7}
                />
                <StatItem
                  icon={Hash}
                  value={userPractice.cumulativeMeritCount}
                  label="累计随喜"
                />
              </div>
              {streakDays >= 7 && (
                <div className="text-center text-xs text-zen-ochre mt-1">
                  🔥 连续修行 {streakDays} 天，精进不懈！
                </div>
              )}
            </div>

            <AchievementSummary />

            <div className="space-y-3">
              <h3 className="text-sm font-medium text-zen-ink-light tracking-wide">修行日历</h3>
              <div className="bg-zen-cream rounded-xl p-3 border border-zen-line/50">
                <PracticeHeatmap onDateClick={handleDateClick} />
              </div>
            </div>
          </div>

          <footer className="p-4 border-t border-zen-line/50 text-center">
            <p className="text-xs text-zen-ink-light/70">勤修戒定慧 · 熄灭贪瞋痴</p>
          </footer>
        </div>
      </aside>

      {selectedDate && (
        <DayDetailModal
          date={selectedDate}
          onClose={() => setSelectedDate(null)}
          onNavigate={handleNavigateToDate}
        />
      )}
    </>
  );
}
