import { describe, expect, it } from "vitest";
import { unitMap } from "./content";
import { gradePost } from "./grading";

// Issue #987: 手付金を払う(ステップ4)と商品が届く(ステップ5)で、既存の誤解で説明できる誤答に誤解が付かず汎用文だけが出ていた
const postTask = (prefix: string) => {
  const t = unitMap
    .get("receivables-and-payables/other-receivables-and-payables")!
    .steps.map((s) => s.task)
    .find((t) => t.type === "post" && t.transaction.startsWith(prefix));
  if (t?.type !== "post") throw new Error(`${prefix}のpostが見つからない`);
  return t;
};

describe("商品以外の後払いと手付金", () => {
  const deposit = () => postTask("問屋にコーヒー豆(商品)40,000円分を予約し");
  const receipt = () => postTask("予約していたコーヒー豆(商品)40,000円分を受け取った");

  it("ステップ4: 前払金10,000 / 普通預金10,000は、現金と普通預金の取り違えと説明する", () => {
    const result = gradePost(deposit(), { debit: [{ account: "advance_payment", amount: 10000 }], credit: [{ account: "bank_deposit", amount: 10000 }] });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("deposit_is_cash");
    expect(result.feedback).toContain("現金");
  });

  it("ステップ4: 前払金10,000 / 前受金10,000は、前払金と前受金の取り違えと説明する", () => {
    const result = gradePost(deposit(), { debit: [{ account: "advance_payment", amount: 10000 }], credit: [{ account: "advance_received", amount: 10000 }] });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("advance_payment_received_confused");
    expect(result.feedback).toContain("現金");
  });

  it("ステップ4: 現金10,000 / 前受金10,000は、これまでどおり向きと科目の2つを指摘する", () => {
    const result = gradePost(deposit(), { debit: [{ account: "cash", amount: 10000 }], credit: [{ account: "advance_received", amount: 10000 }] });
    expect(result.misconception).toBe("advance_payment_received_confused");
    expect(result.feedback).toContain("向きと科目の2つが違います");
  });

  it("ステップ5: 仕入40,000 / 前払金40,000は、予約額を手付金にする誤解と説明する", () => {
    const result = gradePost(receipt(), { debit: [{ account: "purchases", amount: 40000 }], credit: [{ account: "advance_payment", amount: 40000 }] });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("order_amount_as_deposit");
    expect(result.feedback).toContain("10,000");
  });

  it("ステップ5: 仕入40,000 / 前払金10,000・借入金30,000は、後で払う代金も借入金の誤解と説明する", () => {
    const result = gradePost(receipt(), {
      debit: [{ account: "purchases", amount: 40000 }],
      credit: [
        { account: "advance_payment", amount: 10000 },
        { account: "loans_payable", amount: 30000 },
      ],
    });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("payable_as_loan");
    expect(result.feedback).toContain("買掛金");
  });

  it("ステップ5: 前払金10,000・買掛金30,000 / 仕入40,000(貸借逆)は、ステップ2・4と同じくお金が出ていく側を左に書く誤解と説明する", () => {
    const result = gradePost(receipt(), {
      debit: [
        { account: "advance_payment", amount: 10000 },
        { account: "accounts_payable", amount: 30000 },
      ],
      credit: [{ account: "purchases", amount: 40000 }],
    });
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("outflow_on_debit");
  });

  it("ステップ5: 仕入40,000 / 買掛金40,000は、これまでどおり前払金の消し忘れを返す", () => {
    const result = gradePost(receipt(), { debit: [{ account: "purchases", amount: 40000 }], credit: [{ account: "accounts_payable", amount: 40000 }] });
    expect(result.misconception).toBe("advance_not_cleared_on_receipt");
  });
});
