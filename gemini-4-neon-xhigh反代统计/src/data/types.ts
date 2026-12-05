export type BillingLensId =
  | 'std-raw'       // 口径 A：官方国际标准/高峰挂牌价（按原始导出缓存字段）
  | 'alt-raw'       // 口径 B：官方谷时/国内/限时活动价（按原始导出缓存字段）
  | 'std-trae-norm' // 口径 C：官方直连自动缓存还原（高峰价，Trae 按同端实测缓存率校正）
  | 'alt-trae-norm';// 口径 D：官方直连自动缓存还原（谷时/国内价，Trae 按同端实测缓存率校正）

export type CurrencyCode = 'USD' | 'CNY';

export interface DatasetMeta {
  exportTime: string;
  dateRangeStart: string;
  dateRangeEnd: string;
  activeDays: number;
  usdCnyRate: number;
  usdCnySource: string;
  totalRequests: number;
  successfulRequests: number;
  successRate: number;
  totalTokens: number;
  inputTokens: number;
  outputTokens: number;
  cacheHitTokens: number;
  uncachedInputTokens: number;
  cacheHitRate: number;
  dbTotalCostUsd: number;
  dailyGatewayRequests: number;
  dailyGatewayTokens: number;
  dailyGatewayDbCostUsd: number;
  dailyUnpricedRequests: number;
  internalPanelRequests: number;
  internalPanelTokens: number;
  internalPanelDbCostUsd: number;
  peerDeepSeekCacheRate: number;
  totalProviders: number;
  totalAccounts: number;
  totalModelRoutes: number;
  nonZeroModelRoutes: number;
  zeroModelRoutes: number;
  totalQuotaSnapshots: number;
  filesInZip: number;
}

export interface PricingCatalogItem {
  id: string;
  name: string;
  vendor: string;
  color: string;
  status: 'verified' | 'mapped' | 'revealed' | 'reference' | 'unpriced';
  statusLabel: string;
  stdIn: number;
  stdCache: number;
  stdOut: number;
  altIn: number;
  altCache: number;
  altOut: number;
  altNote: string;
  sourceNote: string;
  sourceUrl: string;
}

export interface ModelRouteRow {
  id: number;
  reqModel: string;
  upstreamModel: string;
  provider: string;
  familyId: string;
  requests: number;
  successful: number;
  totalTokens: number;
  uncachedInput: number;
  cacheHitTokens: number;
  outputTokens: number;
  dbCostUsd: number;
}

export interface ProviderRow {
  provider: string;
  requests: number;
  successful: number;
  successRate: number;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  cacheHitTokens: number;
  cacheHitRate: number;
  dbCostUsd: number;
  avgLatencyMs: number;
}

export interface AccountRow {
  provider: string;
  account: string;
  requests: number;
  successful: number;
  successRate: number;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  cacheHitTokens: number;
  cacheHitRate: number;
  avgLatencyMs: number;
  avgTtftMs: number | null;
  dbCostUsd: number;
  firstUsed: string;
  lastUsed: string;
}

export interface ClientRow {
  client: string;
  requests: number;
  successful: number;
  successRate: number;
  totalTokens: number;
  cacheHitTokens: number;
  dbCostUsd: number;
  firstUsed: string;
  lastUsed: string;
}

export interface StatusCodeRow {
  code: number;
  requests: number;
  avgLatencyMs: number;
  firstSeen: string;
  lastSeen: string;
}

export interface DailyModelEntry {
  model: string;
  familyId: string;
  requests: number;
  tokens: number;
  dbCostUsd: number;
  unpricedRequests: number;
}

export interface DailyProviderEntry {
  provider: string;
  requests: number;
  successful: number;
  tokens: number;
  dbCostUsd: number;
  unpricedRequests: number;
}

export interface DailyAccountEntry {
  accountName: string;
  requests: number;
  successful: number;
  tokens: number;
  dbCostUsd: number;
}

export interface DailyClientEntry {
  client: string;
  label: string;
  requests: number;
  successful: number;
  tokens: number;
  promptTokens: number;
  completionTokens: number;
  cacheReadTokens: number;
  dbCostUsd: number;
}

