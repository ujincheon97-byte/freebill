import { useState } from "react";
import {
  useSignInWithUsernamePassword,
  useSignUpWithUsernamePassword,
} from "@convex-dev/auth/methods/username-password/react";
import { DEFAULT_MIN_PASSWORD_LENGTH } from "@convex-dev/auth/methods/username-password";
import { CheckCircle2, Loader2, Wallet } from "lucide-react";
import { api } from "../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Mode = "signIn" | "signUp";

export function Login() {
  const [mode, setMode] = useState<Mode>("signIn");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const signIn = useSignInWithUsernamePassword(api.auth);
  const signUp = useSignUpWithUsernamePassword(api.auth);

  const pending = signIn.pending || signUp.pending;
  const isSignUp = mode === "signUp";

  function switchMode(next: Mode) {
    setMode(next);
    setError(null);
    setNotice(null);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (isSignUp) {
      if (password !== passwordConfirm) {
        setError("비밀번호가 서로 다릅니다.");
        return;
      }
      const result = await signUp.signUp({ username, password });
      if (result.status === "complete") {
        return;
      }
      setError(userMessage(result.userError));
      return;
    }

    const result = await signIn.signIn({ username, password });
    if (result.status === "complete") {
      return;
    }
    setError(userMessage(result.userError));
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-primary p-12 text-primary-foreground lg:flex">
        <div className="flex items-center gap-2">
          <div className="grid size-9 place-items-center rounded-lg bg-white/15">
            <Wallet className="size-5" />
          </div>
          <span className="text-lg font-semibold">Freebill</span>
        </div>
        <div className="relative z-10 max-w-md">
          <h1 className="text-4xl font-semibold leading-tight">
            일한 만큼,
            <br />
            한 번에 청구하세요.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-primary-foreground/80">
            고객과 작업 시간을 기록하면 미청구 항목을 모아 청구서 초안을
            만듭니다. 마감일이 지난 청구서는 자동으로 연체로 표시됩니다.
          </p>
          <ul className="mt-8 space-y-2 text-sm text-primary-foreground/90">
            {[
              "미청구 작업 자동 집계",
              "클릭 한 번으로 청구서 생성",
              "연체 자동 표시와 이메일 문구",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <CheckCircle2 className="size-4" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-primary-foreground/60">
          프리랜서와 1인 기업을 위한 경량 청구 도구
        </p>
        <div className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-16 size-96 rounded-full bg-black/10 blur-2xl" />
      </div>

      <div className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <div className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground">
              <Wallet className="size-5" />
            </div>
            <span className="text-lg font-semibold">Freebill</span>
          </div>

          <Card>
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold">
                {isSignUp ? "계정 만들기" : "로그인"}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {isSignUp
                  ? "아이디와 비밀번호만 있으면 시작할 수 있습니다."
                  : "아이디와 비밀번호를 입력하세요."}
              </p>

              <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
                <div className="space-y-2">
                  <Label htmlFor="username">아이디</Label>
                  <Input
                    id="username"
                    name="username"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="예: minji"
                    required
                    disabled={pending}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">비밀번호</Label>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete={isSignUp ? "new-password" : "current-password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={isSignUp ? DEFAULT_MIN_PASSWORD_LENGTH : undefined}
                    required
                    disabled={pending}
                  />
                </div>
                {isSignUp && (
                  <div className="space-y-2">
                    <Label htmlFor="password-confirm">비밀번호 확인</Label>
                    <Input
                      id="password-confirm"
                      name="password-confirm"
                      type="password"
                      autoComplete="new-password"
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
                    className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700"
                  >
                    {error}
                  </p>
                )}
                {notice && (
                  <p className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                    {notice}
                  </p>
                )}

                <Button type="submit" className="w-full" disabled={pending}>
                  {pending && <Loader2 className="size-4 animate-spin" />}
                  {isSignUp ? "계정 만들기" : "로그인"}
                </Button>
              </form>

              <div className="mt-5 text-center text-sm text-muted-foreground">
                {isSignUp ? "이미 계정이 있나요?" : "처음이신가요?"}{" "}
                <button
                  type="button"
                  className="font-medium text-primary hover:underline"
                  onClick={() => switchMode(isSignUp ? "signIn" : "signUp")}
                >
                  {isSignUp ? "로그인" : "계정 만들기"}
                </button>
              </div>
            </CardContent>
          </Card>

          <p className="mt-8 text-center text-xs text-muted-foreground">
            © 2026 Freesm · Made by Ujin
          </p>
        </div>
      </div>
    </div>
  );
}

function userMessage(userError: { error: string; minimumLength?: number; maximumLength?: number; retryAfterMs?: number }) {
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
