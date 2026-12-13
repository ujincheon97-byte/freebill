import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery } from "convex/react";
import { Crown, Plus, Search, Trash2, Users } from "lucide-react";
import type { Id } from "../../convex/_generated/dataModel";
import { api } from "../../convex/_generated/api";
import { CustomerDialog } from "@/components/CustomerDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { errorMessage } from "@/lib/errors";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

type Customer = {
  _id: Id<"customers">;
  name: string;
  email: string;
  company: string;
  rateType: "hourly" | "fixed";
  rate: number;
  notes?: string;
  unbilledTotal: number;
};

export function Customers() {
  const [q, setQ] = useState("");
  const customers = useQuery(api.customers.list, { q });
  const me = useQuery(api.users.current);
  const isPro = me?.effectivePlan !== "free";
  const atFreeLimit = !isPro && (customers?.length ?? 0) >= 3;
  const remove = useMutation(api.customers.remove);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [error, setError] = useState<string | null>(null);

  const totalUnbilled = (customers ?? []).reduce(
    (sum, customer) => sum + customer.unbilledTotal,
    0,
  );

  async function handleDelete(customer: Customer) {
    const ok = window.confirm(
      `"${customer.name}" 고객과 작업 기록, 청구서를 모두 삭제할까요?`,
    );
    if (!ok) return;
    setError(null);
    try {
      await remove({ id: customer._id });
    } catch (cause) {
      setError(errorMessage(cause, "삭제하지 못했습니다."));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Clients
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold sm:text-3xl">고객</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            고객 {customers?.length ?? 0}명
            {!isPro && <span className="text-muted-foreground"> / 3명</span>}
            {" "}· 미청구 금액{" "}
            <span className="font-medium text-foreground">
              {formatCurrency(totalUnbilled)}
            </span>
          </p>
        </div>
        <Button
          className="rounded-lg"
          onClick={() => {
            setEditing(null);
            setDialogOpen(true);
          }}
        >
          <Plus className="size-4" />
          고객 추가
        </Button>
      </div>

      <div className="relative w-full max-w-sm">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="이름, 회사, 이메일로 검색"
          className="h-10 rounded-lg bg-white pl-9"
        />
      </div>

      {atFreeLimit && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-white px-4 py-3">
          <p className="flex items-center gap-2 text-sm">
            <Crown className="size-4 text-primary" />
            무료 플랜은 고객 3명까지입니다. 30일 체험을 시작하면 제한이 없어집니다.
          </p>
          <Button asChild size="sm" className="rounded-lg">
            <Link to="/upgrade">체험 시작</Link>
          </Button>
        </div>
      )}

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          <span>{error}</span>
                      {(error.includes("Pro") || error.includes("체험")) && (
              <Link to="/upgrade" className="font-medium underline">
                플랜 보기
              </Link>
            )}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-border bg-white">
        {customers === undefined ? (
          <p className="p-8 text-center text-sm text-muted-foreground">
            불러오는 중…
          </p>
        ) : customers.length === 0 ? (
          <div className="flex flex-col items-center gap-3 p-12 text-center">
            <div className="grid size-12 place-items-center rounded-full bg-muted">
              <Users className="size-6 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium">
                {q ? "검색 결과가 없습니다." : "아직 고객이 없습니다."}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {q
                  ? "다른 검색어를 입력하세요."
                  : "첫 고객을 추가하고 작업을 기록해 보세요."}
              </p>
            </div>
            {!q && (
              <Button
                variant="outline"
                onClick={() => {
                  setEditing(null);
                  setDialogOpen(true);
                }}
              >
                <Plus className="size-4" />
                첫 고객 추가
              </Button>
            )}
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>고객</TableHead>
                <TableHead>회사</TableHead>
                <TableHead>요율</TableHead>
                <TableHead className="text-right">미청구</TableHead>
                <TableHead className="w-24" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {customers.map((customer) => (
                <TableRow key={customer._id}>
                  <TableCell>
                    <Link
                      to={`/customers/${customer._id}`}
                      className="font-medium hover:underline"
                    >
                      {customer.name}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {customer.email || "이메일 없음"}
                    </p>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {customer.company || "-"}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {customer.rateType === "hourly"
                        ? `시간당 ${formatCurrency(customer.rate)}`
                        : `고정 ${formatCurrency(customer.rate)}`}
                    </Badge>
                  </TableCell>
                  <TableCell
                    className={cn(
                      "text-right font-medium",
                      customer.unbilledTotal === 0 && "text-muted-foreground",
                    )}
                  >
                    {formatCurrency(customer.unbilledTotal)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setEditing(customer);
                        setDialogOpen(true);
                      }}
                    >
                      수정
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-muted-foreground hover:text-red-600"
                      onClick={() => handleDelete(customer)}
                      aria-label={`${customer.name} 삭제`}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <CustomerDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        customer={editing}
      />
    </div>
  );
}