export interface DailyRecord {
  date: string;
  requests: number;
  successful: number;
  successRate: number;
  tokens: number;
  promptTokens: number;
  completionTokens: number;
  cacheHitTokens: number;
  cacheHitRate: number;
  dbCostUsd: number;
  unpricedRequests: number;
  models: DailyModelEntry[];
  providers: DailyProviderEntry[];
  accounts: DailyAccountEntry[];
  clients: DailyClientEntry[];
}

export interface QuotaSnapshot {
  idx: number;
  accountId: string;
  provider: string;
  available: number | null;
  unit: string;
  planName: string;
  status: string;
  subRemain: number | null;
  subTotal: number | null;
  wallets: { name: string; balance: string }[];
  creditGroups: { name: string; count: number; remain: number; total: number | null }[];
  totalCreditPacks: number;
}

export interface LogSummary {
  totalLogs: number;
  timeStart: string;
  timeEnd: string;
  levels: Record<string, number>;
  categories: { category: string; total: number; info: number; warn: number; error: number; debug: number }[];
  byDay: { date: string; total: number; error: number; warn: number; checkinOk: number }[];
  byHour: number[];
  checkinLogsTotal: number;
  checkinSuccessCount: number;
  quotaExhaustTotal: number;
  quotaExhaustTopModels: { model: string; count: number }[];
  mappingEvents: { time: string; message: string }[];
}

export interface RawDataset {
  meta: DatasetMeta;
  pricingCatalog: PricingCatalogItem[];
  modelRoutes: ModelRouteRow[];
  providers: ProviderRow[];
  accounts: AccountRow[];
  clients: ClientRow[];
  statusCodes: StatusCodeRow[];
  daily: DailyRecord[];
  quotaSnapshots: QuotaSnapshot[];
  logs: LogSummary;
}

export interface CustomPriceOverride {
  inRate: number;
  cacheRate: number;
  outRate: number;
}

export interface ComputedRoute extends ModelRouteRow {
  familyName: string;
  familyColor: string;
  vendor: string;
  status: PricingCatalogItem['status'];
  statusLabel: string;
  appliedInRate: number;
  appliedCacheRate: number;
  appliedOutRate: number;
  officialCostUsd: number;
  noCacheCostUsd: number;
  cacheSavingsUsd: number;
  effectiveCacheRate: number;
  isTraeSimulated: boolean;
}

export interface ComputedFamily {
  catalog: PricingCatalogItem;
  requests: number;
  successful: number;
  totalTokens: number;
  uncachedInput: number;
  cacheHitTokens: number;
  outputTokens: number;
  cacheHitRate: number;
  dbCostUsd: number;
  officialCostUsd: number;
  stdRawCostUsd: number;
  altRawCostUsd: number;
  stdNormCostUsd: number;
  altNormCostUsd: number;
  noCacheCostUsd: number;
  cacheSavingsUsd: number;
  dbDeltaUsd: number;
  appliedInRate: number;
  appliedCacheRate: number;
  appliedOutRate: number;
  routeCount: number;
  providers: string[];
  isOverridden: boolean;
}

export interface ComputedDaily extends DailyRecord {
  officialCostUsd: number;
  noCacheCostUsd: number;
}

export interface AuditComputation {
  lens: BillingLensId;
  traeSimCacheRate: number;
  routes: ComputedRoute[];
  families: ComputedFamily[];
  providerCosts: Record<string, { officialCostUsd: number; noCacheCostUsd: number }>;
  dailySeries: ComputedDaily[];
  totals: {
    activeOfficialCostUsd: number;
    activeNoCacheCostUsd: number;
    activeCacheSavingsUsd: number;
    stdRawUsd: number;
    altRawUsd: number;
    stdTraeNormUsd: number;
    altTraeNormUsd: number;
    noCacheStdUsd: number;
    dbCostUsd: number;
    dbUnderCountUsd: number;
    dbOverCountUsd: number;
    traeRawStdUsd: number;
    traeSimulatedStdUsd: number;
    traeDeltaUsd: number;
    netSavingsUsd: number;
    sunkCostUsd: number;
  };
}
