export type EffectiveStatus = "draft" | "pending" | "paid" | "overdue";

export function formatCurrency(value: number) {
  return `${new Intl.NumberFormat("ko-KR").format(Math.round(value))}원`;
}

export function formatDate(day: string) {
  if (!day) return "-";
  const [year, month, date] = day.split("-");
  return `${year}. ${month}. ${date}.`;
}

export function todayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

export const STATUS_LABEL: Record<EffectiveStatus, string> = {
  draft: "초안",
  pending: "발송 대기 · 미결제",
  paid: "결제됨",
  overdue: "연체",
};

export const STATUS_BADGE: Record<
  EffectiveStatus,
  "secondary" | "info" | "success" | "danger"
> = {
  draft: "secondary",
  pending: "info",
  paid: "success",
  overdue: "danger",
};

export function daysLeft(day: string) {
  const today = todayISO();
  const diff = Math.round(
    (new Date(`${day}T00:00:00`).getTime() -
      new Date(`${today}T00:00:00`).getTime()) /
      86_400_000,
  );
  return diff;
}

export function buildEmailText(input: {
  customerName: string;
  company: string;
  number: string;
  issueDate: string;
  dueDate: string;
  total: number;
  sender?: string | null;
  itemsSummary?: string;
}) {
  const sender = input.sender ? `\n${input.sender} 드림` : "";
  return `안녕하세요, ${input.customerName}님.

${input.company}에서 진행한 작업에 대한 청구서를 보내드립니다.

· 청구서 번호: ${input.number}
· 발행일: ${formatDate(input.issueDate)}
· 결제 마감일: ${formatDate(input.dueDate)}
· 청구 금액: ${formatCurrency(input.total)}

아래 내용을 확인하신 뒤 마감일까지 입금 부탁드립니다.
세금계산서나 계좌 정보가 필요하시면 이 메일로 회신 주세요.

${input.itemsSummary ? `${input.itemsSummary}\n\n` : ""}감사합니다.${sender}`;
}
