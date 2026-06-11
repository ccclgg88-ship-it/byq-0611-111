import { memo } from 'react';
import { cn } from '@/lib/utils';
import type { Comment } from '@/types';

interface CommentItemProps {
  comment: Comment;
  style?: React.CSSProperties;
}

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatCommentDate(timestamp: number): string {
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

function CommentItem({ comment, style }: CommentItemProps) {
  return (
    <div
      style={style}
      className={cn(
        'p-4 border-b border-zen-line/50 last:border-b-0',
        'hover:bg-zen-ochre/5 transition-colors duration-300'
      )}
    >
      <div className="flex gap-3">
        <img
          src={comment.userAvatar}
          alt={comment.userName}
          className="w-10 h-10 rounded-full flex-shrink-0 border-2 border-zen-ochre/20"
          loading="lazy"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <span className="font-medium text-zen-ink text-sm">
              {comment.userName}
            </span>
            <span className="text-xs text-zen-ink-light">
              {formatCommentDate(comment.createdAt)}
            </span>
          </div>
          <p
            className="text-sm text-zen-ink-light leading-relaxed"
            dangerouslySetInnerHTML={{ __html: escapeHtml(comment.content) }}
          />
        </div>
      </div>
    </div>
  );
}

export default memo(CommentItem);
