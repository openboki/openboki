import { describe, expect, it } from "vitest";
import { homeStartTarget, type HomeStartUnit } from "./home-start";
import type { Progress } from "./progress";

// Issue #695: ツアーを12/12の「閉じる」で抜けるとチュートリアルがstartedのまま残り、
// 別の単元を終えてもトップが「続きから: はじめての記帳」を出し続けた
const units: Record<string, HomeStartUnit> = {
  "cash/a": { title: "A", kind: "lesson", nextId: "cash/b" },
  "cash/b": { title: "B", kind: "lesson" },
  "tutorial/first-entry": { title: "チュートリアル", kind: "lesson" },
};

const tutorialStarted = { status: "started" as const, step: 1, updatedAt: "2026-12-08T21:40:00Z" };

describe("ツアーが済んだ後のトップの最初の導線", () => {
  it("startedのチュートリアルより、完了した単元の次を勧める", () => {
    const progress: Progress["units"] = {
      "tutorial/first-entry": tutorialStarted,
      "cash/a": { status: "completed", step: 7, updatedAt: "2026-12-08T21:30:00Z" },
    };
    expect(homeStartTarget(units, progress, "done")).toEqual({ label: "次の単元へ", unitId: "cash/b" });
  });

  it("ツアーをスキップして他の進捗が無ければ、チュートリアルの続きを勧める", () => {
    const progress: Progress["units"] = { "tutorial/first-entry": tutorialStarted };
    expect(homeStartTarget(units, progress, "skipped")).toEqual({ label: "続きから", unitId: "tutorial/first-entry" });
  });
});
