import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  useSignInWithUsernamePassword,
  useSignUpWithUsernamePassword,
} from "@convex-dev/auth/methods/username-password/react";
import { DEFAULT_MIN_PASSWORD_LENGTH } from "@convex-dev/auth/methods/username-password";
import { ArrowLeft, Check, Eye, EyeOff, Loader2, Wallet } from "lucide-react";
import { api } from "../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type Mode = "signIn" | "signUp";

export function Login({ initialMode }: { initialMode: Mode }) {
  const navigate = useNavigate();
  const mode = initialMode;
  const isSignUp = mode === "signUp";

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
    <div className="grid min-h-screen bg-[#FAFAF7] lg:grid-cols-[1.05fr_0.95fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#0B1220] p-10 text-white lg:flex xl:p-14">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_50%_at_10%_0%,rgba(215,242,122,0.14),transparent_55%)]" />

        <Link to="/" className="relative flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-[#D7F27A] text-sm font-black text-[#0B1220]">
            F
          </span>
          <span className="text-lg font-semibold tracking-tight">Freebill</span>
          <span className="rounded-full border border-white/15 px-2 py-0.5 text-[10px] text-white/60">
            by Freesm
          </span>
        </Link>

        <div className="relative">
          <h1 className="max-w-md text-balance text-4xl font-semibold leading-[1.15] xl:text-5xl">
            일한 만큼,
            <br />
            <span className="text-[#D7F27A]">한 번에</span> 청구하세요.
          </h1>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/60">
            미청구 작업을 모아 청구서를 만들고, 마감일이 지나면 연체로
            표시합니다.
          </p>

          <div className="mt-8 max-w-sm rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur">
            <div className="flex items-center justify-between text-xs text-white/50">
              <span>INV-2026-0001</span>
              <span className="rounded-full bg-amber-400/15 px-2 py-0.5 font-medium text-amber-300">
                연체
              </span>
            </div>
            <p className="mt-3 text-2xl font-semibold">275,000원</p>
            <p className="mt-1 text-xs text-white/45">
              스튜디오 봄 · 마감일 2026. 12. 01.
            </p>
            <div className="mt-4 space-y-2 border-t border-white/10 pt-3 text-xs text-white/55">
              <div className="flex justify-between">
                <span>랜딩 페이지 디자인</span>
                <span>175,000원</span>
              </div>
              <div className="flex justify-between">
                <span>개발 리뷰 미팅</span>
                <span>100,000원</span>
              </div>
            </div>
          </div>

          <ul className="mt-7 space-y-2 text-sm text-white/60">
            {["미청구 자동 집계", "마감일 +14일 자동 설정", "연체 자동 표시"].map(
              (item) => (
                <li key={item} className="flex items-center gap-2">
                  <Check className="size-4 text-[#D7F27A]" />
                  {item}
                </li>
              ),
            )}
          </ul>
        </div>

        <p className="relative text-xs text-white/40">
          © 2026 Freesm · Made by Ujin
        </p>
      </aside>

      <main className="flex min-h-screen flex-col justify-center px-5 py-10 sm:px-10">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Link to="/" className="flex items-center gap-2">
              <span className="grid size-9 place-items-center rounded-xl bg-primary text-sm font-black text-primary-foreground">
                F
              </span>
              <span className="font-semibold">Freebill</span>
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
            <div className="flex items-center gap-2 text-xs font-medium text-primary">
              <Wallet className="size-3.5" />
              {isSignUp ? "무료 계정" : "다시 오신 걸 환영해요"}
            </div>
            <h2 className="mt-3 text-2xl font-semibold">
              {isSignUp ? "계정 만들기" : "로그인"}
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
                    minLength={
                      isSignUp ? DEFAULT_MIN_PASSWORD_LENGTH : undefined
                    }
                    required
                    disabled={pending}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label={
                      showPassword ? "비밀번호 숨기기" : "비밀번호 보기"
                    }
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
                className={cn("h-11 w-full rounded-lg text-sm")}
                disabled={pending}
              >
                {pending && <Loader2 className="size-4 animate-spin" />}
                {isSignUp ? "계정 만들기" : "로그인"}
              </Button>
            </form>

            <p className="mt-5 text-center text-sm text-muted-foreground">
              {isSignUp ? "이미 계정이 있나요?" : "처음이신가요?"}{" "}
              <Link
                to={isSignUp ? "/login" : "/signup"}
                className="font-medium text-primary hover:underline"
              >
                {isSignUp ? "로그인" : "무료로 시작하기"}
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
