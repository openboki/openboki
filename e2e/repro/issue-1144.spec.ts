import { expect, test } from "@playwright/test";

// Issue #1144: 返品と運賃 ステップ4で運賃を売上から引くと、説明文は「引きません」と言うのに、
// 誤解カードが「売上や売掛金に足して」と足した形だけを説明していた
const goToStep4 = async (page: import("@playwright/test").Page) => {
  await page.goto("/units/merchandise/returns-and-costs");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 8000 }).catch(() => {});
  const ws = page.getByRole("region", { name: "ワークスペース" });
  const status = page.getByRole("status");
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  const post = async (debit: [string, number][], credit: [string, number][]) => {
    for (const [side, lines] of [["借方", debit], ["貸方", credit]] as const) {
      for (let i = 0; i < lines.length; i++) {
        if (i > 0) await ws.getByRole("button", { name: "行を追加" }).nth(side === "借方" ? 0 : 1).click();
        await ws.getByLabel(`${side}の科目${i + 1}`).fill(lines[i][0]);
        await ws.getByLabel(`${side}の金額${i + 1}`).fill(String(lines[i][1]));
      }
    }
    await ws.getByRole("button", { name: "記帳する" }).click();
  };
  await next();
  await post([["仕入", 52000]], [["買掛金", 50000], ["現金", 2000]]);
  await expect(status).toContainText("できました");
  await next();
  await post([["買掛金", 10000]], [["仕入", 10000]]);
  await expect(status).toContainText("できました");
  await next();
  await expect(page.getByText("ステップ4 / 8")).toBeVisible();
  return { post, status };
};

test("返品と運賃 ステップ4: 運賃を売上から引いた誤答の誤解カードが、引いた形も説明する", async ({ page }) => {
  const { post, status } = await goToStep4(page);
  await post([["売掛金", 28500], ["発送費", 1500]], [["売上", 28500], ["現金", 1500]]);
  await expect(status).toContainText("売上から運賃を引きません");
  await expect(status).toContainText("売るときの運賃を代金に混ぜる");
  await expect(status).toContainText("引いたり");
  await expect(status).not.toContainText("売上や売掛金に足して、商品の代金の一部として記録してしまう");
});

test("返品と運賃 ステップ4: 運賃を売掛金と売上に足した誤答にも同じ誤解カードが出る", async ({ page }) => {
  const { post, status } = await goToStep4(page);
  await post([["売掛金", 31500]], [["売上", 31500]]);
  await expect(status).toContainText("売掛金も売上も、焼き菓子の代金30,000のままです");
  await expect(status).toContainText("売るときの運賃を代金に混ぜる");
  await expect(status).toContainText("足したり");
});
