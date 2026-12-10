export type ViewMode = 'all' | 'official' | 'audit';

export type CharacterCategory = 'all' | 'core' | 'new' | 'supporting' | 'revised';

export type RelationType = 'ally' | 'rival' | 'mentor' | 'secret' | 'bond';

export interface RevisionItem {
  id: string;
  code: string;
  topic: string;
  category: '名号与年龄' | '地名与器物' | '史实时间线' | '人设与逻辑';
  severity: '重大勘误' | '逻辑自洽' | '合史存证';
  originalDraft: string;
  historicalFact: string;
  revisedSetting: string;
  marginNote: string;
}

export interface AnachronismTier {
  tierCode: string;
  title: string;
  subtitle: string;
  rule: string;
  items: { name: string; note: string }[];
}

export interface TimelineEvent {
  id: string;
  date: string;
  year: number;
  era: 'early' | 'mid' | 'may4';
  code: string;
  title: string;
  location: string;
  statusTag: '原案节点' | '勘误重构' | '新增锚点';
  fictionSummary: string;
  historyAnchor: string;
  relatedCharacters: string[];
  telegramClip: string;
  marginNote: string;
}

export interface CharacterDossier {
  id: string;
  fileNo: string;
  name: string;
  originalDraftName?: string;
  birthDeath: string;
  ageInMay1919: string;
  courtesyAndAliases: string;
  stageCode: string;
  roleTitle: string;
  group: 'core' | 'new' | 'supporting';
  hasRevision: boolean;
  riskLevel: '甲等通缉' | '乙等监控' | '丙等存疑' | '宫禁密档' | '外事备案' | '前传归档';
  sealText: string;
  sealStyle: 'vermilion' | 'cobalt' | 'emerald' | 'brass';
  portrait?: string;
  portraitAspect?: 'landscape' | 'portrait';
  portraitPosition?: string;
  oneLiner: string;
  appearance: string;
  hiphopAndSkills: string[];
  personality: string;
  keyIncidents: { label: string; detail: string }[];
  revisionNote: {
    type: '重大纠偏' | '补充深化' | '合史存证' | '全新扩充';
    original: string;
    historical: string;
    updated: string;
  };
  marginNote: {
    author: string;
    text: string;
  };
  relatedIds: string[];
  graphPos?: { x: number; y: number };
}

export interface RelationshipEdge {
  from: string;
  to: string;
  type: RelationType;
  label: string;
}

export interface BunkerLevel {
  depth: string;
  code: string;
  name: string;
  subtitle: string;
  origin: string;
  facilities: string[];
  securityNote: string;
  marginNote: string;
}

export interface LocationEntry {
  name: string;
  tag: '原案据点' | '勘误并置' | '新增秘境';
  description: string;
  auditNote: string;
}

export interface RegionStage {
  id: string;
  code: string;
  name: string;
  enSubtitle: string;
  summary: string;
  atmosphere: string;
  spots: LocationEntry[];
}

export interface FactionProfile {
  id: string;
  code: string;
  name: string;
  clique: string;
  lifespan: string;
  status1919: '已故遗影' | '在京实权' | '退居将逝' | '关外强权' | '偏安晋地' | '直接执法';
  activeStart: number;
  activeEnd: number;
  threatScore: number; // 1-100 for bar scale
  roleInWorld: string;
  auditNote: string;
}

export interface SocialIssue {
  code: string;
  title: string;
  manifestation: string;
  counterplay: string;
}

export interface EvidenceItem {
  id: string;
  tagNo: string;
  shortName: string;
  name: string;
  source: string;
  dateSeized: string;
  classification: string;
  description: string;
  linkedCharacterIds: string[];
  marginNote: string;
  photoSpot?: { x: number; y: number };
}

export interface RhymeToken {
  text: string;
  rhymeGroup?: 'A' | 'B' | 'C';
}

export interface LyricSample {
  id: string;
  performer: string;
  style: string;
  trackRef: string;
  lines: RhymeToken[][];
  rhymeLegend: { group: 'A' | 'B' | 'C'; label: string }[];
  phoneticNote: string;
}

export interface SecretHook {
  code: string;
  title: string;
  summary: string;
  involved: string;
}

export interface BulletinSegment {
  text: string;
  redacted?: boolean;
}

export interface BulletinRecord {
  id: string;
  docNo: string;
  channel: '京师电讯公论板（微博）' | '养心殿电话监听笔录' | '内务府密呈';
  timestamp: string;
  authorHandle: string;
  realIdentity: string;
  characterId: string;
  stampText: string;
  stampVariant: 'vermilion' | 'cobalt' | 'emerald' | 'brass';
  headline: string;
  segments: BulletinSegment[];
  replies: { handle: string; characterId?: string; text: string }[];
  censorNote: string;
}

export interface RescueStep {
  phase: string;
  time: string;
  title: string;
  operator: string;
  characterId: string;
  gear: string;
  detail: string;
}
