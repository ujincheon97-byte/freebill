import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Calculator as CalculatorIcon,
  Check,
  Copy,
  Percent,
  Receipt,
  Sparkles,
  Wand2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

type RateMode = "hourly" | "fixed";

export function Calculator() {
  const [mode, setMode] = useState<RateMode>("hourly");
  const [hours, setHours] = useState("4");
  const [rate, setRate] = useState("50000");
  const [amount, setAmount] = useState("200000");
  const [withVat, setWithVat] = useState(true);
  const [withWithholding, setWithWithholding] = useState(false);
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    const rateValue = Math.max(0, Number(rate) || 0);
    const hoursValue = Math.max(0, Number(hours) || 0);
    const fixedValue = Math.max(0, Number(amount) || 0);
    const supply =
      mode === "hourly"
        ? Math.round(rateValue * hoursValue)
        : Math.round(fixedValue);
    const vat = withVat ? Math.round(supply * 0.1) : 0;
    const withholding = withWithholding ? Math.round(supply * 0.033) : 0;
    const invoiceTotal = supply + vat;
    const net = supply - withholding;
    return { supply, vat, withholding, invoiceTotal, net };
  }, [mode, hours, rate, amount, withVat, withWithholding]);

  const summary = [
    `공급가: ${formatCurrency(result.supply)}`,
    withVat ? `부가세(10%): ${formatCurrency(result.vat)}` : null,
    `청구 총액: ${formatCurrency(result.invoiceTotal)}`,
    withWithholding ? `원천징수(3.3%): ${formatCurrency(result.withholding)}` : null,
    `실수령액: ${formatCurrency(result.net)}`,
  ]
    .filter(Boolean)
    .join("\n");

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="space-y-7">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Tools
        </p>
        <h1 className="mt-1.5 text-2xl font-semibold sm:text-3xl">수익 계산기</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          시간과 단가만 넣으면 부가세와 원천징수까지 바로 계산합니다.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-2xl border border-border bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-semibold">
              <CalculatorIcon className="size-4 text-primary" />
              금액 입력
            </h2>
            <div className="flex rounded-full border border-border bg-[#FAFAF7] p-1">
              {(
                [
                  ["hourly", "시간제"],
                  ["fixed", "고정 금액"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setMode(value)}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs transition-colors",
                    mode === value
                      ? "bg-[#0B1220] font-medium text-white"
                      : "text-muted-foreground",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {mode === "hourly" ? (
            <>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="hours">작업 시간</Label>
                  <div className="relative">
                    <Input
                      id="hours"
                      inputMode="decimal"
                      className="h-12 rounded-xl bg-[#FAFAF7] pr-9 text-lg font-medium"
                      value={hours}
                      onChange={(e) => setHours(e.target.value)}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                      시간
                    </span>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rate">시간당 단가</Label>
                  <div className="relative">
                    <Input
                      id="rate"
                      inputMode="numeric"
                      className="h-12 rounded-xl bg-[#FAFAF7] pr-8 text-lg font-medium"
                      value={rate}
                      onChange={(e) => setRate(e.target.value)}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                      원
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {[1, 2, 4, 8].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setHours(String(preset))}
                    className={cn(
                      "rounded-lg border px-3 py-1.5 text-xs transition-colors",
                      hours === String(preset)
                        ? "border-primary/40 bg-accent text-primary"
                        : "border-border text-muted-foreground hover:bg-muted",
                    )}
                  >
                    {preset}시간
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setHours("3.5")}
                  className="rounded-lg border border-border px-3 py-1.5 text-xs text-muted-foreground hover:bg-muted"
                >
                  3.5시간
                </button>
              </div>
            </>
          ) : (
            <div className="mt-5 space-y-2">
              <Label htmlFor="amount">청구 금액</Label>
              <div className="relative">
                <Input
                  id="amount"
                  inputMode="numeric"
                  className="h-12 rounded-xl bg-[#FAFAF7] pr-8 text-lg font-medium"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                  원
                </span>
              </div>
            </div>
          )}

          <div className="mt-6 space-y-2">
            <p className="text-xs font-medium text-muted-foreground">세금 옵션</p>
            <Toggle
              label="부가세 10% 추가"
              description="청구서 총액에 부가세를 더합니다."
              icon={<Percent className="size-4" />}
              checked={withVat}
              onChange={setWithVat}
            />
            <Toggle
              label="원천징수 3.3% 차감"
              description="사업소득 원천징수 후 실수령액을 보여줍니다."
              icon={<Receipt className="size-4" />}
              checked={withWithholding}
              onChange={setWithWithholding}
            />
          </div>

          <div className="mt-6 flex items-start gap-2 rounded-xl bg-[#FAFAF7] px-3.5 py-3 text-xs leading-relaxed text-muted-foreground">
            <Sparkles className="mt-0.5 size-3.5 shrink-0 text-primary" />
            계산 결과는 참고용입니다. 실제 세금은 신고 상황에 따라 달라질 수
            있습니다.
          </div>
        </section>

        <section className="relative overflow-hidden rounded-2xl bg-[#0B1220] p-6 text-white">
          <div className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-[#D7F27A]/15 blur-2xl" />
          <div className="relative flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-white/40">
              예상 실수령액
            </p>
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-white/60">
              {mode === "hourly" ? `${hours || 0}시간` : "고정"}
            </span>
          </div>
          <p className="relative mt-3 text-4xl font-semibold tracking-tight text-[#D7F27A]">
            {formatCurrency(result.net)}
          </p>

          <dl className="relative mt-7 space-y-2.5 text-sm">
            <Row label="공급가" value={formatCurrency(result.supply)} />
            <Row
              label="부가세 (10%)"
              value={withVat ? formatCurrency(result.vat) : "없음"}
              muted={!withVat}
            />
            <div className="border-t border-white/10 pt-2.5">
              <Row
                label="청구 총액"
                value={formatCurrency(result.invoiceTotal)}
                strong
              />
            </div>
            <Row
              label="원천징수 (3.3%)"
              value={
                withWithholding
                  ? `- ${formatCurrency(result.withholding)}`
                  : "없음"
              }
              muted={!withWithholding}
            />
            <div className="border-t border-white/10 pt-2.5">
              <Row
                label="실수령액"
                value={formatCurrency(result.net)}
                strong
              />
            </div>
          </dl>

          <div className="relative mt-6 space-y-2">
            <Button
              onClick={handleCopy}
              variant="secondary"
              className="w-full rounded-xl bg-[#D7F27A] text-[#0B1220] hover:bg-[#cbea63]"
            >
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
              {copied ? "복사됨" : "계산 결과 복사"}
            </Button>
            <Button
              asChild
              variant="ghost"
              className="w-full rounded-xl text-white/70 hover:bg-white/10 hover:text-white"
            >
              <Link to="/customers">
                고객에게 청구하기
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>

          <p className="relative mt-4 flex items-center gap-1.5 text-[11px] text-white/35">
            <Wand2 className="size-3.5" />
            Pro 매출 분석도 함께 써 보세요.
          </p>
        </section>
      </div>
    </div>
  );
}

function Toggle({
  label,
  description,
  icon,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  icon: ReactNode;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      role="switch"
      aria-checked={checked}
      className={cn(
        "flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors",
        checked
          ? "border-primary/30 bg-accent/50"
          : "border-border hover:bg-muted/50",
      )}
    >
      <span
        className={cn(
          "grid size-8 shrink-0 place-items-center rounded-lg",
          checked ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
        )}
      >
        {icon}
      </span>
      <span className="flex-1">
        <span className="block text-sm font-medium">{label}</span>
        <span className="block text-[11px] text-muted-foreground">
          {description}
        </span>
      </span>
      <span
        className={cn(
          "relative h-5 w-9 shrink-0 rounded-full transition-colors",
          checked ? "bg-primary" : "bg-border",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 size-4 rounded-full bg-white transition-transform",
            checked ? "translate-x-[18px]" : "translate-x-0.5",
          )}
        />
      </span>
    </button>
  );
}

function Row({
  label,
  value,
  strong,
  muted,
}: {
  label: string;
  value: string;
  strong?: boolean;
  muted?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <dt className={muted ? "text-white/35" : "text-white/55"}>{label}</dt>
      <dd
        className={cn(
          "tabular-nums",
          strong ? "text-base font-semibold" : "text-white/85",
          muted && "text-white/35",
        )}
      >
        {value}
      </dd>
    </div>
  );
}
