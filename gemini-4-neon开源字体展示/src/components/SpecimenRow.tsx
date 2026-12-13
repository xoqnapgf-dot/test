import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Bookmark, Check, Copy, Maximize2 } from 'lucide-react';
import { FontEntry, FontLoadStatus, ViewMode } from '../types/font';
import {
  getDisplayFontStack,
  hasSpecimen,
  loadExtraGlyphs,
  getFontStatus,
  requestFontLoad,
} from '../utils/fontLoader';
import { getScriptMeta } from '../utils/scriptMeta';
import { accentTint, categoryAccent } from '../utils/theme';

interface SpecimenRowProps {
  font: FontEntry;
  fontSize: number;
  customText: string;
  viewMode: ViewMode;
  isSaved: boolean;
  isHighlighted: boolean;
  onToggleSave: (id: string) => void;
  onInspect: (font: FontEntry) => void;
}

export const SpecimenRow: React.FC<SpecimenRowProps> = React.memo(
  ({
    font,
    fontSize,
    customText,
    viewMode,
    isSaved,
    isHighlighted,
    onToggleSave,
    onInspect,
  }) => {
    const containerRef = useRef<HTMLElement | null>(null);
    const [status, setStatus] = useState<FontLoadStatus>(() => getFontStatus(font.id));
    const [copied, setCopied] = useState(false);

    const displayText = customText.trim() ? customText.trim() : font.poem;
    const isCustom = Boolean(customText.trim());

    useEffect(() => {
      if (getFontStatus(font.id) === 'loaded') {
        setStatus('loaded');
        return;
      }
      const el = containerRef.current;
      if (!el) return;

      let cancelPending: (() => void) | null = null;
      let active = true;

      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry?.isIntersecting) return;
          if (getFontStatus(font.id) === 'loaded') {
            if (active) setStatus('loaded');
            observer.disconnect();
            return;
          }
          if (active) setStatus('loading');
          const { promise, cancel } = requestFontLoad(font, font.poem);
          cancelPending = cancel;
          promise.then((res) => {
            if (active) setStatus(res);
          });
          observer.disconnect();
        },
        { rootMargin: '420px 0px', threshold: 0.01 },
      );

      observer.observe(el);
      return () => {
        active = false;
        observer.disconnect();
        if (cancelPending) cancelPending();
      };
    }, [font]);

    useEffect(() => {
      if (status === 'loaded' && isCustom) loadExtraGlyphs(font, displayText);
    }, [font, displayText, isCustom, status]);

    const handleCopyUrl = async (e: React.MouseEvent) => {
      e.stopPropagation();
      try {
        await navigator.clipboard.writeText(font.downloadUrl);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = font.downloadUrl;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    };

    const accent = categoryAccent(font.category);
    const meta = getScriptMeta(font.script);
    const isGallery = viewMode === 'gallery';
    const isGrid = viewMode === 'grid';

    // Phonetic / annotation fonts need extra breathing room
    const isPhonetic =
      font.fontFamily.includes('Pinyin') || font.fontFamily.includes('Bpmf');

    const scriptLineHeight = font.lineHeight ?? meta.lineHeight;
    const scriptScale = font.sizeScale ?? meta.sizeScale;

    let sizeScale = 1;
    if (isGrid) sizeScale = 0.74;
    else if (isGallery) sizeScale = 1.05;
    if (font.lang === 'en') {
      if (font.category === 'Script') sizeScale *= 1.1;
      if (font.category === 'Monospace') sizeScale *= 0.84;
    }

    const effectiveSize = Math.max(
      18,
      Math.round(fontSize * sizeScale * scriptScale),
    );

    const poemTitleLabel =
      font.lang === 'zh'
        ? `《${font.poemTitle}》`
        : font.lang === 'jp'
          ? `『${font.poemTitle}』`
          : font.poemTitle;

    const statusTitle =
      status === 'loaded'
        ? '已加载真实字体文件'
        : status === 'loading'
          ? '正在加载字体分片…'
          : status === 'fallback'
            ? '网络受限，显示回退字形（点击重试）'
            : '滚动到附近自动加载';

    return (
      <article
        ref={containerRef}
        id={`font-${font.id}`}
        className={`specimen-card group flex flex-col justify-between ${
          isHighlighted ? 'is-highlight drawn-highlight' : ''
        } ${
          isGallery
            ? 'gallery-tint border-b border-r p-6'
            : isGrid
              ? 'border-r border-b p-5 sm:p-6'
              : 'border-b px-3 py-6 sm:px-6 sm:py-8'
        }`}
        style={{
          borderColor: 'var(--rule)',
          backgroundColor: isHighlighted ? 'var(--paper-hover)' : 'transparent',
          ...(isGallery ? ({ '--tint': accentTint(accent, 0.1) } as React.CSSProperties) : {}),
          ...(isHighlighted ? ({ '--accent': accent } as React.CSSProperties) : {}),
        }}
        onMouseEnter={(e) => {
          if (!isHighlighted) e.currentTarget.style.backgroundColor = 'var(--paper-hover)';
          e.currentTarget.style.setProperty('--accent', accent);
        }}
        onMouseLeave={(e) => {
          if (!isHighlighted) e.currentTarget.style.backgroundColor = 'transparent';
        }}
      >
        {/* ── Metadata strip ── */}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <span
              className="text-xs font-medium tabular-nums select-none"
              style={{ fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)' }}
            >
              {String(font.index).padStart(3, '0')}
            </span>

            <button
              type="button"
              onClick={() => onInspect(font)}
              className="cursor-pointer text-[15px] font-semibold tracking-[-0.01em] transition-colors hover:underline"
              style={{ color: 'var(--ink)' }}
            >
              {font.name}
            </button>

            {font.englishName && font.englishName !== font.name && (
              <span className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                {font.englishName}
              </span>
            )}

            <span
              className="inline-flex items-baseline gap-1 border px-1.5 py-0.5 text-[10.5px] leading-none"
              style={{
                borderColor: accentTint(accent, 0.4),
                color: accent,
                backgroundColor: accentTint(accent, 0.08),
              }}
              title={meta.label}
            >
              <span style={{ fontFamily: 'var(--font-editorial)' }}>{meta.native}</span>
            </span>

            <span className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
              {font.category}
            </span>

            <span
              className="border px-1.5 py-0.5 text-[10px] leading-none"
              style={{
                borderColor: font.isOpenSource
                  ? 'rgba(45, 106, 79, 0.32)'
                  : 'var(--rule)',
                color: font.isOpenSource ? 'var(--jade)' : 'var(--ink-muted)',
                backgroundColor: font.isOpenSource ? 'var(--jade-soft)' : 'transparent',
                fontFamily: 'var(--font-mono)',
              }}
            >
              {font.license}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (status !== 'fallback') return;
                setStatus('loading');
                requestFontLoad(font, displayText, true).promise.then(setStatus);
              }}
              className="inline-flex items-center gap-1.5 px-1.5 py-1 text-[10px]"
              style={{
                color: 'var(--ink-muted)',
                cursor: status === 'fallback' ? 'pointer' : 'default',
              }}
              title={statusTitle}
              aria-label={statusTitle}
            >
              <span
                className={`inline-block h-1.5 w-1.5 rounded-full ${
                  status === 'loading' ? 'animate-pulse' : ''
                }`}
                style={{
                  backgroundColor:
                    status === 'loaded'
                      ? 'var(--jade)'
                      : status === 'loading'
                        ? 'var(--amber)'
                        : 'var(--rule-strong)',
                }}
              />
              <span className="hidden sm:inline">
                {status === 'loaded'
                  ? (hasSpecimen(font) ? '已内嵌' : '在线载入')
                  : status === 'loading'
                    ? '载入中'
                    : status === 'fallback'
                      ? '回退 · 重试'
                      : (hasSpecimen(font) ? '待载入' : '需联网')}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onToggleSave(font.id)}
              className="cursor-pointer p-1.5 transition-colors"
              style={{ color: isSaved ? 'var(--seal)' : 'var(--ink-muted)' }}
              title={isSaved ? '取消收藏' : '收藏此字体'}
              aria-label={isSaved ? '取消收藏' : '收藏此字体'}
            >
              <Bookmark className="h-3.5 w-3.5" fill={isSaved ? 'currentColor' : 'none'} />
            </button>

            <button
              type="button"
              onClick={() => onInspect(font)}
              className="cursor-pointer p-1.5 transition-colors"
              style={{ color: 'var(--ink-muted)' }}
              title="查看字样详情与 CSS 代码"
              aria-label="查看字样详情与 CSS 代码"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* ── Specimen ── */}
        <button
          type="button"
          onClick={() => onInspect(font)}
          className={`block w-full cursor-text text-start ${isGallery ? 'my-5' : 'my-5 sm:my-6'}`}
          style={{ background: 'none', border: 0, padding: 0 }}
        >
          <p
            lang={font.script}
            dir={meta.direction}
            className="specimen-text m-0 break-words"
            style={{
              fontFamily: status === 'idle' ? 'var(--font-ui)' : getDisplayFontStack(font),
              fontWeight: font.fontWeight,
              fontStyle: font.fontStyle ?? 'normal',
              fontSize: `clamp(19px, ${isGallery ? 5 : 4.3}vw, ${effectiveSize}px)`,
              lineHeight: isPhonetic ? Math.max(scriptLineHeight, 1.95) : scriptLineHeight,
              letterSpacing: font.lang === 'zh' ? '0.03em' : meta.letterSpacing,
              color: 'var(--ink)',
              opacity: status === 'loaded' ? 1 : status === 'loading' ? 0.5 : 0.7,
            }}
          >
            {displayText}
          </p>
        </button>

        {/* ── Footer: poem + source ── */}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs">
          <div className="flex min-w-0 flex-1 items-center gap-2.5 overflow-hidden">
            {!isCustom && (
              <span
                className="poem-title shrink-0 text-[11px] whitespace-nowrap"
                style={{ color: accent, '--accent': accent } as React.CSSProperties}
              >
                {poemTitleLabel}
              </span>
            )}
            <a
              href={font.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="truncate text-[11px] transition-colors hover:underline"
              style={{ fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)' }}
              title={`下载地址：${font.downloadUrl}`}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = 'var(--seal)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = 'var(--ink-muted)';
              }}
            >
              {font.downloadUrl}
            </a>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleCopyUrl}
              className="inline-flex cursor-pointer items-center gap-1 border px-2 py-1 text-[11px] transition-colors"
              style={{
                borderColor: copied ? 'var(--jade)' : 'var(--rule)',
                color: copied ? 'var(--jade)' : 'var(--ink-secondary)',
                backgroundColor: copied ? 'var(--jade-soft)' : 'transparent',
              }}
              title="复制下载地址"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3" />
                  <span>已复制</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>复制</span>
                </>
              )}
            </button>

            <a
              href={font.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 border px-2.5 py-1 text-[11px] font-medium transition-colors"
              style={{
                borderColor: 'var(--rule-strong)',
                color: 'var(--ink)',
                backgroundColor: 'var(--paper-elevated)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = accent;
                e.currentTarget.style.backgroundColor = accent;
                e.currentTarget.style.color = '#ffffff';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--rule-strong)';
                e.currentTarget.style.backgroundColor = 'var(--paper-elevated)';
                e.currentTarget.style.color = 'var(--ink)';
              }}
            >
              <span>下载</span>
              <ArrowUpRight className="h-3 w-3" />
            </a>
          </div>
        </div>
      </article>
    );
  },
);

SpecimenRow.displayName = 'SpecimenRow';
