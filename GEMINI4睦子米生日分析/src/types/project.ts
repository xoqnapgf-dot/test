export type CurrencyCode = 'USD' | 'CNY' | 'JPY';

export type PersonaMode = 'daylight' | 'nocturne';

export interface FretSection {
  id: string;
  stringNum: number; // 7 down to 1
  note: string;      // B1, E2, A2, D3, G3, B3, E4
  freqHz: number;
  code: string;
  railLabel: string;
  shortTitle: string;
  fullTitle: string;
}

export interface BudgetLineItem {
  code: string;
  name: string;
  scope: string;
  quantitySpec: string;
  unitRateUSD: string;
  multiplierNote: string;
  subtotalMillionUSD: number;
  sourceBenchmark: string;
  constraintTag: '直通买断' | '溢价清场' | '公益破局' | '产能极限' | '法定硬税';
}

export interface BudgetModule {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  naturalBaselineMillionUSD: number; // 3-day normal market baseline without exclusivity breach
  totalMillionUSD: number;           // Audited 72h 100% takeover total
  sharePercent: number;
  colorHex: string;
  summary: string;
  items: BudgetLineItem[];
}

export interface LandmarkCase {
  name: string;
  cityCountry: string;
  tier: 'A_DIRECT' | 'B_PUBLIC_WELFARE' | 'C_FORBIDDEN';
  screenSpec: string;
  operatingWindow: string;
  cost3DayMillionUSD: number | null;
  legalRule: string;
  workaroundStrategy: string;
}

export interface VoiceLineSample {
  id: string;
  scenario: string;
  triggerCondition: string;
  mutsumiJP: string;
  mutsumiCN: string;
  mortisJP: string;
  mortisCN: string;
  acousticNote: string;
}
