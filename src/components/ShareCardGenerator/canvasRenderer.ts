import type { Verse } from '@/types';
import { formatDisplayDate } from '@/utils/dateUtils';

const CANVAS_SIZE = 1080;
const PADDING = 80;
const COLORS = { bgStart: '#FAF7F2', bgEnd: '#F5F0E8', text: '#2C2C2C', textLight: '#4A4A4A', accent: '#8B4513', line: '#D4C8B8', qr: '#E8E0D5' };
const FONTS = { serif: '"Source Han Serif SC", "Noto Serif SC", SimSun, serif', sans: '"Source Han Sans SC", "Noto Sans SC", "PingFang SC", sans-serif' };

export interface RenderOptions {
  writingMode?: 'horizontal' | 'vertical';
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let current = '';
  for (const char of text) {
    const test = current + char;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = char;
    } else current = test;
  }
  if (current) lines.push(current);
  return lines;
}

function drawBackground(ctx: CanvasRenderingContext2D) {
  const gradient = ctx.createRadialGradient(540, 540, 0, 540, 540, 540);
  gradient.addColorStop(0, COLORS.bgStart);
  gradient.addColorStop(1, COLORS.bgEnd);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
  ctx.strokeStyle = COLORS.accent;
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.3;
  ctx.strokeRect(60, 60, 960, 960);
  ctx.globalAlpha = 1;
}

function drawHeader(ctx: CanvasRenderingContext2D, dateStr: string) {
  ctx.font = `bold 32px ${FONTS.serif}`;
  ctx.fillStyle = COLORS.accent;
  ctx.textAlign = 'center';
  ctx.fillText('禪', 540, PADDING + 60);
  ctx.font = `18px ${FONTS.sans}`;
  ctx.fillStyle = COLORS.textLight;
  ctx.fillText('每日偈語', 540, PADDING + 96);
  ctx.font = `24px ${FONTS.sans}`;
  ctx.fillStyle = COLORS.accent;
  ctx.fillText(formatDisplayDate(dateStr), 540, PADDING + 140);
  ctx.strokeStyle = COLORS.line;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(180, PADDING + 190);
  ctx.lineTo(900, PADDING + 190);
  ctx.stroke();
}

function drawVerseVertical(ctx: CanvasRenderingContext2D, verse: Verse, startY: number) {
  const chars = verse.original.split('');
  const perCol = 7, colSpace = 70, charSpace = 70, fontSize = 56;
  ctx.font = `500 ${fontSize}px ${FONTS.serif}`;
  ctx.fillStyle = COLORS.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const cols = Math.ceil(chars.length / perCol);
  const totalW = cols * colSpace;
  const startX = PADDING + (920 - totalW + colSpace) / 2;
  chars.forEach((char, i) => {
    const col = Math.floor(i / perCol);
    const row = i % perCol;
    const x = startX + (cols - 1 - col) * colSpace;
    const y = startY + row * charSpace;
    if (/[，。、；]/.test(char)) {
      ctx.font = `500 36px ${FONTS.serif}`;
      ctx.fillText(char, x + 15, y + 15);
      ctx.font = `500 ${fontSize}px ${FONTS.serif}`;
    } else ctx.fillText(char, x, y);
  });
}

function drawVerseHorizontal(ctx: CanvasRenderingContext2D, verse: Verse, y: number): number {
  const maxW = 820, lineH = 72;
  ctx.font = `500 56px ${FONTS.serif}`;
  ctx.fillStyle = COLORS.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const lines = wrapText(ctx, verse.original, maxW);
  lines.forEach((line, i) => ctx.fillText(line, 540, y + i * lineH));
  return y + lines.length * lineH;
}

function drawContent(ctx: CanvasRenderingContext2D, verse: Verse, y: number): number {
  ctx.strokeStyle = COLORS.line;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(180, y + 40);
  ctx.lineTo(900, y + 40);
  ctx.stroke();
  const maxW = 840, lineH = 40;
  ctx.font = `24px ${FONTS.sans}`;
  ctx.fillStyle = COLORS.textLight;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const lines = wrapText(ctx, verse.translation, maxW);
  lines.forEach((line, i) => ctx.fillText(line, PADDING + 40, y + 80 + i * lineH));
  const transY = y + 80 + lines.length * lineH + 20;
  ctx.font = `24px ${FONTS.serif}`;
  ctx.fillStyle = COLORS.accent;
  ctx.textAlign = 'right';
  ctx.fillText(`—— ${verse.source}`, 960, transY);
  return transY;
}

function drawFooter(ctx: CanvasRenderingContext2D, y: number) {
  const qrX = PADDING + 40, qrSize = 120;
  ctx.fillStyle = COLORS.qr;
  ctx.fillRect(qrX, y, qrSize, qrSize);
  ctx.strokeStyle = COLORS.accent;
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.3;
  ctx.strokeRect(qrX, y, qrSize, qrSize);
  ctx.globalAlpha = 1;
  ctx.font = `14px ${FONTS.sans}`;
  ctx.fillStyle = COLORS.textLight;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('二维码', qrX + 60, y + 60);
  ctx.font = `20px ${FONTS.serif}`;
  ctx.fillStyle = COLORS.text;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('扫描二维码', PADDING + 180, y + 35);
  ctx.font = `16px ${FONTS.sans}`;
  ctx.fillStyle = COLORS.textLight;
  ctx.fillText('开启每日修行', PADDING + 180, y + 65);
  ctx.font = `18px ${FONTS.serif}`;
  ctx.fillStyle = COLORS.accent;
  ctx.textAlign = 'right';
  ctx.fillText('禪 · 每日偈語', 960, y + 50);
}

export async function renderShareCard(verse: Verse, dateStr: string, options: RenderOptions = {}): Promise<HTMLCanvasElement> {
  const { writingMode = 'horizontal' } = options;
  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_SIZE;
  canvas.height = CANVAS_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('无法获取 Canvas 上下文');
  drawBackground(ctx);
  drawHeader(ctx, dateStr);
  let currentY = PADDING + 240;
  if (writingMode === 'vertical') {
    drawVerseVertical(ctx, verse, currentY);
    currentY += 600;
  } else currentY = drawVerseHorizontal(ctx, verse, currentY);
  drawContent(ctx, verse, currentY);
  drawFooter(ctx, CANVAS_SIZE - PADDING - 160);
  return canvas;
}

export function canvasToBase64(canvas: HTMLCanvasElement): string {
  return canvas.toDataURL('image/png');
}

export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('无法生成 Blob')), 'image/png');
  });
}

export async function downloadShareCard(verse: Verse, dateStr: string, options: RenderOptions = {}): Promise<void> {
  const canvas = await renderShareCard(verse, dateStr, options);
  const blob = await canvasToBlob(canvas);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `禪語卡片_${dateStr}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
