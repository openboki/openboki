import { describe, expect, it } from "vitest";
import { conceptMap } from "./content";

// Issue #631: 用語「複式簿記」の説明が、左右の合計の一致で写し忘れや写し間違いを「見つけられる」と言い切り、
// 合計が合っても残る誤り(出来事ごとの書き落とし、左右とも同じ誤った額、ページの取り違え)に触れていなかった。
// 「合わなければ誤りがある」の向きで書き、合っても誤りが無いとは限らないことを添える
describe("用語「複式簿記」の説明と検算の限界(Issue #631)", () => {
  const doubleEntry = conceptMap.get("double_entry")!;
  const singleEntry = conceptMap.get("single_entry")!;

  it("複式簿記のsummaryは「合わなければ誤りがある」の向きで、無条件に「見つけられる」と言い切らない", () => {
    expect(doubleEntry.summary).toContain("合わなければ");
    expect(doubleEntry.summary).not.toContain("見つけられる。");
  });

  it("複式簿記のsummaryは、合計が合っても残る誤りに触れる", () => {
    expect(doubleEntry.summary).toContain("合っても");
    expect(doubleEntry.summary).toContain("書き落と");
  });

  it("単式の記録のsummaryは、複式なら書き漏れも見つかると読める対比にしない", () => {
    expect(singleEntry.summary).not.toContain("書き漏れを記録そのものから見つけられない");
  });
});
