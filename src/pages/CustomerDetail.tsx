import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery } from "convex/react";
import {
  ArrowLeft,
  FilePlus2,
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import type { Id } from "../../convex/_generated/dataModel";
import { api } from "../../convex/_generated/api";
import { CustomerDialog } from "@/components/CustomerDialog";
import { errorMessage } from "@/lib/errors";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  formatCurrency,
  formatDate,
  todayISO,
} from "@/lib/format";

type CustomerId = Id<"customers">;

export function CustomerDetail() {
  const params = useParams<{ id: string }>();
  const customerId = params.id as CustomerId;
  const navigate = useNavigate();

  const customer = useQuery(api.customers.get, { id: customerId });
  const workItems = useQuery(api.workItems.listByCustomer, {
    customerId,
  });
  const invoices = useQuery(api.invoices.listByCustomer, { customerId });

  const createInvoice = useMutation(api.invoices.createFromWorkItems);
  const removeCustomer = useMutation(api.customers.remove);
  const removeWorkItem = useMutation(api.workItems.remove);

  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [editOpen, setEditOpen] = useState(false);
  const [itemOpen, setItemOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const unbilled = useMemo(
    () => (workItems ?? []).filter((item) => item.invoiceId === undefined),
    [workItems],
  );

  const selectedItems = unbilled.filter((item) => selected.has(item._id));
  const selectedTotal = selectedItems.reduce((sum, item) => sum + item.amount, 0);
  const allSelected = unbilled.length > 0 && selectedItems.length === unbilled.length;
  const someSelected = selectedItems.length > 0 && !allSelected;

  const outstanding = (invoices ?? [])
    .filter((invoice) => invoice.effectiveStatus === "pending" || invoice.effectiveStatus === "overdue")
    .reduce((sum, invoice) => sum + invoice.total, 0);

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    setSelected(allSelected ? new Set() : new Set(unbilled.map((item) => item._id)));
  }

  async function handleCreateInvoice() {
    if (selectedItems.length === 0) return;
    setError(null);
    setCreating(true);
    try {
      const invoiceId = await createInvoice({
        customerId,
        workItemIds: selectedItems.map((item) => item._id),
      });
      setSelected(new Set());
      navigate(`/invoices/${invoiceId}`);
    } catch (cause) {
      setError(errorMessage(cause, "청구서를 만들지 못했습니다."));
    } finally {
      setCreating(false);
    }
  }

  async function handleDeleteCustomer() {
    if (!customer) return;
    const ok = window.confirm(
      `"${customer.name}" 고객과 관련 작업 기록, 청구서를 모두 삭제할까요?`,
    );
    if (!ok) return;
    await removeCustomer({ id: customerId });
    navigate("/customers");
  }

  async function handleDeleteItem(id: Id<"workItems">) {
    if (!window.confirm("이 작업 항목을 삭제할까요?")) return;
    setError(null);
    try {
      await removeWorkItem({ id });
      setSelected((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    } catch (cause) {
      setError(errorMessage(cause, "삭제하지 못했습니다."));
    }
  }

  if (customer === undefined) {
    return <p className="text-sm text-muted-foreground">불러오는 중…</p>;
  }

  if (customer === null) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          고객을 찾을 수 없습니다.
        </p>
        <Button asChild variant="outline">
          <Link to="/customers">
            <ArrowLeft className="size-4" />
            고객 목록
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <Link
          to="/customers"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          고객 목록
        </Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              Client
            </p>
            <h1 className="mt-1.5 text-2xl font-semibold sm:text-3xl">
              {customer.name}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {customer.company || "회사 없음"} · {customer.email || "이메일 없음"}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge variant="outline">
                {customer.rateType === "hourly"
                  ? `시간당 ${formatCurrency(customer.rate)}`
                  : `고정 ${formatCurrency(customer.rate)}`}
              </Badge>
              {customer.notes && (
                <Badge variant="secondary">{customer.notes}</Badge>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setEditOpen(true)}>
              <Pencil className="size-4" />
              편집
            </Button>
            <Button
              variant="outline"
              className="text-red-600 hover:text-red-700"
              onClick={handleDeleteCustomer}
            >
              <Trash2 className="size-4" />
              삭제
            </Button>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat
          label="미청구 작업"
          value={formatCurrency(
            unbilled.reduce((sum, item) => sum + item.amount, 0),
          )}
          hint={`${unbilled.length}건`}
        />
        <Stat
          label="미수금 (발송 후)"
          value={formatCurrency(outstanding)}
          hint="미결제 · 연체 포함"
        />
        <Stat
          label="전체 청구서"
          value={`${invoices?.length ?? 0}건`}
          hint={
            invoices && invoices.some((i) => i.effectiveStatus === "overdue")
              ? "연체 있음"
              : "연체 없음"
          }
        />
      </div>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">작업 기록</h2>
            <p className="text-sm text-muted-foreground">
              미청구 항목을 선택하면 한 번에 청구서를 만들 수 있습니다.
            </p>
          </div>
          <Button variant="outline" onClick={() => setItemOpen(true)}>
            <Plus className="size-4" />
            작업 추가
          </Button>
        </div>

        <div className="overflow-hidden rounded-2xl border border-border bg-white">
          {workItems === undefined ? (
            <p className="p-8 text-center text-sm text-muted-foreground">
              불러오는 중…
            </p>
          ) : workItems.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-medium">작업 기록이 없습니다.</p>
              <p className="mt-1 text-sm text-muted-foreground">
                작업을 추가하면 시간 또는 금액이 요율에 맞춰 계산됩니다.
              </p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10">
                      <Checkbox
                        checked={
                          allSelected ? true : someSelected ? "indeterminate" : false
                        }
                        onCheckedChange={toggleAll}
                        disabled={unbilled.length === 0}
                        aria-label="미청구 항목 전체 선택"
                      />
                    </TableHead>
                    <TableHead className="w-28">날짜</TableHead>
                    <TableHead>설명</TableHead>
                    <TableHead className="w-20 text-right">시간</TableHead>
                    <TableHead className="w-32 text-right">금액</TableHead>
                    <TableHead className="w-32">청구 상태</TableHead>
                    <TableHead className="w-10" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {workItems.map((item) => {
                    const billed = item.invoiceId !== undefined;
                    return (
                      <TableRow key={item._id} className={billed ? "opacity-70" : ""}>
                        <TableCell>
                          {billed ? (
                            <span className="text-xs text-muted-foreground">-</span>
                          ) : (
                            <Checkbox
                              checked={selected.has(item._id)}
                              onCheckedChange={() => toggle(item._id)}
                              aria-label={`${item.description} 선택`}
                            />
                          )}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-muted-foreground">
                          {formatDate(item.date)}
                        </TableCell>
                        <TableCell>{item.description}</TableCell>
                        <TableCell className="text-right text-muted-foreground">
                          {item.hours !== undefined ? `${item.hours}h` : "-"}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatCurrency(item.amount)}
                        </TableCell>
                        <TableCell>
                          {billed ? (
                            <Badge variant="success">청구됨</Badge>
                          ) : (
                            <Badge variant="warning">미청구</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          {!billed && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-muted-foreground hover:text-red-600"
                              onClick={() => handleDeleteItem(item._id)}
                              aria-label="작업 삭제"
                            >
                              <Trash2 className="size-4" />
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3">
                <p className="text-sm text-muted-foreground">
                  {selectedItems.length > 0 ? (
                    <>
                      <span className="font-medium text-foreground">
                        {selectedItems.length}건
                      </span>{" "}
                      선택 · 합계{" "}
                      <span className="font-medium text-foreground">
                        {formatCurrency(selectedTotal)}
                      </span>
                    </>
                  ) : (
                    "청구서로 만들 작업 항목을 선택하세요."
                  )}
                </p>
                <Button
                  onClick={handleCreateInvoice}
                  disabled={selectedItems.length === 0 || creating}
                >
                  {creating ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <FilePlus2 className="size-4" />
                  )}
                  청구서 생성
                </Button>
              </div>
            </>
          )}
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">청구서</h2>
          <Button asChild variant="ghost" size="sm">
            <Link to="/invoices">전체 보기</Link>
          </Button>
        </div>
        <div className="overflow-hidden rounded-2xl border border-border bg-white">
          {invoices === undefined ? (
            <p className="p-6 text-center text-sm text-muted-foreground">
              불러오는 중…
            </p>
          ) : invoices.length === 0 ? (
            <p className="p-6 text-center text-sm text-muted-foreground">
              아직 청구서가 없습니다.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>번호</TableHead>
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
                    <TableCell className="text-muted-foreground">
                      {formatDate(invoice.issueDate)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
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
      </section>

      <CustomerDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        customer={customer}
      />
      <WorkItemDialog
        open={itemOpen}
        onOpenChange={setItemOpen}
        customerId={customerId}
        rateType={customer.rateType}
        rate={customer.rate}
      />
    </div>
  );
}

function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-white p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-xl font-semibold">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function WorkItemDialog({
  open,
  onOpenChange,
  customerId,
  rateType,
  rate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customerId: CustomerId;
  rateType: "hourly" | "fixed";
  rate: number;
}) {
  const add = useMutation(api.workItems.add);
  const [date, setDate] = useState(todayISO());
  const [description, setDescription] = useState("");
  const [hours, setHours] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const preview =
    rateType === "hourly"
      ? Math.round((Number(hours) || 0) * rate)
      : Number(amount) || 0;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      await add({
        customerId,
        date,
        description,
        hours: rateType === "hourly" ? Number(hours) : undefined,
        amount: rateType === "fixed" ? Number(amount) : undefined,
      });
      onOpenChange(false);
      setDescription("");
      setHours("");
      setAmount("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "저장하지 못했습니다.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>작업 추가</DialogTitle>
          <DialogDescription>
            {rateType === "hourly"
              ? `시간을 입력하면 시간당 ${formatCurrency(rate)}로 자동 계산됩니다.`
              : "이 작업의 고정 금액을 입력하세요."}
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="work-date">날짜</Label>
              <Input
                id="work-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="work-hours">
                {rateType === "hourly" ? "소요 시간(h)" : "금액(원)"}
              </Label>
              <Input
                id="work-hours"
                type="number"
                min={0}
                step={rateType === "hourly" ? 0.25 : 1000}
                value={rateType === "hourly" ? hours : amount}
                onChange={(e) =>
                  rateType === "hourly"
                    ? setHours(e.target.value)
                    : setAmount(e.target.value)
                }
                placeholder={rateType === "hourly" ? "3.5" : "500000"}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="work-description">설명</Label>
            <Textarea
              id="work-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="랜딩 페이지 디자인 시안 작업"
              required
            />
          </div>
          <div className="flex items-center justify-between rounded-md bg-muted px-3 py-2 text-sm">
            <span className="text-muted-foreground">계산된 금액</span>
            <span className="font-semibold">{formatCurrency(preview)}</span>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              취소
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "저장 중…" : "작업 추가"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
