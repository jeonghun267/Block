export type PriceConditionConfig = {
  type: "price_change";
  metric: "return" | "drawdown" | "rebound" | "ma_deviation" | "volume_change" | "position_pnl";
  asset: "BTC" | "ETH" | "SOL" | "XRP";
  direction: "up" | "down";
  threshold: number;
  window: "5m" | "15m" | "1h" | "4h" | "24h" | "7d";
  reference: "window_open" | "previous_close" | "average_buy" | "rolling_high" | "rolling_low" | "vwap";
  priceSource: "last_trade" | "candle_close" | "candle_high" | "candle_low";
  trigger: "cross" | "level";
  confirmation: "realtime" | "candle_close" | "two_closes";
  missingData: "skip" | "carry_forward";
  repeat: "once" | "once_per_candle" | "cooldown_30m" | "cooldown_4h";
};
export type RatioActionConfig = {
  type: "ratio_trade";
  side: "buy" | "sell";
  ratio: number;
  basis: "available_cash" | "holding_asset";
};
export type RsiConditionConfig = {
  type: "rsi_condition";
  asset: "BTC" | "ETH" | "SOL" | "XRP";
  timeframe: "5m" | "15m" | "1h" | "4h" | "24h";
  period: number;
  operator: "lte" | "gte";
  threshold: number;
  confirmation: "realtime" | "candle_close" | "two_closes";
};
export type TimeConditionConfig = {
  type: "time_condition";
  startTime: string;
  endTime: string;
  days: ("mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun")[];
  timeZone: "Asia/Seoul" | "UTC";
};
export type TradeActionConfig = {
  type: "trade_action";
  side: "buy" | "sell";
  sizeMode: "all" | "fixed_krw" | "ratio";
  ratio: number;
  amountKrw: number;
  orderType: "market" | "limit";
  limitOffsetPct: number;
};
export type RebalanceActionConfig = {
  type: "rebalance_action";
  btcPct: number;
  ethPct: number;
  cashPct: number;
  driftPct: number;
  schedule: "daily" | "weekly" | "monthly";
};
export type NotificationConfig = {
  type: "notification";
  channel: "app" | "email" | "kakao";
  priority: "info" | "warning" | "critical";
  cooldownMinutes: number;
  message: string;
};
export type RiskActionConfig = {
  type: "risk_action";
  rule: "stop_loss" | "take_profit" | "reduce_position";
  threshold: number;
  reduceRatio: number;
  reference: "average_buy" | "rolling_high";
  cooldownMinutes: number;
};
export type StrategyBlockConfig =
  | PriceConditionConfig
  | RatioActionConfig
  | RsiConditionConfig
  | TimeConditionConfig
  | TradeActionConfig
  | RebalanceActionConfig
  | NotificationConfig
  | RiskActionConfig;
export type StrategyBlock = {
  id: number;
  kind: "condition" | "action" | "notice" | "risk";
  label: string;
  config?: StrategyBlockConfig;
  source?: "manual" | "ai";
};

export const DEFAULT_PRICE_CONFIG: PriceConditionConfig = { type:"price_change", metric:"return", asset:"ETH", direction:"up", threshold:2.5, window:"4h", reference:"window_open", priceSource:"last_trade", trigger:"cross", confirmation:"candle_close", missingData:"skip", repeat:"once_per_candle" };
export const DEFAULT_RATIO_CONFIG: RatioActionConfig = { type:"ratio_trade", side:"sell", ratio:30, basis:"holding_asset" };
export const DEFAULT_RSI_CONFIG: RsiConditionConfig = { type:"rsi_condition", asset:"BTC", timeframe:"1h", period:14, operator:"lte", threshold:30, confirmation:"candle_close" };
export const DEFAULT_TIME_CONFIG: TimeConditionConfig = { type:"time_condition", startTime:"09:00", endTime:"18:00", days:["mon","tue","wed","thu","fri"], timeZone:"Asia/Seoul" };
export const DEFAULT_TRADE_CONFIG: TradeActionConfig = { type:"trade_action", side:"buy", sizeMode:"all", ratio:20, amountKrw:1_000_000, orderType:"market", limitOffsetPct:0.2 };
export const DEFAULT_REBALANCE_CONFIG: RebalanceActionConfig = { type:"rebalance_action", btcPct:60, ethPct:30, cashPct:10, driftPct:5, schedule:"weekly" };
export const DEFAULT_NOTIFICATION_CONFIG: NotificationConfig = { type:"notification", channel:"app", priority:"warning", cooldownMinutes:30, message:"전략 조건이 충족되었습니다." };
export const DEFAULT_RISK_CONFIG: RiskActionConfig = { type:"risk_action", rule:"stop_loss", threshold:5, reduceRatio:100, reference:"average_buy", cooldownMinutes:240 };

