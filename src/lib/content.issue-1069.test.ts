import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePost } from "./grading";

function postTask(unitId: string, index: number) {
  const task = unitMap.get(unitId)!.steps[index].task;
  if (task?.type !== "post") throw new Error("postではない");
  return task;
}

// Issue #1069: ステップ4で前払金を正しく記帳しないと進めない単元なので、届いた豆を仕入30,000 / 買掛金30,000にした学習者の帳簿に
// 「手付金を払ったら仕入」の事実は無い。固有文だけにして、誤解IDを付けない
describe("商品以外の後払いと手付金 ステップ5(商品が届く)", () => {
  const task = postTask("receivables-and-payables/other-receivables-and-payables", 4);

  it("仕入30,000 / 買掛金30,000(前払金を消し忘れた)には誤解を付けず、全額40,000が仕入になる固有文を返す", () => {
    const r = gradePost(task, {
      debit: [{ account: "purchases", amount: 30000 }],
      credit: [{ account: "accounts_payable", amount: 30000 }],
    });
    expect(r.correct).toBe(false);
    expect(r.misconception).toBeUndefined();
    expect(r.feedback).toContain("仕入は豆の全額40,000です");
  });

  it("仕入40,000 / 買掛金40,000(前払金を消さず買掛金を全額にした)は、手付金を消さない誤解のまま", () => {
    const r = gradePost(task, {
      debit: [{ account: "purchases", amount: 40000 }],
      credit: [{ account: "accounts_payable", amount: 40000 }],
    });
    expect(r.correct).toBe(false);
    expect(r.misconception).toBe("advance_not_cleared_on_receipt");
  });
});
