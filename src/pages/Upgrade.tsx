import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery } from "convex/react";
import {
  ArrowRight,
  BarChart3,
  Check,
  Crown,
  Info,
  Loader2,
  Lock,
  Printer,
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
import { ProBadge } from "@/components/Pro";
import { errorMessage } from "@/lib/errors";
import { formatDate } from "@/lib/format";

const PRO_PERKS = [
  {
    icon: UsersRound,
    title: "고객 무제한",
    body: "무료 플랜의 3명 제한이 사라집니다.",
  },
  {
    icon: BarChart3,
    title: "월별 매출 분석",
    body: "최근 6개월 결제 흐름을 차트로 봅니다.",
  },
  {
    icon: Printer,
    title: "인쇄 · PDF 저장",
    body: "청구서를 깔끔한 문서로 출력합니다.",
  },
  {
    icon: Wallet,
    title: "모든 무료 기능",
    body: "청구서, 연체 표시, 계산기를 그대로 씁니다.",
  },
];

export function Upgrade() {
  const me = useQuery(api.users.current);
  const startDemo = useMutation(api.billing.startDemoPro);
  const cancelDemo = useMutation(api.billing.cancelDemo);

  const [holder, setHolder] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  const isPro = me?.plan === "pro";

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
      await startDemo();
      setDone(true);
    } catch (cause) {
      setError(errorMessage(cause, "데모 결제에 실패했습니다."));
    } finally {
      setPending(false);
    }
  }

  async function handleCancel() {
    if (!window.confirm("Pro 데모를 끄고 무료 플랜으로 돌아갈까요?")) return;
    setPending(true);
    try {
      await cancelDemo();
      setDone(false);
    } finally {
      setPending(false);
    }
  }

  if (me === undefined) {
    return <p className="text-sm text-muted-foreground">불러오는 중…</p>;
  }

  if (done || isPro) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="rounded-2xl border border-border bg-white p-8 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-accent text-primary">
            <Crown className="size-7" />
          </span>
          <h1 className="mt-4 flex items-center justify-center gap-2 text-2xl font-semibold">
            Pro가 열렸습니다 <ProBadge />
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {me?.planSince
              ? `${formatDate(new Date(me.planSince).toISOString().slice(0, 10))}부터 사용 중`
              : "지금부터 사용 중"}{" "}
            · 실제 결제는 없었습니다.
          </p>

          <div className="mt-6 grid gap-2 text-left sm:grid-cols-2">
            {PRO_PERKS.map(({ icon: Icon, title, body }) => (
              <div
                key={title}
                className="flex items-start gap-2.5 rounded-xl bg-[#FAFAF7] p-3.5"
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white text-primary shadow-sm">
                  <Icon className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-medium">{title}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">{body}</p>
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
            <Button
              variant="outline"
              className="flex-1 rounded-xl"
              onClick={handleCancel}
              disabled={pending}
            >
              {pending ? <Loader2 className="size-4 animate-spin" /> : <X className="size-4" />}
              Pro 데모 끄기
            </Button>
          </div>
        </div>

        <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
          <Info className="size-3.5" />
          이 화면은 학습용 데모입니다. 카드 정보는 저장되지 않습니다.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Upgrade
        </p>
        <h1 className="mt-1.5 text-2xl font-semibold sm:text-3xl">
          Freebill <span className="text-primary">Pro</span>
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          매출 분석, PDF 인쇄, 고객 무제한을 엽니다.
        </p>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        <ShieldCheck className="mt-0.5 size-4 shrink-0" />
        <p className="leading-relaxed">
          <span className="font-semibold">데모 결제입니다.</span> 실제 돈이
          빠져나가지 않고, 카드 정보도 저장하거나 전송하지 않습니다. 버튼을
          누르면 Pro 기능이 바로 열립니다.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_0.95fr]">
        <section className="rounded-2xl border border-border bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Pro에 포함되는 것</h2>
            <ProBadge />
          </div>
          <ul className="mt-5 space-y-3">
            {PRO_PERKS.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-primary">
                  <Icon className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-medium">{title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{body}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-6 rounded-xl bg-[#FAFAF7] p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Free 플랜</span>
              <span>고객 3명 · 기본 기능</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Pro 플랜</span>
              <span className="font-semibold">₩9,900 / 월</span>
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <Lock className="size-3" />
              지금은 데모라 무료로 켜집니다.
            </p>
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">데모 결제</h2>
            <span className="rounded-full bg-[#FAFAF7] px-2 py-0.5 text-[10px] text-muted-foreground">
              실제 결제 없음
            </span>
          </div>

          <form className="mt-5 space-y-4" onSubmit={handleDemoPay}>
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

            <div className="grid grid-cols-2 gap-3">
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

            <Button
              type="button"
              variant="outline"
              className="w-full rounded-lg border-dashed"
              onClick={fillDemoCard}
              disabled={pending}
            >
              <Sparkles className="size-4" />
              데모 카드 채우기
            </Button>

            <Button type="submit" className="h-11 w-full rounded-lg" disabled={pending}>
              {pending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Crown className="size-4" />
              )}
              {pending ? "여는 중…" : "데모 결제하고 Pro 열기"}
            </Button>

            <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-muted-foreground">
              <Check className="size-3.5 text-primary" />
              언제든 데모를 끌 수 있습니다
            </p>
          </form>
        </section>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-white px-5 py-4">
        <p className="text-sm text-muted-foreground">
          Pro 없이도 청구서와 계산기는 계속 쓸 수 있습니다.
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