export function priceConditionLabel(config: PriceConditionConfig) {
  const window = { "5m":"최근 5분", "15m":"최근 15분", "1h":"최근 1시간", "4h":"최근 4시간", "24h":"최근 24시간", "7d":"최근 7일" }[config.window];
  const reference = { window_open:"시가", previous_close:"직전 종가", average_buy:"평균 매수가", rolling_high:"구간 최고가", rolling_low:"구간 최저가", vwap:"거래량 가중 평균가" }[config.reference];
  const trigger = config.trigger === "cross" ? (config.direction === "up" ? "상향 돌파하면" : "하향 돌파하면") : (config.direction === "up" ? "이상 유지하면" : "이하 유지하면");
  if (config.metric === "drawdown") return `${config.asset} ${window} 고점 대비 낙폭이 ${config.threshold}% ${config.trigger === "cross" ? "초과하면" : "이상 유지되면"}`;
  if (config.metric === "rebound") return `${config.asset} ${window} 저점 대비 반등률이 ${config.threshold}% ${config.trigger === "cross" ? "상향 돌파하면" : "이상 유지되면"}`;
  if (config.metric === "ma_deviation") return `${config.asset} ${window} 이동평균 괴리율이 ${config.threshold}% ${trigger}`;
  if (config.metric === "volume_change") return `${config.asset} ${window} 평균 대비 거래량 변화율이 ${config.threshold}% ${trigger}`;
  if (config.metric === "position_pnl") return `${config.asset} 포지션 손익률이 ${config.threshold}% ${trigger}`;
  return `${config.asset}가 ${window} ${reference} 대비 ${config.threshold}% ${trigger}`;
}

export function ratioActionLabel(config: RatioActionConfig) {
  const basis = config.basis === "available_cash" ? "사용 가능 원화" : "보유 자산";
  return `${basis}의 ${config.ratio}% ${config.side === "buy" ? "매수" : "매도"}`;
}

export function rsiConditionLabel(config: RsiConditionConfig) {
  const timeframe = { "5m":"5분", "15m":"15분", "1h":"1시간", "4h":"4시간", "24h":"24시간" }[config.timeframe];
  return `${config.asset} ${timeframe} RSI(${config.period})가 ${config.threshold} ${config.operator === "lte" ? "이하" : "이상"}일 때`;
}

export function timeConditionLabel(config: TimeConditionConfig) {
  const dayLabels = { mon:"월", tue:"화", wed:"수", thu:"목", fri:"금", sat:"토", sun:"일" };
  const days = config.days.length === 5 && config.days.every((day) => !["sat","sun"].includes(day))
    ? "평일"
    : config.days.map((day) => dayLabels[day]).join("·");
  return `${days || "요일 미지정"} ${config.startTime}~${config.endTime}에만 실행`;
}

export function tradeActionLabel(config: TradeActionConfig) {
  const side = config.side === "buy" ? "매수" : "매도";
  if (config.sizeMode === "all") return `사용 가능 수량 전량 ${side}`;
  if (config.sizeMode === "fixed_krw") return `₩${config.amountKrw.toLocaleString("ko-KR")} 금액 지정 ${side}`;
  return `${config.ratio}% 비율 ${side}`;
}

export function rebalanceActionLabel(config: RebalanceActionConfig) {
  return `BTC ${config.btcPct}% · ETH ${config.ethPct}% · 현금 ${config.cashPct}% 리밸런싱`;
}

export function notificationLabel(config: NotificationConfig) {
  const channel = { app:"앱", email:"이메일", kakao:"카카오톡" }[config.channel];
  return `${channel} 알림 · ${config.cooldownMinutes}분 중복 제한`;
}

export function riskActionLabel(config: RiskActionConfig) {
  const rule = config.rule === "stop_loss" ? "손실" : config.rule === "take_profit" ? "수익" : "포지션 위험";
  return `${rule} ${config.threshold}% 도달 시 ${config.reduceRatio}% 매도`;
}

