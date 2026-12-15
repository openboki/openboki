import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePost } from "./grading";

// Issue #1009: 返品と運賃で現金の行を普通預金と書くと、どのステップにもbank_depositのパターンが無く、汎用文だけが出ていた。
// 運賃を現金で払うステップ2・4は「現金と普通預金の取り違え」、掛けの返品でお金が動かないステップ3・5は現金の誤答と同じ誤解で説明する
const postTask = (prefix: string) => {
  const t = unitMap
    .get("merchandise/returns-and-costs")!
    .steps.map((s) => s.task)
    .find((t) => t.type === "post" && t.transaction.startsWith(prefix));
  if (t?.type !== "post") throw new Error(`${prefix}のpostが見つからない`);
  return t;
};

describe("返品と運賃", () => {
  it("ステップ2: 仕入52,000 / 買掛金50,000・普通預金2,000は、現金と普通預金の取り違えと説明する", () => {
    const task = postTask("問屋からコーヒー豆");
    const result = gradePost(task, {
      debit: [{ account: "purchases", amount: 52000 }],
      credit: [
        { account: "accounts_payable", amount: 50000 },
        { account: "bank_deposit", amount: 2000 },
      ],
    });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("deposit_is_cash");
    expect(result.feedback).toContain("現金");
  });

  it("ステップ3: 普通預金10,000 / 仕入10,000は、現金と同じく掛けで買っても現金が減る誤解と説明する", () => {
    const task = postTask("掛けで仕入れたコーヒー豆");
    const result = gradePost(task, { debit: [{ account: "bank_deposit", amount: 10000 }], credit: [{ account: "purchases", amount: 10000 }] });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("credit_purchase_paid_in_cash");
    expect(result.feedback).toContain("買掛金");
  });

  it("ステップ4: 売掛金30,000・発送費1,500 / 売上30,000・普通預金1,500は、現金と普通預金の取り違えと説明する", () => {
    const task = postTask("焼き菓子(商品)30,000円分を掛けで売り");
    const result = gradePost(task, {
      debit: [
        { account: "accounts_receivable", amount: 30000 },
        { account: "shipping_expense", amount: 1500 },
      ],
      credit: [
        { account: "sales", amount: 30000 },
        { account: "bank_deposit", amount: 1500 },
      ],
    });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("deposit_is_cash");
    expect(result.feedback).toContain("現金");
  });

  it("ステップ5: 売上5,000 / 普通預金5,000は、現金と同じく売掛金は現金の誤解と説明する", () => {
    const task = postTask("掛けで売った焼き菓子");
    const result = gradePost(task, { debit: [{ account: "sales", amount: 5000 }], credit: [{ account: "bank_deposit", amount: 5000 }] });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("receivable_is_cash");
    expect(result.feedback).toContain("売掛金");
  });

  it("ステップ4: 売掛金30,000 / 売上30,000は、これまでどおり運賃の書き漏れとして誤解を付けない", () => {
    const task = postTask("焼き菓子(商品)30,000円分を掛けで売り");
    const result = gradePost(task, { debit: [{ account: "accounts_receivable", amount: 30000 }], credit: [{ account: "sales", amount: 30000 }] });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBeUndefined();
    expect(result.feedback).toContain("発送費1,500");
  });
});
