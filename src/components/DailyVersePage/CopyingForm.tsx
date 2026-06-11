import { useState } from 'react';
import { CheckCircle2, AlertCircle, Send, CalendarClock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';
import { containsBadword, BADWORD_ERROR_MESSAGE } from '@/utils/badwordFilter';
import { isTomorrow as checkIsTomorrow } from '@/utils/dateUtils';

const MIN_LENGTH = 20;
const MAX_LENGTH = 500;

export default function CopyingForm() {
  const { submitCopying, selectedVerse, isLoading, currentDate } = useAppStore();
  const isTomorrowDate = checkIsTomorrow(currentDate);
  const [content, setContent] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const charCount = content.length;
  const isTooShort = charCount > 0 && charCount < MIN_LENGTH;
  const isTooLong = charCount > MAX_LENGTH;
  const isValid = charCount >= MIN_LENGTH && charCount <= MAX_LENGTH && !containsBadword(content);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || isLoading || !selectedVerse) return;

    setError(null);
    setSuccess(null);

    if (charCount < MIN_LENGTH) {
      setError(`抄写心得至少需要 ${MIN_LENGTH} 字`);
      return;
    }

    if (charCount > MAX_LENGTH) {
      setError(`抄写心得不能超过 ${MAX_LENGTH} 字`);
      return;
    }

    if (containsBadword(content)) {
      setError(BADWORD_ERROR_MESSAGE);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await submitCopying(content);
      if (result.success) {
        setSuccess(result.message);
        setContent('');
        setTimeout(() => setSuccess(null), 3000);
      } else {
        setError(result.message);
      }
    } catch {
      setError('提交失败，请稍后重试');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getCharCountColor = () => {
    if (isTooLong) return 'text-zen-vermillion';
    if (isTooShort) return 'text-zen-ochre';
    return 'text-zen-ink-light';
  };

  if (isTomorrowDate) {
    return (
      <div className="w-full max-w-3xl mx-auto">
        <div className="bg-zen-cream rounded-2xl p-8 border border-zen-line shadow-zen">
          <div className="flex flex-col items-center justify-center text-center py-8 opacity-60">
            <CalendarClock className="w-12 h-12 text-zen-ink-light mb-4" />
            <h3 className="text-lg font-medium text-zen-ink mb-2">明日抄经，敬请期待</h3>
            <p className="text-sm text-zen-ink-light">明日偈语揭晓后即可打卡抄经</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="bg-zen-cream rounded-2xl p-6 border border-zen-line shadow-zen">
        <h3 className="text-lg font-medium text-zen-ink mb-4 flex items-center gap-2">
          <span className="w-1 h-5 bg-zen-ochre rounded-full" />
          抄经打卡
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <textarea
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                setError(null);
              }}
              placeholder="静心抄写，写下您对今日偈语的感悟与心得..."
              disabled={isSubmitting || isLoading || !selectedVerse}
              className={cn(
                'w-full h-32 p-4 rounded-xl border resize-none',
                'bg-zen-bg text-zen-ink placeholder:text-zen-ink-light/50',
                'focus:outline-none focus:ring-2 focus:ring-zen-ochre/30 focus:border-zen-ochre',
                'transition-all duration-300',
                'disabled:opacity-50 disabled:cursor-not-allowed'
              )}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className={cn('text-sm', getCharCountColor())}>
                {charCount} / {MAX_LENGTH} 字
              </span>
              {isTooShort && (
                <span className="text-xs text-zen-ochre">
                  还需 {MIN_LENGTH - charCount} 字
                </span>
              )}
            </div>

            <button
              type="submit"
              disabled={!isValid || isSubmitting || isLoading || !selectedVerse}
              className={cn(
                'flex items-center gap-2 px-6 py-2.5 rounded-lg font-medium',
                'transition-all duration-300',
                isValid && !isSubmitting && !isLoading && selectedVerse
                  ? 'bg-zen-ochre text-white hover:bg-zen-ochre-dark shadow-md hover:shadow-lg'
                  : 'bg-zen-line text-zen-ink-light cursor-not-allowed'
              )}
            >
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? '提交中...' : '提交'}</span>
            </button>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 bg-zen-vermillion/10 border border-zen-vermillion/20 rounded-lg text-zen-vermillion text-sm animate-fade-in">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="flex items-center gap-2 p-3 bg-zen-pine/10 border border-zen-pine/20 rounded-lg text-zen-pine text-sm animate-fade-in">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{success}</span>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
