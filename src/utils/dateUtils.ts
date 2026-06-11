export function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayString(): string {
  return formatDate(new Date());
}

export function addDays(dateStr: string, days: number): string {
  const date = new Date(dateStr);
  date.setDate(date.getDate() + days);
  return formatDate(date);
}

export function getYesterday(dateStr: string): string {
  return addDays(dateStr, -1);
}

export function getTomorrow(dateStr: string): string {
  return addDays(dateStr, 1);
}

export function formatDisplayDate(dateStr: string): string {
  const date = new Date(dateStr);
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
  const weekday = weekdays[date.getDay()];
  return `${year}年${month}月${day}日 ${weekday}`;
}

export function isToday(dateStr: string): boolean {
  return dateStr === getTodayString();
}

export function isTomorrow(dateStr: string): boolean {
  return dateStr === getTomorrow(getTodayString());
}

export function isPast(dateStr: string): boolean {
  return dateStr < getTodayString();
}
