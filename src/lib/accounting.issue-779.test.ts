import { describe, expect, it } from "vitest";
import { groupAccountCandidates } from "./accounting";
import { unitAccountList, unitMap } from "./content";

// Issue #779: 口別の勘定(mixed)を資産の見出しの下に出さず、要素のグループのあとの口別の勘定のグループに並べる
describe("groupAccountCandidates(Issue #779)", () => {
  const accounts = unitAccountList(unitMap.get("birth-of-double-entry/venture-profit-and-double-entry")!.scenario.accounts);
  const groupOf = (query: string, name: string) => groupAccountCandidates(accounts, query).filter((g) => g.items.some((a) => a.name === name));

  it("胡椒の口は資産のグループに入らず、口別の勘定のグループにだけ出る", () => {
    expect(groupOf("", "胡椒(アレクサンドリア航海)").map((g) => g.element)).toEqual(["mixed"]);
    expect(groupOf("胡椒", "胡椒(アレクサンドリア航海)").map((g) => g.element)).toEqual(["mixed"]);
  });

  it("口別の勘定のグループは要素のグループのあとに来る", () => {
    const elements = groupAccountCandidates(accounts, "").map((g) => g.element);
    expect(elements.indexOf("mixed")).toBeGreaterThan(elements.indexOf("equity"));
  });

  it("現金は資産のグループに残る", () => {
    expect(groupOf("", "現金").map((g) => g.element)).toEqual(["asset"]);
  });
});
