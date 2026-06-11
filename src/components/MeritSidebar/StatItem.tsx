import type { ComponentType } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatItemProps {
  icon: LucideIcon | ComponentType<{ className?: string }>;
  value: number | string;
  label: string;
  highlighted?: boolean;
}

export default function StatItem({ icon: Icon, value, label, highlighted = false }: StatItemProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center p-4 rounded-xl transition-all duration-300',
        'border border-zen-line/50',
        highlighted
          ? 'bg-gradient-to-br from-zen-ochre/10 to-zen-ochre/5 border-zen-ochre/30 shadow-zen'
          : 'bg-zen-cream hover:bg-zen-ochre/5'
      )}
    >
      <div
        className={cn(
          'w-12 h-12 flex items-center justify-center rounded-full mb-3 transition-all duration-300',
          highlighted
            ? 'bg-zen-ochre text-white animate-pulse-soft'
            : 'bg-zen-line/30 text-zen-ink-light'
        )}
      >
        <Icon className="w-6 h-6" />
      </div>
      <div
        className={cn(
          'text-3xl font-serif font-bold mb-1 transition-colors duration-300',
          highlighted ? 'text-zen-ochre' : 'text-zen-ink'
        )}
      >
        {value}
      </div>
      <div
        className={cn(
          'text-sm transition-colors duration-300',
          highlighted ? 'text-zen-ochre-light' : 'text-zen-ink-light'
        )}
      >
        {label}
      </div>
    </div>
  );
}
