import React, { useEffect, useRef, useState } from 'react';
import {
  COST_META,
  STAR_MULTIPLIERS,
  calcDamageReductionPct,
  getIzanagiSkill,
  getThroneCannonRaw,
  getThronePunchRaw,
  getWukongCloneStats,
  getWukongSlamRaw,
  getYutuRageParams,
  scaleStats,
} from '../data/characters';
import { assets } from '../engine/assets';
import { sound } from '../engine/audio';
import { drawHead, rr } from '../engine/draw/tokens';
import { drawJinguBang } from '../engine/draw/vfx';
import { CharacterDef, StarLevel } from '../types/game';
import {
  BoltIcon,
  BootIcon,
  CloseIcon,
  DropletIcon,
  HeartIcon,
  RefreshIcon,
  ShieldIcon,
  SoundIcon,
  SparkIcon,
  SwordIcon,
  TargetIcon,
  WardIcon,
} from './Icons';
import { HeadThumb } from './HeadThumb';
import { StarPips } from './BenchAndShop';
import { FormattedTier } from './TierBadge';

type DemoScene =
  | 'wk_atk'
  | 'wk_slam'
  | 'wk_split'
  | 'wk_clone_atk'
  | 'th_punch'
  | 'th_cannon'
  | 'th_cycle'
  | 'iz_atk'
  | 'iz_aoe'
  | 'iz_heal'
  | 'iz_full'
  | 'yt_carrot'
  | 'yt_rage_melee'
  | 'yt_cycle';

interface DemoOption {
  id: DemoScene;
  label: string;
  accent?: boolean;
  syncAlt?: boolean;
}

function getDemoOptions(charId: string, altMode: boolean): DemoOption[] {
  if (charId === 'wukong') {
    return altMode
      ? [
          { id: 'wk_split', label: '阵亡分裂 ×3', accent: true },
          { id: 'wk_clone_atk', label: '分身普攻 · 18攻' },
        ]
      : [
          { id: 'wk_slam', label: '主动 · 定海重砸', accent: true },
          { id: 'wk_atk', label: '普攻 · 2格挥击' },
        ];
  }
  if (charId === 'throne') {
    return [
      { id: 'th_punch', label: '拳击 · 1格', syncAlt: false },
      { id: 'th_cannon', label: '炮击 · 3格', syncAlt: true },
      { id: 'th_cycle', label: '双态交替', accent: true },
    ];
  }
  if (charId === 'izanagi') {
    return [
      { id: 'iz_atk', label: '水芒 · 3格' },
      { id: 'iz_aoe', label: '神潮破敌', syncAlt: false },
      { id: 'iz_heal', label: '禊祓净愈', syncAlt: true },
      { id: 'iz_full', label: '完整施法', accent: true },
    ];
  }
  return [
    { id: 'yt_carrot', label: '胡萝卜 · 4格', syncAlt: false },
    { id: 'yt_rage_melee', label: '狂暴怒拳 · 1格', syncAlt: true },
    { id: 'yt_cycle', label: '变身→后跳全流程', accent: true },
  ];
}

function defaultSceneFor(charId: string, altMode: boolean): DemoScene {
  if (charId === 'wukong') return altMode ? 'wk_split' : 'wk_slam';
  if (charId === 'throne') return altMode ? 'th_cannon' : 'th_punch';
  if (charId === 'izanagi') return altMode ? 'iz_heal' : 'iz_aoe';
  return altMode ? 'yt_rage_melee' : 'yt_carrot';
}

function playDemoSfx(scene: DemoScene) {
  switch (scene) {
    case 'wk_atk':
      return sound.wukongAttack(false);
    case 'wk_clone_atk':
      return sound.wukongAttack(true);
    case 'wk_slam':
      return sound.wukongSlam();
    case 'wk_split':
      return sound.wukongCloneSpawn();
    case 'th_punch':
      return sound.thronePunch();
    case 'th_cannon':
      return sound.throneCannon();
    case 'th_cycle':
      sound.thronePunch();
      window.setTimeout(() => sound.throneCannon(), 360);
      return;
    case 'iz_atk':
      return sound.izanagiAttack();
    case 'iz_aoe':
    case 'iz_heal':
    case 'iz_full':
      return sound.izanagiTide();
    case 'yt_carrot':
      return sound.yutuCarrot();
    case 'yt_rage_melee':
      return sound.yutuRagePunch(false);
    case 'yt_cycle':
      sound.yutuRageTransform();
      window.setTimeout(() => sound.yutuRagePunch(true), 280);
      return;
  }
}

const HEAD_CROPS: Record<string, { src: string; cx: number; cy: number; size: number; accent: string }> = {
  wukong: { src: './images/card_wukong.jpg', cx: 0.5, cy: 0.33, size: 0.5, accent: '#e09b32' },
  wukong_clone: { src: './images/card_wukong_clone.jpg', cx: 0.555, cy: 0.42, size: 0.5, accent: '#ffd278' },
  throne: { src: './images/card_throne.jpg', cx: 0.565, cy: 0.245, size: 0.46, accent: '#c78748' },
  izanagi: { src: './images/card_izanagi.jpg', cx: 0.6, cy: 0.3, size: 0.46, accent: '#3faea8' },
  yutu: { src: './images/card_yutu.jpg', cx: 0.565, cy: 0.42, size: 0.5, accent: '#ed853b' },
  yutu_rage: { src: './images/card_yutu_rage.jpg', cx: 0.52, cy: 0.31, size: 0.52, accent: '#ff7043' },
};

