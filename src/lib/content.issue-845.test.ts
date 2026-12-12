import { describe, expect, it } from "vitest";
import { type TaskOf, gradePost } from "./grading";
import { accountMap, unitMap } from "./content";

// Issue #845: 決算の2本の仕訳の左右を学習者が一度も自分で決めなかった。
// ステップ3の本文が「左に仕入、右に繰越商品です」と答えを先に書き、ステップ4の2本目は予想で仕訳が用意されていた
const unit = unitMap.get("merchandise/cost-of-goods-sold")!;
const entry = (debit: [string, number], credit: [string, number]) => ({
  debit: [{ account: debit[0], amount: debit[1] }],
  credit: [{ account: credit[0], amount: credit[1] }],
});

describe("ステップ3: 期首の商品を仕入へ", () => {
  it("本文は向きの答えを書かず、要素の動きで止める", () => {
    const text = unit.steps[2].narrative;
    expect(text).not.toContain("左に仕入、右に繰越商品");
    expect(text).toContain("資産が減る");
    expect(text).toContain("費用が増える");
  });
});

describe("ステップ4: 売れ残りを取り出す", () => {
  const task = unit.steps[3].task as TaskOf<"post">;

  it("予想ではなく、学習者が自分で記帳する課題になっている", () => {
    expect(task.type).toBe("post");
    expect(unit.steps[3].narrative).not.toContain("左に繰越商品");
    expect(unit.steps[3].narrative).not.toContain("予想");
  });

  it("繰越商品 / 仕入 22,000が正解", () => {
    expect(gradePost(task, entry(["merchandise_inventory", 22000], ["purchases", 22000]), accountMap).correct).toBe(true);
  });

  it("貸借逆(仕入 / 繰越商品)は、期首の商品を入れる向きなので足し引きの取り違えが付く", () => {
    const r = gradePost(task, entry(["purchases", 22000], ["merchandise_inventory", 22000]), accountMap);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("inventory_add_subtract_confused");
    expect(r.feedback).toContain("期首の商品を仕入に入れるときの向き");
  });

  it("期首の商品の金額15,000で取り出すと、足し引きの取り違えが付く", () => {
    const r = gradePost(task, entry(["merchandise_inventory", 15000], ["purchases", 15000]), accountMap);
    expect(r.misconception).toBe("inventory_add_subtract_confused");
    expect(r.feedback).toContain("売れ残り22,000");
  });

  it.each([
    ["右に売上", ["merchandise_inventory", 22000], ["sales", 22000], "売ったわけではありません"],
    ["右に現金", ["merchandise_inventory", 22000], ["cash", 22000], "右に現金は書きません"],
    ["左に現金", ["cash", 22000], ["purchases", 22000], "左に現金は書きません"],
    ["右に買掛金", ["merchandise_inventory", 22000], ["accounts_payable", 22000], "買掛金は増えません"],
    ["左に買掛金", ["accounts_payable", 22000], ["purchases", 22000], "買掛金は減りません"],
  ] as [string, [string, number], [string, number], string][])("%sは、振替を売買と思う誤解が付く", (_name, debit, credit, word) => {
    const r = gradePost(task, entry(debit, credit), accountMap);
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("inventory_transfer_as_transaction");
    expect(r.feedback).toContain(word);
  });

  it("すべての誤答パターンに、misconceptionかno_misconceptionが付いている(unbalancedを除く)", () => {
    for (const p of task.wrong_patterns) {
      if ("unbalanced" in p.match && p.match.unbalanced) continue;
      expect(Boolean(p.misconception || p.no_misconception), JSON.stringify(p.match)).toBe(true);
    }
  });
});
