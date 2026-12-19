import { describe, expect, it } from "vitest";
import { homeStartTarget, type HomeStartUnit } from "./home-start";

// Issue #656: 唯一の単元を未完了に戻すと、進捗から外れてトップが「チュートリアルを始める」に戻っていた
const units: Record<string, HomeStartUnit> = {
  "basics/a": { title: "A", kind: "lesson", nextId: "basics/b" },
  "basics/b": { title: "B", kind: "lesson" },
  "tutorial/first-entry": { title: "チュートリアル", kind: "lesson" },
};

describe("未完了に戻した単元だけが記録の学習者", () => {
  it("チュートリアルではなく、戻した単元を出す", () => {
    expect(homeStartTarget(units, {}, "done", ["basics/b"])).toEqual({ label: "続きから", unitId: "basics/b" });
  });

  it("記録がチュートリアルだけなら、これまでどおりチュートリアルを勧める", () => {
    expect(homeStartTarget(units, {}, "pending", ["tutorial/first-entry"])).toBeNull();
  });
});
