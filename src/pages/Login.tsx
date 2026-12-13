import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  useSignInWithUsernamePassword,
  useSignUpWithUsernamePassword,
} from "@convex-dev/auth/methods/username-password/react";
import { DEFAULT_MIN_PASSWORD_LENGTH } from "@convex-dev/auth/methods/username-password";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Crown,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { api } from "../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogoMark, Wordmark } from "@/components/Logo";
import { ProBadge } from "@/components/Pro";

type Mode = "signIn" | "signUp";

export function Login({ initialMode }: { initialMode: Mode }) {
  const navigate = useNavigate();
  const isSignUp = initialMode === "signUp";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signIn = useSignInWithUsernamePassword(api.auth);
  const signUp = useSignUpWithUsernamePassword(api.auth);
  const pending = signIn.pending || signUp.pending;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (isSignUp) {
      if (password !== passwordConfirm) {
        setError("비밀번호가 서로 다릅니다.");
        return;
      }
      const result = await signUp.signUp({ username, password });
      if (result.status === "complete") {
        navigate("/dashboard");
        return;
      }
      setError(userMessage(result.userError));
      return;
    }

    const result = await signIn.signIn({ username, password });
    if (result.status === "complete") {
      navigate("/dashboard");
      return;
    }
    setError(userMessage(result.userError));
  }

  return (
    <div className="min-h-screen bg-[#FAFAF7] lg:grid lg:grid-cols-[1.02fr_0.98fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#0B1220] p-10 text-white lg:flex xl:p-14">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_40%_at_10%_0%,rgba(215,242,122,0.18),transparent_55%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:52px_52px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />

        <Link to="/" className="relative">
          <Wordmark tone="light" />
        </Link>

        <div className="relative">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#D7F27A]/25 bg-[#D7F27A]/10 px-3 py-1 text-xs text-[#D7F27A]">
            <Sparkles className="size-3.5" />
            일한 만큼, 한 번에
          </p>
          <h1 className="mt-5 max-w-md text-balance text-4xl font-semibold leading-[1.12] xl:text-[52px]">
            청구서 작성,
            <br />
            <span className="text-[#D7F27A]">1분이면</span> 끝납니다.
          </h1>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/55">
            미청구 작업을 모아 청구서를 만들고, 마감일이 지나면 연체로
            표시합니다. 받을 돈을 놓치지 마세요.
          </p>

          <div className="mt-8 max-w-sm overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur">
            <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
              <span className="size-2 rounded-full bg-red-400/60" />
              <span className="size-2 rounded-full bg-amber-300/60" />
              <span className="size-2 rounded-full bg-[#D7F27A]/70" />
              <span className="ml-2 text-[10px] text-white/35">
                freebill.app / dashboard
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 p-4">
              {[
                ["미수금", "175,000", "text-white"],
                ["연체", "0", "text-[#D7F27A]"],
                ["미청구", "275,000", "text-white"],
              ].map(([label, value, tone]) => (
                <div key={label} className="rounded-xl bg-white/[0.06] p-2.5">
                  <p className="text-[10px] text-white/40">{label}</p>
                  <p className={`mt-1 text-xs font-semibold ${tone}`}>
                    {value}원
                  </p>
                </div>
              ))}
            </div>
            <div className="space-y-1.5 px-4 pb-4">
              {[
                ["INV-2026-0001", "연체", "text-amber-300 bg-amber-300/15"],
                ["INV-2026-0002", "결제됨", "text-[#D7F27A] bg-[#D7F27A]/15"],
              ].map(([number, status, tone]) => (
                <div
                  key={number}
                  className="flex items-center justify-between rounded-lg bg-white/[0.04] px-3 py-2 text-[11px]"
                >
                  <span className="text-white/70">{number}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] ${tone}`}>
                    {status}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between border-t border-white/10 px-4 py-3 text-[11px]">
              <span className="flex items-center gap-1.5 text-white/40">
                <Crown className="size-3.5 text-[#D7F27A]" />
                Pro 데모
              </span>
              <span className="text-white/60">매출 분석 · PDF</span>
            </div>
          </div>

          <ul className="mt-7 space-y-2 text-sm text-white/55">
            {[
              "고객 3명까지 무료",
              "마감일 +14일 자동 설정",
              "부가세·원천징수 계산기",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Check className="size-4 text-[#D7F27A]" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-center justify-between text-xs text-white/35">
          <p>© 2026 Freesm · Made by Ujin</p>
          <p className="flex items-center gap-1.5">
            <ShieldCheck className="size-3.5" />
            데모 결제
          </p>
        </div>
      </aside>

      <main className="flex min-h-screen flex-col justify-center px-5 py-10 sm:px-10">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Link to="/" aria-label="Freebill 홈">
              <Wordmark />
            </Link>
            <Link
              to="/"
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              홈으로
            </Link>
          </div>

          <Link
            to="/"
            className="mb-8 hidden items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground lg:inline-flex"
          >
            <ArrowLeft className="size-4" />
            홈으로
          </Link>

          <div className="rounded-2xl border border-border bg-white p-7 shadow-sm shadow-black/[0.03]">
            <div className="flex items-center justify-between">
              <div className="grid size-10 place-items-center rounded-xl bg-accent text-primary">
                <LogoMark className="size-10" tone="plain" />
              </div>
              {isSignUp ? <ProBadge /> : null}
            </div>

            <h2 className="mt-4 text-2xl font-semibold">
              {isSignUp ? "무료 계정 만들기" : "다시 오셨네요"}
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {isSignUp
                ? "아이디와 비밀번호만 있으면 됩니다."
                : "아이디와 비밀번호를 입력하세요."}
            </p>

            <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <Label htmlFor="username">아이디</Label>
                <Input
                  id="username"
                  name="username"
                  autoComplete="username"
                  className="h-11 rounded-lg bg-[#FAFAF7]"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="예: minji"
                  required
                  disabled={pending}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">비밀번호</Label>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={isSignUp ? "new-password" : "current-password"}
                    className="h-11 rounded-lg bg-[#FAFAF7] pr-11"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={isSignUp ? DEFAULT_MIN_PASSWORD_LENGTH : undefined}
                    required
                    disabled={pending}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label={showPassword ? "비밀번호 숨기기" : "비밀번호 보기"}
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>
              </div>

              {isSignUp && (
                <div className="space-y-2">
                  <Label htmlFor="password-confirm">비밀번호 확인</Label>
                  <Input
                    id="password-confirm"
                    name="password-confirm"
                    type="password"
                    autoComplete="new-password"
                    className="h-11 rounded-lg bg-[#FAFAF7]"
                    value={passwordConfirm}
                    onChange={(e) => setPasswordConfirm(e.target.value)}
                    required
                    disabled={pending}
                  />
                </div>
              )}

              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
                >
                  {error}
                </p>
              )}

              <Button
                type="submit"
                className="h-11 w-full rounded-lg text-sm"
                disabled={pending}
              >
                {pending && <Loader2 className="size-4 animate-spin" />}
                {isSignUp ? "계정 만들기" : "로그인"}
              </Button>
            </form>

            {isSignUp && (
              <p className="mt-3 flex items-center justify-center gap-1.5 rounded-lg bg-[#FAFAF7] px-3 py-2 text-[11px] text-muted-foreground">
                <Sparkles className="size-3.5 text-primary" />
                가입은 무료. Pro는 나중에 데모로 켤 수 있어요.
              </p>
            )}

            <p className="mt-5 text-center text-sm text-muted-foreground">
              {isSignUp ? "이미 계정이 있나요?" : "처음이신가요?"}{" "}
              <Link
                to={isSignUp ? "/login" : "/signup"}
                className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
              >
                {isSignUp ? "로그인" : "무료로 시작하기"}
                {!isSignUp && <ArrowRight className="size-3.5" />}
              </Link>
            </p>
          </div>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            © 2026 Freesm · Made by Ujin
          </p>
        </div>
      </main>
    </div>
  );
}

function userMessage(userError: {
  error: string;
  minimumLength?: number;
  maximumLength?: number;
  retryAfterMs?: number;
}) {
  switch (userError.error) {
    case "USERNAME_TAKEN":
      return "이미 사용 중인 아이디입니다.";
    case "USER_NOT_FOUND":
      return "해당 아이디의 계정이 없습니다.";
    case "INVALID_CREDENTIALS":
      return "아이디 또는 비밀번호가 올바르지 않습니다.";
    case "USERNAME_TOO_SHORT":
      return `아이디는 ${userError.minimumLength}자 이상이어야 합니다.`;
    case "USERNAME_TOO_LONG":
      return `아이디는 ${userError.maximumLength}자 이하여야 합니다.`;
    case "PASSWORD_TOO_SHORT":
      return `비밀번호는 ${userError.minimumLength}자 이상이어야 합니다.`;
    case "PASSWORD_TOO_LONG":
      return `비밀번호는 ${userError.maximumLength}자 이하여야 합니다.`;
    case "PASSWORD_TOO_COMMON":
      return "너무 흔한 비밀번호입니다. 다른 비밀번호를 사용하세요.";
    case "RATE_LIMITED":
      return `시도가 너무 많습니다. ${Math.ceil((userError.retryAfterMs ?? 0) / 1000)}초 후에 다시 시도하세요.`;
    default:
      return "문제가 발생했습니다. 다시 시도하세요.";
  }
}
