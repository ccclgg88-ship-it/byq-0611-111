import { useState, useEffect, useRef, useCallback } from 'react';
import { Download, Copy, Share2, Loader2, Check, AlertCircle } from 'lucide-react';
import Modal from '@/components/shared/Modal';
import { useAppStore } from '@/store/useAppStore';
import type { Verse } from '@/types';
import { renderShareCard, downloadShareCard, canvasToBase64 } from './canvasRenderer';
import { formatDisplayDate } from '@/utils/dateUtils';
import { cn } from '@/lib/utils';

interface ShareCardGeneratorProps {
  isOpen: boolean;
  onClose: () => void;
}

type Status = 'idle' | 'loading' | 'success' | 'error';

export default function ShareCardGenerator({ isOpen, onClose }: ShareCardGeneratorProps) {
  const { selectedVerse, currentDate, writingMode } = useAppStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const previewRef = useRef<HTMLImageElement>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);
  const [copySuccess, setCopySuccess] = useState(false);
  const [shareSuccess, setShareSuccess] = useState(false);

  const showSuccess = useCallback(() => {
    setShareSuccess(true);
    setTimeout(() => setShareSuccess(false), 2000);
  }, []);

  const generateCard = useCallback(async (verse: Verse) => {
    try {
      setStatus('loading');
      setError(null);
      const canvas = await renderShareCard(verse, currentDate, { writingMode });
      const ctx = canvasRef.current?.getContext('2d');
      if (ctx) {
        canvasRef.current!.width = 1080;
        canvasRef.current!.height = 1080;
        ctx.drawImage(canvas, 0, 0);
      }
      if (previewRef.current) previewRef.current.src = canvasToBase64(canvas);
      setStatus('success');
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : '生成失败');
    }
  }, [currentDate, writingMode]);

  useEffect(() => {
    if (isOpen && selectedVerse && status === 'idle') generateCard(selectedVerse);
    if (!isOpen) {
      setStatus('idle');
      setError(null);
      setCopySuccess(false);
      setShareSuccess(false);
    }
  }, [isOpen, selectedVerse, status, generateCard]);

  const handleDownload = async () => {
    if (!selectedVerse) return;
    try {
      setStatus('loading');
      await downloadShareCard(selectedVerse, currentDate, { writingMode });
      showSuccess();
      setStatus('success');
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : '下载失败');
    }
  };

  const handleCopyText = async () => {
    if (!selectedVerse) return;
    const text = `${formatDisplayDate(currentDate)}\n\n${selectedVerse.original}\n\n${selectedVerse.translation}\n\n—— ${selectedVerse.source}\n\n【禪 · 每日偈語】`;
    try {
      await navigator.clipboard.writeText(text);
      setCopySuccess(true);
      showSuccess();
      setTimeout(() => setCopySuccess(false), 2000);
    } catch {
      setError('复制失败，请手动复制');
    }
  };

  if (!selectedVerse) return null;
  const isCanvasFailed = status === 'error';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="分享偈語卡片"
      className="max-w-md"
      footer={
        <>
          <button onClick={onClose} className="px-4 py-2 text-sm text-zen-ink-light hover:text-zen-ink transition-colors">
            关闭
          </button>
          {isCanvasFailed ? (
            <button
              onClick={handleCopyText}
              className={cn(
                'flex items-center gap-2 px-5 py-2 rounded-lg text-white text-sm font-medium transition-all',
                copySuccess ? 'bg-zen-pine' : 'bg-zen-ochre hover:bg-zen-ochre-light'
              )}
            >
              {copySuccess ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copySuccess ? '已复制' : '复制文字'}
            </button>
          ) : (
            <>
              <button
                onClick={handleCopyText}
                className="flex items-center gap-2 px-4 py-2 rounded-lg border border-zen-line text-zen-ink hover:bg-zen-line/30 text-sm transition-all"
              >
                <Copy className="w-4 h-4" />复制文字
              </button>
              <button
                onClick={handleDownload}
                disabled={status === 'loading'}
                className={cn(
                  'flex items-center gap-2 px-5 py-2 rounded-lg text-white text-sm font-medium transition-all',
                  status === 'loading' ? 'bg-zen-ochre/50 cursor-not-allowed' :
                  shareSuccess ? 'bg-zen-pine' : 'bg-zen-ochre hover:bg-zen-ochre-light'
                )}
              >
                {status === 'loading' ? <Loader2 className="w-4 h-4 animate-spin" /> :
                 shareSuccess ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
                {shareSuccess ? '已保存' : '下载图片'}
              </button>
            </>
          )}
        </>
      }
    >
      <div className="space-y-4">
        {shareSuccess && (
          <div className="flex items-center gap-2 p-3 bg-zen-pine/10 border border-zen-pine/30 rounded-lg text-zen-pine text-sm animate-fade-in">
            <Check className="w-4 h-4" />分享成功，功德无量！
          </div>
        )}

        {status === 'loading' && (
          <div className="flex flex-col items-center justify-center py-16 text-zen-ink-light">
            <Loader2 className="w-10 h-10 animate-spin text-zen-ochre mb-3" />
            <p className="text-sm">正在生成分享卡片...</p>
          </div>
        )}

        {status === 'success' && (
          <div className="relative rounded-xl overflow-hidden border-2 border-zen-ochre/20 shadow-zen">
            <img ref={previewRef} alt="分享卡片预览" className="w-full h-auto" />
            <canvas ref={canvasRef} className="hidden" width={1080} height={1080} />
          </div>
        )}

        {isCanvasFailed && (
          <div className="text-center py-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-zen-vermillion/10 mb-4">
              <AlertCircle className="w-8 h-8 text-zen-vermillion" />
            </div>
            <p className="text-zen-ink font-medium mb-2">图片生成失败</p>
            <p className="text-sm text-zen-ink-light mb-4">{error}</p>
            <div className="bg-zen-cream border border-zen-line rounded-lg p-4 text-left mb-4">
              <p className="text-xs text-zen-ink-light mb-2">已为您切换到文字分享模式：</p>
              <p className="font-serif text-zen-ink text-center text-lg mb-2">{selectedVerse.original}</p>
              <p className="text-sm text-zen-ink-light">—— {selectedVerse.source}</p>
            </div>
            <button
              onClick={() => generateCard(selectedVerse)}
              className="text-sm text-zen-ochre hover:text-zen-ochre-light transition-colors"
            >
              重新生成图片
            </button>
          </div>
        )}

        {!isCanvasFailed && status !== 'loading' && (
          <div className="flex items-center justify-center gap-2 text-xs text-zen-ink-light">
            <Share2 className="w-3 h-3" />
            <span>1080 × 1080 高清 PNG 格式</span>
          </div>
        )}
      </div>
    </Modal>
  );
}
