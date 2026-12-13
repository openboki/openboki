import { describe, expect, it } from "vitest";
import { accountMap, unitMap } from "./content";
import { gradePost, type TaskOf } from "./grading";

// Issue #892: 手付金の仕訳で借方を仮払金・立替金にする、予約額40,000を前払金にして差額を買掛金にする、
// 商品の届いた日に買掛金を売掛金と書くと、誤解の説明が無く汎用文だけが出ていた(商品以外の後払いと手付金 ステップ4・5)
const unit = unitMap.get("receivables-and-payables/other-receivables-and-payables")!;
const task = (index: number) => unit.steps[index].task as TaskOf<"post">;
const line = (account: string, amount: number) => ({ account, amount });

describe("手付金を払う(ステップ4)", () => {
  const deposit = task(3);

  it.each([
    ["仮払金", "suspense_payment"],
    ["立替金", "advances_paid"],
  ])("借方を%sにすると、先に払ったお金の科目の取り違えが付く", (_name, account) => {
    const result = gradePost(deposit, { debit: [line(account, 10000)], credit: [line("cash", 10000)] }, accountMap);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("prepaid_asset_accounts_confused");
    expect(result.feedback).toContain("あとの単元");
  });

  it("予約額40,000を前払金にして差額30,000を買掛金で埋めると、予約額を手付金にする誤解が付く", () => {
    const result = gradePost(deposit, { debit: [line("advance_payment", 40000)], credit: [line("cash", 10000), line("accounts_payable", 30000)] }, accountMap);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("order_amount_as_deposit");
    expect(result.feedback).toContain("買掛金");
  });

  it("前払金40,000 / 現金40,000には従来どおり予約額の誤解が付く", () => {
    const result = gradePost(deposit, { debit: [line("advance_payment", 40000)], credit: [line("cash", 40000)] }, accountMap);
    expect(result.misconception).toBe("order_amount_as_deposit");
  });
});

describe("商品が届く(ステップ5)", () => {
  const receipt = task(4);

  it("残額を売掛金にすると、売掛金と買掛金の取り違えが付く", () => {
    const result = gradePost(receipt, { debit: [line("purchases", 40000)], credit: [line("advance_payment", 10000), line("accounts_receivable", 30000)] }, accountMap);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("receivable_payable_confused");
    expect(result.feedback).toContain("買掛金");
  });

  it.each([
    ["仮払金", "suspense_payment"],
    ["立替金", "advances_paid"],
  ])("手付金を%sで消すと、先に払ったお金の科目の取り違えが付く", (_name, account) => {
    const result = gradePost(receipt, { debit: [line("purchases", 40000)], credit: [line(account, 10000), line("accounts_payable", 30000)] }, accountMap);
    expect(result.correct).toBe(false);
    expect(result.misconception).toBe("prepaid_asset_accounts_confused");
    expect(result.feedback).toContain("前払金");
  });
});
