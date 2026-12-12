import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";

type RawAccount = { id: string; why: string };
const accounts: RawAccount[] = parse(readFileSync("content/accounts.yaml", "utf8")).accounts;

// Issue #743: 仕入は買った分をいったん費用に集める科目で、「使った犠牲」は売れた分(売上原価)の説明。
// 三分法の単元の「売れ残った分は使ったとは言えない」と食い違わないようにする
describe("purchasesのwhy(Issue #743)", () => {
  const why = accounts.find((a) => a.id === "purchases")?.why;

  it("仕入れた額を「使った犠牲」と言い切らない", () => {
    expect(why).not.toContain("使った犠牲");
  });

  it("買った分をいったん費用に集める科目だと分かる", () => {
    expect(why).toContain("いったん費用に集めておく");
  });
});
