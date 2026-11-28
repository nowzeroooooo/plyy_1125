import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS, buildDefaultTasks } from "./defaults";
import { budgetSummary, buildTimeline, categoryBreakdown } from "./summary";
import type { Payment, Vendor } from "./types";

const t = "2026-11-01T00:00:00.000Z";
const vendor = (id: string, category: string, status: Vendor["status"], total: number): Vendor => ({
  id, category, name: id, status, total_amount: total, contact: "", memo: "", created_at: t
});
const pay = (id: string, vendor_id: string | null, amount: number, paid: boolean, due: string | null = null, category = "기타"): Payment => ({
  id, vendor_id, category, title: id, amount, due_date: due, paid, payer: "함께", memo: "", created_at: t
});

const vendors = [vendor("hall", "웨딩홀", "계약완료", 18_000_000), vendor("dress", "드레스", "상담중", 3_000_000)];
const payments = [
  pay("hall-1", "hall", 3_000_000, true, "2026-11-02"),
  pay("hall-2", "hall", 15_000_000, false, "2027-09-05"),
  pay("ring", null, 1_200_000, false, null, "예물")
];

describe("budgetSummary", () => {
  it("계약 금액, 기타 지출, 납부, 남은 금액을 계산한다", () => {
    const s = budgetSummary({ ...DEFAULT_SETTINGS, budget_total: 35_000_000 }, vendors, payments);
    expect(s.contracted).toBe(18_000_000); // 상담 중 업체는 빼고
    expect(s.extra).toBe(1_200_000);
    expect(s.planned).toBe(19_200_000);
    expect(s.paid).toBe(3_000_000);
    expect(s.remaining).toBe(16_200_000);
    expect(s.budgetLeft).toBe(15_800_000);
  });
});

describe("categoryBreakdown", () => {
  it("분류별 예정 금액과 납부 금액을 나눈다", () => {
    expect(categoryBreakdown(vendors, payments)).toEqual([
      { category: "웨딩홀", planned: 18_000_000, paid: 3_000_000 },
      { category: "예물", planned: 1_200_000, paid: 0 }
    ]);
  });
});

describe("buildTimeline", () => {
  it("미납 결제와 일정만 날짜순으로 합친다", () => {
    const items = buildTimeline(
      {
        vendors,
        payments,
        events: [{ id: "e1", title: "드레스 투어", date: "2026-12-06", time: "14:00", location: "", memo: "", created_at: t }],
        tasks: []
      },
      String
    );
    expect(items.map((i) => i.key)).toEqual(["e-e1", "p-hall-2"]);
    expect(items[1].title).toBe("hall hall-2");
  });
});

describe("buildDefaultTasks", () => {
  it("항상 같은 id를 만들어 중복 생성을 막는다", () => {
    const a = buildDefaultTasks().map((x) => x.id);
    const b = buildDefaultTasks().map((x) => x.id);
    expect(a).toEqual(b);
    expect(new Set(a).size).toBe(a.length);
    expect(a[0]).toMatch(/^[0-9a-f-]{36}$/);
  });
});
