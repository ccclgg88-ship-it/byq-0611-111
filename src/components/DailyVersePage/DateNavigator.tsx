import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';
import {
  formatDisplayDate,
  getYesterday,
  getTomorrow,
  isToday,
  isTomorrow,
  getTodayString,
} from '@/utils/dateUtils';

export default function DateNavigator() {
  const { currentDate, isLoading, loadVerseForDate } = useAppStore();

  const yesterday = getYesterday(currentDate);
  const tomorrow = getTomorrow(currentDate);
  const todayStr = getTodayString();
  const isTomorrowDisabled = isTomorrow(currentDate) || currentDate > todayStr;

  const handleDateChange = async (date: string) => {
    if (isLoading || (isTomorrow(date) && date > todayStr)) return;
    await loadVerseForDate(date);
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => handleDateChange(yesterday)}
          disabled={isLoading}
          className={cn(
            'flex items-center gap-1 px-4 py-2 rounded-lg transition-all duration-300',
            'text-zen-ink-light hover:text-zen-ochre hover:bg-zen-ochre/5',
            'disabled:opacity-40 disabled:cursor-not-allowed'
          )}
        >
          <ChevronLeft className="w-5 h-5" />
          <span className="text-sm">昨日</span>
        </button>

        <div className="text-center">
          <h2 className="text-lg font-medium text-zen-ink">
            {formatDisplayDate(currentDate)}
          </h2>
          {isTomorrowDisabled && (
            <p className="text-xs text-zen-ink-light mt-1">明日偈语，届时揭晓</p>
          )}
        </div>

        <button
          onClick={() => handleDateChange(tomorrow)}
          disabled={isLoading || isTomorrowDisabled}
          className={cn(
            'flex items-center gap-1 px-4 py-2 rounded-lg transition-all duration-300',
            'text-zen-ink-light hover:text-zen-ochre hover:bg-zen-ochre/5',
            'disabled:opacity-40 disabled:cursor-not-allowed'
          )}
        >
          <span className="text-sm">明日</span>
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <div className="flex justify-center gap-3">
        {!isToday(currentDate) && (
          <button
            onClick={() => handleDateChange(todayStr)}
            disabled={isLoading}
            className={cn(
              'px-5 py-2 rounded-full text-sm font-medium transition-all duration-300',
              'bg-zen-ochre text-white hover:bg-zen-ochre-dark shadow-md',
              'disabled:opacity-50 disabled:cursor-not-allowed'
            )}
          >
            返回今日
          </button>
        )}
        {isToday(currentDate) && (
          <span className="px-5 py-2 rounded-full text-sm font-medium bg-zen-ochre text-white shadow-md">
            今日
          </span>
        )}
      </div>
    </div>
  );
}
