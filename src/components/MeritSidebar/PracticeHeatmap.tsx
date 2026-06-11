import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';
import { hasMeritedToday, hasCopiedOnDate } from '@/utils/storageSchema';

interface PracticeHeatmapProps {
  onDateClick: (date: string) => void;
}

type ViewMode = 'month' | 'year';

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日'];
const MONTHS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfWeek(year: number, month: number): number {
  const day = new Date(year, month, 1).getDay();
  return day === 0 ? 6 : day - 1;
}

function formatDateStr(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export default function PracticeHeatmap({ onDateClick }: PracticeHeatmapProps) {
  const { userPractice, currentDate } = useAppStore();
  const [viewMode, setViewMode] = useState<ViewMode>('month');

  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());

  const monthData = useMemo(() => {
    const daysInMonth = getDaysInMonth(viewYear, viewMonth);
    const firstDay = getFirstDayOfWeek(viewYear, viewMonth);
    const cells: { date: string; day: number; inMonth: boolean }[] = [];

    const prevMonth = viewMonth === 0 ? 11 : viewMonth - 1;
    const prevYear = viewMonth === 0 ? viewYear - 1 : viewYear;
    const daysInPrevMonth = getDaysInMonth(prevYear, prevMonth);

    for (let i = firstDay - 1; i >= 0; i--) {
      const day = daysInPrevMonth - i;
      const date = formatDateStr(prevYear, prevMonth, day);
      cells.push({ date, day, inMonth: false });
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const date = formatDateStr(viewYear, viewMonth, d);
      cells.push({ date, day: d, inMonth: true });
    }

    const remaining = 42 - cells.length;
    const nextMonth = viewMonth === 11 ? 0 : viewMonth + 1;
    const nextYear = viewMonth === 11 ? viewYear + 1 : viewYear;
    for (let d = 1; d <= remaining; d++) {
      const date = formatDateStr(nextYear, nextMonth, d);
      cells.push({ date, day: d, inMonth: false });
    }

    return cells;
  }, [viewYear, viewMonth]);

  const yearData = useMemo(() => {
    const grid: { date: string; month: number; day: number; week: number }[] = [];
    const startDate = new Date(viewYear, 0, 1);
    const startDay = startDate.getDay();
    const offset = startDay === 0 ? 6 : startDay - 1;

    for (let i = offset; i > 0; i--) {
      const d = new Date(viewYear, 0, 1 - i);
      grid.push({
        date: formatDateStr(d.getFullYear(), d.getMonth(), d.getDate()),
        month: d.getMonth(),
        day: d.getDate(),
        week: 0,
      });
    }

    for (let m = 0; m < 12; m++) {
      const daysInMonth = getDaysInMonth(viewYear, m);
      for (let d = 1; d <= daysInMonth; d++) {
        const date = new Date(viewYear, m, d);
        const weekNum = Math.floor((grid.length + (d - 1)) / 7);
        grid.push({
          date: formatDateStr(viewYear, m, d),
          month: m,
          day: d,
          week: weekNum,
        });
      }
    }

    return grid;
  }, [viewYear]);

  const getCellColor = (date: string, inMonth: boolean): string => {
    if (!inMonth) return 'bg-transparent';
    const merited = hasMeritedToday(date, userPractice);
    const copied = hasCopiedOnDate(date, userPractice);
    if (merited && copied) return 'bg-zen-pine';
    if (merited) return 'bg-zen-ochre';
    if (copied) return 'bg-zen-vermillion/70';
    return 'bg-zen-line/30';
  };

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(viewYear - 1);
    } else {
      setViewMonth(viewMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(viewYear + 1);
    } else {
      setViewMonth(viewMonth + 1);
    }
  };

  const handlePrevYear = () => setViewYear(viewYear - 1);
  const handleNextYear = () => setViewYear(viewYear + 1);

  const isCurrentDate = (date: string) => date === currentDate;

  if (viewMode === 'year') {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-zen-ink">{viewYear}年</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('month')}
              className="text-xs text-zen-ochre hover:text-zen-ochre-dark transition-colors"
            >
              月视图
            </button>
            <button onClick={handlePrevYear} className="p-1 rounded hover:bg-zen-ochre/10 transition-colors">
              <ChevronLeft className="w-4 h-4 text-zen-ink-light" />
            </button>
            <button onClick={handleNextYear} className="p-1 rounded hover:bg-zen-ochre/10 transition-colors">
              <ChevronRight className="w-4 h-4 text-zen-ink-light" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-1 mb-1">
          {MONTHS.map((m) => (
            <div key={m} className="text-center text-[9px] text-zen-ink-light">{m}</div>
          ))}
        </div>

        <div className="flex gap-1">
          <div className="flex flex-col gap-1 mr-1">
            {WEEKDAYS.map((d, i) => (
              <div key={i} className="w-4 h-3 flex items-center justify-center text-[8px] text-zen-ink-light">
                {i % 2 === 0 ? d : ''}
              </div>
            ))}
          </div>

          <div className="grid grid-flow-col gap-[3px]" style={{ gridTemplateRows: 'repeat(7, 1fr)' }}>
            {yearData.slice(0, 53 * 7).map((cell, i) => {
              const inThisYear = cell.month >= 0 && cell.month < 12 && new Date(cell.date).getFullYear() === viewYear;
              return (
                <button
                  key={i}
                  onClick={() => inThisYear && onDateClick(cell.date)}
                  className={cn(
                    'w-3 h-3 rounded-[2px] transition-all duration-200',
                    getCellColor(cell.date, inThisYear),
                    isCurrentDate(cell.date) && 'ring-1 ring-zen-ochre',
                    inThisYear ? 'hover:ring-1 hover:ring-zen-ochre/50 cursor-pointer' : 'cursor-default'
                  )}
                  title={cell.date}
                  disabled={!inThisYear}
                />
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 text-[10px] text-zen-ink-light">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-[1px] bg-zen-line/30 inline-block" />无</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-[1px] bg-zen-ochre inline-block" />随喜</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-[1px] bg-zen-vermillion/70 inline-block" />抄经</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-[1px] bg-zen-pine inline-block" />双修</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-zen-ink">
          {viewYear}年{viewMonth + 1}月
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode('year')}
            className="text-xs text-zen-ochre hover:text-zen-ochre-dark transition-colors"
          >
            年视图
          </button>
          <button onClick={handlePrevMonth} className="p-1 rounded hover:bg-zen-ochre/10 transition-colors">
            <ChevronLeft className="w-4 h-4 text-zen-ink-light" />
          </button>
          <button onClick={handleNextMonth} className="p-1 rounded hover:bg-zen-ochre/10 transition-colors">
            <ChevronRight className="w-4 h-4 text-zen-ink-light" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-1">
        {WEEKDAYS.map((d) => (
          <div key={d} className="text-center text-xs text-zen-ink-light py-1">{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {monthData.map((cell, i) => {
          const cellColor = getCellColor(cell.date, cell.inMonth);
          const merited = hasMeritedToday(cell.date, userPractice);
          const copied = hasCopiedOnDate(cell.date, userPractice);
          return (
            <button
              key={i}
              onClick={() => cell.inMonth && onDateClick(cell.date)}
              className={cn(
                'aspect-square rounded-md flex items-center justify-center text-xs transition-all duration-200',
                cell.inMonth ? 'cursor-pointer' : 'cursor-default text-zen-ink-light/40',
                cellColor,
                isCurrentDate(cell.date) && 'ring-2 ring-zen-ochre',
                merited && copied ? 'text-white' : merited ? 'text-white' : copied ? 'text-white' : 'text-zen-ink',
                cell.inMonth && 'hover:ring-1 hover:ring-zen-ochre/50',
              )}
              disabled={!cell.inMonth}
            >
              {cell.day}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-end gap-2 text-[10px] text-zen-ink-light">
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-[1px] bg-zen-line/30 inline-block" />无</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-[1px] bg-zen-ochre inline-block" />随喜</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-[1px] bg-zen-vermillion/70 inline-block" />抄经</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-[1px] bg-zen-pine inline-block" />双修</span>
      </div>
    </div>
  );
}
