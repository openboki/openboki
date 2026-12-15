import { describe, expect, it } from "vitest";
import { findAccountByName, findAccountByReading, groupAccountCandidates } from "./accounting";
import { glossaryAccountList, ideAccountList, unitMap } from "./content";

// Issue #989: 本文が「元手を、帳簿では資本金と書きます」と言った直後に科目欄へ「元手」と打つと候補が0件だった。
// 前払金・前受金の「手付金」(Issue #618)と同じく、検索語で資本金を引けるようにする
const candidateIds = (query: string) => groupAccountCandidates(glossaryAccountList, query).flatMap((g) => g.items.map((a) => a.id));

describe("元手の候補(Issue #989)", () => {
  it.each(["元手", "もとで", "モトデ"])("「%s」で資本金が候補に出る", (query) => {
    expect(candidateIds(query)).toEqual(["capital_stock"]);
  });

  it("「元手」は検索語なので資本金に確定しない", () => {
    expect(findAccountByName("元手", glossaryAccountList)).toBeUndefined();
    expect(findAccountByReading("もとで", glossaryAccountList)).toBeUndefined();
  });

  it("歴史の単元の候補には資本金が入らず、単元限定の「元手」だけが出る", () => {
    for (const unit of unitMap.values()) {
      if (unit.kind !== "history") continue;
      const ids = groupAccountCandidates(ideAccountList(unit), "元手").flatMap((g) => g.items.map((a) => a.id));
      expect(ids, unit.id).not.toContain("capital_stock");
    }
    const venetian = ideAccountList(unitMap.get("birth-of-double-entry/venetian-method-and-pacioli")!);
    expect(groupAccountCandidates(venetian, "元手").flatMap((g) => g.items.map((a) => a.id))).toEqual(["owner_capital"]);
  });
});
