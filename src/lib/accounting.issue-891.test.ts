import { describe, expect, it } from "vitest";
import { groupAccountCandidates } from "./accounting";
import { unitAccountList, unitMap } from "./content";

// Issue #891: 前方一致の段と部分一致の段の境目で、同じ要素の見出しが続けて2回出ない
describe("groupAccountCandidates(Issue #891)", () => {
  const accounts = unitAccountList(unitMap.get("bookkeeping-basics/five-elements")!.scenario.accounts);
  const groups = (query: string) => groupAccountCandidates(accounts, query);
  const names = (query: string) => groups(query).flatMap((g) => g.items.map((a) => a.name));

  it("「借」「売」で隣り合う同じ要素のグループが無い", () => {
    for (const q of ["借", "売"]) {
      const elements = groups(q).map((g) => g.element);
      expect(elements.filter((e, i) => i > 0 && elements[i - 1] === e), q).toEqual([]);
    }
  });

  it("「借」は負債の見出し1つの下に借入金、当座借越の順で並ぶ", () => {
    expect(groups("借").map((g) => g.element)).toEqual(["liability"]);
    expect(names("借")).toEqual(["借入金", "当座借越"]);
  });

  it("「売」は前方一致の売上のあとに部分一致の固定資産売却益が同じ収益のグループで続く", () => {
    const revenue = groups("売").find((g) => g.element === "revenue")!;
    expect(revenue.items.map((a) => a.name)).toEqual(["売上", "固定資産売却益"]);
  });
});
