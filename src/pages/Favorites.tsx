import { useState, useMemo } from 'react';
import { BookHeart, Trash2, CheckSquare, Square, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';
import type { FavoriteEntry } from '@/types';

const PAGE_SIZE = 8;

function formatFavoritedDate(ts: number): string {
  const date = new Date(ts);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d} ${hh}:${mm}`;
}

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  confirmVariant?: 'danger' | 'default';
  onConfirm: () => void;
  onCancel: () => void;
}

function ConfirmDialog({
  open,
  title,
  message,
  confirmText = '确认',
  cancelText = '取消',
  confirmVariant = 'default',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 animate-fade-in">
      <div className="bg-zen-cream rounded-2xl p-6 w-full max-w-sm mx-4 shadow-zen-hover animate-slide-up">
        <h3 className="text-lg font-medium text-zen-ink mb-2">{title}</h3>
        <p className="text-sm text-zen-ink-light mb-6">{message}</p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-lg text-sm text-zen-ink bg-zen-line/40 hover:bg-zen-line/60 transition-colors"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={cn(
              'px-4 py-2 rounded-lg text-sm text-white transition-colors',
              confirmVariant === 'danger'
                ? 'bg-zen-vermillion hover:bg-zen-vermillion-light'
                : 'bg-zen-ochre hover:bg-zen-ochre-light'
            )}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="w-24 h-24 rounded-full bg-zen-line/30 flex items-center justify-center mb-6">
        <BookHeart className="w-12 h-12 text-zen-ochre" />
      </div>
      <h3 className="text-xl font-medium text-zen-ink mb-3">暂无收藏偈语</h3>
      <p className="text-sm text-zen-ink-light text-center max-w-xs">
        点击偈语卡片的心形图标，收藏您喜爱的开示
      </p>
    </div>
  );
}

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = useMemo(() => {
    const result: (number | '...')[] = [];
    const maxVisible = 5;
    if (totalPages <= maxVisible + 2) {
      for (let i = 1; i <= totalPages; i++) result.push(i);
    } else {
      result.push(1);
      let start = Math.max(2, currentPage - 1);
      let end = Math.min(totalPages - 1, currentPage + 1);
      if (start > 2) result.push('...');
      for (let i = start; i <= end; i++) result.push(i);
      if (end < totalPages - 1) result.push('...');
      result.push(totalPages);
    }
    return result;
  }, [currentPage, totalPages]);

  return (
    <div className="flex items-center justify-center gap-2 py-6">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className={cn(
          'p-2 rounded-lg transition-colors',
          currentPage === 1
            ? 'text-zen-line cursor-not-allowed'
            : 'text-zen-ink-light hover:text-zen-ochre hover:bg-zen-line/30'
        )}
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      {pages.map((p, idx) =>
        p === '...' ? (
          <span key={`ellipsis-${idx}`} className="px-2 text-zen-ink-light">
            …
          </span>
        ) : (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            className={cn(
              'min-w-9 h-9 px-3 rounded-lg text-sm transition-colors',
              p === currentPage
                ? 'bg-zen-ochre text-white shadow-sm'
                : 'text-zen-ink-light hover:text-zen-ochre hover:bg-zen-line/30'
            )}
          >
            {p}
          </button>
        )
      )}
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className={cn(
          'p-2 rounded-lg transition-colors',
          currentPage === totalPages
            ? 'text-zen-line cursor-not-allowed'
            : 'text-zen-ink-light hover:text-zen-ochre hover:bg-zen-line/30'
        )}
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}

interface FavoriteCardProps {
  entry: FavoriteEntry;
  selected: boolean;
  onToggleSelect: (id: string) => void;
  onRemove: (id: string) => void;
}

function FavoriteCard({ entry, selected, onToggleSelect, onRemove }: FavoriteCardProps) {
  return (
    <div
      className={cn(
        'bg-zen-cream rounded-2xl p-6 border-2 shadow-zen hover:shadow-zen-hover transition-all duration-300',
        selected ? 'border-zen-ochre' : 'border-zen-ochre/30'
      )}
    >
      <div className="flex items-start gap-4">
        <button
          onClick={() => onToggleSelect(entry.id)}
          className="mt-1 flex-shrink-0 text-zen-ochre hover:text-zen-ochre-light transition-colors"
        >
          {selected ? (
            <CheckSquare className="w-5 h-5 fill-current" />
          ) : (
            <Square className="w-5 h-5" />
          )}
        </button>
        <div className="flex-1 min-w-0">
          <p className="font-serif text-zen-ink text-xl leading-relaxed mb-4">
            {entry.verse.original}
          </p>
          <div className="border-t border-zen-line pt-4 mb-4">
            <p className="text-zen-ink-light leading-relaxed text-sm">
              {entry.verse.translation}
            </p>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-zen-ink-light">
              {formatFavoritedDate(entry.favoritedAt)}
            </span>
            <span className="text-sm text-zen-ochre font-medium">
              —— {entry.verse.source}
            </span>
          </div>
        </div>
        <button
          onClick={() => onRemove(entry.id)}
          className="flex-shrink-0 p-2 rounded-lg text-zen-ink-light hover:text-zen-vermillion hover:bg-zen-vermillion/10 transition-colors"
          title="删除"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

export default function Favorites() {
  const { favorites, removeFavorite, batchUnfavorite, clearFavorites } = useAppStore();
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmBatch, setConfirmBatch] = useState(false);
  const [confirmSingle, setConfirmSingle] = useState<string | null>(null);

  const sortedFavorites = useMemo(
    () => [...favorites].sort((a, b) => b.favoritedAt - a.favoritedAt),
    [favorites]
  );

  const totalPages = Math.max(1, Math.ceil(sortedFavorites.length / PAGE_SIZE));

  const currentItems = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return sortedFavorites.slice(start, start + PAGE_SIZE);
  }, [sortedFavorites, currentPage]);

  const allCurrentSelected =
    currentItems.length > 0 && currentItems.every((i) => selectedIds.has(i.id));

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleToggleSelectAll = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allCurrentSelected) {
        currentItems.forEach((i) => next.delete(i.id));
      } else {
        currentItems.forEach((i) => next.add(i.id));
      }
      return next;
    });
  };

  const handleClearSelection = () => {
    setSelectedIds(new Set());
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    setSelectedIds((prev) => {
      const next = new Set<string>();
      prev.forEach((id) => {
        if (sortedFavorites.some((f) => f.id === id)) {
          next.add(id);
        }
      });
      return next;
    });
  };

  const handleRemoveSingle = () => {
    if (confirmSingle) {
      removeFavorite(confirmSingle);
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(confirmSingle);
        return next;
      });
      setConfirmSingle(null);
    }
  };

  const handleBatchUnfavorite = () => {
    const ids = Array.from(selectedIds);
    batchUnfavorite(ids);
    setSelectedIds(new Set());
    setConfirmBatch(false);
    const newTotalPages = Math.max(1, Math.ceil((sortedFavorites.length - ids.length) / PAGE_SIZE));
    if (currentPage > newTotalPages) {
      setCurrentPage(newTotalPages);
    }
  };

  const handleClearAll = () => {
    clearFavorites();
    setSelectedIds(new Set());
    setCurrentPage(1);
    setConfirmClear(false);
  };

  const hasSelection = selectedIds.size > 0;

  if (sortedFavorites.length === 0) {
    return (
      <div className="min-h-screen bg-zen-bg">
        <div className="max-w-3xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-medium text-zen-ink">我的收藏</h1>
              <p className="text-sm text-zen-ink-light mt-1">共 0 条</p>
            </div>
          </div>
          <EmptyState />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zen-bg pb-32">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-medium text-zen-ink">我的收藏</h1>
            <p className="text-sm text-zen-ink-light mt-1">
              共 {sortedFavorites.length} 条
            </p>
          </div>
          <button
            onClick={() => setConfirmClear(true)}
            className="px-4 py-2 rounded-lg text-sm text-zen-vermillion border border-zen-vermillion/30 hover:bg-zen-vermillion/10 transition-colors"
          >
            清空全部
          </button>
        </div>

        <div className="flex items-center justify-between mb-4 px-1">
          <label className="flex items-center gap-2 cursor-pointer group">
            <button
              onClick={handleToggleSelectAll}
              className="text-zen-ochre hover:text-zen-ochre-light transition-colors"
            >
              {allCurrentSelected ? (
                <CheckSquare className="w-5 h-5 fill-current" />
              ) : (
                <Square className="w-5 h-5" />
              )}
            </button>
            <span className="text-sm text-zen-ink-light group-hover:text-zen-ink transition-colors">
              全选当前页
            </span>
          </label>
        </div>

        <div className="space-y-4">
          {currentItems.map((entry) => (
            <FavoriteCard
              key={entry.id}
              entry={entry}
              selected={selectedIds.has(entry.id)}
              onToggleSelect={handleToggleSelect}
              onRemove={(id) => setConfirmSingle(id)}
            />
          ))}
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      </div>

      {hasSelection && (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-zen-cream border-t border-zen-line shadow-[0_-4px_20px_rgba(139,69,19,0.08)] animate-slide-up">
          <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
            <span className="text-sm text-zen-ink">
              已选 <span className="font-medium text-zen-ochre">{selectedIds.size}</span> 条
            </span>
            <div className="flex items-center gap-3">
              <button
                onClick={handleClearSelection}
                className="px-4 py-2 rounded-lg text-sm text-zen-ink bg-zen-line/40 hover:bg-zen-line/60 transition-colors"
              >
                取消选择
              </button>
              <button
                onClick={() => setConfirmBatch(true)}
                className="px-4 py-2 rounded-lg text-sm text-white bg-zen-vermillion hover:bg-zen-vermillion-light transition-colors"
              >
                批量取消收藏
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmClear}
        title="确认清空"
        message="确定要清空所有收藏的偈语吗？此操作不可撤销。"
        confirmText="确认清空"
        confirmVariant="danger"
        onConfirm={handleClearAll}
        onCancel={() => setConfirmClear(false)}
      />

      <ConfirmDialog
        open={confirmBatch}
        title="批量取消收藏"
        message={`确定要取消收藏选中的 ${selectedIds.size} 条偈语吗？`}
        confirmText="确认取消"
        confirmVariant="danger"
        onConfirm={handleBatchUnfavorite}
        onCancel={() => setConfirmBatch(false)}
      />

      <ConfirmDialog
        open={confirmSingle !== null}
        title="删除收藏"
        message="确定要删除这条收藏的偈语吗？"
        confirmText="删除"
        confirmVariant="danger"
        onConfirm={handleRemoveSingle}
        onCancel={() => setConfirmSingle(null)}
      />
    </div>
  );
}
