// All imagery is bundled locally (Vite inlines / emits it) – no external links at runtime.
// Sources: NASA Blue Marble / Black Marble / SRTM-derived topology / water mask,
// as redistributed in the three-globe package (MIT) examples folder.
import dayUrl from "../../node_modules/three-globe/example/img/earth-blue-marble.jpg";
import nightUrl from "../../node_modules/three-globe/example/img/earth-night.jpg";
import waterUrl from "../../node_modules/three-globe/example/img/earth-water.png";
import topoUrl from "../../node_modules/three-globe/example/img/earth-topology.png";
import cloudsUrl from "../../node_modules/three-globe/example/clouds/clouds.png";
import skyUrl from "../../node_modules/three-globe/example/img/night-sky.png";

export const ASSETS = {
  day: dayUrl,
  night: nightUrl,
  water: waterUrl,
  topo: topoUrl,
  clouds: cloudsUrl,
  sky: skyUrl,
};
