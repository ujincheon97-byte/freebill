export type EffectivePlan = "free" | "pro" | "max";

export type PlanId = "free" | "pro" | "max";

export const PLAN_META: Record<
  PlanId,
  {
    name: string;
    monthly: number;
    yearly: number;
    tagline: string;
    accent: string;
  }
> = {
  free: {
    name: "Free",
    monthly: 0,
    yearly: 0,
    tagline: "청구서를 처음 만들어 보는 분께",
    accent: "text-muted-foreground",
  },
  pro: {
    name: "Pro",
    monthly: 9900,
    yearly: 99000,
    tagline: "매출 분석과 PDF까지 필요한 분께",
    accent: "text-primary",
  },
  max: {
    name: "Max",
    monthly: 19900,
    yearly: 199000,
    tagline: "고객별 분석과 데이터 내보내기까지",
    accent: "text-amber-700",
  },
};

export const PLAN_RANK: Record<EffectivePlan, number> = {
  free: 0,
  pro: 1,
  max: 2,
};

export function planAtLeast(plan: EffectivePlan, needed: EffectivePlan) {
  return PLAN_RANK[plan] >= PLAN_RANK[needed];
}

export function planName(plan: EffectivePlan) {
  return plan === "free" ? "무료" : plan === "pro" ? "Pro" : "Max";
}

export function formatWon(value: number) {
  return `${new Intl.NumberFormat("ko-KR").format(value)}원`;
}
