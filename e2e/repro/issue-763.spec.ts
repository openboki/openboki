import { devices, expect, test } from "@playwright/test";

// Issue #763: スマホ幅で誤答の説明が出た後、下部バーに一部が隠れた「確認する」を押すと、
// フォーカスで動くスクロール(#459)がmousedownとmouseupの間にページをずらし、1回目のクリックが届かなかった
const { defaultBrowserType: _, ...iPhone13 } = devices["iPhone 13"];
test.use(iPhone13);

test("390pxのcalcで誤答を直して「確認する」を1回押すと採点される(小口現金 ステップ7)", async ({ page }) => {
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = page.getByRole("button", { name: "次へ →" });
  const done = () => expect(page.getByRole("status").getByText("できました", { exact: true })).toBeVisible();
  const toWork = () => page.getByRole("tablist", { name: "ペインの切り替え" }).getByRole("tab", { name: /ワークスペース/ }).click();
  const post = async (debit: [string, string][], credit: [string, string][]) => {
    await toWork();
    const add = work.getByRole("button", { name: "行を追加" });
    for (const [side, lines] of [["借方", debit], ["貸方", credit]] as const) {
      for (let i = 0; i < lines.length; i++) {
        if (i > 0) await add.nth(side === "借方" ? 0 : 1).click();
        await work.getByLabel(`${side}の科目${i + 1}`).fill(lines[i][0]);
        await work.getByLabel(`${side}の金額${i + 1}`).fill(lines[i][1]);
      }
    }
    await work.getByRole("button", { name: "記帳する" }).click();
    await done();
  };

  await page.goto("/units/cash-and-deposits/petty-cash");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await next.click(); // 2
  await post([["小口現金", "30000"]], [["当座預金", "30000"]]);
  await next.click(); // 3
  await next.click(); // 4
  await post([["通信費", "4000"], ["消耗品費", "6500"], ["旅費交通費", "2000"]], [["小口現金", "12500"]]);
  await next.click(); // 5
  await toWork();
  for (const k of ["資産", "負債", "純資産", "収益", "費用"]) await work.getByLabel(`${k}の予想`, { exact: true }).selectOption("none");
  await work.getByRole("button", { name: "予想して記帳する" }).click();
  await done();
  await next.click(); // 6
  await next.click(); // 7
  await toWork();

  const amount = work.getByPlaceholder("金額(円)");
  // 小口現金の残高を答えた誤答。説明が長い誤答(60000)だと下部の採点バーが「確認する」を覆い、#763とは別の問題になる
  await amount.fill("30000");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(page.getByRole("status").getByText("もう一歩", { exact: true })).toBeVisible();

  await amount.fill("72500");
  await work.getByRole("button", { name: "確認する" }).click();
  await done();
  await expect(next).not.toHaveAttribute("aria-disabled", "true");
});
