import { describe, expect, it } from "vitest";
import { unitAccountList, unitMap } from "./content";

// Issue #907: 用語集が同じ語を別名に持つ単元限定の科目に「用語集には載っていません」と言わない
describe("単元限定の科目のポップオーバーの説明", () => {
  const accounts = unitAccountList(unitMap.get("birth-of-double-entry/venetian-method-and-pacioli")!.scenario.accounts);
  const summaryOf = (id: string) => accounts.find((a) => a.id === id)!.glossary.summary;

  it("「利益と損失」は用語集の「利益と損失の勘定」として載っていると言う", () => {
    expect(summaryOf("profit_and_loss")).toBe("この単元だけで使う勘定科目です。用語集では「利益と損失の勘定」として載っています。");
  });
  it("用語集に同じ語が無い科目は従来どおり「載っていません」と言う", () => {
    expect(summaryOf("niccolo")).toBe("この単元だけで使う勘定科目です。用語集には載っていません。");
  });
});
