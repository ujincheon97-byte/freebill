import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery } from "convex/react";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Lock,
  Printer,
  Send,
  Trash2,
  Undo2,
} from "lucide-react";
import type { Id } from "../../convex/_generated/dataModel";
import { api } from "../../convex/_generated/api";
import { Badge } from "@/components/ui/badge";
import { errorMessage } from "@/lib/errors";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import {
  STATUS_BADGE,
  STATUS_LABEL,
  buildEmailText,
  daysLeft,
  formatCurrency,
  formatDate,
} from "@/lib/format";
import { cn } from "@/lib/utils";

async function copyToClipboard(text: string) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to the legacy path.
    }
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "-1000px";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  document.body.removeChild(textarea);
  return ok;
}

export function InvoiceDetail() {
  const params = useParams<{ id: string }>();
  const invoiceId = params.id as Id<"invoices">;
  const navigate = useNavigate();

  const invoice = useQuery(api.invoices.get, { id: invoiceId });
  const me = useQuery(api.users.current);

  const markSent = useMutation(api.invoices.markSent);
  const markPaid = useMutation(api.invoices.markPaid);
  const markUnpaid = useMutation(api.invoices.markUnpaid);
  const remove = useMutation(api.invoices.remove);

  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [toast, setToast] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);
  const emailRef = useRef<HTMLTextAreaElement>(null);
  const isPro = me?.effectivePlan !== "free";

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  if (invoice === undefined) {
    return <p className="text-sm text-muted-foreground">불러오는 중…</p>;
  }
  if (invoice === null) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          청구서를 찾을 수 없습니다.
        </p>
        <Button asChild variant="outline">
          <Link to="/invoices">
            <ArrowLeft className="size-4" />
            청구서 목록
          </Link>
        </Button>
      </div>
    );
  }

  const status = invoice.effectiveStatus;
  const invoiceNumber = invoice.number;
  const remaining = daysLeft(invoice.dueDate);
  const itemsSummary = invoice.items
    .map(
      (item) =>
        `· ${formatDate(item.date)} — ${item.description}${
          item.hours !== undefined ? ` (${item.hours}시간)` : ""
        } · ${formatCurrency(item.amount)}`,
    )
    .join("\n");

  const emailText = buildEmailText({
    customerName: invoice.customer?.name ?? "고객",
    company: invoice.customer?.company || "작업",
    number: invoice.number,
    issueDate: invoice.issueDate,
    dueDate: invoice.dueDate,
    total: invoice.total,
    sender: me?.username ?? null,
    itemsSummary,
  });

  async function run(action: () => Promise<unknown>, fallback: string) {
    setError(null);
    setPending(true);
    try {
      await action();
    } catch (cause) {
      setError(errorMessage(cause, fallback));
    } finally {
      setPending(false);
    }
  }

  async function handleCopy() {
    const ok = await copyToClipboard(emailText);
    if (ok) {
      setCopied(true);
      setToast({
        kind: "success",
        text: "이메일 문구를 복사했습니다. 메일 앱에 붙여넣으세요.",
      });
      return;
    }
    emailRef.current?.focus();
    emailRef.current?.select();
    setToast({
      kind: "error",
      text: "자동 복사가 차단되었습니다. 선택된 문구를 Ctrl+C로 복사하세요.",
    });
  }

  function handlePrint() {
    if (!isPro) {
      navigate("/upgrade");
      return;
    }
    window.print();
  }

  async function handleDelete() {
    if (!window.confirm(`${invoiceNumber} 청구서를 삭제할까요? 작업 항목은 미청구로 돌아갑니다.`)) {
      return;
    }
    await remove({ id: invoiceId });
    navigate("/invoices");
  }

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <Link
          to="/invoices"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          청구서 목록
        </Link>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              Invoice
            </p>
            <h1 className="mt-1.5 text-2xl font-semibold sm:text-3xl">
              {invoice.number}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {invoice.customer?.company || invoice.customer?.name} ·{" "}
              {formatDate(invoice.issueDate)} 발행
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={STATUS_BADGE[status]} className="text-sm">
              {STATUS_LABEL[status]}
            </Badge>
            <Button
              variant="outline"
              size="sm"
              className="rounded-lg bg-white"
              onClick={handlePrint}
            >
              {isPro ? (
                <Printer className="size-4" />
              ) : (
                <Lock className="size-4" />
              )}
              인쇄 · PDF
            </Button>
          </div>
        </div>
      </div>

      {status === "overdue" && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          마감일이 {Math.abs(remaining)}일 지났습니다. 고객에게 결제를
          요청하세요.
        </div>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="print-card lg:col-span-2">
          <CardContent className="p-8">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
                  Invoice
                </p>
                <h2 className="mt-1 text-2xl font-semibold">청구서</h2>
              </div>
              <div className="text-right text-sm">
                <p className="font-medium">{invoice.number}</p>
                <p className="text-muted-foreground">
                  발행일 {formatDate(invoice.issueDate)}
                </p>
                <p className="text-muted-foreground">
                  마감일 {formatDate(invoice.dueDate)}
                </p>
              </div>
            </div>

            <div className="mt-8 grid gap-6 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  청구 대상
                </p>
                <p className="mt-2 font-medium">
                  {invoice.customer?.company || "-"}
                </p>
                <p>{invoice.customer?.name}</p>
                <p className="text-muted-foreground">
                  {invoice.customer?.email || "이메일 없음"}
                </p>
              </div>
              <div className="sm:text-right">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  발행인
                </p>
                <p className="mt-2 font-medium">{me?.username ?? "-"}</p>
                <p className="text-muted-foreground">Freebill</p>
              </div>
            </div>

            <div className="mt-8 rounded-lg border border-border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-28">날짜</TableHead>
                    <TableHead>내용</TableHead>
                    <TableHead className="w-16 text-right">시간</TableHead>
                    <TableHead className="w-32 text-right">금액</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoice.items.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell className="whitespace-nowrap text-muted-foreground">
                        {formatDate(item.date)}
                      </TableCell>
                      <TableCell>{item.description}</TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {item.hours !== undefined ? `${item.hours}h` : "-"}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(item.amount)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="mt-4 flex justify-end">
              <div className="w-full max-w-xs space-y-2 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>합계</span>
                  <span>{formatCurrency(invoice.total)}</span>
                </div>
                <div className="flex justify-between border-t border-border pt-2 text-base font-semibold">
                  <span>청구 금액</span>
                  <span>{formatCurrency(invoice.total)}</span>
                </div>
              </div>
            </div>

            <p className="mt-10 text-xs text-muted-foreground">
              결제 마감일은 {formatDate(invoice.dueDate)}입니다. 문의 사항은
              회신으로 알려 주세요.
            </p>
          </CardContent>
        </Card>

        <div className="space-y-6 print:hidden">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">상태 변경</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {status === "draft" && (
                <Button
                  className="w-full"
                  disabled={pending}
                  onClick={() =>
                    run(
                      () => markSent({ id: invoiceId }),
                      "상태를 바꾸지 못했습니다.",
                    )
                  }
                >
                  {pending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Send className="size-4" />
                  )}
                  발송 대기로 표시
                </Button>
              )}
              {(status === "pending" || status === "overdue") && (
                <Button
                  className="w-full"
                  disabled={pending}
                  onClick={() =>
                    run(
                      () => markPaid({ id: invoiceId }),
                      "상태를 바꾸지 못했습니다.",
                    )
                  }
                >
                  <CheckCircle2 className="size-4" />
                  결제됨으로 표시
                </Button>
              )}
              {status === "paid" && (
                <Button
                  variant="outline"
                  className="w-full"
                  disabled={pending}
                  onClick={() =>
                    run(
                      () => markUnpaid({ id: invoiceId }),
                      "상태를 바꾸지 못했습니다.",
                    )
                  }
                >
                  <Undo2 className="size-4" />
                  미결제로 되돌리기
                </Button>
              )}
              {status === "draft" && (
                <p className="text-xs text-muted-foreground">
                  초안 상태에서는 미수금에 포함되지 않습니다.
                </p>
              )}
              <Button
                variant="ghost"
                className="w-full text-red-600 hover:text-red-700"
                onClick={handleDelete}
              >
                <Trash2 className="size-4" />
                청구서 삭제
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">보낼 이메일 문구</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea
                ref={emailRef}
                readOnly
                value={emailText}
                className="h-64 resize-none bg-muted/40 font-mono text-xs leading-relaxed"
              />
              <Button className="w-full" onClick={handleCopy}>
                {copied ? (
                  <Check className="size-4" />
                ) : (
                  <Copy className="size-4" />
                )}
                {copied ? "복사됨" : "이메일 문구 복사"}
              </Button>
              <p className="text-xs text-muted-foreground">
                복사한 문구를 메일 앱에 붙여 넣어 고객에게 보내세요.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={cn(
            "fixed bottom-6 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-lg px-4 py-3 text-center text-sm shadow-lg",
            toast.kind === "success"
              ? "bg-foreground text-background"
              : "bg-red-600 text-white",
          )}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}
