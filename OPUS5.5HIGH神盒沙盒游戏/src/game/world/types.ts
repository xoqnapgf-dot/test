import type * as THREE from "three";
import type { Kit } from "./kit";
import type { Quality } from "../core/post";

export interface Interactable {
  id: string;
  /** local (box-space) position */
  pos: THREE.Vector3;
  radius: number;
  label: string | (() => string);
  /** seconds to hold; undefined = tap */
  hold?: number;
  /** triggers automatically on entering radius (plates, pickups, bubbles) */
  auto?: boolean;
  enabled?: () => boolean;
  onUse: () => void;
  /** optional mesh for click targeting / highlight */
  mesh?: THREE.Object3D;
}

export interface Collider {
  x: number;
  z: number;
  r: number;
}

export interface GameAPI {
  sfx(name: string): void;
  toast(title: string, sub?: string): void;
  say(lines: string[], speaker?: string, onDone?: () => void): void;
  status(text: string): void;
  solve(): void;
  shake(amount: number): void;
  flash(amount: number): void;
  playerLocal(): THREE.Vector3;
  carry(item: string, add: boolean): void;
  carrying(): string[];
  isSolved(): boolean;
  time(): number;
  setDream(v: number): void;
  openCodex(i: number): void;
  ending(): void;
}

export interface BoxInstance {
  group: THREE.Group;
  colliders: Collider[];
  interactables: Interactable[];
  update(t: number, dt: number, active: boolean): void;
  status(): string;
  onSolved?(): void;
  /** called if save says the box was already solved — restore end-state visuals */
  restoreSolved?(): void;
  fragmentPos: THREE.Vector3;
  onEnter?(): void;
  /** axis-aligned blocked rectangles (pools, pits) in local space */
  rects?: { x: number; z: number; w: number; d: number }[];
}

export interface BoxBuildCtx {
  kit: Kit;
  game: GameAPI;
  quality: Quality;
  half: number;
}

export type BoxBuilder = (ctx: BoxBuildCtx) => BoxInstance;
