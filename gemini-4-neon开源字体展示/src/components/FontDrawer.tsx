import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Dices,
  RotateCcw,
  X,
} from 'lucide-react';
import { FontEntry, FontLoadStatus } from '../types/font';
import {
  getDisplayFontStack,
  hasSpecimen,
  loadExtraGlyphs,
  getFontStatus,
  requestFontLoad,
} from '../utils/fontLoader';
import { getScriptMeta } from '../utils/scriptMeta';
import { accentTint, categoryAccent } from '../utils/theme';

interface FontDrawerProps {
  font: FontEntry | null;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onRandomDraw: () => void;
  hasPrev: boolean;
  hasNext: boolean;
}

export const FontDrawer: React.FC<FontDrawerProps> = ({
  font,
  isSaved,
  onToggleSave,
  onClose,
  onPrev,
  onNext,
  onRandomDraw,
  hasPrev,
  hasNext,
}) => {
  const [status, setStatus] = useState<FontLoadStatus>('idle');
  const [draftText, setDraftText] = useState('');
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedCss, setCopiedCss] = useState(false);

  useEffect(() => {
    if (!font) return;
    setDraftText(font.poem);
    setCopiedUrl(false);
    setCopiedCss(false);

    if (getFontStatus(font.id) === 'loaded') {
      setStatus('loaded');
      return;
    }
    setStatus('loading');
    let active = true;
    requestFontLoad(font, font.poem, true).promise.then((res) => {
      if (active) setStatus(res);
    });
    return () => {
      active = false;
    };
  }, [font]);

  useEffect(() => {
    if (!font) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [font]);

  useEffect(() => {
    if (!font) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditing =
        target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT');
      if (e.key === 'Escape') onClose();
      else if (!isEditing && e.key === 'ArrowLeft' && hasPrev) onPrev();
      else if (!isEditing && e.key === 'ArrowRight' && hasNext) onNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [font, hasPrev, hasNext, onClose, onPrev, onNext]);

  useEffect(() => {
    if (font && status === 'loaded') loadExtraGlyphs(font, draftText.trim());
  }, [font, draftText, status]);

  if (!font) return null;

  const accent = categoryAccent(font.category);
  const meta = getScriptMeta(font.script);
  const fontStack = getDisplayFontStack(font);
  const isPhonetic =
    font.fontFamily.includes('Pinyin') || font.fontFamily.includes('Bpmf');
  const lineHeight = font.lineHeight ?? meta.lineHeight;

  const cssSnippet = `@import url("${font.cssUrl}");\n\n.my-text {\n  font-family: "${font.fontFamily}", ${font.fallbackStack};\n  font-weight: ${font.fontWeight};\n${meta.direction === 'rtl' ? '  direction: rtl;\n' : ''}}`;

  const copyText = async (
    text: string,
    setter: React.Dispatch<React.SetStateAction<boolean>>,
  ) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setter(true);
    window.setTimeout(() => setter(false), 1800);
  };

  const waterfallSizes = [44, 30, 20, 14];
  const samplePreview = draftText.trim() || font.poem;
  const langLabel =
    font.lang === 'zh'
      ? 'ZH'
      : font.lang === 'jp'
        ? 'JP'
        : font.lang === 'world'
          ? meta.label.slice(0, 4).toUpperCase()
          : 'EN';

  const poemLabel =
    font.lang === 'zh'
      ? `《${font.poemTitle}》`
      : font.lang === 'jp'
        ? `『${font.poemTitle}』`
        : font.poemTitle;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`${font.name} 字体详情`}
    >
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      />

      <div
        className="fade-up relative z-10 flex h-full w-full max-w-2xl flex-col border-l shadow-2xl"
        style={{
          backgroundColor: 'var(--paper)',
          borderColor: 'var(--rule-strong)',
          color: 'var(--ink)',
        }}
      >
        {/* ── Top bar ── */}
        <div
          className="flex items-center justify-between border-b px-5 py-3.5 sm:px-6 sm:py-4"
          style={{ borderColor: 'var(--rule)' }}
        >
          <div className="flex min-w-0 items-center gap-2">
            <span
              className="text-xs font-medium tabular-nums"
              style={{
                fontFamily: 'var(--font-mono)',
                color: accent,
                backgroundColor: accentTint(accent, 0.1),
                padding: '2px 6px',
              }}
            >
              {langLabel} · {String(font.index).padStart(3, '0')}
            </span>
            <span className="truncate text-xs" style={{ color: 'var(--ink-secondary)' }}>
              {font.category}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={onRandomDraw}
              className="inline-flex cursor-pointer items-center gap-1 border px-2.5 py-1 text-xs transition-colors"
              style={{ borderColor: 'var(--rule)', color: 'var(--ink-secondary)' }}
              title="随机抽另一款字体"
            >
              <Dices className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">再抽一字</span>
            </button>
            <button
              type="button"
              onClick={onPrev}
              disabled={!hasPrev}
              className="cursor-pointer border p-1.5 transition-colors disabled:cursor-not-allowed disabled:opacity-35"
              style={{ borderColor: 'var(--rule)', color: 'var(--ink-secondary)' }}
              aria-label="上一款字体"
              title="上一款 (←)"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={!hasNext}
              className="cursor-pointer border p-1.5 transition-colors disabled:cursor-not-allowed disabled:opacity-35"
              style={{ borderColor: 'var(--rule)', color: 'var(--ink-secondary)' }}
              aria-label="下一款字体"
              title="下一款 (→)"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="ml-1 cursor-pointer p-1.5 transition-colors"
              style={{ color: 'var(--ink-muted)' }}
              aria-label="关闭详情"
              title="关闭 (Esc)"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* ── Content ── */}
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <h2
                className="text-2xl font-semibold tracking-tight sm:text-3xl"
                style={{ fontFamily: 'var(--font-editorial)' }}
              >
                {font.name}
              </h2>
              {font.englishName && font.englishName !== font.name && (
                <p className="mt-1 text-sm" style={{ color: 'var(--ink-muted)' }}>
                  {font.englishName}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleSave(font.id)}
                className="inline-flex cursor-pointer items-center gap-1.5 border px-3 py-2 text-xs font-medium transition-colors"
                style={{
                  borderColor: isSaved ? accent : 'var(--rule-strong)',
                  color: isSaved ? accent : 'var(--ink)',
                  backgroundColor: isSaved ? accentTint(accent, 0.1) : 'var(--paper-elevated)',
                }}
              >
                <Bookmark className="h-3.5 w-3.5" fill={isSaved ? 'currentColor' : 'none'} />
                <span>{isSaved ? '已收藏' : '收藏'}</span>
              </button>

              <a
                href={font.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white transition-opacity hover:opacity-90"
                style={{ backgroundColor: accent }}
              >
                <span>前往下载 ({font.downloadSource})</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
            {font.note}
          </p>

          {/* ── Metadata ── */}
          <dl
            className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 border-y py-4 text-xs sm:grid-cols-4"
            style={{ borderColor: 'var(--rule)' }}
          >
            {[
              ['设计 / 出品', font.designer],
              ['授权协议', font.license],
              ['文字 / 语种', `${meta.native} · ${meta.label}`],
              ['书写方向', meta.direction === 'rtl' ? '右至左 RTL' : '左至右 LTR'],
            ].map(([k, v]) => (
              <div key={k}>
                <dt style={{ color: 'var(--ink-muted)' }}>{k}</dt>
                <dd
                  className="mt-1 font-medium"
                  style={{
                    color: k === '授权协议' && font.isOpenSource ? 'var(--jade)' : 'var(--ink)',
                    fontFamily: k === '授权协议' ? 'var(--font-mono)' : undefined,
                  }}
                >
                  {v}
                </dd>
              </div>
            ))}
          </dl>

          {/* ── Script alphabet strip ── */}
          {meta.alphabet && (
            <section className="mt-6">
              <h3
                className="mb-2 text-[11px] font-medium tracking-wider uppercase"
                style={{ color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}
              >
                Script Strip · 该文字字形一览
              </h3>
              <div
                className="overflow-hidden border px-4 py-4"
                dir={meta.direction}
                style={{
                  borderColor: 'var(--rule)',
                  backgroundColor: 'var(--paper-elevated)',
                  fontFamily: fontStack,
                  fontWeight: font.fontWeight,
                  fontSize: '22px',
                  lineHeight: meta.lineHeight,
                  color: 'var(--ink)',
                  opacity: status === 'loaded' ? 1 : 0.7,
                }}
              >
                {meta.alphabet}
              </div>
            </section>
          )}

          {/* ── Live specimen ── */}
          <section className="mt-6">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span
                className="text-[11px] font-medium tracking-wider uppercase"
                style={{ color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}
              >
                Live Specimen · 点击下方直接试写
              </span>
              <div className="flex items-center gap-3">
                {draftText !== font.poem && (
                  <button
                    type="button"
                    onClick={() => setDraftText(font.poem)}
                    className="inline-flex cursor-pointer items-center gap-1 text-[11px]"
                    style={{ color: accent }}
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>还原原创诗句</span>
                  </button>
                )}
                <span className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                  {status === 'loaded'
                    ? (hasSpecimen(font) ? '样张已内嵌 · 扩展字形需联网' : '在线字形已就绪')
                    : status === 'loading'
                      ? '字体加载中…'
                      : '显示回退字形 · 需联网'}
                </span>
              </div>
            </div>

            <textarea
              lang={font.script}
              dir={meta.direction}
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              rows={2}
              className="specimen-text w-full resize-none border p-5 focus:outline-none"
              style={{
                backgroundColor: 'var(--paper-elevated)',
                borderColor: 'var(--rule)',
                fontFamily: fontStack,
                fontWeight: font.fontWeight,
                fontSize: '32px',
                lineHeight: isPhonetic ? Math.max(lineHeight, 1.9) : lineHeight,
                color: 'var(--ink)',
              }}
            />
            <p
              className="mt-2 text-[11px]"
              style={{ color: 'var(--ink-muted)' }}
            >
              本款样张诗句：{poemLabel}
            </p>
          </section>

          {/* ── Size waterfall ── */}
          <section className="mt-6">
            <h3
              className="mb-3 text-[11px] font-medium tracking-wider uppercase"
              style={{ color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}
            >
              Scale Waterfall · 多字号排印阶梯
            </h3>
            <div
              className="divide-y border"
              style={{
                borderColor: 'var(--rule)',
                backgroundColor: 'var(--paper-elevated)',
              }}
            >
              {waterfallSizes.map((sz) => (
                <div key={sz} className="flex items-baseline gap-4 px-4 py-3" style={{ borderColor: 'var(--rule)' }}>
                  <span
                    className="w-10 shrink-0 text-[11px] tabular-nums"
                    style={{ fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)' }}
                  >
                    {sz}px
                  </span>
                  <div
                    lang={font.script}
                    dir={meta.direction}
                    className="specimen-text min-w-0 flex-1"
                    style={{
                      fontFamily: fontStack,
                      fontWeight: font.fontWeight,
                      fontSize: `${sz}px`,
                      lineHeight,
                      color: 'var(--ink)',
                      overflowWrap: 'anywhere',
                    }}
                  >
                    {samplePreview}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ── Download + CSS ── */}
          <section className="mt-6">
            <div className="mb-2 flex items-center justify-between">
              <h3
                className="text-[11px] font-medium tracking-wider uppercase"
                style={{ color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}
              >
                Download URL · 下载与开源出处
              </h3>
              <button
                type="button"
                onClick={() => copyText(font.downloadUrl, setCopiedUrl)}
                className="inline-flex cursor-pointer items-center gap-1 text-[11px]"
                style={{ color: copiedUrl ? 'var(--jade)' : 'var(--ink-secondary)' }}
              >
                {copiedUrl ? (
                  <>
                    <Check className="h-3 w-3" />
                    <span>已复制</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>复制链接</span>
                  </>
                )}
              </button>
            </div>
            <div
              className="border px-4 py-3 text-xs break-all"
              style={{
                borderColor: 'var(--rule)',
                backgroundColor: 'var(--paper-subtle)',
                fontFamily: 'var(--font-mono)',
              }}
            >
              <a href={font.downloadUrl} target="_blank" rel="noopener noreferrer" className="hover:underline" style={{ color: 'var(--ink)' }}>
                {font.downloadUrl}
              </a>
            </div>
          </section>

          <section className="mt-6 pb-4">
            <div className="mb-2 flex items-center justify-between">
              <h3
                className="text-[11px] font-medium tracking-wider uppercase"
                style={{ color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}
              >
                Webfont CSS · 网页按需引入代码
              </h3>
              <button
                type="button"
                onClick={() => copyText(cssSnippet, setCopiedCss)}
                className="inline-flex cursor-pointer items-center gap-1 text-[11px]"
                style={{ color: copiedCss ? 'var(--jade)' : 'var(--ink-secondary)' }}
              >
                {copiedCss ? (
                  <>
                    <Check className="h-3 w-3" />
                    <span>已复制</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>复制 CSS</span>
                  </>
                )}
              </button>
            </div>
            <pre
              className="m-0 overflow-x-auto border p-4 text-[11px] leading-relaxed"
              style={{
                borderColor: 'var(--rule)',
                backgroundColor: 'var(--paper-subtle)',
                color: 'var(--ink-secondary)',
                fontFamily: 'var(--font-mono)',
              }}
            >
              <code>{cssSnippet}</code>
            </pre>
          </section>
        </div>
      </div>
    </div>
  );
};
