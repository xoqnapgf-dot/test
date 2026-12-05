import { useSyncExternalStore } from 'react'

export type Season = 'spring' | 'summer' | 'autumn' | 'winter'
export type TimeOfDay = 'dawn' | 'day' | 'dusk' | 'night'
export type Weather = 'clear' | 'rain' | 'mist'
export type Zone = 'overview' | 'terraces' | 'orchard' | 'greenhouse' | 'homestead' | 'waterfall'

export type ExperienceState = {
  season: Season
  time: TimeOfDay
  weather: Weather
  growth: number
  zone: Zone
  exploring: boolean
  autoRotate: boolean
  motion: boolean
  sound: boolean
  showAbout: boolean
  showGuide: boolean
  quality: 'high' | 'balanced'
}

let state: ExperienceState = {
  season: 'summer',
  time: 'dawn',
  weather: 'clear',
  growth: 0.83,
  zone: 'overview',
  exploring: false,
  autoRotate: true,
  motion: true,
  sound: false,
  showAbout: false,
  showGuide: false,
  quality: 'high',
}

const listeners = new Set<() => void>()
export const getExperience = () => state

export function updateExperience(patch: Partial<ExperienceState>) {
  state = { ...state, ...patch }
  listeners.forEach((fn) => fn())
}

function subscribe(fn: () => void) {
  listeners.add(fn)
  return () => { listeners.delete(fn) }
}

export function useExperience<T>(selector: (value: ExperienceState) => T): T {
  return useSyncExternalStore(subscribe, () => selector(state), () => selector(state))
}

export const SEASONS: { id: Season; name: string; en: string; color: string }[] = [
  { id: 'spring', name: '春', en: 'SPRING', color: '#b8c68c' },
  { id: 'summer', name: '夏', en: 'SUMMER', color: '#658c64' },
  { id: 'autumn', name: '秋', en: 'AUTUMN', color: '#c48b57' },
  { id: 'winter', name: '冬', en: 'WINTER', color: '#a9b9b7' },
]

export const TIMES: { id: TimeOfDay; name: string; hour: string }[] = [
  { id: 'dawn', name: '晨曦', hour: '06:24' },
  { id: 'day', name: '晴昼', hour: '12:08' },
  { id: 'dusk', name: '日暮', hour: '18:36' },
  { id: 'night', name: '星夜', hour: '22:14' },
]

export const WEATHERS: { id: Weather; name: string }[] = [
  { id: 'clear', name: '晴朗' },
  { id: 'rain', name: '细雨' },
  { id: 'mist', name: '云雾' },
]

export type SeasonPalette = {
  grass: string
  meadow: string
  leaf: string
  leafLight: string
  crop: string
  cropTip: string
  flower: string
  fruit: string
  sky: string
}

export const PALETTES: Record<Season, SeasonPalette> = {
  spring: {
    grass: '#82a765', meadow: '#e8f4d4', leaf: '#94bd70', leafLight: '#bbd78d',
    crop: '#8db761', cropTip: '#c9d487', flower: '#ffd6dd', fruit: '#e5b9b5', sky: '#cee9e3',
  },
  summer: {
    grass: '#597e4a', meadow: '#ffffff', leaf: '#5a8d55', leafLight: '#88ad6c',
    crop: '#b0bd65', cropTip: '#e7c979', flower: '#f6c77c', fruit: '#ca6e48', sky: '#b9d7da',
  },
  autumn: {
    grass: '#85874c', meadow: '#ecdcb9', leaf: '#c7844b', leafLight: '#e1ae64',
    crop: '#c59b52', cropTip: '#edc46d', flower: '#edb888', fruit: '#d65d3c', sky: '#e5c7a6',
  },
  winter: {
    grass: '#a7b4a6', meadow: '#dce5e0', leaf: '#8c9e94', leafLight: '#bcc9bd',
    crop: '#b7bf9e', cropTip: '#e2e3ce', flower: '#e9e4dd', fruit: '#c4aaa0', sky: '#c5d3da',
  },
}

export const ZONES: Record<Zone, { name: string; en: string; index: string; description: string; detail: string }> = {
  overview: {
    name: '全岛漫游', en: 'THE WHOLE ISLAND', index: '00',
    description: '一座悬于云海之上的，自给自足的小小农场。',
    detail: '在这里，水、风与阳光形成一个温柔的循环。拖动岛屿，看看每一寸土地如何呼吸。',
  },
  terraces: {
    name: '云端梯田', en: 'THE TERRACES', index: '01',
    description: '把起伏的地势，交给一层又一层的耕作。',
    detail: '四道环形梯田顺着岛屿的曲线铺展。雨水沿着陶土田埂缓缓漫入水田，谷物随季节与生长进度改变颜色和高度。',
  },
  orchard: {
    name: '风中果园', en: 'THE ORCHARD', index: '02',
    description: '春天开花，夏天生叶，秋天结果。',
    detail: '果树扎根在岛屿向阳的一侧。季节切换时，你能看到花簇、果实与树冠的色彩发生变化。',
  },
  greenhouse: {
    name: '玻璃温室', en: 'THE GREENHOUSE', index: '03',
    description: '让阳光穿过玻璃，让嫩芽慢慢长大。',
    detail: '透光玻璃、细密金属骨架和抬高的种植床共同组成微型温室。夜幕降临，温室会亮起温暖的光。',
  },
  homestead: {
    name: '山顶小屋', en: 'THE HOMESTEAD', index: '04',
    description: '一间小屋，和一台永远迎风转动的风车。',
    detail: '小屋收集作物，风车把流动的空气转化为岛屿的能源。天色渐暗，窗灯为归来的人留一束光。',
  },
  waterfall: {
    name: '云瀑水脉', en: 'THE WATERFALL', index: '05',
    description: '每一滴水，都有自己的旅程。',
    detail: '雨水汇成小小的池塘，流过浅浅的沟渠，从悬崖边落入云层。岛屿的水循环，也在此重新开始。',
  },
}