/** 1费卡实景招式微演画布（使用真实裁切方形棋子、距离刻度与星级跳字） */
const MiniSkillCanvas: React.FC<{
  charId: string;
  star: StarLevel;
  altMode: boolean;
  scene: DemoScene;
  onSelectOption: (opt: DemoOption) => void;
}> = ({ charId, star, altMode, scene, onSelectOption }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const triggerRef = useRef<number>(performance.now());
  const options = getDemoOptions(charId, altMode);

  useEffect(() => {
    triggerRef.current = performance.now();
  }, [charId, scene, star]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const w = 520;
    const h = 132;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const drawMiniPiece = (
      x: number,
      y: number,
      size: number,
      key: string | null,
      opts?: {
        team?: 'player' | 'enemy';
        label?: string;
        hpRatio?: number;
        barRatio?: number;
        barColor?: string;
        flash?: number;
        healFlash?: number;
        rage?: boolean;
        debuff?: boolean;
        subTag?: string;
        alpha?: number;
      }
    ) => {
      const team = opts?.team ?? 'player';
      const alpha = opts?.alpha ?? 1;
      ctx.save();
      ctx.globalAlpha = alpha;
      // 投影
      ctx.fillStyle = 'rgba(0,0,0,0.48)';
      rr(ctx, x - size / 2 + 2, y - size / 2 + 4, size, size, 5);
      ctx.fill();
      // 淡银/狂暴框
      const fg = ctx.createLinearGradient(x - size / 2, y - size / 2, x + size / 2, y + size / 2);
      if (opts?.rage) {
        fg.addColorStop(0, '#ffd8b0');
        fg.addColorStop(0.5, '#e8673f');
        fg.addColorStop(1, '#8a241c');
      } else if (team === 'enemy' && !key) {
        fg.addColorStop(0, '#78484a');
        fg.addColorStop(1, '#3c2123');
      } else {
        fg.addColorStop(0, '#eef3f8');
        fg.addColorStop(0.5, '#b8c3d0');
        fg.addColorStop(1, '#758292');
      }
      rr(ctx, x - size / 2, y - size / 2, size, size, 5);
      ctx.fillStyle = fg;
      ctx.fill();

      const pad = 2;
      const is = size - pad * 2;
      ctx.save();
      rr(ctx, x - is / 2, y - is / 2, is, is, 3.5);
      ctx.clip();
      const meta = key ? HEAD_CROPS[key] : null;
      const img = meta ? assets.get(meta.src) : null;
      if (meta && img) {
        drawHead(ctx, img, meta, x - is / 2, y - is / 2, is);
      } else {
        ctx.fillStyle = team === 'enemy' ? '#2c191b' : '#162925';
        ctx.fillRect(x - is / 2, y - is / 2, is, is);
        ctx.fillStyle = team === 'enemy' ? '#f0a6a0' : '#96ecd2';
        ctx.font = '700 11px "HengtianSerif", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(opts?.label ?? (team === 'enemy' ? '敌' : '友'), x, y - 2);
      }
      if ((opts?.flash ?? 0) > 0.02) {
        ctx.fillStyle = `rgba(255,246,232,${(opts!.flash! * 0.65).toFixed(2)})`;
        ctx.fillRect(x - is / 2, y - is / 2, is, is);
      }
      if ((opts?.healFlash ?? 0) > 0.02) {
        ctx.fillStyle = `rgba(126,242,200,${(opts!.healFlash! * 0.42).toFixed(2)})`;
        ctx.fillRect(x - is / 2, y - is / 2, is, is);
      }
      ctx.restore();

      // 阵营角标
      ctx.fillStyle = team === 'player' ? '#3fcf9a' : '#e2574f';
      ctx.beginPath();
      ctx.moveTo(x + size / 2 - pad - 7, y - size / 2 + pad);
      ctx.lineTo(x + size / 2 - pad, y - size / 2 + pad);
      ctx.lineTo(x + size / 2 - pad, y - size / 2 + pad + 7);
      ctx.closePath();
      ctx.fill();

      // 内嵌血条 / 资源条
      if (opts?.hpRatio !== undefined || opts?.barRatio !== undefined) {
        const bw = is - 4;
        const bx = x - bw / 2;
        const hasRes = opts?.barRatio !== undefined;
        const by = y + is / 2 - (hasRes ? 8.5 : 5.5);
        ctx.fillStyle = 'rgba(4,7,11,0.85)';
        ctx.fillRect(bx - 1, by - 1, bw + 2, hasRes ? 7.5 : 4.5);
        ctx.fillStyle = team === 'player' ? '#4de096' : '#f06862';
        ctx.fillRect(bx, by, bw * Math.max(0, Math.min(1, opts?.hpRatio ?? 1)), 3);
        if (hasRes) {
          ctx.fillStyle = opts?.barColor ?? '#5dbaff';
          ctx.fillRect(bx, by + 4, bw * Math.max(0, Math.min(1, opts!.barRatio!)), 2.2);
        }
      }

      // 负面印记图标（伊邪那岐净化演示用）
      if (opts?.debuff) {
        ctx.fillStyle = '#c83434';
        ctx.beginPath();
        ctx.arc(x - size / 2 + 2, y - size / 2 + 2, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffdede';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x - size / 2, y - size / 2);
        ctx.lineTo(x - size / 2 + 4, y - size / 2 + 4);
        ctx.moveTo(x - size / 2 + 4, y - size / 2);
        ctx.lineTo(x - size / 2, y - size / 2 + 4);
        ctx.stroke();
      }

      if (opts?.subTag) {
        ctx.font = '600 9.5px "HengtianSans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillStyle = '#c4d2e0';
        ctx.fillText(opts.subTag, x, y + size / 2 + 4);
      }
      ctx.restore();
    };

    const drawRuler = (x0: number, x1: number, label: string, color = 'rgba(210, 224, 238, 0.36)') => {
      const ry = 117;
      const span = Math.max(24, x1 - x0);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(x0, ry);
      ctx.lineTo(x1, ry);
      ctx.stroke();
      ctx.setLineDash([]);
      for (const rx of [x0, x1]) {
        ctx.beginPath();
        ctx.moveTo(rx, ry - 3.5);
        ctx.lineTo(rx, ry + 3.5);
        ctx.stroke();
      }
      ctx.font = '600 9.8px "HengtianSans", sans-serif';
      const tw = ctx.measureText(label).width + 10;
      const mid = (x0 + x1) / 2;
      if (tw < span + 80) {
        ctx.fillStyle = '#121a26';
        ctx.fillRect(mid - tw / 2, ry - 7, tw, 13);
      }
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = color.replace(/0\.\d+\)$/, '0.94)');
      ctx.fillText(label, mid, ry);
      ctx.restore();
    };

    const drawPop = (x: number, y: number, text: string, color: string, p: number) => {
      if (p <= 0 || p >= 1) return;
      const a = p < 0.7 ? 1 : (1 - p) / 0.3;
      const py = Math.max(30, y - p * 14);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = '800 12px "HengtianSans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(5, 8, 13, 0.94)';
      ctx.fillText(text, x + 1, py + 1);
      ctx.fillStyle = color;
      ctx.fillText(text, x, py);
      ctx.restore();
    };

    const drawCaption = (text: string, color: string) => {
      ctx.save();
      ctx.fillStyle = 'rgba(10, 15, 23, 0.72)';
      ctx.fillRect(0, 0, w, 24);
      ctx.font = '600 10.8px "HengtianSans", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = color;
      ctx.fillText(text, 14, 12.5);
      ctx.restore();
    };

    const draw = (now: number) => {
      const cycle = scene === 'yt_cycle' || scene === 'th_cycle' ? 2.8 : 1.9;
      const t = (((now - triggerRef.current) / 1000) % cycle) / cycle;

      ctx.clearRect(0, 0, w, h);
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#0f1621');
      bg.addColorStop(0.5, '#172130');
      bg.addColorStop(1, '#0e141e');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // 微弱石台基线
      const floorG = ctx.createLinearGradient(16, 0, w - 16, 0);
      floorG.addColorStop(0, 'rgba(205,218,232,0)');
      floorG.addColorStop(0.5, 'rgba(205,218,232,0.16)');
      floorG.addColorStop(1, 'rgba(205,218,232,0)');
      ctx.strokeStyle = floorG;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(16, 90);
      ctx.lineTo(w - 16, 90);
      ctx.stroke();

      // 底部标尺留白区底色
      ctx.fillStyle = 'rgba(9, 14, 21, 0.42)';
      ctx.fillRect(0, 107, w, h - 107);

      const cell = 64;
      const baseY = 67;
      const mult = STAR_MULTIPLIERS[star];

      // ─── 孙悟空 4 个独立场景 ───
      if (scene === 'wk_atk' || scene === 'wk_clone_atk') {
        const isClone = scene === 'wk_clone_atk';
        const ax = 186;
        const tx = ax + cell * 2;
        const atkVal = isClone ? 18 : Math.round(54 * mult);
        const swing = t < 0.34 ? Math.sin((t / 0.34) * Math.PI) * 14 : 0;
        const hitP = (t - 0.16) / 0.55;
        drawRuler(ax, tx, '射程 2 格', 'rgba(240,182,84,0.45)');
        drawMiniPiece(ax + swing, baseY, isClone ? 30 : 38, isClone ? 'wukong_clone' : 'wukong', {
          hpRatio: 1,
          barRatio: isClone ? undefined : Math.min(1, 0.375 + (t > 0.16 ? 0.125 : 0)),
          barColor: '#66b5ff',
        });
        drawMiniPiece(tx, baseY, 38, null, {
          team: 'enemy',
          hpRatio: t > 0.16 ? 0.78 : 1,
          flash: t > 0.16 && t < 0.34 ? 1 - (t - 0.16) / 0.18 : 0,
        });
        if (t > 0.1 && t < 0.44) {
          const p = (t - 0.1) / 0.34;
          const a = 1 - p;
          ctx.strokeStyle = `rgba(208,78,52,${a * 0.7})`;
          ctx.lineWidth = 7 * a;
          ctx.beginPath();
          ctx.moveTo(ax + 18, baseY);
          ctx.lineTo(tx - 10, baseY);
          ctx.stroke();
          ctx.strokeStyle = `rgba(255,226,138,${a})`;
          ctx.lineWidth = 3 * a;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(tx - 8, baseY, 16 + p * 14, -1.05, 1.05);
          ctx.stroke();
        }
        drawPop(tx, baseY - 22, `-${atkVal}`, '#f5f8fc', hitP);
        drawCaption(
          isClone ? `小悟空分身普攻：射程 2 格 · 原始 ${atkVal} 物理伤害（无蓝条，仅普攻）` : `普攻 · 金棒挥击：射程 2 格 · 原始 ${atkVal} 物理 · 每次回蓝 +10`,
          '#f2d394'
        );
      } else if (scene === 'wk_slam') {
        const ax = 186;
        const tx = ax + cell * 2;
        const raw = getWukongSlamRaw(star, Math.round(54 * mult));
        const jump = t < 0.3 ? Math.sin((t / 0.3) * Math.PI) * 26 : 0;
        drawRuler(ax, tx, '目标距离 ≤ 2 格', 'rgba(255,210,120,0.5)');
        drawMiniPiece(ax, baseY - jump, 38, 'wukong', {
          hpRatio: 1,
          barRatio: t < 0.08 ? 1 : 0,
          barColor: '#6ab7ff',
        });
        drawMiniPiece(tx, baseY, 38, null, {
          team: 'enemy',
          hpRatio: t >= 0.28 ? 0.42 : 1,
          flash: t >= 0.28 && t < 0.5 ? 1 - (t - 0.28) / 0.22 : 0,
        });
        if (t >= 0.26 && t < 0.78) {
          const p = (t - 0.26) / 0.52;
          const a = 1 - Math.pow(p, 1.6);
          const drop = Math.min(1, p / 0.16);
          ctx.strokeStyle = `rgba(255,212,120,${a})`;
          ctx.lineWidth = 3.5 * (1 - p * 0.5);
          ctx.beginPath();
          ctx.ellipse(tx, baseY + 18, 12 + p * 46, 4 + p * 12, 0, 0, Math.PI * 2);
          ctx.stroke();
          drawJinguBang(ctx, tx, baseY + 18 - (1 - drop) * 70, 18 * (1 - p * 0.25), 98, a);
        }
        drawPop(tx, baseY - 24, `-${raw} 物伤`, '#ffe082', (t - 0.28) / 0.62);
        drawCaption(`主动 · 定海重砸（${star}★）：满蓝 80 重砸当前目标，造成 ${raw} 原始物理伤害`, '#ffe08a');
      } else if (scene === 'wk_split') {
        const cx = 260;
        if (t < 0.32) {
          const hp = Math.max(0.05, 0.35 * (1 - t / 0.32));
          drawMiniPiece(cx, baseY, 40, 'wukong', { hpRatio: hp, flash: t > 0.24 ? (t - 0.24) / 0.08 : 0, subTag: '3★ 本体阵亡' });
        } else {
          const p = Math.min(1, (t - 0.32) / 0.34);
          const ease = 1 - Math.pow(1 - p, 2.2);
          const targets = [
            { x: cx - 78 * ease, y: baseY + 4 },
            { x: cx, y: baseY - 12 * ease },
            { x: cx + 78 * ease, y: baseY + 4 },
          ];
          if (p < 1) {
            for (const tg of targets) {
              ctx.strokeStyle = `rgba(255,222,126,${1 - p})`;
              ctx.lineWidth = 2.6 * (1 - p);
              ctx.beginPath();
              ctx.moveTo(cx, baseY);
              ctx.quadraticCurveTo((cx + tg.x) / 2, baseY - 38, tg.x, tg.y);
              ctx.stroke();
            }
            ctx.strokeStyle = `rgba(255,224,132,${1 - p})`;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(cx, baseY, 12 + p * 74, 0, Math.PI * 2);
            ctx.stroke();
          }
          for (const tg of targets) {
            drawMiniPiece(tg.x, tg.y, 31, 'wukong_clone', { hpRatio: 1, subTag: p > 0.85 ? '201/18' : undefined });
          }
          drawPop(cx, baseY - 26, '毫毛分身 ×3', '#ffe08a', (t - 0.32) / 0.55);
        }
        drawCaption('3★ 解锁常驻被动 · 毫毛分身：阵亡化作 3 个小悟空（201血/18攻/3甲/2魔抗）', '#ffe08a');
      }

      // ─── 至高王座 3 个独立场景 ───
      else if (scene === 'th_punch' || scene === 'th_cannon' || scene === 'th_cycle') {
        const isCannon = scene === 'th_cycle' ? t >= 0.5 : scene === 'th_cannon';
        const lt = scene === 'th_cycle' ? (t % 0.5) * 2 : t;
        const hp = Math.round(720 * mult);
        const ax = isCannon ? 156 : 216;
        const tx = isCannon ? ax + cell * 3 : ax + cell * 1.2;
        if (!isCannon) {
          const raw = getThronePunchRaw(hp);
          const lunge = lt < 0.34 ? Math.sin((lt / 0.34) * Math.PI) * 16 : 0;
          drawRuler(ax, tx, '拳击 1 格', 'rgba(242,193,133,0.6)');
          drawMiniPiece(ax + lunge, baseY, 42, 'throne', { hpRatio: 1, barRatio: 0.5, barColor: '#d99343', subTag: '拳态' });
          drawMiniPiece(tx, baseY, 38, null, {
            team: 'enemy',
            hpRatio: lt > 0.16 ? 0.72 : 1,
            flash: lt > 0.16 && lt < 0.38 ? 1 - (lt - 0.16) / 0.22 : 0,
          });
          if (lt > 0.14 && lt < 0.52) {
            const p = (lt - 0.14) / 0.38;
            ctx.strokeStyle = `rgba(242,193,133,${1 - p})`;
            ctx.lineWidth = 4 * (1 - p);
            const r = 16 + p * 26;
            rr(ctx, tx - r, baseY - r, r * 2, r * 2, 7);
            ctx.stroke();
          }
          drawPop(tx, baseY - 24, `-${raw} 物伤`, '#f5c782', (lt - 0.16) / 0.65);
          drawCaption(
            scene === 'th_cycle'
              ? `双态交替 ① 近战拳击（1格）：6%最大HP = ${raw} 物理 · 随后切换为 3格炮击`
              : `拳击态（1格）：6%最大HP = ${raw} 物理（每 +1% 额外攻速 +1 伤害）`,
            '#f5ca8c'
          );
        } else {
          const raw = getThroneCannonRaw(hp);
          const recoil = lt > 0.12 && lt < 0.42 ? -Math.sin(((lt - 0.12) / 0.3) * Math.PI) * 11 : 0;
          drawRuler(ax, tx, '炮击 3 格', 'rgba(235,98,86,0.65)');
          drawMiniPiece(ax + recoil, baseY, 42, 'throne', { hpRatio: 1, barRatio: 1, barColor: '#df4a42', subTag: '炮态' });
          drawMiniPiece(tx, baseY, 38, null, {
            team: 'enemy',
            hpRatio: lt > 0.14 ? 0.62 : 1,
            flash: lt > 0.14 && lt < 0.4 ? 1 - (lt - 0.14) / 0.26 : 0,
          });
          if (lt > 0.12 && lt < 0.56) {
            const p = (lt - 0.12) / 0.44;
            const a = 1 - p;
            ctx.lineCap = 'round';
            for (const [col, lw] of [
              [`rgba(224,58,48,${a * 0.5})`, 20 * (1 - p * 0.5)],
              [`rgba(244,116,86,${a * 0.9})`, 11 * (1 - p * 0.55)],
              [`rgba(255,250,238,${a})`, 4.5 * (1 - p * 0.55)],
            ] as const) {
              ctx.strokeStyle = col;
              ctx.lineWidth = lw;
              ctx.beginPath();
              ctx.moveTo(ax + 18, baseY - 6);
              ctx.lineTo(tx, baseY);
              ctx.stroke();
            }
          }
          drawPop(tx, baseY - 24, `-${raw} 法伤`, '#8fdcff', (lt - 0.14) / 0.65);
          drawCaption(
            scene === 'th_cycle'
              ? `双态交替 ② 远程炮击（3格）：8%最大HP = ${raw} 魔法 · 随后切换回 1格拳击`
              : `炮击态（3格）：8%最大HP + 100%法强 = ${raw} 魔法（攻速恒定 0.50 次/秒）`,
            '#ffa699'
          );
        }
      }

      // ─── 伊邪那岐 4 个独立场景 ───
      else if (scene === 'iz_atk') {
        const ax = 158;
        const tx = ax + cell * 3;
        const atkVal = Math.round(45 * mult);
        drawRuler(ax, tx, '射程 3 格', 'rgba(95,224,216,0.52)');
        drawMiniPiece(ax, baseY, 38, 'izanagi', { hpRatio: 1, barRatio: 0.45 + (t > 0.1 ? 0.11 : 0), barColor: '#5fe0d8' });
        drawMiniPiece(tx, baseY, 38, null, { team: 'enemy', hpRatio: t > 0.44 ? 0.8 : 1, flash: t > 0.44 && t < 0.62 ? 1 - (t - 0.44) / 0.18 : 0 });
        if (t < 0.46) {
          const p = t / 0.46;
          const px = ax + 20 + (tx - ax - 32) * p;
          const g = ctx.createLinearGradient(px - 26, 0, px + 10, 0);
          g.addColorStop(0, 'rgba(95,224,216,0)');
          g.addColorStop(0.65, '#5fe0d8');
          g.addColorStop(1, '#ffffff');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(px + 12, baseY);
          ctx.lineTo(px - 4, baseY - 5);
          ctx.lineTo(px - 26, baseY);
          ctx.lineTo(px - 4, baseY + 5);
          ctx.closePath();
          ctx.fill();
        }
        drawPop(tx, baseY - 22, `-${atkVal}`, '#f4f8fc', (t - 0.44) / 0.5);
        drawCaption(`普攻 · 天沼矛水芒：射程 3 格 · 原始 ${atkVal} 物理 · 每次回蓝 +10`, '#9be8e2');
      } else if (scene === 'iz_aoe') {
        const ax = 128;
        const tx = 316;
        const e2x = 376;
        const sk = getIzanagiSkill(star);
        drawRuler(tx - 58, e2x + 34, '目标周围 1 格（3×3 方形范围）', 'rgba(95,224,216,0.55)');
        if (t > 0.14 && t < 0.86) {
          const p = (t - 0.14) / 0.72;
          const a = 1 - Math.pow(p, 1.4);
          const hw = (42 + p * 38);
          const hh = 22 + p * 8;
          ctx.fillStyle = `rgba(60,198,190,${a * 0.32})`;
          ctx.strokeStyle = `rgba(218,255,252,${a * 0.9})`;
          ctx.lineWidth = 2;
          rr(ctx, tx + 20 - hw, baseY - hh + 6, hw * 2, hh * 2, 12);
          ctx.fill();
          ctx.stroke();
          // 天沼矛虚影
          ctx.strokeStyle = `rgba(228,255,255,${a})`;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(tx + 20, baseY + 14);
          ctx.lineTo(tx + 20, 16);
          ctx.stroke();
        }
        drawMiniPiece(ax, baseY, 38, 'izanagi', { hpRatio: 1, barRatio: t < 0.14 ? 1 : 0, barColor: '#5fe0d8' });
        drawMiniPiece(tx, baseY, 36, null, { team: 'enemy', label: '主敌', hpRatio: t > 0.22 ? 0.56 : 1, flash: t > 0.22 && t < 0.44 ? 1 - (t - 0.22) / 0.22 : 0 });
        drawMiniPiece(e2x, baseY, 32, null, { team: 'enemy', label: '邻敌', hpRatio: t > 0.22 ? 0.56 : 1, flash: t > 0.22 && t < 0.44 ? 1 - (t - 0.22) / 0.22 : 0 });
        drawPop(tx, baseY - 22, `-${sk.magicDmg}`, '#7cf2ec', (t - 0.22) / 0.62);
        drawPop(e2x, baseY - 20, `-${sk.magicDmg}`, '#7cf2ec', (t - 0.22) / 0.62);
        drawCaption(`神潮破敌（${star}★）：冲击目标及周围 1 格内所有敌人，各造成 ${sk.magicDmg} 魔法伤害`, '#86f2eb');
      } else if (scene === 'iz_heal') {
        const fullX = 160;
        const ax = 256;
        const lowX = 352;
        const sk = getIzanagiSkill(star);
        const healed = t >= 0.26;
        drawRuler(fullX, lowX, '周围 1 格友军 · 自动锁定生命值最低者', 'rgba(126,242,200,0.58)');
        if (t > 0.16 && t < 0.84) {
          const p = (t - 0.16) / 0.68;
          const a = Math.sin(p * Math.PI);
          // 翠玉净化水带仅飞向残血友军
          ctx.strokeStyle = `rgba(104,242,194,${a * 0.65})`;
          ctx.lineWidth = 6;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(ax, baseY);
          ctx.quadraticCurveTo((ax + lowX) / 2, baseY - 36, lowX, baseY);
          ctx.stroke();
          ctx.strokeStyle = `rgba(235,255,248,${a})`;
          ctx.lineWidth = 2;
          ctx.stroke();
          // 自身与受疗友军升起清辉环
          ctx.strokeStyle = `rgba(140,250,210,${a})`;
          ctx.lineWidth = 2;
          for (const hx of [ax, lowX]) {
            ctx.beginPath();
            ctx.ellipse(hx, baseY + 18 - p * 38, 24, 6.5, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
        drawMiniPiece(fullX, baseY, 33, null, { team: 'player', label: '满血', hpRatio: 0.92, subTag: '较高血量', alpha: 0.62 });
        drawMiniPiece(ax, baseY, 38, 'izanagi', { hpRatio: healed ? 0.92 : 0.58, healFlash: t > 0.26 && t < 0.55 ? 1 - (t - 0.26) / 0.29 : 0, debuff: !healed, subTag: '自身' });
        drawMiniPiece(lowX, baseY, 35, null, { team: 'player', label: '残血', hpRatio: healed ? 0.72 : 0.28, healFlash: t > 0.26 && t < 0.55 ? 1 - (t - 0.26) / 0.29 : 0, debuff: !healed, subTag: '最低血 ✓' });
        drawPop(ax, baseY - 22, `+${sk.heal} 净化`, '#7ef2c8', (t - 0.26) / 0.62);
        drawPop(lowX, baseY - 22, `+${sk.heal} 净化`, '#7ef2c8', (t - 0.26) / 0.62);
        drawCaption(`禊祓净愈（${star}★）：同步清除负面效果，治疗自身与最低血邻友 +${sk.heal}`, '#88f5cd');
      } else if (scene === 'iz_full') {
        const allyX = 96;
        const ax = 162;
        const tx = 354;
        const e2x = 408;
        const sk = getIzanagiSkill(star);
        const hit = t >= 0.22;
        if (t > 0.14 && t < 0.84) {
          const p = (t - 0.14) / 0.7;
          const a = 1 - p;
          ctx.fillStyle = `rgba(60,198,190,${a * 0.28})`;
          ctx.strokeStyle = `rgba(218,255,252,${a * 0.9})`;
          ctx.lineWidth = 2;
          rr(ctx, tx - 26, baseY - 24, 114, 52, 10);
          ctx.fill();
          ctx.stroke();
          ctx.strokeStyle = `rgba(126,242,200,${a})`;
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(ax, baseY);
          ctx.quadraticCurveTo((ax + allyX) / 2, baseY - 28, allyX, baseY);
          ctx.stroke();
        }
        drawMiniPiece(allyX, baseY, 32, null, { team: 'player', label: '友', hpRatio: hit ? 0.8 : 0.35, healFlash: hit && t < 0.5 ? 0.6 : 0 });
        drawMiniPiece(ax, baseY, 38, 'izanagi', { hpRatio: hit ? 0.95 : 0.65, barRatio: hit ? 0 : 1, barColor: '#5fe0d8', healFlash: hit && t < 0.5 ? 0.6 : 0 });
        drawMiniPiece(tx, baseY, 35, null, { team: 'enemy', hpRatio: hit ? 0.6 : 1, flash: hit && t < 0.44 ? 0.7 : 0 });
        drawMiniPiece(e2x, baseY, 31, null, { team: 'enemy', hpRatio: hit ? 0.6 : 1, flash: hit && t < 0.44 ? 0.7 : 0 });
        drawPop(allyX, baseY - 20, `+${sk.heal}`, '#7ef2c8', (t - 0.22) / 0.6);
        drawPop(ax, baseY - 22, `+${sk.heal}`, '#7ef2c8', (t - 0.22) / 0.6);
        drawPop(tx, baseY - 22, `-${sk.magicDmg}`, '#7cf2ec', (t - 0.22) / 0.6);
        drawCaption(`完整施法（${star}★）：目标 1 格 ${sk.magicDmg} 法伤 + 自身与最低血邻友净化回复 ${sk.heal}`, '#9be8e2');
      }

      // ─── 御兔 3 个独立场景 ───
      else if (scene === 'yt_carrot') {
        const ax = 122;
        const tx = ax + cell * 4;
        const atkVal = Math.round(52 * mult);
        drawRuler(ax, tx, '常态射程 4 格', 'rgba(245,158,92,0.58)');
        drawMiniPiece(ax, baseY, 38, 'yutu', { hpRatio: 1, barRatio: 0.4 + (t > 0.06 ? 0.08 : 0), barColor: '#6cb8ff', subTag: '蓝 +10' });
        drawMiniPiece(tx, baseY, 38, null, { team: 'enemy', hpRatio: t > 0.48 ? 0.8 : 1, flash: t > 0.48 && t < 0.66 ? 1 - (t - 0.48) / 0.18 : 0 });
        if (t < 0.5) {
          const p = t / 0.5;
          const cx = ax + 20 + (tx - ax - 30) * p;
          const cy = baseY - 4 - Math.sin(p * Math.PI) * 34;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(p * 14);
          ctx.fillStyle = '#f28229';
          ctx.beginPath();
          ctx.moveTo(11, 0);
          ctx.lineTo(-7, -4.5);
          ctx.lineTo(-7, 4.5);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#68d664';
          ctx.fillRect(-12, -2.5, 5, 5);
          ctx.restore();
        }
        drawPop(tx, baseY - 22, `-${atkVal}`, '#ffd29d', (t - 0.48) / 0.46);
        drawCaption(`常态普攻 · 投掷胡萝卜：射程 4 格 · 原始 ${atkVal} 物理 · 回蓝 +10（上限 150）`, '#ffc48a');
      } else if (scene === 'yt_rage_melee') {
        const rp = getYutuRageParams(star, Math.round(52 * mult));
        const ax = 216;
        const tx = ax + cell * 1.15;
        const beat = (t * 2) % 1;
        const lunge = beat < 0.35 ? Math.sin((beat / 0.35) * Math.PI) * 14 : 0;
        drawRuler(ax, tx, '狂暴射程 1 格', 'rgba(255,112,67,0.68)');
        drawMiniPiece(ax + lunge, baseY, 44, 'yutu_rage', {
          hpRatio: 1,
          barRatio: 1 - t,
          barColor: '#ff7b3b',
          rage: true,
          subTag: `怒气 ${((1 - t) * rp.rageSec).toFixed(1)}s`,
        });
        drawMiniPiece(tx, baseY, 38, null, {
          team: 'enemy',
          hpRatio: Math.max(0.35, 1 - t * 0.55),
          flash: beat > 0.14 && beat < 0.34 ? 1 - (beat - 0.14) / 0.2 : 0,
        });
        if (beat > 0.12 && beat < 0.44) {
          const p = (beat - 0.12) / 0.32;
          ctx.strokeStyle = `rgba(255,120,62,${1 - p})`;
          ctx.lineWidth = 3.5 * (1 - p);
          ctx.beginPath();
          ctx.arc(tx, baseY, 12 + p * 26, 0, Math.PI * 2);
          ctx.stroke();
        }
        drawPop(tx, baseY - 24, `-${rp.ragedAtk}`, '#ffb27a', (beat - 0.14) / 0.72);
        drawCaption(`狂暴近战（${star}★）：数值 ×${rp.rageMult.toFixed(2)}（攻 ${rp.ragedAtk}）· 持续 ${rp.rageSec}s · 期间不回蓝`, '#ff9c6e');
      } else if (scene === 'yt_cycle') {
        const rp = getYutuRageParams(star, Math.round(52 * mult));
        const homeX = 114;
        const enemyX = homeX + cell * 4;
        const meleeX = enemyX - 48;
        let ux = homeX;
        let uy = baseY;
        let raged = false;
        let hit = 0;
        let phaseTag = '满蓝突进';
        if (t < 0.22) {
          const p = t / 0.22;
          ux = homeX + (meleeX - homeX) * (1 - Math.pow(1 - p, 2));
          uy = baseY - Math.sin(p * Math.PI) * 28;
          raged = true;
          drawMiniPiece(homeX + (meleeX - homeX) * Math.max(0, p - 0.12), baseY - Math.sin(Math.max(0, p - 0.12) * Math.PI) * 28, 40, 'yutu_rage', { rage: true, alpha: 0.3 });
        } else if (t < 0.62) {
          raged = true;
          ux = meleeX + (t < 0.32 ? 10 : Math.sin(t * 28) * 5);
          if (t < 0.32) hit = 1 - (t - 0.22) / 0.1;
          phaseTag = `怒战 ${rp.rageSec}s`;
        } else if (t < 0.88) {
          const p = (t - 0.62) / 0.26;
          ux = meleeX + (homeX - meleeX) * p;
          uy = baseY - Math.sin(p * Math.PI) * 34;
          phaseTag = '后跳 4格';
        } else {
          phaseTag = '恢复远程';
        }
        drawRuler(homeX, enemyX, '突进怒拳 → 耗尽后跳回约 4 格', 'rgba(255,152,102,0.55)');
        drawMiniPiece(enemyX, baseY, 38, null, { team: 'enemy', hpRatio: t > 0.22 ? 0.45 : 1, flash: hit });
        drawMiniPiece(ux, uy, raged ? 43 : 37, raged ? 'yutu_rage' : 'yutu', {
          hpRatio: 1,
          barRatio: raged ? Math.max(0, 1 - (t - 0.22) / 0.4) : 0,
          barColor: '#ff7043',
          rage: raged,
          subTag: phaseTag,
        });
        if (t >= 0.21 && t < 0.42) {
          const p = (t - 0.21) / 0.21;
          ctx.strokeStyle = `rgba(255,130,62,${1 - p})`;
          ctx.lineWidth = 4 * (1 - p);
          ctx.beginPath();
          ctx.arc(enemyX, baseY, 10 + p * 38, 0, Math.PI * 2);
          ctx.stroke();
        }
        drawPop(enemyX, baseY - 24, `-${rp.punchRaw} 怒拳`, '#ffe082', (t - 0.22) / 0.38);
        drawCaption(`满蓝全流程（${star}★）：突进最近敌轰击 ${rp.punchRaw} 物伤 → 狂暴 ${rp.rageSec}s → 跳回 4 格`, '#ffb082');
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [charId, star, scene]);

  return (
    <div className="shrink-0 hx-plate overflow-hidden" style={{ ['--c' as string]: 'rgba(210,169,106,0.45)', ['--k' as string]: '8px' }}>
      <div className="flex items-center justify-between gap-2 px-3 py-1.5 border-b border-white/[0.08] bg-[#121a26]/90">
        <span className="hx-label">招式实景预演</span>
        <div className="flex items-center gap-1">
          {options.map((opt) => {
            const active = scene === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  triggerRef.current = performance.now();
                  onSelectOption(opt);
                }}
                className={`px-2 py-0.5 text-[11px] font-bold rounded-[4px] transition cursor-pointer ${
                  active
                    ? opt.accent
                      ? 'bg-[#e6b662] text-[#181106]'
                      : 'bg-[#dde6f0] text-[#0f161f]'
                    : 'bg-white/[0.05] text-[#94a6b8] hover:text-white hover:bg-white/[0.1]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
          <button
            type="button"
            title="重播动画"
            onClick={() => {
              triggerRef.current = performance.now();
            }}
            className="w-6 h-5 ml-1 grid place-items-center rounded-[4px] bg-white/[0.05] text-[#9eb0c2] hover:text-white hover:bg-white/[0.12] cursor-pointer"
          >
            <RefreshIcon size={11} />
          </button>
          <button
            type="button"
            title="试听招式音效"
            onClick={() => {
              triggerRef.current = performance.now();
              playDemoSfx(scene);
            }}
            className="w-6 h-5 grid place-items-center rounded-[4px] bg-white/[0.05] text-[#d9b87c] hover:text-[#ffe6a8] hover:bg-white/[0.12] cursor-pointer"
          >
            <SoundIcon size={11} />
          </button>
        </div>
      </div>
      <canvas ref={canvasRef} className="w-full h-[120px] block" />
    </div>
  );
};

interface CardPreviewModalProps {
  character: CharacterDef;
  initialStar?: StarLevel;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}

export const CardPreviewModal: React.FC<CardPreviewModalProps> = ({
  character,
  initialStar = 1,
  onClose,
  onPrev,
  onNext,
}) => {
  const [star, setStar] = useState<StarLevel>(initialStar);
  const [altMode, setAltMode] = useState(false);
  const [scene, setScene] = useState<DemoScene>(() => defaultSceneFor(character.id, false));
  const [morphKey, setMorphKey] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 35, hovering: false });
  const cardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setStar(initialStar);
    setAltMode(false);
    setScene(defaultSceneFor(character.id, false));
  }, [character.id, initialStar]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft' && onPrev) onPrev();
      else if (e.key === 'ArrowRight' && onNext) onNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, onPrev, onNext]);

  const switchMode = (nextAlt: boolean) => {
    if (nextAlt === altMode) {
      setScene(defaultSceneFor(character.id, nextAlt));
      return;
    }
    sound.cardPick();
    if (character.id === 'wukong' && nextAlt) setStar(3);
    setAltMode(nextAlt);
    setScene(defaultSceneFor(character.id, nextAlt));
    if (character.id === 'wukong' || character.id === 'yutu') {
      setMorphKey((k) => k + 1);
    }
  };

  const costMeta = COST_META[character.cost];
  const isComplete = character.status === 'complete';
  const baseScaled = scaleStats(character.stats1, star);

  const isWukongClone = character.id === 'wukong' && altMode;
  const isYutuRage = character.id === 'yutu' && altMode;
  const isThroneCannon = character.id === 'throne' && altMode;
  const isIzanagiHeal = character.id === 'izanagi' && altMode;
  const yutuParams = character.id === 'yutu' ? getYutuRageParams(star, baseScaled.atk) : null;

  const displayStats = isWukongClone
    ? getWukongCloneStats()
    : isYutuRage && yutuParams
      ? {
          hp: Math.round(baseScaled.hp * yutuParams.rageMult),
          atk: Math.round(baseScaled.atk * yutuParams.rageMult),
          ap: baseScaled.ap,
          armor: Math.round(baseScaled.armor * yutuParams.rageMult),
          mr: Math.round(baseScaled.mr * yutuParams.rageMult),
          mana: 0,
          range: 1,
          as: Number((baseScaled.as * yutuParams.rageMult).toFixed(2)),
          ms: Number((baseScaled.ms * yutuParams.rageMult).toFixed(2)),
        }
      : baseScaled;

  const portraitSrc =
    (isWukongClone || isYutuRage) && character.theme.altPortrait
      ? character.theme.altPortrait
      : character.theme.portrait;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({ rx: (0.5 - py) * 16, ry: (px - 0.5) * 18, gx: px * 100, gy: py * 100, hovering: true });
  };

  const stageGlow = isYutuRage
    ? 'rgba(235, 86, 48, 0.28)'
    : isThroneCannon
      ? 'rgba(224, 68, 58, 0.25)'
      : isIzanagiHeal
        ? 'rgba(104, 238, 192, 0.24)'
        : character.theme.glow.replace(/[\d.]+\)$/, '0.2)');

  const outerFrame = isYutuRage
    ? 'linear-gradient(145deg, #ffe0b8 0%, #ef7345 42%, #ff9966 66%, #8f221b 100%)'
    : character.cost === 1
      ? isThroneCannon
        ? 'linear-gradient(145deg, #f3e0dc 0%, #c8a29c 36%, #e4c6be 64%, #7c4d49 100%)'
        : isIzanagiHeal
          ? 'linear-gradient(145deg, #e8fff6 0%, #a8d4c5 36%, #d6f5e8 64%, #5c8a7a 100%)'
          : star === 3 && !isWukongClone
            ? 'linear-gradient(145deg, #fff6df 0%, #d4dce6 28%, #e4d1a0 62%, #b5c0cc 80%, #7d7360 100%)'
            : star === 2 && !isWukongClone
              ? 'linear-gradient(145deg, #f2f7fc 0%, #bcc7d4 34%, #e4ecf4 62%, #808e9f 100%)'
              : 'linear-gradient(145deg, #e4ebf2 0%, #b5c0ce 36%, #d8e1ea 65%, #768292 100%)'
      : `linear-gradient(145deg, ${costMeta.borderTop} 0%, ${costMeta.borderMid} 50%, ${costMeta.borderBottom} 100%)`;

  const modeConfig: { heading: string; buttons: Array<{ label: string; alt: boolean }> } | null =
    character.id === 'wukong'
      ? {
          heading: '形态切换',
          buttons: [
            { label: '本体 · 齐天', alt: false },
            { label: '3★ 分身 · 小悟空', alt: true },
          ],
        }
      : character.id === 'throne'
        ? {
            heading: '双态演示',
            buttons: [
              { label: '拳击态 · 1格', alt: false },
              { label: '炮击态 · 3格', alt: true },
            ],
          }
        : character.id === 'izanagi'
          ? {
              heading: '技能效果焦点',
              buttons: [
                { label: '神潮破敌 · 1格', alt: false },
                { label: '禊祓净愈 · 友军', alt: true },
              ],
            }
          : character.id === 'yutu'
            ? {
                heading: '形态切换',
                buttons: [
                  { label: '常态 · 4格远程', alt: false },
                  { label: '狂暴 · 1格巨玩偶', alt: true },
                ],
              }
            : null;

  // 决定右侧技能表哪一行被当前模式高亮强调
  const focusedRowIdx =
    character.id === 'throne'
      ? altMode
        ? 1
        : 0
      : character.id === 'izanagi'
        ? altMode
          ? 1
          : 0
        : -1;

  const statItems = [
    {
      label: '生命值',
      val: `${displayStats.hp}`,
      sub: isYutuRage ? `基础 ${baseScaled.hp}` : isWukongClone ? '本体 1/10' : `${STAR_MULTIPLIERS[star].toFixed(2)}×`,
      icon: <HeartIcon className="text-[#56d692]" size={13} />,
      hl: isYutuRage,
    },
    {
      label: '攻击力',
      val: character.id === 'throne' ? '0' : `${displayStats.atk}`,
      sub:
        character.id === 'throne'
          ? isThroneCannon
            ? `炮击 ${getThroneCannonRaw(displayStats.hp)} 魔法`
            : `拳击 ${getThronePunchRaw(displayStats.hp)} 物理`
          : isYutuRage
            ? `基础 ${baseScaled.atk}`
            : isWukongClone
              ? '本体 1/10'
              : `${STAR_MULTIPLIERS[star].toFixed(2)}×`,
      icon: <SwordIcon className="text-[#f2a866]" size={13} />,
      hl: isYutuRage || character.id === 'throne',
    },
    {
      label: '法术强度',
      val: `${displayStats.ap}`,
      sub: character.id === 'throne' ? '100% 转炮击' : '默认 0',
      icon: <SparkIcon className="text-[#72c6ff]" size={13} />,
      hl: false,
    },
    {
      label: '护甲',
      val: `${displayStats.armor}`,
      sub: `物减 ${calcDamageReductionPct(displayStats.armor).toFixed(1)}%`,
      icon: <ShieldIcon className="text-[#d9b87c]" size={13} />,
      hl: isYutuRage,
    },
    {
      label: '魔抗',
      val: `${displayStats.mr}`,
      sub: `法减 ${calcDamageReductionPct(displayStats.mr).toFixed(1)}%`,
      icon: <WardIcon className="text-[#a59ef5]" size={13} />,
      hl: isYutuRage,
    },
    {
      label: '攻击速度',
      val: `${displayStats.as.toFixed(2)}`,
      sub: character.asLocked ? '恒定 · 次/秒' : isYutuRage ? `基础 ${baseScaled.as.toFixed(2)}` : '次/秒',
      icon: <BoltIcon className="text-[#f5d066]" size={13} />,
      hl: isYutuRage,
    },
    {
      label: '移动速度',
      val: `${displayStats.ms.toFixed(1)}`,
      sub: isYutuRage ? `基础 ${baseScaled.ms.toFixed(1)}` : '格/秒',
      icon: <BootIcon className="text-[#8ad4e8]" size={13} />,
      hl: isYutuRage,
    },
    {
      label: isYutuRage ? '怒气持续' : '法力上限',
      val:
        isYutuRage && yutuParams
          ? `${yutuParams.rageSec} 秒`
          : displayStats.mana === 0
            ? '无蓝条'
            : `0 / ${displayStats.mana}`,
      sub: isYutuRage ? '期间不回蓝' : displayStats.mana === 0 ? (isWukongClone ? '仅普攻' : '无主动技') : '普攻 +10',
      icon: <DropletIcon className={isYutuRage ? 'text-[#ff7043]' : 'text-[#5cb2ff]'} size={13} />,
      hl: isYutuRage,
    },
    {
      label: '攻击距离',
      val: character.id === 'throne' ? (isThroneCannon ? '3 格 · 炮' : '1 格 · 拳') : `${displayStats.range} 格`,
      sub: character.id === 'throne' ? '拳1 / 炮3 交替' : character.id === 'yutu' ? (isYutuRage ? '结束跳回4格' : '变身改1格') : '方形切比雪夫',
      icon: <TargetIcon className="text-[#d6e2ee]" size={13} />,
      hl: isYutuRage || character.id === 'throne',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#04070c]/86 backdrop-blur-md p-5" onClick={onClose}>
      <div
        className="hx-vault hx-rise relative w-full max-w-[1090px] max-h-[94vh] flex overflow-hidden"
        style={{ ['--c' as string]: character.cost === 1 ? 'rgba(218,228,240,0.65)' : `${costMeta.borderTop}aa` }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          title="关闭 (Esc)"
          className="hx-btn hx-btn-ghost absolute top-3.5 right-3.5 z-20 w-9 h-9"
        >
          <CloseIcon size={17} />
        </button>

        {onPrev && (
          <button
            type="button"
            onClick={onPrev}
            title="上一张 (←)"
            className="hx-btn hx-btn-ghost absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-7 h-14 text-lg"
          >
            ‹
          </button>
        )}
        {onNext && (
          <button
            type="button"
            onClick={onNext}
            title="下一张 (→)"
            className="hx-btn hx-btn-ghost absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-7 h-14 text-lg"
          >
            ›
          </button>
        )}

        {/* 左：3D 立体藏卡舞台 + 实机方形棋子预览 */}
        <div
          className="w-[40%] min-w-[366px] relative flex flex-col items-center justify-center p-6 border-r border-white/[0.08] overflow-hidden"
          style={{ background: `radial-gradient(circle at 50% 42%, ${stageGlow}, rgba(9, 13, 20, 0.94) 72%)` }}
        >
          {/* 背后缓转星仪水印 */}
          <svg width="390" height="390" viewBox="0 0 390 390" className="absolute opacity-[0.11] pointer-events-none hx-spin-slow">
            <circle cx="195" cy="195" r="176" fill="none" stroke="#dbe4ee" strokeWidth="1" strokeDasharray="5 8" />
            <circle cx="195" cy="195" r="142" fill="none" stroke="#d2a96a" strokeWidth="1" />
            <polygon points="195,22 368,195 195,368 22,195" fill="none" stroke="#dbe4ee" strokeWidth="0.8" />
          </svg>

          <div
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setTilt({ rx: 0, ry: 0, gx: 50, gy: 35, hovering: false })}
            className="relative select-none"
            style={{ perspective: '980px' }}
          >
            <div key={morphKey} className={morphKey > 0 ? 'hx-card-morph' : ''}>
              <div
                className="relative w-[280px] h-[412px] rounded-[16px] p-[6.5px] shadow-[0_26px_60px_rgba(0,0,0,0.82)]"
                style={{
                  background: outerFrame,
                  transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) scale(${tilt.hovering ? 1.028 : 1})`,
                  transition: tilt.hovering ? 'transform 60ms ease-out' : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <div
                  className="relative w-full h-full rounded-[11px] overflow-hidden bg-[#111822] border-[1.5px]"
                  style={{
                    borderColor: isYutuRage
                      ? '#ff8a50'
                      : isThroneCannon
                        ? '#e56258'
                        : isIzanagiHeal
                          ? '#7ef2c8'
                          : character.theme.innerBorder,
                  }}
                >
                  {portraitSrc ? (
                    <img
                      src={portraitSrc}
                      alt={isWukongClone ? '小悟空' : isYutuRage ? '御兔·狂暴' : character.name}
                      className="w-full h-full object-cover object-top"
                      draggable={false}
                    />
                  ) : (
                    <div
                      className="w-full h-full flex flex-col items-center justify-center relative"
                      style={{ background: `radial-gradient(circle at 50% 38%, ${costMeta.badgeBg} 0%, #0d131c 78%)` }}
                    >
                      <svg width="200" height="200" viewBox="0 0 200 200" className="opacity-35">
                        <circle cx="100" cy="100" r="80" stroke={costMeta.borderTop} strokeWidth="1" fill="none" strokeDasharray="4 4" />
                        <circle cx="100" cy="100" r="56" stroke={costMeta.borderMid} strokeWidth="1.2" fill="none" />
                        <polygon points="100,26 174,100 100,174 26,100" stroke={costMeta.borderTop} strokeWidth="0.9" fill="none" />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                        <span className="font-serif text-4xl font-bold tracking-[0.14em]" style={{ color: costMeta.borderTop }}>
                          {character.name.slice(0, 2)}
                        </span>
                        <span className="mt-3 px-2.5 py-0.5 rounded-sm text-[11px] border border-white/15 bg-black/45 text-[#cbd5e1]">
                          {character.status === 'skill_ready' ? '立绘待绘 · 已有技能设定' : '半成品 · 仅保留基础数值'}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* 状态氛围滤镜（切换至高王座炮态 / 伊邪那岐净愈态时卡面有即时光影反馈） */}
                  {isThroneCannon && (
                    <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_24%_32%,rgba(255,92,68,0.28),transparent_56%)]" />
                  )}
                  {isIzanagiHeal && (
                    <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_68%,rgba(120,248,204,0.26),transparent_62%)]" />
                  )}

                  <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#070b11]/75 to-transparent pointer-events-none" />
                  <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#060a10]/96 via-[#090f18]/78 to-transparent pointer-events-none" />

                  {/* 角色专属角饰 */}
                  {character.id === 'wukong' && (
                    <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-65" viewBox="0 0 266 398" fill="none">
                      <path d="M12 32C12 18 18 12 32 12M254 32C254 18 248 12 234 12M12 366C12 380 18 386 32 386M254 366C254 380 248 386 234 386" stroke="#ffd278" strokeWidth="1.4" strokeLinecap="round" />
                    </svg>
                  )}
                  {character.id === 'throne' && (
                    <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-80" viewBox="0 0 266 398" fill="none">
                      <path d="M6 26V10L10 6H26M260 26V10L256 6H240M6 372V388L10 392H26M260 372V388L256 392H240" stroke={isThroneCannon ? '#ff9488' : '#f2c185'} strokeWidth="1.6" />
                    </svg>
                  )}
                  {character.id === 'izanagi' && (
                    <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-70" viewBox="0 0 266 398" fill="none">
                      <path d="M8 38C8 20 20 8 38 8M258 38C258 20 246 8 228 8" stroke={isIzanagiHeal ? '#88f5cd' : '#9be8e2'} strokeWidth="1.4" />
                    </svg>
                  )}
                  {character.id === 'yutu' && (
                    <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-65" viewBox="0 0 266 398" fill="none">
                      <rect x="6" y="6" width="254" height="386" rx="7" stroke={isYutuRage ? '#ffab66' : '#ffc299'} strokeWidth="1.2" strokeDasharray="5 5" />
                    </svg>
                  )}

                  {/* 左上费用 */}
                  <span
                    className="absolute top-3 left-3 px-2 py-0.5 text-xs font-bold tabular-nums bg-[#0a1018]/88 border"
                    style={{ borderColor: character.cost === 1 ? '#d8e2ec' : costMeta.borderTop, color: character.cost === 1 ? '#eef4fa' : costMeta.borderTop }}
                  >
                    {character.cost} 费
                  </span>

                  {/* 顶中星级 / 分身标签 */}
                  {!isWukongClone ? (
                    <span className="absolute top-3 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full bg-[#080d14]/84 border border-white/15 flex items-center">
                      <StarPips star={star} size={10} />
                    </span>
                  ) : (
                    <span className="absolute top-3 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-sm bg-[#6b4310]/92 border border-[#ffd278]/70 text-[11px] font-bold text-[#fff3cc]">
                      毫毛分身 ×3
                    </span>
                  )}

                  {/* 右上状态标 */}
                  {isYutuRage && yutuParams && (
                    <span className="absolute top-3 right-3 px-2 py-0.5 rounded-sm bg-[#b71c1c]/92 border border-[#ffb74d]/80 text-[11px] font-bold text-[#fff5d6] tabular-nums">
                      ×{yutuParams.rageMult.toFixed(2)}
                    </span>
                  )}
                  {character.id === 'throne' && (
                    <span className={`absolute top-3 right-3 px-1.5 py-0.5 rounded-sm text-[10.5px] font-bold border ${isThroneCannon ? 'bg-[#6e1c1a]/90 border-[#ff9b8e]/75 text-[#fff2ef]' : 'bg-[#5c3914]/90 border-[#f4c989]/75 text-[#fff6e6]'}`}>
                      {isThroneCannon ? '炮 · 3格' : '拳 · 1格'}
                    </span>
                  )}
                  {character.id === 'izanagi' && (
                    <span className={`absolute top-3 right-3 px-1.5 py-0.5 rounded-sm text-[10.5px] font-bold border ${isIzanagiHeal ? 'bg-[#124536]/90 border-[#86f5ce]/75 text-[#e8fff7]' : 'bg-[#103c44]/90 border-[#80ede6]/75 text-[#e8ffff]'}`}>
                      {isIzanagiHeal ? '禊祓净愈' : '神潮破敌'}
                    </span>
                  )}

                  {/* 底铭牌 */}
                  <div className="absolute inset-x-0 bottom-0 p-3.5 flex flex-col gap-2">
                    <div className="text-center">
                      <div className="font-serif text-[22px] font-bold tracking-[0.08em] text-[#f5f8fc] leading-tight">
                        {isWukongClone ? '小悟空' : isYutuRage ? '御兔 · 狂暴' : character.name}
                      </div>
                      <div className="text-[11px] text-[#b8c6d4] mt-0.5">
                        {character.origin} · {isWukongClone ? '3★ 召唤物' : character.theme.roleTag}
                      </div>
                    </div>

                    {character.id === 'throne' ? (
                      <div className="grid grid-cols-2 gap-1 h-5 text-[10.5px] font-bold">
                        <button
                          type="button"
                          onClick={() => switchMode(false)}
                          className={`rounded-sm flex items-center justify-center border cursor-pointer transition ${!isThroneCannon ? 'bg-[#b87634] border-[#f6cf94] text-[#fff8eb]' : 'bg-black/60 border-white/10 text-[#9c9288] hover:text-white'}`}
                        >
                          拳 · {getThronePunchRaw(displayStats.hp)}
                        </button>
                        <button
                          type="button"
                          onClick={() => switchMode(true)}
                          className={`rounded-sm flex items-center justify-center border cursor-pointer transition ${isThroneCannon ? 'bg-[#b83632] border-[#ff9d8f] text-[#fff3f0]' : 'bg-black/60 border-white/10 text-[#9c8c8e] hover:text-white'}`}
                        >
                          炮 · {getThroneCannonRaw(displayStats.hp)}
                        </button>
                      </div>
                    ) : isYutuRage && yutuParams ? (
                      <div className="h-4 rounded-sm bg-[#2a0e0c] border border-[#ff8a50]/70 overflow-hidden relative grid place-items-center">
                        <div className="absolute inset-0 bg-gradient-to-r from-[#e53935] via-[#ff7043] to-[#ffb300]" />
                        <span className="relative z-10 text-[10px] font-bold text-white tracking-wider">怒气形态 · {yutuParams.rageSec}.0 秒</span>
                      </div>
                    ) : displayStats.mana > 0 ? (
                      <div className="h-2 bg-[#0d1826] border border-white/15 overflow-hidden">
                        <div className="h-full w-3/4" style={{ background: `linear-gradient(90deg, ${character.theme.manaFill[0]}, ${character.theme.manaFill[1]})` }} />
                      </div>
                    ) : null}

                    <div className="flex items-center justify-between pt-0.5">
                      <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm bg-[#1b1510]/90 border border-[#e0a25e]/45 text-xs font-bold text-[#ffebd2] tabular-nums">
                        <SwordIcon size={12} className="text-[#f2a866]" />
                        {character.id === 'throne' ? (isThroneCannon ? `${getThroneCannonRaw(displayStats.hp)} 法` : `${getThronePunchRaw(displayStats.hp)} 物`) : displayStats.atk}
                      </span>
                      <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm bg-[#0f1d17]/90 border border-[#4fd18e]/45 text-xs font-bold text-[#dffcef] tabular-nums">
                        <HeartIcon size={12} className="text-[#56d692]" />
                        {displayStats.hp}
                      </span>
                    </div>
                  </div>

                  {/* 动态金属反光 */}
                  <div
                    className="absolute inset-0 pointer-events-none transition-opacity duration-300"
                    style={{
                      opacity: tilt.hovering ? 0.38 : 0.1,
                      background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.58) 0%, rgba(220,234,248,0.12) 28%, rgba(255,255,255,0) 60%)`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* 右下角附带：战场方形棋子实机样式（微偏移避开卡面血量铭牌） */}
            {isComplete && (
              <div className="absolute -right-10 bottom-11 flex flex-col items-center gap-1" title="战场方形棋子外观">
                <div
                  className="p-[2.5px] rounded-[7px] shadow-[0_3px_0_#3f4856,0_10px_22px_rgba(0,0,0,0.85)]"
                  style={{ background: outerFrame }}
                >
                  <div className="rounded-[5px] overflow-hidden relative">
                    <HeadThumb charId={character.id} px={48} alt={isWukongClone || isYutuRage} />
                    <span className="absolute top-0.5 left-1">
                      {isWukongClone ? (
                        <span className="text-[9px] font-serif font-bold text-[#ffd278]">分</span>
                      ) : (
                        <StarPips star={star} size={6} />
                      )}
                    </span>
                  </div>
                </div>
                <span className="text-[9.5px] px-1.5 rounded bg-black/75 text-[#b8c6d4] tracking-wider">棋子态</span>
              </div>
            )}
          </div>

          {/* 星级切换 */}
          <div className="relative z-10 mt-5 hx-seg p-1">
            {([1, 2, 3] as StarLevel[]).map((s) => (
              <button
                key={s}
                type="button"
                data-active={star === s && !isWukongClone}
                onClick={() => {
                  sound.cardPick();
                  setStar(s);
                  if (isWukongClone) switchMode(false);
                }}
                className="!px-3.5 !py-1.5 !text-xs tabular-nums"
              >
                {s}★ <span className="opacity-70">({STAR_MULTIPLIERS[s].toFixed(2)}×)</span>
              </button>
            ))}
          </div>

          {/* 形态 / 技能焦点切换（与右侧预演 100% 同步） */}
          {modeConfig && (
            <div className="relative z-10 mt-3 flex flex-col items-center gap-1.5">
              <span className="text-[10px] tracking-[0.22em] text-[#8598ab]">{modeConfig.heading}</span>
              <div className="flex items-center gap-2">
                {modeConfig.buttons.map((btn) => {
                  const active = altMode === btn.alt;
                  return (
                    <button
                      key={btn.label}
                      type="button"
                      onClick={() => switchMode(btn.alt)}
                      className={`hx-btn h-8 px-3.5 text-xs font-bold ${active ? 'hx-btn-bronze' : 'hx-btn-ghost'}`}
                    >
                      {btn.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* 右：九维属性 + 技能详表 + 联动招式实景预演 */}
        <div className="flex-1 px-6 py-4 pr-12 overflow-y-auto custom-scroll flex flex-col gap-2.5">
          <div>
            <div className="flex items-center flex-wrap gap-2">
              <span className="px-2 py-0.5 text-[11px] font-bold border" style={{ background: costMeta.badgeBg, color: costMeta.badgeText, borderColor: costMeta.borderMid }}>
                {costMeta.label} · {costMeta.frameName}
              </span>
              <span className={`px-2 py-0.5 text-[11px] font-medium border ${isComplete ? 'bg-[#122e24] text-[#7ef2c2] border-[#3da87e]/50' : character.status === 'skill_ready' ? 'bg-[#2a2414] text-[#f2d07e] border-[#b8923a]/45' : 'bg-[#1c232d] text-[#a9b8c7] border-white/15'}`}>
                {isComplete ? '已实装 · 可出战' : character.status === 'skill_ready' ? '半成品 · 含技能待上场' : '半成品 · 仅基础数值'}
              </span>
              <span className="text-xs text-[#8fa1b3]">{character.origin}</span>
            </div>
            <div className="flex items-baseline gap-3 mt-1.5">
              <h2 className="font-serif text-[28px] leading-tight font-bold text-[#f2f6fa] tracking-wide">{character.name}</h2>
              {isYutuRage && yutuParams && <span className="text-xs font-bold text-[#ff8f5c]">狂暴态（×{yutuParams.rageMult.toFixed(2)}）</span>}
              {isWukongClone && <span className="text-xs font-bold text-[#ffd278]">3★ 毫毛分身 · 小悟空（1/10 数值）</span>}
              {character.id === 'throne' && <span className={`text-xs font-bold ${isThroneCannon ? 'text-[#ff9c8f]' : 'text-[#f2c488]'}`}>{isThroneCannon ? '当前检视：远程炮击态（3格）' : '当前检视：近战拳击态（1格）'}</span>}
              {character.id === 'izanagi' && <span className={`text-xs font-bold ${isIzanagiHeal ? 'text-[#86f5ce]' : 'text-[#84ede6]'}`}>{isIzanagiHeal ? '焦点：禊祓净化治疗' : '焦点：神潮 1格法伤'}</span>}
            </div>
            <div className="mt-1 text-xs text-[#b0bfcd]">
              <span className="text-[#788b9e] mr-1">原始量级</span>
              <FormattedTier text={character.tier} className="font-medium text-[#dce5ef]" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {statItems.map((st) => (
              <div
                key={st.label}
                className={`px-2.5 py-1.5 flex items-center justify-between border transition ${st.hl ? 'bg-[#2a1a13]/80 border-[#e89558]/50' : 'bg-[#0e151f]/90 border-white/[0.08]'}`}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  {st.icon}
                  <div className="min-w-0">
                    <div className="text-[10.5px] text-[#8fa1b3] leading-none">{st.label}</div>
                    <div className="text-[10px] text-[#697c90] mt-0.5 truncate">{st.sub}</div>
                  </div>
                </div>
                <span className={`text-[13.5px] font-bold tabular-nums ml-1 shrink-0 ${st.hl ? 'text-[#ffbe85]' : 'text-[#f0f5fa]'}`}>{st.val}</span>
              </div>
            ))}
          </div>

          {character.passiveName && (
            <div className="hx-plate p-3">
              <div className="text-[13px] font-bold text-[#e8d2a0]">{character.passiveName}</div>
              <p className="text-xs text-[#c8d4e0] leading-relaxed mt-1">{character.passiveText}</p>
            </div>
          )}

          {character.skillName ? (
            <div className="shrink-0 hx-plate p-3" style={{ ['--c' as string]: `${character.theme.innerBorder}88`, ['--k' as string]: '9px' }}>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[13.5px] font-bold tracking-wide" style={{ color: isYutuRage ? '#ff9d66' : isIzanagiHeal ? '#88f5cd' : character.theme.accentBright }}>
                  {character.skillName}
                </h3>
                {character.skillDamageType && (
                  <span className="text-[10.5px] px-2 py-0.5 bg-white/[0.05] text-[#cbd6e2] border border-white/10">
                    {character.skillDamageType === 'physical' ? '物理 · 护甲减伤' : character.skillDamageType === 'magic' ? '魔法 · 魔抗减伤' : '双态 · 拳物 / 炮法'}
                  </span>
                )}
              </div>
              <p className="text-[12.5px] text-[#d6e0ea] leading-relaxed mt-1.5">{character.skillText}</p>
              {character.skillRows && character.skillRows.length > 0 && (
                <div className="mt-2.5 overflow-hidden border border-white/[0.08] bg-[#0a1018]">
                  <div className="grid grid-cols-[1.4fr_1fr_1fr_1fr] text-[10.5px] font-bold text-[#889aac] bg-white/[0.04] px-2.5 py-1 border-b border-white/[0.08]">
                    <span>数值项</span>
                    <span className={`text-center ${star === 1 ? 'text-white' : ''}`}>1★</span>
                    <span className={`text-center ${star === 2 ? 'text-white' : ''}`}>2★</span>
                    <span className={`text-center ${star === 3 ? 'text-[#ffdb6e]' : ''}`}>3★</span>
                  </div>
                  {character.skillRows.map((row, rIdx) => {
                    const rowFocused = rIdx === focusedRowIdx;
                    return (
                      <div
                        key={row.label}
                        className={`grid grid-cols-[1.4fr_1fr_1fr_1fr] items-center px-2.5 py-1.5 text-xs border-b last:border-b-0 border-white/[0.06] transition ${rowFocused ? 'bg-[#d2a96a]/[0.12] border-l-2 border-l-[#e6bd76]' : ''}`}
                      >
                        <div>
                          <div className={`font-medium ${rowFocused ? 'text-[#fff3d6]' : 'text-[#c5d1de]'}`}>{row.label}</div>
                          {row.note && <div className="text-[9.5px] text-[#708396]">{row.note}</div>}
                        </div>
                        {([0, 1, 2] as const).map((idx) => (
                          <div
                            key={idx}
                            className={`text-center tabular-nums px-1 py-0.5 rounded-[3px] ${star === idx + 1 ? (idx === 2 ? 'text-[#ffe082] font-bold bg-[#ffe082]/14' : 'text-white font-bold bg-white/10') : 'text-[#8294a6]'}`}
                          >
                            {row.values[idx]}
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="p-4 bg-[#0e151f] border border-dashed border-white/15 text-xs text-[#9aaabb] leading-relaxed">
              该角色为原始档案中的半成品棋子（仅保留九维基础数值与量级定级），技能与立绘尚未制作，暂不进入 1 费战场与商店卡池。
            </div>
          )}

          {character.passive3Name && (
            <div className={`shrink-0 hx-plate p-2.5 transition ${star === 3 || isWukongClone ? 'hx-plate-bronze' : 'opacity-80'}`}>
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-bold text-[#ffd278]">{character.passive3Name}</span>
                <span className="text-[10.5px] px-2 py-0.5 bg-[#ffd278]/15 text-[#ffe39e]">
                  {star === 3 || isWukongClone ? '已解锁' : '升至 3★ 解锁'}
                </span>
              </div>
              <p className="text-[11.5px] text-[#e4d7bd] leading-relaxed mt-1">{character.passive3Text}</p>
            </div>
          )}

          {isComplete && (
            <MiniSkillCanvas
              charId={character.id}
              star={star}
              altMode={altMode}
              scene={scene}
              onSelectOption={(opt) => {
                sound.cardPick();
                setScene(opt.id);
                if (opt.syncAlt !== undefined && opt.syncAlt !== altMode) {
                  setAltMode(opt.syncAlt);
                  if (character.id === 'yutu') setMorphKey((k) => k + 1);
                }
              }}
            />
          )}

          <div className="flex items-center justify-between flex-wrap gap-2 text-[10.5px] text-[#75889b] pt-0.5">
            <span>减伤：实际伤害 = 原始伤害 × 100 ÷ (100 + 对应抗性)</span>
            {(character.weaponNote || character.weaponId) && (
              <span className="text-[#a4b2c2]">原典器物：{character.weaponNote ?? `${character.weaponId}（装备暂未开放）`}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
