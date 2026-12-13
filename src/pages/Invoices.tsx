import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "convex/react";
import { Download, FileText, Lock, Search } from "lucide-react";
import { api } from "../../convex/_generated/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  STATUS_BADGE,
  STATUS_LABEL,
  daysLeft,
  formatCurrency,
  formatDate,
} from "@/lib/format";
import { cn } from "@/lib/utils";

type Filter = "all" | "draft" | "pending" | "overdue" | "paid";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "draft", label: "초안" },
  { value: "pending", label: "발송 대기" },
  { value: "overdue", label: "연체" },
  { value: "paid", label: "결제됨" },
];

export function Invoices() {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const all = useQuery(api.invoices.list, {});
  const me = useQuery(api.users.current);
  const navigate = useNavigate();
  const isMax = me?.effectivePlan === "max";

  function exportCsv() {
    if (!isMax) {
      navigate("/upgrade");
      return;
    }
    const rows = all ?? [];
    const header = ["번호", "고객", "회사", "발행일", "마감일", "상태", "금액"];
    const body = rows.map((invoice) => [
      invoice.number,
      invoice.customerName,
      invoice.customerCompany,
      invoice.issueDate,
      invoice.dueDate,
      STATUS_LABEL[invoice.effectiveStatus],
      String(invoice.total),
    ]);
    const csv = [header, ...body]
      .map((cells) =>
        cells.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","),
      )
      .join("\n");
    const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `freebill-invoices-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const term = query.trim().toLowerCase();
  const invoices = (all ?? []).filter((invoice) => {
    const byStatus = filter === "all" || invoice.effectiveStatus === filter;
    const byTerm =
      !term ||
      [invoice.number, invoice.customerName, invoice.customerCompany].some(
        (field) => field.toLowerCase().includes(term),
      );
    return byStatus && byTerm;
  });

  const outstanding = (all ?? [])
    .filter(
      (i) =>
        i.effectiveStatus === "pending" || i.effectiveStatus === "overdue",
    )
    .reduce((sum, i) => sum + i.total, 0);
  const overdue = (all ?? [])
    .filter((i) => i.effectiveStatus === "overdue")
    .reduce((sum, i) => sum + i.total, 0);
  const paid = (all ?? [])
    .filter((i) => i.effectiveStatus === "paid")
    .reduce((sum, i) => sum + i.total, 0);

  return (
    <div className="space-y-7">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Billing
        </p>
        <h1 className="mt-1.5 text-2xl font-semibold sm:text-3xl">청구서</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          마감일이 지난 미결제 청구서는 자동으로 연체로 표시됩니다.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Summary label="미수금" value={formatCurrency(outstanding)} />
        <Summary
          label="연체 금액"
          value={formatCurrency(overdue)}
          tone={overdue > 0 ? "danger" : "normal"}
          hint={overdue > 0 ? "빨리 연락하세요" : "연체 없음"}
        />
        <Summary label="결제 완료" value={formatCurrency(paid)} tone="success" />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1 rounded-full border border-border bg-white p-1">
          {FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-sm transition-colors",
                filter === item.value
                  ? "bg-[#0B1220] font-medium text-white"
                  : "text-muted-foreground hover:bg-muted",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex w-full flex-col gap-2 sm:max-w-md sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="번호, 고객, 회사로 검색"
              className="h-10 rounded-lg bg-white pl-9"
            />
          </div>
          <Button
            variant="outline"
            className="h-10 shrink-0 rounded-lg bg-white"
            onClick={exportCsv}
            title={isMax ? "모든 청구서를 CSV로 내려받기" : "Max 기능"}
          >
            {isMax ? <Download className="size-4" /> : <Lock className="size-4" />}
            CSV
            {!isMax && (
              <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-800">
                MAX
              </span>
            )}
          </Button>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-white">
        {all === undefined ? (
          <p className="p-10 text-center text-sm text-muted-foreground">
            불러오는 중…
          </p>
        ) : invoices.length === 0 ? (
          <div className="flex flex-col items-center gap-3 p-12 text-center">
            <div className="grid size-12 place-items-center rounded-full bg-muted">
              <FileText className="size-6 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium">
                {term || filter !== "all"
                  ? "조건에 맞는 청구서가 없습니다."
                  : "아직 청구서가 없습니다."}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {term || filter !== "all"
                  ? "검색어나 상태를 바꿔 보세요."
                  : "고객 상세에서 미청구 작업을 선택해 만드세요."}
              </p>
            </div>
            {!term && filter === "all" && (
              <Button asChild variant="outline" className="rounded-lg">
                <Link to="/customers">고객 목록으로</Link>
              </Button>
            )}
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-[#FAFAF7] hover:bg-[#FAFAF7]">
                <TableHead className="pl-5">번호</TableHead>
                <TableHead>고객</TableHead>
                <TableHead>발행일</TableHead>
                <TableHead>마감일</TableHead>
                <TableHead className="text-right">금액</TableHead>
                <TableHead className="pr-5">상태</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map((invoice) => {
                const left = daysLeft(invoice.dueDate);
                return (
                  <TableRow key={invoice._id}>
                    <TableCell className="pl-5">
                      <Link
                        to={`/invoices/${invoice._id}`}
                        className="font-medium hover:underline"
                      >
                        {invoice.number}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <p>{invoice.customerName}</p>
                      <p className="text-xs text-muted-foreground">
                        {invoice.customerCompany}
                      </p>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {formatDate(invoice.issueDate)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <span
                        className={cn(
                          invoice.effectiveStatus === "overdue"
                            ? "font-medium text-red-600"
                            : "text-muted-foreground",
                        )}
                      >
                        {formatDate(invoice.dueDate)}
                      </span>
                      {invoice.effectiveStatus === "overdue" ? (
                        <span className="ml-1.5 text-xs font-medium text-red-600">
                          {Math.abs(left)}일 지남
                        </span>
                      ) : invoice.effectiveStatus === "pending" ? (
                        <span className="ml-1.5 text-xs text-amber-700">
                          {left === 0 ? "오늘 마감" : `D-${left}`}
                        </span>
                      ) : null}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-right font-medium">
                      {formatCurrency(invoice.total)}
                    </TableCell>
                    <TableCell className="pr-5">
                      <Badge variant={STATUS_BADGE[invoice.effectiveStatus]}>
                        {STATUS_LABEL[invoice.effectiveStatus]}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}

function Summary({
  label,
  value,
  hint,
  tone = "normal",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "normal" | "danger" | "success";
}) {
  return (
    <div className="rounded-2xl border border-border bg-white p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p
        className={cn(
          "mt-2 text-2xl font-semibold tracking-tight",
          tone === "danger" && "text-red-600",
          tone === "success" && "text-emerald-700",
        )}
      >
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
