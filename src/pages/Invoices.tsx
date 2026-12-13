import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "convex/react";
import { FileText } from "lucide-react";
import { api } from "../../convex/_generated/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  const all = useQuery(api.invoices.list, {});
  const invoices = (all ?? []).filter(
    (invoice) => filter === "all" || invoice.effectiveStatus === filter,
  );

  const outstanding = (all ?? [])
    .filter((i) => i.effectiveStatus === "pending" || i.effectiveStatus === "overdue")
    .reduce((sum, i) => sum + i.total, 0);
  const overdue = (all ?? [])
    .filter((i) => i.effectiveStatus === "overdue")
    .reduce((sum, i) => sum + i.total, 0);
  const paid = (all ?? [])
    .filter((i) => i.effectiveStatus === "paid")
    .reduce((sum, i) => sum + i.total, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">청구서</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          마감일이 지난 미결제 청구서는 자동으로 연체로 표시됩니다.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Summary label="미수금" value={formatCurrency(outstanding)} />
        <Summary
          label="연체 금액"
          value={formatCurrency(overdue)}
          tone={overdue > 0 ? "danger" : "normal"}
        />
        <Summary label="결제 완료" value={formatCurrency(paid)} />
      </div>

      <div className="flex flex-wrap gap-1">
        {FILTERS.map((item) => (
          <Button
            key={item.value}
            size="sm"
            variant={filter === item.value ? "default" : "ghost"}
            onClick={() => setFilter(item.value)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      <div className="rounded-xl border border-border bg-card">
        {all === undefined ? (
          <p className="p-8 text-center text-sm text-muted-foreground">
            불러오는 중…
          </p>
        ) : invoices.length === 0 ? (
          <div className="flex flex-col items-center gap-3 p-12 text-center">
            <div className="grid size-12 place-items-center rounded-full bg-muted">
              <FileText className="size-6 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium">청구서가 없습니다.</p>
              <p className="mt-1 text-sm text-muted-foreground">
                고객 상세 페이지에서 미청구 작업을 선택해 만드세요.
              </p>
            </div>
            <Button asChild variant="outline">
              <Link to="/customers">고객 목록으로</Link>
            </Button>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>번호</TableHead>
                <TableHead>고객</TableHead>
                <TableHead>발행일</TableHead>
                <TableHead>마감일</TableHead>
                <TableHead className="text-right">금액</TableHead>
                <TableHead>상태</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map((invoice) => (
                <TableRow key={invoice._id}>
                  <TableCell>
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
                  <TableCell className="text-muted-foreground">
                    {formatDate(invoice.issueDate)}
                  </TableCell>
                  <TableCell
                    className={cn(
                      invoice.effectiveStatus === "overdue"
                        ? "font-medium text-red-600"
                        : "text-muted-foreground",
                    )}
                  >
                    {formatDate(invoice.dueDate)}
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {formatCurrency(invoice.total)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={STATUS_BADGE[invoice.effectiveStatus]}>
                      {STATUS_LABEL[invoice.effectiveStatus]}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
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
  tone = "normal",
}: {
  label: string;
  value: string;
  tone?: "normal" | "danger";
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p
        className={cn(
          "mt-1 text-xl font-semibold",
          tone === "danger" && "text-red-600",
        )}
      >
        {value}
      </p>
    </div>
  );
}
