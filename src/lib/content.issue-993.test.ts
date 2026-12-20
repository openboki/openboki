import { describe, expect, it } from "vitest";
import { type TaskOf } from "./grading";
import { unitMap } from "./content";

// Issue #993: 固定資産の売却 ステップ3(post)の本文が、売却の仕訳の4行を側と金額つきで書いていて、
// 記帳の課題が本文の写しになっていた。単元で2つ目以降の記帳は、本文に何が増えて何が減るかまでを書き、
// 左右と金額はヒントへ移す(#845と同じ方針)
const unit = unitMap.get("depreciation/sale-of-fixed-assets")!;
const step = unit.steps[2];
const task = step.task as TaskOf<"post">;

describe("固定資産の売却 ステップ3の本文", () => {
  it("記帳の課題で、正解は左3行・右1行の仕訳", () => {
    expect(task.type).toBe("post");
    expect(task.answer.debit).toHaveLength(3);
    expect(task.answer.credit).toEqual([{ account: "vehicle", amount: 1200000 }]);
  });

  it("仕訳の行を側と金額つきで書かない", () => {
    for (const leak of [
      "左が3行、右が1行",
      "現金850,000は左",
      "右に1,200,000",
      "左に300,000",
      "費用]]として左に書きます",
      "右に書いて消す",
      "左に書いて消す",
    ]) {
      expect(step.narrative).not.toContain(leak);
    }
  });

  it("何を消し、差を何として記録するかの原理は書く", () => {
    expect(step.narrative).toMatch(/取得原価|車両運搬具1,200,000/);
    expect(step.narrative).toMatch(/累計額/);
    expect(step.narrative).toMatch(/反対の側|反対側/);
    expect(step.narrative).toContain("固定資産売却損");
  });

  it("左右と金額はヒントに残す", () => {
    expect(task.hint).toContain("右に車両運搬具1,200,000");
    expect(task.hint).toContain("固定資産売却損50,000");
  });
});
