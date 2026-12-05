import type { PlaneTuple } from "./math4d";

export interface SandboxPreset {
  id: string;
  label: string;
  caption: string;
  angles: PlaneTuple;
  autoOrbit: boolean;
  speed: number;
  eye4: number;
  zoom: number;
  flat4d: boolean;
  opacity: number;
  sliceEnabled: boolean;
  sliceCut: number;
}

export const DEFAULT_ANGLES: PlaneTuple = [0.03, 0.02, 0.34, 0.01, 0.36, 0.28];

export const PRESETS: SandboxPreset[] = [
  {
    id: "atlas",
    label: "Atlas",
    caption: "Gentle six-plane drift",
    angles: DEFAULT_ANGLES,
    autoOrbit: true,
    speed: 0.38,
    eye4: 4.2,
    zoom: 1,
    flat4d: false,
    opacity: 0.82,
    sliceEnabled: false,
    sliceCut: 0,
  },
  {
    id: "unfold",
    label: "Unfold",
    caption: "W-planes opened",
    angles: [0.03, 0.02, 0.82, 0.01, 0.74, 0.2],
    autoOrbit: false,
    speed: 0.4,
    eye4: 3.85,
    zoom: 1.04,
    flat4d: false,
    opacity: 0.79,
    sliceEnabled: false,
    sliceCut: 0,
  },
  {
    id: "close",
    label: "Close field",
    caption: "Low eye, deep projection",
    angles: [0.02, 0.02, 0.14, 0.02, 0.5, 0.52],
    autoOrbit: true,
    speed: 0.24,
    eye4: 3.1,
    zoom: 1.02,
    flat4d: false,
    opacity: 0.94,
    sliceEnabled: false,
    sliceCut: 0,
  },
  {
    id: "section",
    label: "Cross-section",
    caption: "W = +0.18 hyperplane",
    angles: [0.03, 0.02, 0.34, 0.01, 0.36, 0.28],
    autoOrbit: false,
    speed: 0.4,
    eye4: 4.2,
    zoom: 1.08,
    flat4d: false,
    opacity: 0.7,
    sliceEnabled: true,
    sliceCut: 0.18,
  },
];
