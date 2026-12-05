import { useRef, useCallback } from 'react';
import type { Engine } from '../game/engine';

const CrossIcon = ({ s = 30 }: { s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 30 30" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="15" cy="15" r="9" />
    <circle cx="15" cy="15" r="2" fill="currentColor" stroke="none" />
    <path d="M15 1v7M15 22v7M1 15h7M22 15h7" />
  </svg>
);
const ScopeIcon = () => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="1.8">
    <circle cx="13" cy="13" r="8" />
    <path d="M13 2v5M13 19v5M2 13h5M19 13h5" />
    <circle cx="13" cy="13" r="1.6" fill="currentColor" stroke="none" />
  </svg>
);
const JumpIcon = () => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="2.4">
    <path d="M5 15l8-8 8 8M5 22l8-8 8 8" />
  </svg>
);
const ReloadIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
    <path d="M20 12a8 8 0 11-2.9-6.2" />
    <path d="M17 2l1 4-4 1" strokeLinejoin="round" />
  </svg>
);

interface TBtnProps {
  size: number; style: React.CSSProperties; fire?: boolean; on?: boolean;
  label?: string; onDown: (e: React.PointerEvent) => void; onUp?: (e: React.PointerEvent) => void;
  onDrag?: (dx: number, dy: number) => void; children: React.ReactNode;
}
function TBtn({ size, style, fire, on, label, onDown, onUp, onDrag, children }: TBtnProps) {
  const last = useRef<{ x: number; y: number } | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      className={`tbtn ${fire ? 'tbtn-fire' : ''}`}
      style={{ width: size, height: size, ...style }}
      data-on={on ? 'true' : undefined}
      onPointerDown={e => {
        e.preventDefault();
        ref.current?.setPointerCapture(e.pointerId);
        ref.current?.setAttribute('data-pressed', 'true');
        last.current = { x: e.clientX, y: e.clientY };
        onDown(e);
      }}
      onPointerMove={e => {
        if (!last.current || !onDrag) return;
        onDrag(e.clientX - last.current.x, e.clientY - last.current.y);
        last.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={e => {
        ref.current?.setAttribute('data-pressed', 'false');
        last.current = null;
        onUp?.(e);
      }}
      onPointerCancel={e => {
        ref.current?.setAttribute('data-pressed', 'false');
        last.current = null;
        onUp?.(e);
      }}
    >
      {children}
      {label && <small>{label}</small>}
    </div>
  );
}

export function TouchControls({ engine, ads, portrait }: { engine: Engine; ads: boolean; portrait: boolean }) {
  const joyBase = useRef<HTMLDivElement>(null);
  const joyKnob = useRef<HTMLDivElement>(null);
  const moveState = useRef<{ id: number; ox: number; oy: number } | null>(null);
  const lookState = useRef<{ id: number; x: number; y: number } | null>(null);

  const moveDown = useCallback((e: React.PointerEvent) => {
    if (moveState.current) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    moveState.current = { id: e.pointerId, ox: e.clientX, oy: e.clientY };
    const base = joyBase.current, knob = joyKnob.current;
    if (base && knob) {
      base.style.left = `${e.clientX}px`; base.style.top = `${e.clientY}px`;
      base.style.opacity = '1';
      knob.style.left = `${e.clientX}px`; knob.style.top = `${e.clientY}px`;
      knob.style.opacity = '1';
    }
  }, []);
  const moveMove = useCallback((e: React.PointerEvent) => {
    const st = moveState.current;
    if (!st || st.id !== e.pointerId) return;
    let dx = e.clientX - st.ox, dy = e.clientY - st.oy;
    const len = Math.hypot(dx, dy), R = 52;
    if (len > R) { dx = dx / len * R; dy = dy / len * R; }
    engine.touchMove(dx / R, -dy / R);
    const knob = joyKnob.current;
    if (knob) { knob.style.left = `${st.ox + dx}px`; knob.style.top = `${st.oy + dy}px`; }
  }, [engine]);
  const moveUp = useCallback((e: React.PointerEvent) => {
    const st = moveState.current;
    if (!st || st.id !== e.pointerId) return;
    moveState.current = null;
    engine.touchMove(0, 0);
    if (joyBase.current) joyBase.current.style.opacity = '0';
    if (joyKnob.current) joyKnob.current.style.opacity = '0';
  }, [engine]);

  const lookDown = useCallback((e: React.PointerEvent) => {
    if (lookState.current) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    lookState.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
  }, []);
  const lookMove = useCallback((e: React.PointerEvent) => {
    const st = lookState.current;
    if (!st || st.id !== e.pointerId) return;
    engine.touchLook(e.clientX - st.x, e.clientY - st.y);
    st.x = e.clientX; st.y = e.clientY;
  }, [engine]);
  const lookUp = useCallback((e: React.PointerEvent) => {
    if (lookState.current?.id === e.pointerId) lookState.current = null;
  }, []);

  const sar = 'var(--sar)', sab = 'var(--sab)', sal = 'var(--sal)';
  const fireSize = portrait ? 92 : 86;

  return (
    <div className="touch-layer">
      {/* movement zone */}
      <div className="absolute touch-zone" style={{ left: 0, top: 54, width: '42%', bottom: 0, touchAction: 'none' }}
        onPointerDown={moveDown} onPointerMove={moveMove} onPointerUp={moveUp} onPointerCancel={moveUp} />
      {/* look zone */}
      <div className="absolute touch-zone" style={{ right: 0, top: 54, width: '58%', bottom: 0, touchAction: 'none' }}
        onPointerDown={lookDown} onPointerMove={lookMove} onPointerUp={lookUp} onPointerCancel={lookUp} />

      <div ref={joyBase} className="joy-base" />
      <div ref={joyKnob} className="joy-knob" style={{ opacity: 0 }} />

      {/* right fire — drag to aim while firing */}
      <TBtn size={fireSize} fire label="FIRE"
        style={{ right: `calc(18px + ${sar})`, bottom: `calc(96px + ${sab})` }}
        onDown={() => engine.touchFire('r', true)}
        onUp={() => engine.touchFire('r', false)}
        onDrag={(dx, dy) => engine.touchLook(dx * 0.9, dy * 0.9)}>
        <CrossIcon s={fireSize * 0.42} />
      </TBtn>
      {/* left fire */}
      <TBtn size={60} fire
        style={{ left: `calc(24px + ${sal})`, bottom: `calc(196px + ${sab})` }}
        onDown={() => engine.touchFire('l', true)}
        onUp={() => engine.touchFire('l', false)}>
        <CrossIcon s={26} />
      </TBtn>
      {/* ADS */}
      <TBtn size={58} on={ads} label="AIM"
        style={{ right: `calc(38px + ${sar})`, bottom: `calc(206px + ${sab})` }}
        onDown={() => engine.touchAds()}>
        <ScopeIcon />
      </TBtn>
      {/* jump */}
      <TBtn size={62}
        style={{ right: `calc(26px + ${sar})`, bottom: `calc(20px + ${sab})` }}
        onDown={() => engine.touchJump()}>
        <JumpIcon />
      </TBtn>
      {/* reload */}
      <TBtn size={54} label="RLD"
        style={{ right: `calc(128px + ${sar})`, bottom: `calc(34px + ${sab})` }}
        onDown={() => engine.touchReload()}>
        <ReloadIcon />
      </TBtn>
    </div>
  );
}