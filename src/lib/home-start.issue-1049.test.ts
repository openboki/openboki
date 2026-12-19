import { describe, expect, it } from "vitest";
import { homeStartTarget, type HomeStartUnit } from "./home-start";
import type { Progress } from "./progress";
import { FIRST_UNIT_AFTER_TUTORIAL } from "./tutorial-store";

// Issue #1049: ツアーを12/12の「閉じる」で抜けると、進捗がstartedのチュートリアルだけの新しいゲストに
// トップが「続きから: はじめての記帳」を出し、最終カードが案内した最初の単元を勧めなかった
const units: Record<string, HomeStartUnit> = {
  "tutorial/first-entry": { title: "はじめての記帳", kind: "lesson" },
  [FIRST_UNIT_AFTER_TUTORIAL]: { title: "5つの要素と仕訳", kind: "lesson" },
};

const progress: Progress["units"] = {
  "tutorial/first-entry": { status: "started", step: 1, updatedAt: "2026-12-15T21:23:00Z" },
};

describe("ツアーを済ませ、進捗がチュートリアルだけのときのトップの最初の導線", () => {
  it("チュートリアルの続きでなく、最初の単元を勧める", () => {
    expect(homeStartTarget(units, progress, "done")).toEqual({ label: "次の単元へ", unitId: FIRST_UNIT_AFTER_TUTORIAL });
  });

  it("ツアーをスキップしただけなら、チュートリアルの続きを勧める", () => {
    expect(homeStartTarget(units, progress, "skipped")).toEqual({ label: "続きから", unitId: "tutorial/first-entry" });
  });
});
