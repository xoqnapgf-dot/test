import type { CSSProperties } from 'react';
import { useIsPortrait } from './hooks';
import { bar, easeInOutCubic, lerp, seg } from './timeline';
import { asset } from '../assets.gen';

type Keyframe = readonly [number, number];

function interpolate(t: number, frames: readonly Keyframe[]) {
  if (t <= frames[0][0]) return frames[0][1];
  for (let i = 1; i < frames.length; i++) {
    if (t < frames[i][0]) {
      return lerp(frames[i - 1][1], frames[i][1], easeInOutCubic(seg(t, frames[i - 1][0], frames[i][0])));
    }
  }
  return frames[frames.length - 1][1];
}

// These are actual stills from the two shows. The WebGL layer supplies haze and light,
// while the stills give every act a recognizable place rather than an abstract gradient.
const BLUE: Keyframe[] = [
  [0, .4], [bar(2), .46], [bar(3), .53], [bar(6), .4],
  [bar(7), .15], [bar(14), .15], [bar(15), .52], [bar(18.5), .6],
  [bar(19), 0], [bar(23), .08], [bar(29), .13], [bar(30), .25],
  [bar(33), .26], [bar(34), .08], [bar(36), .32], [bar(41), .38],
];
const RED: Keyframe[] = [
  [0, 0], [bar(2.8), 0], [bar(3.2), .42], [bar(5.8), .42],
  [bar(6.8), 0], [bar(18.5), 0], [bar(19), .72], [bar(22.8), .67],
  [bar(24), .12], [bar(29), .15], [bar(30), .3], [bar(33), .27],
  [bar(34), .08], [bar(36), .35], [bar(41), .42],
];

export default function Atmosphere({ t }: { t: number }) {
  const portrait = useIsPortrait();
  const blue = interpolate(t, BLUE);
  const red = interpolate(t, RED);
  const fullRed = interpolate(t, [
    [0, 0], [bar(18.5), 0], [bar(19), 1], [bar(22.6), 1], [bar(24), 0], [bar(41), 0],
  ]);
  const split = 52 * (1 - fullRed);
  const clip = `polygon(${split}% 0, 100% 0, 100% 100%, ${Math.max(0, split - 7)}% 100%)`;
  const blueMove = `scale(1.12) translate(${Math.sin(t * .09) * -1.2}%, ${Math.sin(t * .13) * 1.2}%)`;
  const redMove = `scale(1.13) translate(${Math.sin(t * .075 + 2) * 1.2}%, ${Math.sin(t * .1 + 1) * -1}%)`;
  return (
    <div className="atmosphere" aria-hidden="true">
      <div className="atm-layer atm-blue" style={{ opacity: blue }}>
        <img src={asset('images/official/mygo-ep12.jpg')} alt="" style={{ transform: blueMove }} />
      </div>
      <div className="atm-layer atm-red" style={{ opacity: red, clipPath: clip, WebkitClipPath: clip } as CSSProperties}>
        <img src={asset(portrait ? 'images/official/mujica-hero.jpg' : 'images/official/mujica-ep01.jpg')} alt="" style={{ transform: redMove }} />
      </div>
      <div className="atm-veil" />
      <div className="atm-horizon" />
    </div>
  );
}