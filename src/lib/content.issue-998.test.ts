import { describe, expect, it } from "vitest";
import { type TaskOf } from "./grading";
import { conceptMap, unitMap } from "./content";

// Issue #998: 用語「売上原価」「期末商品」の例が、単元「売れ残りと売上原価」の課題の数字と答えをそのまま使っていた。
// #846でステップ1の図を「売上原価 ?」にし、#845でステップ4の向きを学習者に決めさせたのに、用語を1回開くだけで写せた
const unit = unitMap.get("merchandise/cost-of-goods-sold")!;
const cogs = conceptMap.get("cost_of_goods_sold")!;
const ending = conceptMap.get("ending_inventory")!;

describe("用語「売上原価」の例", () => {
  it("ステップ2のcalcの答えと、単元の3つの数字を使わない", () => {
    const task = unit.steps[1].task as TaskOf<"calc">;
    expect(task.answer).toBe(125000);
    expect(cogs.example).not.toContain("125,000");
    for (const n of ["15,000", "132,000", "22,000"]) expect(cogs.example).not.toContain(n);
  });

  it("式のとおりの計算例を、金額つきで示す", () => {
    expect(cogs.example).toMatch(/期首/);
    expect(cogs.example).toMatch(/売れ残/);
    expect(cogs.example).toMatch(/売上原価は[\d,]+円/);
  });
});

describe("用語「期末商品」の例", () => {
  it("ステップ4のpostの正解の金額と、仕訳の向きを書かない", () => {
    const task = unit.steps[3].task as TaskOf<"post">;
    expect(task.answer.debit[0]).toEqual({ account: "merchandise_inventory", amount: 22000 });
    expect(ending.example).not.toContain("22,000");
    expect(ending.example).not.toContain("左に繰越商品");
    expect(ending.example).not.toContain("右に仕入");
  });

  it("仕入から取り出して繰越商品にすることは、金額つきで示す", () => {
    expect(ending.example).toMatch(/仕入/);
    expect(ending.example).toMatch(/繰越商品/);
    expect(ending.example).toMatch(/[\d,]+円/);
  });
});
