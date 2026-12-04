import * as THREE from "three";

/** 全局共享 uniform：所有材质引用同一批对象，世界状态一处更新、处处生效 */
export const shared = {
  uTime: { value: 0 },
  // 主星「余烬」：低悬于山口的琥珀色太阳（逆光 / 轮廓光）
  uSunDir: { value: new THREE.Vector3(0.14, 0.096, -0.985).normalize() },
  uSunColor: { value: new THREE.Vector3(1.0, 0.52, 0.24).multiplyScalar(3.0) },
  // 伴星「霜白」：高处的冷色小太阳（冷色主光 / 补光）
  uSun2Dir: { value: new THREE.Vector3(0.52, 0.62, 0.58).normalize() },
  uSun2Color: { value: new THREE.Vector3(0.36, 0.5, 0.95).multiplyScalar(0.55) },
  uFogColor: { value: new THREE.Vector3(0.105, 0.062, 0.098) },
  uFogDensity: { value: 0.0075 },
  uFogFalloff: { value: 0.06 },
  // 事件
  uWave: { value: -100 }, // 盛放冲击波半径
  uWaveAmp: { value: 0 },
  uRipple: { value: new THREE.Vector4(0, 0, 0, -100) }, // xyz 位置，w 起始时间
  uCursor: { value: new THREE.Vector4(0, 0, 0, 0) }, // xyz 地面光标，w 是否有效
  uTreeGlow: { value: 1 },
  uBloom: { value: 0 },
  uBloomOpen: { value: 0 },
  uHover: { value: 0 },
  uAurora: { value: 0.25 },
  uMaxDist: { value: 30 },
};

export type Shared = typeof shared;

export const SUN_AZ = Math.atan2(0.14, 0.985); // 主星方位（自 -Z 起算）

/** 根据时间更新主星仰角（约 4 分钟一个周期，阴影随之缓慢伸缩） */
export function updateSun(t: number) {
  const el = THREE.MathUtils.degToRad(5.6 + 2.4 * Math.sin((t * Math.PI * 2) / 240));
  const az = SUN_AZ;
  shared.uSunDir.value
    .set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el))
    .normalize();
}