export function strategyBlockLabel(config: StrategyBlockConfig) {
  if (config.type === "price_change") return priceConditionLabel(config);
  if (config.type === "ratio_trade") return ratioActionLabel(config);
  if (config.type === "rsi_condition") return rsiConditionLabel(config);
  if (config.type === "time_condition") return timeConditionLabel(config);
  if (config.type === "trade_action") return tradeActionLabel(config);
  if (config.type === "rebalance_action") return rebalanceActionLabel(config);
  if (config.type === "notification") return notificationLabel(config);
  return riskActionLabel(config);
}

export function copyBlockConfig(config: StrategyBlockConfig): StrategyBlockConfig {
  if (config.type === "time_condition") return { ...config, days:[...config.days] };
  return { ...config };
}

export function defaultConfigForBlock(block: Pick<StrategyBlock,"kind" | "label">): StrategyBlockConfig {
  const label = stripLegacyDecorators(block.label);
  if (block.kind === "notice" || label.includes("알림") || label.includes("이메일") || label.includes("카카오")) {
    const channel: NotificationConfig["channel"] = label.includes("이메일") ? "email" : label.includes("카카오") ? "kakao" : "app";
    return { ...DEFAULT_NOTIFICATION_CONFIG, channel };
  }
  if (label.includes("RSI")) return { ...DEFAULT_RSI_CONFIG };
  if (label.includes("시간") || /\d{1,2}:\d{2}/.test(label)) return { ...DEFAULT_TIME_CONFIG };
  if (label.includes("리밸런싱")) return { ...DEFAULT_REBALANCE_CONFIG };
  if (label.includes("손절") || label.includes("익절") || block.kind === "risk") {
    const threshold = Number(label.match(/([0-9]+(?:\.[0-9]+)?)%/)?.[1] || DEFAULT_RISK_CONFIG.threshold);
    return { ...DEFAULT_RISK_CONFIG, rule:label.includes("익절") ? "take_profit" : "stop_loss", threshold };
  }
  if (label.includes("전량") || label.includes("금액 지정")) {
    return {
      ...DEFAULT_TRADE_CONFIG,
      side:label.includes("매도") ? "sell" : "buy",
      sizeMode:label.includes("금액 지정") ? "fixed_krw" : "all",
    };
  }
  if (block.kind === "action") {
    const ratio = Number(label.match(/([0-9]+(?:\.[0-9]+)?)%/)?.[1] || DEFAULT_RATIO_CONFIG.ratio);
    return { ...DEFAULT_RATIO_CONFIG, side:label.includes("매수") ? "buy" : "sell", basis:label.includes("매수") ? "available_cash" : "holding_asset", ratio };
  }
  return { ...DEFAULT_PRICE_CONFIG };
}

export function validateBlockConfiguration(block: StrategyBlock) {
  const config = block.config;
  if (!config) return ["세부 설정이 없습니다"];
  if (config.type === "price_change" && (config.threshold <= 0 || config.threshold > (config.metric === "volume_change" ? 1000 : 100))) return ["변화율 범위를 확인하세요"];
  if (config.type === "ratio_trade" && (config.ratio < 1 || config.ratio > 100)) return ["실행 비율은 1~100%여야 합니다"];
  if (config.type === "rsi_condition" && (config.period < 2 || config.period > 200 || config.threshold < 1 || config.threshold > 99)) return ["RSI 기간 또는 임계값 범위를 확인하세요"];
  if (config.type === "time_condition" && (config.days.length === 0 || config.startTime === config.endTime)) return ["요일을 하나 이상 선택하고 시작·종료 시간을 다르게 설정하세요"];
  if (config.type === "trade_action") {
    if (config.sizeMode === "ratio" && (config.ratio < 1 || config.ratio > 100)) return ["주문 비율은 1~100%여야 합니다"];
    if (config.sizeMode === "fixed_krw" && config.amountKrw < 5_000) return ["금액 지정 주문은 5,000원 이상이어야 합니다"];
  }
  if (config.type === "rebalance_action" && config.btcPct + config.ethPct + config.cashPct !== 100) return ["BTC·ETH·현금 목표 비중의 합계가 100%여야 합니다"];
  if (config.type === "notification" && config.message.trim().length < 4) return ["알림 문구를 4자 이상 입력하세요"];
  if (config.type === "risk_action" && (config.threshold <= 0 || config.threshold > 100 || config.reduceRatio < 1 || config.reduceRatio > 100)) return ["위험 임계값과 매도 비율을 확인하세요"];
  return [];
}

export function stripLegacyDecorators(label: string) {
  return label.replace(/^[^0-9A-Za-z가-힣]+/u, "").trim();
}

