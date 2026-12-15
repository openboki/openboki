import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { unitMap } from "./content";

// Issue #1025: 債権・債務の3単元の期首に、「金庫のお金が合わない」の決算の日に振り替えた雑損1,000が残り、
// 期中のまま貸借対照表の現金過不足(仮)が断りなく損益計算書の雑損に変わって見えた(#771の展開漏れ)
const units = ["receivables-and-payables/loans", "receivables-and-payables/other-receivables-and-payables", "receivables-and-payables/temporary-and-deposits"];

describe("期中の債権・債務の単元の期首(Issue #1025)", () => {
  it.each(units)("%sは雑損ではなく現金過不足1,000を期首に持つ", (id) => {
    const opening = unitMap.get(id)!.scenario!.opening;
    expect(opening.find((l) => l.account === "miscellaneous_loss")).toBeUndefined();
    expect(opening.find((l) => l.account === "cash_over_and_short")?.amount).toBe(1000);
  });

  it("預かったお金、仮のお金のふりかえりは、結果ペインが現金過不足(仮)を貸借対照表に出す表示と食い違う書き方をしない", () => {
    const body = readFileSync("content/topics/receivables-and-payables/temporary-and-deposits.md", "utf8");
    expect(body).not.toContain("財務諸表に載せられません");
    expect(body).toContain("決算の日には残せません");
  });
});
