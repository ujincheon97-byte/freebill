import { useEffect, useState } from "react";
import { useMutation } from "convex/react";
import type { Id } from "../../convex/_generated/dataModel";
import { api } from "../../convex/_generated/api";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { errorMessage } from "@/lib/errors";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea";

export type CustomerFormValues = {
  name: string;
  email: string;
  company: string;
  rateType: "hourly" | "fixed";
  rate: number;
  notes?: string;
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer?: (CustomerFormValues & { _id: Id<"customers"> }) | null;
  onSaved?: (id: Id<"customers">) => void;
};

const EMPTY: CustomerFormValues = {
  name: "",
  email: "",
  company: "",
  rateType: "hourly",
  rate: 0,
  notes: "",
};

export function CustomerDialog({ open, onOpenChange, customer, onSaved }: Props) {
  const create = useMutation(api.customers.create);
  const update = useMutation(api.customers.update);
  const [values, setValues] = useState<CustomerFormValues>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!open) return;
    setValues(
      customer
        ? {
            name: customer.name,
            email: customer.email,
            company: customer.company,
            rateType: customer.rateType,
            rate: customer.rate,
            notes: customer.notes ?? "",
          }
        : EMPTY,
    );
    setError(null);
  }, [open, customer]);

  const isEdit = Boolean(customer?._id);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      const payload = {
        name: values.name,
        email: values.email,
        company: values.company,
        rateType: values.rateType,
        rate: Number.isFinite(values.rate) ? values.rate : 0,
        notes: values.notes,
      };
      let id: Id<"customers">;
      if (customer?._id) {
        await update({ id: customer._id, ...payload });
        id = customer._id;
      } else {
        id = await create(payload);
      }
      onOpenChange(false);
      onSaved?.(id);
    } catch (cause) {
      setError(errorMessage(cause, "저장하지 못했습니다."));
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? "고객 편집" : "고객 추가"}</DialogTitle>
          <DialogDescription>
            이름과 요율을 입력하면 작업 기록과 청구서에 사용됩니다.
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="customer-name">이름 *</Label>
              <Input
                id="customer-name"
                value={values.name}
                onChange={(e) => setValues({ ...values, name: e.target.value })}
                placeholder="김민지"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="customer-company">회사</Label>
              <Input
                id="customer-company"
                value={values.company}
                onChange={(e) =>
                  setValues({ ...values, company: e.target.value })
                }
                placeholder="스튜디오 봄"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="customer-email">이메일</Label>
            <Input
              id="customer-email"
              type="email"
              value={values.email}
              onChange={(e) => setValues({ ...values, email: e.target.value })}
              placeholder="client@example.com"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>요율 유형</Label>
              <Select
                value={values.rateType}
                onValueChange={(value) =>
                  setValues({ ...values, rateType: value as "hourly" | "fixed" })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="hourly">시간당 요율</SelectItem>
                  <SelectItem value="fixed">고정 요율</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="customer-rate">
                {values.rateType === "hourly" ? "시간당 요율(원)" : "기본 고정 금액(원)"}
              </Label>
              <Input
                id="customer-rate"
                type="number"
                min={0}
                step={1000}
                value={values.rate}
                onChange={(e) =>
                  setValues({ ...values, rate: Number(e.target.value) })
                }
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="customer-notes">메모</Label>
            <Textarea
              id="customer-notes"
              value={values.notes ?? ""}
              onChange={(e) => setValues({ ...values, notes: e.target.value })}
              placeholder="결제 조건, 담당자 연락처 등"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              취소
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "저장 중…" : isEdit ? "변경 저장" : "고객 추가"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
