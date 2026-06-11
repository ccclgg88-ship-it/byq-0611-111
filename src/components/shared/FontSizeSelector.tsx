import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';
import type { FontSize } from '@/types';
import { FONT_SIZE_CONFIG } from '@/types';

interface FontSizeOption {
  value: FontSize;
  label: string;
  sizeClass: string;
}

const options: FontSizeOption[] = [
  { value: 'small', label: '小', sizeClass: FONT_SIZE_CONFIG.small.translation },
  { value: 'medium', label: '标准', sizeClass: FONT_SIZE_CONFIG.medium.translation },
  { value: 'large', label: '大', sizeClass: FONT_SIZE_CONFIG.large.translation },
];

export default function FontSizeSelector() {
  const { fontSize, setFontSize } = useAppStore();

  return (
    <div className="flex items-center gap-1 bg-zen-cream rounded-full p-1 border border-zen-line">
      {options.map((option) => (
        <button
          key={option.value}
          onClick={() => setFontSize(option.value)}
          className={cn(
            'p-2 rounded-full transition-all duration-300 font-medium',
            option.sizeClass,
            fontSize === option.value
              ? 'bg-zen-ochre text-white shadow-sm'
              : 'text-zen-ink-light hover:text-zen-ochre'
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