export const DEFAULT_BLOCKS: StrategyBlock[] = [
  { id: 1, kind: "condition", label: priceConditionLabel(DEFAULT_PRICE_CONFIG), config: DEFAULT_PRICE_CONFIG },
  { id: 2, kind: "action", label: ratioActionLabel(DEFAULT_RATIO_CONFIG), config: DEFAULT_RATIO_CONFIG },
  { id: 3, kind: "notice", label: notificationLabel(DEFAULT_NOTIFICATION_CONFIG), config: DEFAULT_NOTIFICATION_CONFIG },
];

export function safeLoadBlocks(): StrategyBlock[] {
  if (typeof window === "undefined") return DEFAULT_BLOCKS;
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem("bt-blocks-v2") || "null");
    if (!Array.isArray(parsed)) return DEFAULT_BLOCKS;
    const normalized = parsed.flatMap((item): StrategyBlock[] => {
      if (!item || typeof item !== "object") return [];
      const candidate = item as Partial<StrategyBlock>;
      if (typeof candidate.id !== "number" || typeof candidate.label !== "string" || !["condition", "action", "notice", "risk"].includes(candidate.kind || "")) return [];
      if (candidate.config?.type === "price_change") {
        const config = { ...DEFAULT_PRICE_CONFIG, ...candidate.config } as PriceConditionConfig;
        return [{ ...candidate, config, label:priceConditionLabel(config) } as StrategyBlock];
      }
      if (candidate.config?.type === "ratio_trade") {
        const config = { ...DEFAULT_RATIO_CONFIG, ...candidate.config } as RatioActionConfig;
        return [{ ...candidate, config, label:ratioActionLabel(config) } as StrategyBlock];
      }
      if (candidate.config?.type === "rsi_condition") {
        const config = { ...DEFAULT_RSI_CONFIG, ...candidate.config } as RsiConditionConfig;
        return [{ ...candidate, config, label:rsiConditionLabel(config) } as StrategyBlock];
      }
      if (candidate.config?.type === "time_condition") {
        const config = { ...DEFAULT_TIME_CONFIG, ...candidate.config, days:[...(candidate.config.days || DEFAULT_TIME_CONFIG.days)] } as TimeConditionConfig;
        return [{ ...candidate, config, label:timeConditionLabel(config) } as StrategyBlock];
      }
      if (candidate.config?.type === "trade_action") {
        const config = { ...DEFAULT_TRADE_CONFIG, ...candidate.config } as TradeActionConfig;
        return [{ ...candidate, config, label:tradeActionLabel(config) } as StrategyBlock];
      }
      if (candidate.config?.type === "rebalance_action") {
        const config = { ...DEFAULT_REBALANCE_CONFIG, ...candidate.config } as RebalanceActionConfig;
        return [{ ...candidate, config, label:rebalanceActionLabel(config) } as StrategyBlock];
      }
      if (candidate.config?.type === "notification") {
        const config = { ...DEFAULT_NOTIFICATION_CONFIG, ...candidate.config } as NotificationConfig;
        return [{ ...candidate, config, label:notificationLabel(config) } as StrategyBlock];
      }
      if (candidate.config?.type === "risk_action") {
        const config = { ...DEFAULT_RISK_CONFIG, ...candidate.config } as RiskActionConfig;
        return [{ ...candidate, config, label:riskActionLabel(config) } as StrategyBlock];
      }
      if (candidate.kind === "condition" && candidate.label.includes("가격") && candidate.label.includes("%")) {
        const threshold = Number(candidate.label.match(/([0-9]+(?:\.[0-9]+)?)%/)?.[1] || DEFAULT_PRICE_CONFIG.threshold);
        const config: PriceConditionConfig = {
          ...DEFAULT_PRICE_CONFIG,
          asset: candidate.label.includes("비트코인") || candidate.label.includes("BTC") ? "BTC" : "ETH",
          direction: candidate.label.includes("하락") ? "down" : "up",
          threshold,
        };
        return [{ ...candidate, kind:"condition", label:priceConditionLabel(config), config } as StrategyBlock];
      }
      const legacy = { ...candidate, label:stripLegacyDecorators(candidate.label) } as StrategyBlock;
      const config = defaultConfigForBlock(legacy);
      return [{ ...legacy, config, label:strategyBlockLabel(config) }];
    });
    return normalized.length > 0 ? normalized : DEFAULT_BLOCKS;
  } catch {
    return DEFAULT_BLOCKS;
  }
}
