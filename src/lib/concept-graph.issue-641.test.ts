import { describe, expect, it } from "vitest";
import { buildConceptLinks } from "./concept-graph";
import { conceptList } from "./content";

// Issue #641: 未収入金・未払金と前払金・前受金が資産・負債にしかつながらず、
// 説明文が対比している売掛金・買掛金や、振り替え先の仕入・売上が概念マップに出なかった
describe("Issue #641: 商品以外の後払いと手付金の概念のつながり", () => {
  const pairs = new Set(buildConceptLinks(conceptList).map((l) => [l.source, l.target].sort().join("|")));
  const linked = (a: string, b: string) => pairs.has([a, b].sort().join("|"));

  it("未収入金・未払金は売掛金・買掛金とつながる", () => {
    expect(linked("non_trade_receivable_payable", "accounts_receivable")).toBe(true);
    expect(linked("non_trade_receivable_payable", "accounts_payable")).toBe(true);
  });

  it("前払金・前受金は振り替え先の仕入れ・収益とつながる", () => {
    expect(linked("advance_payment_receipt", "purchase")).toBe(true);
    expect(linked("advance_payment_receipt", "revenue")).toBe(true);
  });

  it("用語集は片側の原稿しか見ないので、売掛金・買掛金の側にも未収入金・未払金を書く", () => {
    const byId = new Map(conceptList.map((c) => [c.id, c]));
    expect(byId.get("accounts_receivable")?.contrasts).toContain("non_trade_receivable_payable");
    expect(byId.get("accounts_payable")?.contrasts).toContain("non_trade_receivable_payable");
  });
});
