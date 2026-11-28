import { describe, expect, it } from "vitest";
import { daysBetween, ddayLabel, formatDateLong, formatDateShort, formatTime, formatWon } from "./format";

describe("formatWon", () => {
  it("만 원 단위로 보여 준다", () => {
    expect(formatWon(0)).toBe("0원");
    expect(formatWon(5000)).toBe("5,000원");
    expect(formatWon(11_200_000)).toBe("1,120만 원");
    expect(formatWon(11_205_000)).toBe("1,120만 5,000원");
    expect(formatWon(-1_500_000)).toBe("-150만 원");
  });
});

describe("D-day", () => {
  it("남은 날짜를 계산한다", () => {
    expect(daysBetween("2026-11-28", "2027-09-05")).toBe(281);
    expect(ddayLabel(281)).toBe("D-281");
    expect(ddayLabel(0)).toBe("D-DAY");
    expect(ddayLabel(-3)).toBe("D+3");
  });
  it("서머타임 등과 무관하게 하루 단위로 센다", () => {
    expect(daysBetween("2027-03-01", "2027-04-01")).toBe(31);
  });
});

describe("날짜와 시간", () => {
  it("한국어로 표시한다", () => {
    expect(formatDateLong("2027-09-05")).toBe("2027년 9월 5일 일요일");
    expect(formatDateShort("2026-12-06", "2026-11-28")).toBe("12.6 (일)");
    expect(formatDateShort("2027-09-05", "2026-11-28")).toBe("2027.9.5 (일)");
    expect(formatTime("14:30")).toBe("오후 2시 30분");
    expect(formatTime("12:00")).toBe("오후 12시");
    expect(formatTime("09:00")).toBe("오전 9시");
    expect(formatTime("")).toBe("");
  });
});
