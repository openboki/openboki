import { expect, test } from "@playwright/test";

// 「航海の儲けと複式の発見」ステップ1は、胡椒の買い付けと売りを済んだこととして書いたあとで
// 「店の財産は現金300とジョヴァンニ70とマッテオ20で合計390」と言い切っていた。300・390は胡椒の取引を
// まだページに写す前の帳簿の額なのに、本文がその時点を示していなかった(Issue #807)
test("航海の儲けと複式の発見 ステップ1は、300・390が胡椒の取引を写す前の帳簿の額だと本文で示す", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/venture-profit-and-double-entry");
  const guide = page.getByRole("region", { name: "ガイド" });
  // 物語の時制(済んだ取引として書く)は変えない
  await expect(guide).toContainText("関税に10を払っています");
  // 帳簿がまだ胡椒の取引を写す前だと分かる文言があり、300・390をその帳簿の額として説明する
  await expect(guide).toContainText("まだ胡椒の取引を写していません");
  await expect(guide).toContainText("写す前の帳簿では、手元の現金は300");
  // 済んだ取引を含めた「店の財産」として390を言い切らない
  await expect(guide).not.toContainText("店の財産は現金300とジョヴァンニの70とマッテオの20で合計390");
});
