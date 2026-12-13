import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { accountMap } from "@/lib/content";
import { TAccountFigure } from "./taccount-figure";

// Issue #905: 返品と運賃のステップ3のT勘定の図が、ステップ6で計算させる純額42,000を「残高42,000(借方)」と先に見せていた。
// balance: falseで残高を「?」に伏せられる。指定が無い図は従来どおり残高を出す
describe("TAccountFigure", () => {
  const purchases = accountMap.get("purchases")!;
  const debit = [{ label: "今月の仕入(運賃込み)", amount: 52000 }];
  const credit = [{ label: "傷んだ豆の返品", amount: 10000 }];

  it("指定が無ければ差額を残高として出す", () => {
    const html = renderToStaticMarkup(<TAccountFigure account={purchases} debit={debit} credit={credit} />);
    expect(html).toContain("残高42,000(借方)");
  });

  it("balanceがfalseなら左右の行は出したまま、残高を「?」に伏せる", () => {
    const html = renderToStaticMarkup(<TAccountFigure account={purchases} debit={debit} credit={credit} balance={false} />);
    expect(html).toContain("52,000");
    expect(html).toContain("10,000");
    expect(html).toContain("残高 ?");
    expect(html).not.toContain("42,000");
  });
});
