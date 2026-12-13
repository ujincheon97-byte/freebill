import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery } from "convex/react";
import {
  ArrowRight,
  BarChart3,
  Building2,
  Check,
  Crown,
  Download,
  Gem,
  Info,
  Loader2,
  Lock,
  Printer,
  Rocket,
  ShieldCheck,
  Sparkles,
  UsersRound,
  Wallet,
  X,
} from "lucide-react";
import { api } from "../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlanBadge, TrialBadge } from "@/components/Pro";
import { errorMessage } from "@/lib/errors";
import { PLAN_META, formatWon, type PlanId } from "@/lib/plans";
import { cn } from "@/lib/utils";

type PaidPlan = "pro" | "max";
type Cycle = "monthly" | "yearly";

const PERKS: Record<
  PlanId,
  { icon: typeof Crown; title: string; body: string; included: boolean }[]
> = {
  free: [
    { icon: UsersRound, title: "고객 3명", body: "기본 청구서 작성", included: true },
    { icon: Wallet, title: "청구서·연체 표시", body: "핵심 기능 모두 포함", included: true },
    { icon: BarChart3, title: "매출 분석", body: "Pro부터 사용", included: false },
    { icon: Download, title: "CSV 내보내기", body: "Max부터 사용", included: false },
  ],
  pro: [
    { icon: UsersRound, title: "고객 무제한", body: "3명 제한 해제", included: true },
    { icon: BarChart3, title: "월별 매출 분석", body: "최근 6개월 차트", included: true },
    { icon: Printer, title: "인쇄 · PDF", body: "청구서를 문서로 출력", included: true },
    { icon: Download, title: "CSV 내보내기", body: "Max부터 사용", included: false },
  ],
  max: [
    { icon: Gem, title: "Pro의 모든 기능", body: "무제한 고객 · 차트 · PDF", included: true },
    { icon: Building2, title: "고객별 매출 분석", body: "상위 고객과 비중", included: true },
    { icon: Download, title: "CSV 내보내기", body: "청구서를 표로 저장", included: true },
    { icon: Rocket, title: "가장 빠른 새 기능", body: "Max에 먼저 공개", included: true },
  ],
};

