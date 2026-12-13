import { Link } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Calculator as CalculatorIcon,
  Check,
  ChevronDown,
  Crown,
  FileText,
  Printer,
  ShieldCheck,
  Sparkles,
  Star,
  Timer,
  TrendingUp,
  UsersRound,
  Wallet,
  Zap,
} from "lucide-react";
import { Wordmark } from "@/components/Logo";
import { PlanBadge, ProBadge } from "@/components/Pro";

const FREE_FEATURES = [
  "고객 3명까지",
  "무제한 작업 기록",
  "청구서 자동 생성",
  "연체 자동 표시",
  "세금 계산기",
  "이메일 문구 복사",
];

const PRO_FEATURES = [
  "고객 무제한",
  "월별 매출 분석 차트",
  "청구서 인쇄 · PDF 저장",
  "모든 무료 기능 포함",
];

const FAQ = [
  {
    q: "정말 무료인가요?",
    a: "네. 무료 플랜은 카드 등록 없이 고객 3명까지 사용할 수 있습니다. Pro는 지금 데모로만 켜지고 실제 결제는 없습니다.",
  },
  {
    q: "데모 결제는 뭔가요?",
    a: "결제 화면을 연습할 수 있게 만든 기능입니다. 카드 정보는 저장하거나 전송하지 않고, 버튼을 누르면 Pro 기능이 바로 열립니다.",
  },
  {
    q: "청구서는 어떻게 보내나요?",
    a: "청구서를 만들고 '발송 대기'로 표시한 뒤, 자동으로 만들어진 이메일 문구를 복사해 메일 앱에 붙여 넣습니다. 실제 발송은 직접 합니다.",
  },
  {
    q: "연체는 어떻게 계산되나요?",
    a: "마감일이 지났는데 결제되지 않은 청구서를 자동으로 연체로 표시합니다. 따로 설정할 필요가 없습니다.",
  },
  {
    q: "무료 체험은 어떻게 쓰나요?",
    a: "가입하면 Pro 기능을 30일 동안 무료로 씁니다. 카드 등록은 필요 없고, 체험은 계정마다 한 번만 가능합니다.",
  },
  {
    q: "Max는 Pro와 뭐가 다른가요?",
    a: "Max는 Pro 기능에 고객별 매출 분석과 청구서 CSV 내보내기를 더합니다. 매출이 큰 고객을 찾고 장부로 넘길 때 좋습니다.",
  },
];

const STATS = [
  { label: "첫 청구서까지", value: "1분", icon: Timer },
  { label: "고객 3명까지", value: "무료", icon: Wallet },
  { label: "연체 확인", value: "자동", icon: BellIcon },
  { label: "PDF · 매출 분석", value: "Pro", icon: Crown },
];

function BellIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path
        d="M6 9a6 6 0 1 1 12 0c0 4 1.5 5.5 1.5 5.5h-15S6 13 6 9Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M10 18a2 2 0 0 0 4 0"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Landing() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-[#0B1220] text-white">
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#0B1220]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5">
          <Link to="/" aria-label="Freebill 홈">
            <Wordmark tone="light" />
          </Link>

          <nav className="hidden items-center gap-7 text-sm text-white/60 md:flex">
            <a href="#features" className="transition-colors hover:text-white">
              기능
            </a>
            <a href="#how" className="transition-colors hover:text-white">
              사용법
            </a>
            <a href="#pricing" className="transition-colors hover:text-white">
              요금제
            </a>
            <a href="#faq" className="transition-colors hover:text-white">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-1.5">
            <Link
              to="/login"
              className="rounded-lg px-3 py-2 text-sm text-white/70 transition-colors hover:text-white"
            >
              로그인
            </Link>
            <Link
              to="/signup"
              className="rounded-lg bg-[#D7F27A] px-4 py-2 text-sm font-semibold text-[#0B1220] transition-transform hover:-translate-y-0.5"
            >
              무료로 시작
            </Link>
          </div>
        </div>
      </header>

      <section className="relative">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_45%_at_15%_0%,rgba(215,242,122,0.16),transparent_60%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />

        <div className="relative mx-auto grid max-w-6xl gap-14 px-5 pb-16 pt-14 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:pb-24 lg:pt-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-[#D7F27A]/25 bg-[#D7F27A]/10 px-3 py-1 text-xs text-[#D7F27A]">
              <Sparkles className="size-3.5" />
              30일 무료 체험 · 데모 결제
            </p>

            <h1 className="mt-5 text-balance text-4xl font-semibold leading-[1.1] sm:text-6xl xl:text-[68px]">
              일한 만큼,
              <br />
              <span className="text-shine">잊지 말고</span> 청구하세요.
            </h1>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-white/60 sm:text-[17px]">
              고객과 작업 시간을 기록하면 미청구 항목을 모아 청구서를 만듭니다.
              마감일이 지나면 연체로 표시하고, 받을 돈을 한눈에 보여줍니다.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/signup"
                className="group inline-flex items-center gap-2 rounded-xl bg-[#D7F27A] px-6 py-3.5 text-sm font-semibold text-[#0B1220] transition-transform hover:-translate-y-0.5"
              >
                무료로 시작하기
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <a
                href="#pricing"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-6 py-3.5 text-sm text-white/80 transition-colors hover:bg-white/5"
              >
                요금제 보기
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/50">
              <span className="flex items-center gap-1.5">
                <Check className="size-3.5 text-[#D7F27A]" /> 카드 등록 없음
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="size-3.5 text-[#D7F27A]" /> 데모 결제
              </span>
              <span className="flex items-center gap-1.5">
                <Zap className="size-3.5 text-[#D7F27A]" /> 1분 안에 첫 청구서
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="absolute -inset-8 rounded-[2.5rem] bg-[#D7F27A]/10 blur-2xl" />

            <div className="relative rounded-2xl border border-white/10 bg-white p-5 text-foreground shadow-2xl shadow-black/50 sm:p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    이번 달 미청구
                  </p>
                  <p className="mt-1 text-3xl font-semibold tracking-tight">
                    275,000원
                  </p>
                </div>
                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                  2건 대기
                </span>
              </div>

              <div className="mt-5 space-y-2">
                {[
                  ["랜딩 페이지 디자인", "3.5시간", "175,000원"],
                  ["개발 리뷰 미팅", "2시간", "100,000원"],
                ].map(([title, hours, amount]) => (
                  <div
                    key={title}
                    className="flex items-center gap-3 rounded-xl border border-border/70 bg-[#FAFAF7] px-3.5 py-2.5"
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white text-primary shadow-sm">
                      <FileText className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{title}</p>
                      <p className="text-[11px] text-muted-foreground">
                        김민지 · 스튜디오 봄 · {hours}
                      </p>
                    </div>
                    <span className="text-sm font-medium">{amount}</span>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
                <BellIcon className="size-4 shrink-0" />
                INV-2026-0001 마감일이 3일 지났습니다
              </div>

              <div className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground">
                <FileText className="size-4" />
                청구서 초안 만들기
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-border/70 pt-3 text-center">
                {[
                  ["합계", "275,000"],
                  ["부가세", "27,500"],
                  ["총액", "302,500"],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-[10px] text-muted-foreground">{label}</p>
                    <p className="text-xs font-semibold">{value}원</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="absolute -left-4 -top-4 hidden items-center gap-1.5 rounded-lg border border-white/10 bg-[#111A2C] px-2.5 py-1.5 text-[11px] text-white/80 shadow-xl sm:flex">
              <span className="size-1.5 animate-pulse rounded-full bg-[#D7F27A]" />
              실시간 집계
            </div>
            <div className="absolute -bottom-4 -right-2 hidden items-center gap-1.5 rounded-lg border border-white/10 bg-[#111A2C] px-2.5 py-1.5 text-[11px] text-white/80 shadow-xl sm:flex">
              <Printer className="size-3.5 text-[#D7F27A]" />
              PDF 인쇄 <ProBadge className="scale-90" />
            </div>
          </div>
        </div>

        <div className="border-y border-white/[0.06] bg-white/[0.02]">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-px px-5 sm:grid-cols-4">
            {STATS.map(({ label, value, icon: Icon }) => (
              <div key={label} className="flex items-center gap-3 py-5">
                <Icon className="size-5 text-[#D7F27A]" />
                <div>
                  <p className="text-lg font-semibold leading-none">{value}</p>
                  <p className="mt-1 text-[11px] text-white/45">{label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="relative bg-[#FAFAF7] px-5 py-20 text-foreground">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                Features
              </p>
              <h2 className="mt-3 max-w-xl text-balance text-3xl font-semibold sm:text-4xl">
                청구하는 일을
                <br />
                여섯 가지로 줄였습니다.
              </h2>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              기록, 계산, 발송, 추적까지 한 곳에서 끝냅니다. Pro는 분석과 PDF까지
              열어 줍니다.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              {
                icon: UsersRound,
                title: "미청구 작업 자동 집계",
                body: "고객별로 쌓인 작업을 모아 보여줍니다. 체크만 하면 합계가 계산됩니다.",
                tag: "무료",
              },
              {
                icon: FileText,
                title: "원클릭 청구서",
                body: "고유 번호, 발행일, 마감일(+14일)까지 자동으로 채웁니다.",
                tag: "무료",
              },
              {
                icon: BellIcon,
                title: "연체 자동 표시",
                body: "마감일이 지난 미결제 청구서는 연체로 바뀝니다. 놓칠 일이 없습니다.",
                tag: "무료",
              },
              {
                icon: CalculatorIcon,
                title: "세금 계산기",
                body: "시간 × 단가, 부가세 10%, 원천징수 3.3%를 한 화면에서 계산합니다.",
                tag: "무료",
              },
              {
                icon: BarChart3,
                title: "월별 매출 분석",
                body: "최근 6개월 결제 금액을 막대로 보여줍니다. 잘 나가는 달을 바로 압니다.",
                tag: "Pro",
              },
              {
                icon: Printer,
                title: "인쇄 · PDF 저장",
                body: "청구서를 종이처럼 정리해 인쇄하거나 PDF로 저장합니다.",
                tag: "Pro",
              },
            ].map(({ icon: Icon, title, body, tag }) => (
              <div
                key={title}
                className="group rounded-2xl border border-border bg-white p-6 transition-all hover:-translate-y-1 hover:border-primary/20 hover:shadow-xl hover:shadow-black/5"
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-11 place-items-center rounded-xl bg-gradient-to-br from-accent to-white text-primary ring-1 ring-border/60">
                    <Icon className="size-5" />
                  </span>
                  {tag === "Pro" ? (
                    <ProBadge />
                  ) : (
                    <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                      무료
                    </span>
                  )}
                </div>
                <h3 className="mt-5 font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="bg-white px-5 py-20 text-foreground">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              How it works
            </p>
            <h2 className="mt-3 text-balance text-3xl font-semibold">
              오늘 작업을 적으면,
              <br />
              오늘 청구서가 나옵니다.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              엑셀처럼 직접 계산하지 않습니다. 요율과 시간만 넣으면 나머지는 앱이
              합니다.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0B1220] px-4 py-3 text-xs text-white">
              <TrendingUp className="size-4 text-[#D7F27A]" />
              청구서 작성 10분 → 1분
            </div>
          </div>

          <ol className="space-y-3">
            {[
              ["고객 추가", "이름, 이메일, 시간당 요율을 입력합니다."],
              ["작업 기록", "날짜와 시간을 적으면 금액이 자동 계산됩니다."],
              ["청구서 생성", "미청구 항목을 고르고 한 번에 초안을 만듭니다."],
              ["발송과 추적", "발송 대기로 표시하고 이메일 문구를 복사합니다."],
            ].map(([title, body], index) => (
              <li
                key={title}
                className="flex gap-4 rounded-2xl border border-border bg-[#FAFAF7] p-5"
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="pricing" className="bg-[#FAFAF7] px-5 py-20 text-foreground">
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Pricing
            </p>
            <h2 className="mt-3 text-balance text-3xl font-semibold sm:text-4xl">
              필요한 만큼만 쓰세요.
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
              가입하면 Pro 기능을 30일 동안 무료로 씁니다. 유료 플랜은 지금
              데모라 카드 정보를 받지 않고 실제 결제도 없습니다.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            <div className="rounded-2xl border border-border bg-white p-7">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Free</h3>
                <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                  기본
                </span>
              </div>
              <p className="mt-4 text-3xl font-semibold tracking-tight">
                ₩0
                <span className="ml-1 text-sm font-normal text-muted-foreground">
                  / 영원히
                </span>
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                청구서를 처음 만들어 보는 분께.
              </p>
              <ul className="mt-6 space-y-2.5 text-sm">
                {FREE_FEATURES.map((feature) => (
                  <li key={feature} className="flex items-center gap-2">
                    <Check className="size-4 text-primary" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Link
                to="/signup"
                className="mt-7 flex w-full items-center justify-center rounded-xl border border-border py-3 text-sm font-medium transition-colors hover:bg-muted"
              >
                무료로 시작
              </Link>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-[#0B1220] bg-[#0B1220] p-7 text-white">
              <div className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-[#D7F27A]/15 blur-2xl" />
              <div className="relative flex items-center justify-between">
                <h3 className="flex items-center gap-2 font-semibold">
                  Pro <ProBadge />
                </h3>
                <span className="rounded-full bg-[#D7F27A]/15 px-2 py-0.5 text-[10px] text-[#D7F27A]">
                  데모
                </span>
              </div>
              <p className="relative mt-4 text-3xl font-semibold tracking-tight">
                ₩9,900
                <span className="ml-1 text-sm font-normal text-white/50">
                  / 월
                </span>
              </p>
              <p className="relative mt-2 text-sm text-white/55">
                매출 분석과 PDF까지 필요한 분께.
              </p>
              <ul className="relative mt-6 space-y-2.5 text-sm">
                {PRO_FEATURES.map((feature) => (
                  <li key={feature} className="flex items-center gap-2">
                    <Check className="size-4 text-[#D7F27A]" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Link
                to="/signup"
                className="relative mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-[#D7F27A] py-3 text-sm font-semibold text-[#0B1220]"
              >
                <Sparkles className="size-4" />
                가입 후 데모로 켜기
              </Link>
              <p className="relative mt-3 text-center text-[11px] text-white/35">
                실제 결제 없음 · 카드 정보 저장 안 함
              </p>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-amber-300/60 bg-gradient-to-b from-[#2A1F0C] to-[#14100A] p-7 text-white">
              <div className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-amber-300/20 blur-2xl" />
              <div className="relative flex items-center justify-between">
                <h3 className="flex items-center gap-2 font-semibold">
                  Max <PlanBadge plan="max" />
                </h3>
                <span className="rounded-full bg-amber-300/15 px-2 py-0.5 text-[10px] text-amber-200">
                  베스트
                </span>
              </div>
              <p className="relative mt-4 text-3xl font-semibold tracking-tight">
                ₩19,900
                <span className="ml-1 text-sm font-normal text-white/50">
                  / 월
                </span>
              </p>
              <p className="relative mt-2 text-sm text-white/55">
                고객별 분석과 CSV까지 필요한 분께.
              </p>
              <ul className="relative mt-6 space-y-2.5 text-sm">
                {[
                  "Pro의 모든 기능",
                  "고객별 매출 분석",
                  "청구서 CSV 내보내기",
                  "가장 빠른 새 기능",
                ].map((feature) => (
                  <li key={feature} className="flex items-center gap-2">
                    <Check className="size-4 text-amber-300" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Link
                to="/signup"
                className="relative mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F7D488] to-[#E3A63C] py-3 text-sm font-semibold text-[#3A2606]"
              >
                <Crown className="size-4" />
                Max 체험하기
              </Link>
              <p className="relative mt-3 text-center text-[11px] text-white/35">
                데모 · 카드 정보 저장 안 함
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="faq" className="bg-white px-5 py-20 text-foreground">
        <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              FAQ
            </p>
            <h2 className="mt-3 text-3xl font-semibold">자주 묻는 질문</h2>
            <div className="mt-5 flex items-center gap-2 text-sm text-muted-foreground">
              <Star className="size-4 fill-amber-400 text-amber-400" />
              초등학생도 만들 수 있는 도구, Freesm
            </div>
          </div>

          <div className="divide-y divide-border border-y border-border">
            {FAQ.map((item, index) => (
              <details key={item.q} className="group" open={index === 0}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-sm font-medium">
                  {item.q}
                  <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                </summary>
                <p className="pb-4 text-sm leading-relaxed text-muted-foreground">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#FAFAF7] px-5 py-20 text-foreground">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-3xl bg-[#0B1220] px-8 py-12 text-white sm:px-12">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1 text-xs text-white/60">
                <BadgeCheck className="size-3.5 text-[#D7F27A]" />
                무료로 시작, 필요하면 Pro
              </p>
              <h2 className="mt-4 text-balance text-3xl font-semibold sm:text-4xl">
                청구서를 잊어서
                <br />
                못 받는 돈, 이제 없애세요.
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/60">
                프리랜서가 가장 자주 놓치는 돈은 일한 돈입니다. Freebill은
                청구할 작업과 연체된 청구서를 계속 보여줍니다.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <Link
                to="/signup"
                className="flex-1 rounded-xl bg-[#D7F27A] px-5 py-3 text-center text-sm font-semibold text-[#0B1220]"
              >
                무료로 시작하기
              </Link>
              <Link
                to="/login"
                className="flex-1 rounded-xl border border-white/20 px-5 py-3 text-center text-sm text-white/80"
              >
                이미 계정이 있어요
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 px-5 py-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Wordmark tone="light" subtitle="Freelance billing, simplified." />
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-white/40">
              프리랜서와 1인 기업을 위한 경량 청구 도구. 데모 결제는 실제
              결제가 아닙니다.
            </p>
          </div>
          <div className="flex gap-12 text-xs">
            <div className="space-y-2">
              <p className="font-medium text-white/70">제품</p>
              <a href="#features" className="block text-white/40 hover:text-white">
                기능
              </a>
              <a href="#pricing" className="block text-white/40 hover:text-white">
                요금제
              </a>
              <Link to="/signup" className="block text-white/40 hover:text-white">
                시작하기
              </Link>
            </div>
            <div className="space-y-2">
              <p className="font-medium text-white/70">계정</p>
              <Link to="/login" className="block text-white/40 hover:text-white">
                로그인
              </Link>
              <Link to="/signup" className="block text-white/40 hover:text-white">
                회원가입
              </Link>
              <a href="#faq" className="block text-white/40 hover:text-white">
                FAQ
              </a>
            </div>
          </div>
        </div>
        <div className="mx-auto mt-8 flex max-w-6xl flex-col items-center justify-between gap-2 border-t border-white/10 pt-5 text-xs text-white/35 sm:flex-row">
          <p>© 2026 Freesm. All rights reserved.</p>
          <p>
            Made by <span className="text-white/70">Ujin</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
