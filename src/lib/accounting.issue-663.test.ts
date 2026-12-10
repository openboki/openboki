import { describe, expect, it } from "vitest";
import { groupAccountCandidates } from "./accounting";
import { unitAccountList, unitMap } from "./content";

// Issue #663: 仮勘定(現金過不足)を資産の見出しの下に出さず、末尾の仮勘定のグループに並べる
describe("groupAccountCandidates(Issue #663)", () => {
  const accounts = unitAccountList(unitMap.get("cash-and-deposits/cash-over-and-short")!.scenario.accounts);
  const groupOf = (query: string, name: string) => groupAccountCandidates(accounts, query).filter((g) => g.items.some((a) => a.name === name));

  it("現金過不足は資産のグループに入らず、仮勘定のグループにだけ出る", () => {
    expect(groupOf("", "現金過不足").map((g) => g.element)).toEqual(["temporary"]);
  });

  it("仮勘定のグループは要素のグループのあとに来る", () => {
    const groups = groupAccountCandidates(accounts, "");
    expect(groups.at(-1)?.element).toBe("temporary");
  });

  it("前方一致と部分一致の順は残る", () => {
    const names = groupAccountCandidates(accounts, "げんきん").flatMap((g) => g.items.map((a) => a.name));
    expect(names.indexOf("現金")).toBeLessThan(names.indexOf("小口現金"));
    expect(names.indexOf("現金過不足")).toBeLessThan(names.indexOf("小口現金"));
  });
});
