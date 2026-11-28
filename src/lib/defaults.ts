import type { Person, Settings, Task } from "./types";

export const CATEGORIES = [
  "웨딩홀",
  "스튜디오",
  "드레스",
  "메이크업",
  "스냅·영상",
  "예물",
  "예복",
  "한복",
  "청첩장",
  "신혼여행",
  "혼수",
  "기타"
];

export const PERIODS = [
  "12~10개월 전",
  "9~7개월 전",
  "6~4개월 전",
  "3~2개월 전",
  "1개월 전",
  "1~2주 전",
  "결혼식 이후",
  "기타"
];

export const DEFAULT_SETTINGS: Settings = {
  id: 1,
  groom_name: "신랑",
  bride_name: "신부",
  wedding_date: null,
  wedding_time: "",
  venue: "",
  budget_total: 0,
  tasks_seeded: false
};

const DEFAULT_TASKS: [period: string, title: string, assignee: Person][] = [
  ["12~10개월 전", "결혼 예산 정하기", "함께"],
  ["12~10개월 전", "예식 날짜와 지역 정하기", "함께"],
  ["12~10개월 전", "웨딩홀 투어하고 계약하기", "함께"],
  ["12~10개월 전", "양가 상견례", "함께"],
  ["9~7개월 전", "스드메 업체 비교하고 계약하기", "함께"],
  ["9~7개월 전", "본식 스냅·영상 업체 계약하기", "함께"],
  ["9~7개월 전", "신혼여행지 정하고 예약하기", "함께"],
  ["9~7개월 전", "예물·예복 알아보기", "함께"],
  ["6~4개월 전", "드레스 투어", "신부"],
  ["6~4개월 전", "웨딩 촬영", "함께"],
  ["6~4개월 전", "신혼집 알아보기", "함께"],
  ["6~4개월 전", "혼수 리스트 만들기", "함께"],
  ["6~4개월 전", "한복 맞추기", "함께"],
  ["3~2개월 전", "청첩장 제작", "함께"],
  ["3~2개월 전", "하객 명단 정리", "함께"],
  ["3~2개월 전", "본식 드레스 고르기", "신부"],
  ["3~2개월 전", "예물·예복 구매", "함께"],
  ["3~2개월 전", "사회자·축가 섭외", "함께"],
  ["1개월 전", "청첩장 전달하기", "함께"],
  ["1개월 전", "웨딩홀 식순·보증 인원 확정", "함께"],
  ["1개월 전", "부케 주문", "신부"],
  ["1~2주 전", "업체 잔금 정리", "함께"],
  ["1~2주 전", "본식 당일 준비물 챙기기", "함께"],
  ["1~2주 전", "신혼여행 짐 싸기", "함께"],
  ["결혼식 이후", "혼인신고", "함께"],
  ["결혼식 이후", "감사 인사 전하기", "함께"]
];

export function newId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  // randomUUID가 없는 오래된 사파리용
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export const nowISO = () => new Date().toISOString();

export function buildDefaultTasks(): Task[] {
  const created = nowISO();
  // 고정 id를 써서 두 기기가 동시에 처음 열어도 기본 할 일이 두 번 생기지 않게 합니다.
  return DEFAULT_TASKS.map(([period, title, assignee], i) => ({
    id: `00000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`,
    title,
    period,
    due_date: null,
    assignee,
    done: false,
    memo: "",
    sort: i,
    created_at: created
  }));
}
