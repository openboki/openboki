import { describe, expect, it } from "vitest";
import { homeStartTarget, type HomeStartUnit } from "./home-start";
import type { Progress } from "./progress";

// Issue #1017: 前提を飛ばして途中の単元を終えると、トップが前提に触れずに次の単元を勧めていた
const units: Record<string, HomeStartUnit> = {
  "basics/five": { title: "5要素", kind: "lesson", nextId: "cash/over", requires: [] },
  "cash/over": { title: "過不足", kind: "lesson", nextId: "cash/checking", requires: ["basics/five"] },
  "cash/checking": { title: "当座", kind: "lesson", nextId: "cash/petty", requires: ["cash/over"] },
  "cash/petty": { title: "小口", kind: "lesson", requires: ["cash/checking", "basics/five"] },
  "tutorial/first-entry": { title: "チュートリアル", kind: "lesson", requires: [] },
};

const done = (updatedAt: string) => ({ status: "completed" as const, step: 1, updatedAt });

describe("トップの最初の導線と未完了の前提", () => {
  it("前提を飛ばして終えた単元の次を勧めるとき、前提の前提までたどって未完了の単元を添える", () => {
    const progress: Progress["units"] = { "cash/over": done("2026-12-15T11:00:00Z") };
    expect(homeStartTarget(units, progress, "done")).toEqual({
      label: "次の単元へ",
      unitId: "cash/checking",
      missing: ["basics/five"],
    });
  });

  it("前提の鎖が未完了なら、学び始める位置の単元だけを添える", () => {
    const progress: Progress["units"] = { "cash/checking": done("2026-12-15T11:00:00Z") };
    expect(homeStartTarget(units, progress, "done")).toEqual({
      label: "次の単元へ",
      unitId: "cash/petty",
      missing: ["basics/five"],
    });
  });

  it("前提を順に済ませていれば添えない", () => {
    const progress: Progress["units"] = {
      "basics/five": done("2026-12-15T10:00:00Z"),
      "cash/over": done("2026-12-15T11:00:00Z"),
    };
    expect(homeStartTarget(units, progress, "done")).toEqual({ label: "次の単元へ", unitId: "cash/checking" });
  });
});
