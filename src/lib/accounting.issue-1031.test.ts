import { describe, expect, it } from "vitest";
import { groupAccountCandidates } from "./accounting";
import { unitAccountList, unitMap } from "./content";

// Issue #1031: 同じ要素の見出しが離れて2度出るときは、2度目が部分一致の段にあり、段の境目が分かる
describe("groupAccountCandidates(Issue #1031)", () => {
  const accounts = unitAccountList(unitMap.get("bookkeeping-basics/five-elements")!.scenario.accounts);
  const tiers = (query: string) =>
    groupAccountCandidates(accounts, query).map((g) => `${g.partial ? "部分" : "前方"}:${g.element}:${g.items.map((a) => a.name).join(",")}`);

  it("「現」は前方一致の資産・仮勘定のあと、部分一致の段に小口現金の資産が来る", () => {
    expect(tiers("現")).toEqual(["前方:asset:現金", "前方:temporary:現金過不足", "部分:asset:小口現金"]);
  });

  it("「減価」は前方一致の資産・費用のあと、部分一致の段に資産が来る", () => {
    const t = tiers("減価");
    expect(t.slice(0, 2)).toEqual(["前方:asset:減価償却累計額", "前方:expense:減価償却費"]);
    expect(t.slice(2).every((s) => s.startsWith("部分:asset:"))).toBe(true);
  });

  it("各段の中では同じ要素が1度だけ出る", () => {
    for (const q of ["現", "減価", "げん", "借", "売"]) {
      const groups = groupAccountCandidates(accounts, q);
      for (const partial of [false, true]) {
        const elements = groups.filter((g) => g.partial === partial).map((g) => g.element);
        expect(new Set(elements).size, q).toBe(elements.length);
      }
    }
  });
});
