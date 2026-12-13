import { Link } from "react-router-dom";
import {
  ArrowRight,
  BellRing,
  Check,
  FileText,
  Sparkles,
  UsersRound,
} from "lucide-react";

const CHECKS = ["카드 등록 없이 무료", "1분 만에 첫 청구서", "연체 자동 표시"];

export function Landing() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-[#0B1220] text-white">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[620px] bg-[radial-gradient(60%_60%_at_20%_0%,rgba(215,242,122,0.16),transparent_60%)]" />

      <header className="relative mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-[#D7F27A] text-sm font-black text-[#0B1220]">
            F
          </span>
          <span className="text-lg font-semibold tracking-tight">Freebill</span>
          <span className="hidden rounded-full border border-white/15 px-2 py-0.5 text-[10px] text-white/60 sm:inline">
            by Freesm
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm text-white/65 md:flex">
          <a href="#features" className="transition-colors hover:text-white">
            기능
          </a>
          <a href="#how" className="transition-colors hover:text-white">
            사용법
          </a>
          <a href="#why" className="transition-colors hover:text-white">
            왜 필요할까
          </a>
        </nav>

        <div className="flex items-center gap-2">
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
      </header>

      <section className="relative mx-auto grid max-w-6xl gap-14 px-5 pb-20 pt-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:pb-28 lg:pt-16">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-white/70">
            <Sparkles className="size-3.5 text-[#D7F27A]" />
            프리랜서를 위한 청구 도구
          </p>
          <h1 className="mt-5 text-balance text-4xl font-semibold leading-[1.12] sm:text-6xl">
            일한 만큼,
            <br />
            <span className="text-[#D7F27A]">잊지 말고</span> 청구하세요.
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-white/65">
            고객과 작업 시간을 기록하면 미청구 항목을 모아 청구서를 만듭니다.
            마감일이 지난 청구서는 자동으로 연체로 표시됩니다.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 rounded-xl bg-[#D7F27A] px-5 py-3 text-sm font-semibold text-[#0B1220] transition-transform hover:-translate-y-0.5"
            >
              무료로 시작하기
              <ArrowRight className="size-4" />
            </Link>
            <a
              href="#features"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-5 py-3 text-sm text-white/80 transition-colors hover:bg-white/5"
            >
              기능 살펴보기
            </a>
          </div>

          <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/60">
            {CHECKS.map((check) => (
              <li key={check} className="flex items-center gap-1.5">
                <Check className="size-4 text-[#D7F27A]" />
                {check}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative">
          <div className="absolute -inset-6 rounded-[2rem] bg-[#D7F27A]/10 blur-2xl" />
          <div className="relative rounded-2xl border border-white/10 bg-white p-5 text-foreground shadow-2xl shadow-black/40">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  미청구 작업
                </p>
                <p className="mt-1 text-2xl font-semibold tracking-tight">
                  275,000원
                </p>
              </div>
              <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                2건 대기
              </span>
            </div>

            <div className="mt-4 space-y-2 rounded-xl bg-[#FAFAF7] p-3 text-sm">
              {[
                ["랜딩 페이지 디자인", "3.5시간", "175,000원"],
                ["개발 리뷰 미팅", "2시간", "100,000원"],
              ].map(([title, hours, amount]) => (
                <div key={title} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{title}</p>
                    <p className="text-xs text-muted-foreground">
                      김민지 · 스튜디오 봄 · {hours}
                    </p>
                  </div>
                  <span className="font-medium">{amount}</span>
                </div>
              ))}
            </div>

            <div className="mt-3 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
              <BellRing className="size-4" />
              INV-2026-0001 마감일이 3일 지났습니다
            </div>

            <button className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground">
              <FileText className="size-4" />
              청구서 초안 만들기
            </button>
          </div>

        </div>
      </section>

      <section id="features" className="relative bg-[#FAFAF7] px-5 py-20 text-foreground">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Features
          </p>
          <h2 className="mt-3 max-w-xl text-balance text-3xl font-semibold sm:text-4xl">
            청구서를 보내는 일을
            <br />
            세 번의 클릭으로 줄입니다.
          </h2>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              {
                icon: UsersRound,
                number: "01",
                title: "미청구 작업 자동 집계",
                body: "고객별로 쌓인 작업을 모아 보여줍니다. 체크만 하면 합계가 계산됩니다.",
              },
              {
                icon: FileText,
                number: "02",
                title: "청구서 초안 자동 생성",
                body: "고유 번호, 발행일, 마감일까지 자동으로 채웁니다. 마감일은 기본 14일 뒤입니다.",
              },
              {
                icon: BellRing,
                number: "03",
                title: "연체 자동 표시",
                body: "마감일이 지난 미결제 청구서는 연체로 바뀝니다. 놓칠 일이 없습니다.",
              },
            ].map((feature) => (
              <div
                key={feature.number}
                className="group rounded-2xl border border-border bg-white p-6 transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-black/5"
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-10 place-items-center rounded-xl bg-accent text-primary">
                    <feature.icon className="size-5" />
                  </span>
                  <span className="text-xs font-semibold text-muted-foreground/60">
                    {feature.number}
                  </span>
                </div>
                <h3 className="mt-5 font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {feature.body}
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
              엑셀처럼 직접 계산하지 않습니다. 요율과 시간만 넣으면 나머지는
              앱이 합니다.
            </p>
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

      <section id="why" className="bg-[#FAFAF7] px-5 py-20 text-foreground">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-3xl bg-[#0B1220] px-8 py-12 text-white sm:px-12">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <h2 className="text-balance text-3xl font-semibold sm:text-4xl">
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

      <footer className="border-t border-white/10 px-5 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 text-xs text-white/50 sm:flex-row">
          <p className="flex items-center gap-2">
            <span className="grid size-5 place-items-center rounded-md bg-[#D7F27A] text-[10px] font-bold text-[#0B1220]">
              F
            </span>
            <span className="font-semibold text-white/80">Freesm</span>
            <span className="text-white/20">|</span>
            © 2026 Freesm. All rights reserved.
          </p>
          <p>
            Made by <span className="text-white/80">Ujin</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
