import { createContext, useContext } from "react";
import type { Confidence } from "../data/content";

export type FilterMode = "all" | "confirmed" | "inferred" | "disputed" | "supplement";

export const filterModeLabel: Record<FilterMode, string> = {
  all: "全部证据",
  confirmed: "已确认",
  inferred: "合理推测",
  disputed: "存疑项",
  supplement: "资料补充",
};

export const filterModeDescription: Record<FilterMode, string> = {
  all: "显示所有条目，不隐藏任何证据等级。",
  confirmed: "只显示原文明确或多信源互证的内容。",
  inferred: "只显示需要外推或估算才能得出的条目。",
  disputed: "只显示证据不足、信源单一或存在张力的条目。",
  supplement: "只显示来自公开百科、书评的补充资料。",
};

export const EvidenceFilterContext = createContext({
  mode: "all" as FilterMode,
  setMode: (_mode: FilterMode) => {},
});

export function useEvidenceFilter() {
  return useContext(EvidenceFilterContext);
}

export function matchesFilter(confidence: Confidence, mode: FilterMode): boolean {
  return mode === "all" || confidence === mode;
}

export const isSupplement = (confidence: Confidence) => confidence === "supplement";
