import { Inbox } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EmptyProps {
  title?: string;
  description?: string;
  className?: string;
}

export default function Empty({ title, description, className }: EmptyProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center py-8', className)}>
      <div className="w-16 h-16 rounded-full bg-zen-line/30 flex items-center justify-center mb-4">
        <Inbox className="w-8 h-8 text-zen-ink-light" />
      </div>
      {title && (
        <h4 className="text-lg font-medium text-zen-ink mb-2">{title}</h4>
      )}
      {description && (
        <p className="text-sm text-zen-ink-light text-center max-w-xs">
          {description}
        </p>
      )}
    </div>
  );
}
