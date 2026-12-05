export interface Competitor {
  id: string;
  name: string;
  alias: string;
  style: string;
  desc: string;
  trend: number;
  vol: number;
  phase: number;
  holdings: string[];
  isPlayer?: boolean;
}

const ROSTER: Competitor[] = [
  { id: "c1", name: "陈砚舟", alias: "深海价值", style: "深度价值", desc: "低估值、高股息，宁可少赚也不追高。", trend: 0.09, vol: 1.1, phase: 0.4, holdings: ["瀚海银行", "沧溟重工", "云川物流"] },
  { id: "c2", name: "顾青禾", alias: "青禾成长", style: "成长动量", desc: "聚焦高景气产业的订单与现金流拐点。", trend: 0.18, vol: 3.4, phase: 2.1, holdings: ["星链半导体", "青骥电池", "观澜数据"] },
  { id: "c3", name: "程野", alias: "逆风者", style: "逆向交易", desc: "在情绪最差处寻找赔率，仓位分散但止损果断。", trend: 0.04, vol: 2.4, phase: 4.4, holdings: ["煦阳新能", "拾光传媒", "明澈医疗"] },
  { id: "c4", name: "白露", alias: "均衡之尺", style: "全天候", desc: "股债思维管理组合，用现金换取选择权。", trend: 0.08, vol: 0.8, phase: 1.2, holdings: ["白鹿乳业", "瀚海银行", "恒济医药"] },
  { id: "c5", name: "沈知微", alias: "守息者", style: "红利策略", desc: "现金流优先，关注分红与盈利稳定性。", trend: 0.11, vol: 0.9, phase: 3.4, holdings: ["瀚海银行", "云川物流", "白鹿乳业"] },
  { id: "c6", name: "陆星野", alias: "浪潮捕手", style: "主题趋势", desc: "捕捉产业叙事，用严格纪律约束弹性。", trend: 0.2, vol: 4.6, phase: 5.2, holdings: ["极昼储能", "玄鸟机器人", "星链半导体"] },
  { id: "c7", name: "叶停川", alias: "静水", style: "低频交易", desc: "一年只做少数几次决策，把时间交给复利。", trend: 0.13, vol: 0.6, phase: 0.9, holdings: ["云栖酒业", "恒济医药", "瀚海银行"] },
  { id: "c8", name: "许照", alias: "变量研究所", style: "事件驱动", desc: "围绕财报、政策与订单验证寻找预期差。", trend: 0.16, vol: 2.8, phase: 4.9, holdings: ["长风证券", "星链半导体", "恒济医药"] },
  { id: "c9", name: "闻序", alias: "长坡厚雪", style: "质量成长", desc: "只研究高 ROE 与长坡道赛道的少数公司。", trend: 0.14, vol: 1.6, phase: 2.8, holdings: ["云栖酒业", "观澜数据", "玄鸟机器人"] },
];

export interface Standing extends Competitor {
  ret: number;
  dayRet: number;
  nav: number;
  spark: number[];
  rank: number;
}

export function seasonStandings(session: number, playerReturn: number, playerDayReturn = 0): Standing[] {
  const list: Standing[] = ROSTER.map((c) => {
    const curve = (n: number) => {
      const r =
        c.trend * n +
        (Math.sin(n * 0.82 + c.phase) - Math.sin(c.phase)) * c.vol +
        (Math.cos(n * 0.33 + c.phase * 1.7) - Math.cos(c.phase * 1.7)) * (c.vol * 0.42);
      return Math.max(-18, r);
    };
    const ret = curve(Math.max(1, session) - 1);
    const dayRet = ret - curve(Math.max(0, session - 2));
    const spark = Array.from({ length: 16 }, (_, i) => 1 + curve(Math.max(0, session - 16 + i)) / 100);
    return {
      ...c,
      ret,
      dayRet,
      nav: 1000000 * (1 + ret / 100),
      spark,
      rank: 0,
    };
  });
  list.push({
    id: "player",
    name: "你",
    alias: "本账户",
    style: "自定义策略",
    desc: "你的每一个决定，都在这里被记录。",
    trend: 0,
    vol: 0,
    phase: 0,
    holdings: [],
    ret: playerReturn,
    dayRet: playerDayReturn,
    nav: 1000000 * (1 + playerReturn / 100),
    spark: Array.from({ length: 16 }, (_, i) => 1 + (playerReturn / 100) * (i / 15)),
    rank: 0,
    isPlayer: true,
  } as Standing);
  return list
    .sort((a, b) => b.ret - a.ret)
    .map((s, i) => ({ ...s, rank: i + 1 }));
}

export const SEASON_LENGTH = 21;