export function Upgrade() {
  const status = useQuery(api.billing.status);
  const startDemo = useMutation(api.billing.startDemoPlan);
  const startTrial = useMutation(api.billing.startTrial);
  const cancelDemo = useMutation(api.billing.cancelDemo);

  const [selected, setSelected] = useState<PaidPlan>("pro");
  const [cycle, setCycle] = useState<Cycle>("monthly");
  const [holder, setHolder] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState<PaidPlan | null>(null);
  const [trialStarted, setTrialStarted] = useState(false);

  if (status === undefined) {
    return <p className="text-sm text-muted-foreground">불러오는 중…</p>;
  }

  const paidPlan =
    status.plan === "pro" || status.plan === "max" ? status.plan : null;
  const activeTrial = !paidPlan && status.trialDaysLeft > 0;
  const trialAvailable = !paidPlan && !activeTrial && !status.trialUsed;
  const activePlan = done ?? paidPlan;
  const price = PLAN_META[selected];
  const amount = cycle === "monthly" ? price.monthly : price.yearly;

  async function handleTrial() {
    setError(null);
    setPending(true);
    try {
      await startTrial();
      setTrialStarted(true);
    } catch (cause) {
      setError(errorMessage(cause, "체험을 시작하지 못했습니다."));
    } finally {
      setPending(false);
    }
  }

  function fillDemoCard() {
    setHolder("홍길동");
    setCardNumber("4242 4242 4242 4242");
    setExpiry("12/30");
    setCvc("123");
    setError(null);
  }

  async function handleDemoPay(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    const digits = cardNumber.replace(/\D/g, "");
    if (digits.length !== 16) {
      setError("카드 번호 16자리를 입력하거나 '데모 카드 채우기'를 누르세요.");
      return;
    }
    if (!/^\d{2}\/\d{2}$/.test(expiry)) {
      setError("유효기간을 MM/YY 형식으로 입력하세요.");
      return;
    }
    if (!/^\d{3,4}$/.test(cvc)) {
      setError("CVC 3~4자리를 입력하세요.");
      return;
    }
    if (!holder.trim()) {
      setError("카드 소유자 이름을 입력하세요.");
      return;
    }

    setPending(true);
    await new Promise((resolve) => setTimeout(resolve, 900));
    try {
      await startDemo({ plan: selected });
      setDone(selected);
    } catch (cause) {
      setError(errorMessage(cause, "데모 결제에 실패했습니다."));
    } finally {
      setPending(false);
    }
  }

  async function handleCancel() {
    if (!window.confirm("플랜을 끄고 무료로 돌아갈까요?")) return;
    setPending(true);
    try {
      await cancelDemo();
      setDone(null);
      setTrialStarted(false);
    } finally {
      setPending(false);
    }
  }

  if (activePlan) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="overflow-hidden rounded-3xl border border-border bg-white">
          <div className="relative bg-[#0B1220] px-8 py-10 text-center text-white">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_0%,rgba(215,242,122,0.2),transparent_70%)]" />
            <span className="relative mx-auto grid size-14 place-items-center rounded-2xl bg-[#D7F27A] text-[#0B1220]">
              {activePlan === "max" ? (
                <Gem className="size-7" />
              ) : (
                <Crown className="size-7" />
              )}
            </span>
            <h1 className="relative mt-4 flex items-center justify-center gap-2 text-2xl font-semibold">
              {activePlan === "max" ? "Max" : "Pro"}가 열렸습니다
              <PlanBadge plan={activePlan} />
            </h1>
            <p className="relative mt-2 text-sm text-white/55">
              실제 결제 없이 데모로 켰습니다. 언제든 끌 수 있습니다.
            </p>
          </div>

          <div className="p-7">
            <div className="grid gap-2 text-left sm:grid-cols-2">
              {PERKS[activePlan]
                .filter((perk) => perk.included)
                .map(({ icon: Icon, title, body }) => (
                  <div
                    key={title}
                    className="flex items-start gap-2.5 rounded-xl bg-[#FAFAF7] p-3.5"
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white text-primary shadow-sm">
                      <Icon className="size-4" />
                    </span>
                    <div>
                      <p className="text-sm font-medium">{title}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {body}
                      </p>
                    </div>
                  </div>
                ))}
            </div>

            <div className="mt-7 flex flex-col gap-2 sm:flex-row">
              <Button asChild className="flex-1 rounded-xl">
                <Link to="/dashboard">
                  대시보드에서 보기
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              {activePlan === "pro" ? (
                <Button
                  variant="outline"
                  className="flex-1 rounded-xl"
                  onClick={() => {
                    setDone(null);
                    setSelected("max");
                  }}
                >
                  <Gem className="size-4" />
                  Max로 올리기
                </Button>
              ) : null}
              <Button
                variant="outline"
                className="flex-1 rounded-xl"
                onClick={handleCancel}
                disabled={pending}
              >
                {pending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <X className="size-4" />
                )}
                플랜 끄기
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Plans
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold sm:text-3xl">
            30일 무료 체험으로 시작하세요
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Free · Pro · Max. 필요한 만큼만 고르면 됩니다.
          </p>
        </div>
        <div className="flex rounded-full border border-border bg-white p-1">
          {(
            [
              ["monthly", "월간"],
              ["yearly", "연간 · 2개월 무료"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setCycle(value)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs transition-colors",
                cycle === value
                  ? "bg-[#0B1220] font-medium text-white"
                  : "text-muted-foreground",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {activeTrial && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/20 bg-accent px-4 py-3">
          <p className="flex flex-wrap items-center gap-2 text-sm">
            <TrialBadge days={status.trialDaysLeft} />
            <span>
              Pro 체험 중입니다. {status.trialDaysLeft}일 뒤에 무료 플랜으로
              돌아갑니다.
            </span>
          </p>
          <Button asChild size="sm" variant="outline" className="bg-white">
            <Link to="/dashboard">대시보드로</Link>
          </Button>
        </div>
      )}

      {trialStarted && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/25 bg-white px-4 py-3">
          <p className="flex items-center gap-2 text-sm font-medium">
            <Sparkles className="size-4 text-primary" />
            30일 Pro 체험을 시작했습니다.
          </p>
          <Button asChild size="sm" className="rounded-lg">
            <Link to="/dashboard">지금 써 보기</Link>
          </Button>
        </div>
      )}

      <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        <ShieldCheck className="mt-0.5 size-4 shrink-0" />
        <p className="leading-relaxed">
          <span className="font-semibold">데모 결제입니다.</span> 실제 돈이
          빠져나가지 않고, 카드 정보도 저장하거나 전송하지 않습니다. 버튼을
          누르면 기능이 바로 열립니다.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {(["free", "pro", "max"] as const).map((planId) => {
          const meta = PLAN_META[planId];
          const isMaxCard = planId === "max";
          const isSelectable = planId !== "free";
          const selectedNow = selected === planId;
          return (
            <button
              key={planId}
              type="button"
              disabled={!isSelectable}
              onClick={() => isSelectable && setSelected(planId)}
              className={cn(
                "relative flex flex-col rounded-2xl border p-5 text-left transition-all",
                isMaxCard
                  ? "border-[#0B1220] bg-[#0B1220] text-white"
                  : "border-border bg-white",
                selectedNow && isSelectable
                  ? "ring-2 ring-primary ring-offset-2"
                  : isSelectable
                    ? "hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/5"
                    : "opacity-80",
              )}
            >
              {isMaxCard && (
                <span className="absolute right-4 top-4 rounded-full bg-[#F7D488] px-2 py-0.5 text-[10px] font-bold text-[#3A2606]">
                  BEST
                </span>
              )}
              <p className="flex items-center gap-2 font-semibold">
                {meta.name}
                <PlanBadge plan={planId} />
              </p>
              <p
                className={cn(
                  "mt-1 text-xs",
                  isMaxCard ? "text-white/50" : "text-muted-foreground",
                )}
              >
                {meta.tagline}
              </p>
              <p className="mt-4 text-2xl font-semibold tracking-tight">
                {meta.monthly === 0
                  ? "₩0"
                  : formatWon(cycle === "monthly" ? meta.monthly : meta.yearly)}
                {meta.monthly > 0 && (
                  <span
                    className={cn(
                      "ml-1 text-xs font-normal",
                      isMaxCard ? "text-white/45" : "text-muted-foreground",
                    )}
                  >
                    / {cycle === "monthly" ? "월" : "년"}
                  </span>
                )}
              </p>
              {meta.monthly > 0 && cycle === "yearly" && (
                <p
                  className={cn(
                    "mt-1 text-[11px]",
                    isMaxCard ? "text-[#F7D488]" : "text-primary",
                  )}
                >
                  월 {formatWon(Math.round(meta.yearly / 12))} · 2개월 무료
                </p>
              )}
              <ul className="mt-4 space-y-2 text-xs">
                {PERKS[planId].map(({ title, included }) => (
                  <li key={title} className="flex items-center gap-1.5">
                    <Check
                      className={cn(
                        "size-3.5",
                        included
                          ? isMaxCard
                            ? "text-[#F7D488]"
                            : "text-primary"
                          : "opacity-30",
                      )}
                    />
                    <span
                      className={cn(
                        !included && "line-through",
                        isMaxCard ? "text-white/65" : "text-muted-foreground",
                      )}
                    >
                      {title}
                    </span>
                  </li>
                ))}
              </ul>
              <span
                className={cn(
                  "mt-5 rounded-lg border py-2 text-center text-xs font-medium",
                  isMaxCard
                    ? "border-white/20 text-white/70"
                    : "border-border text-muted-foreground",
                  selectedNow && isSelectable && "border-primary/40 bg-accent text-primary",
                )}
              >
                {planId === "free"
                  ? "현재 무료 기능"
                  : selectedNow
                    ? "선택됨"
                    : "선택하기"}
              </span>
            </button>
          );
        })}
      </div>

      {trialAvailable ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-primary/20 bg-gradient-to-r from-accent to-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="flex items-center gap-2 font-semibold">
              <Sparkles className="size-4 text-primary" />
              1개월 무료 체험
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              카드 없이 Pro 기능을 30일 동안 써 봅니다. 한 번만 쓸 수 있습니다.
            </p>
          </div>
          <Button
            className="rounded-xl"
            onClick={handleTrial}
            disabled={pending}
          >
            {pending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Sparkles className="size-4" />
            )}
            무료 체험 시작
          </Button>
        </div>
      ) : (
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Info className="size-3.5" />
          {status.trialUsed
            ? "무료 체험은 이미 사용했습니다."
            : "체험이 진행 중입니다."}
        </p>
      )}

      <div className="rounded-2xl border border-border bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-semibold">
              데모 결제
              <span className="rounded-full bg-[#FAFAF7] px-2 py-0.5 text-[10px] text-muted-foreground">
                실제 결제 없음
              </span>
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {PLAN_META[selected].name} · {cycle === "monthly" ? "월간" : "연간"}{" "}
              · {amount === 0 ? "무료" : formatWon(amount)}
            </p>
          </div>
          <Lock className="size-4 text-muted-foreground" />
        </div>

        <form className="mt-5 space-y-4" onSubmit={handleDemoPay}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="holder">카드 소유자</Label>
              <Input
                id="holder"
                value={holder}
                onChange={(e) => setHolder(e.target.value)}
                placeholder="홍길동"
                className="h-11 rounded-lg bg-[#FAFAF7]"
                disabled={pending}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="card">카드 번호</Label>
              <Input
                id="card"
                inputMode="numeric"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                placeholder="4242 4242 4242 4242"
                className="h-11 rounded-lg bg-[#FAFAF7] font-mono"
                disabled={pending}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="expiry">유효기간</Label>
              <Input
                id="expiry"
                value={expiry}
                onChange={(e) => setExpiry(e.target.value)}
                placeholder="MM/YY"
                className="h-11 rounded-lg bg-[#FAFAF7] font-mono"
                disabled={pending}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cvc">CVC</Label>
              <Input
                id="cvc"
                inputMode="numeric"
                value={cvc}
                onChange={(e) => setCvc(e.target.value)}
                placeholder="123"
                className="h-11 rounded-lg bg-[#FAFAF7] font-mono"
                disabled={pending}
              />
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1 rounded-lg border-dashed"
              onClick={fillDemoCard}
              disabled={pending}
            >
              <Sparkles className="size-4" />
              데모 카드 채우기
            </Button>
            <Button
              type="submit"
              className="flex-1 rounded-lg"
              disabled={pending}
            >
              {pending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Crown className="size-4" />
              )}
              {pending ? "여는 중…" : "데모 결제하고 열기"}
            </Button>
          </div>
          <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-muted-foreground">
            <Check className="size-3.5 text-primary" />
            언제든 끌 수 있습니다 · 카드 정보는 저장하지 않습니다
          </p>
        </form>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-white px-5 py-4">
        <p className="text-sm text-muted-foreground">
          무료 플랜에서도 청구서와 계산기는 계속 쓸 수 있습니다.
        </p>
        <Button asChild variant="ghost" size="sm" className="rounded-lg">
          <Link to="/dashboard">
            대시보드로
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
