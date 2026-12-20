import { expect, test } from "@playwright/test";

// Issue #1115: 期中の売却のステップ4・7で今年の分の月数を1か月ずれて数えた仕訳に、
// calc(ステップ2・6)と同じく何か月で数えたかと、両端を入れて数えた月数を説明する
test("期中の売却 ステップ4・7: 月数の数え違いに汎用文だけを出さない", async ({ page }) => {
  await page.goto("/units/depreciation/sale-during-period");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 8000 }).catch(() => {});
  const ws = page.getByRole("region", { name: "ワークスペース" });
  const status = page.getByRole("status");
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  const calc = async (v: number) => {
    await ws.getByPlaceholder(/金額/).fill(String(v));
    await ws.getByRole("button", { name: "確認する" }).click();
  };
  type Line = [string, number];
  const post = async (debit: Line[], credit: Line[]) => {
    for (const [side, lines] of [["借方", debit], ["貸方", credit]] as const) {
      for (let i = 0; i < lines.length; i++) {
        if (i > 0) await ws.getByRole("button", { name: "行を追加" }).nth(side === "借方" ? 0 : 1).click();
        await ws.getByLabel(`${side}の科目${i + 1}`).fill(lines[i][0]);
        await ws.getByLabel(`${side}の金額${i + 1}`).fill(String(lines[i][1]));
      }
    }
    await ws.getByRole("button", { name: "記帳する" }).click();
  };
  const clear = async () => {
    const rm = ws.locator("button[aria-label='行を削除']:not([disabled])");
    while ((await rm.count()) > 0) await rm.first().click();
    for (const side of ["借方", "貸方"]) {
      await ws.getByLabel(`${side}の科目1`).fill("");
      await ws.getByLabel(`${side}の金額1`).fill("");
    }
  };
  const machine = (depreciation: number, loss: number): [Line[], Line[]] => [
    [["現金", 400000], ["備品減価償却累計額", 240000], ["減価償却費", depreciation], ["固定資産売却損", loss]],
    [["備品", 720000]],
  ];
  const scooter = (depreciation: number, gain: number): [Line[], Line[]] => [
    [["未収入金", 210000], ["車両運搬具減価償却累計額", 108000], ["減価償却費", depreciation]],
    [["車両運搬具", 360000], ["固定資産売却益", gain]],
  ];

  await next();
  await calc(60000);
  await next();
  await calc(420000);
  await next();
  await expect(page.getByText("ステップ4 / 8")).toBeVisible();
  await post(...machine(50000, 30000));
  await expect(status).toContainText("5か月");
  await expect(status).toContainText("6か月");
  await clear();
  await post(...machine(70000, 10000));
  await expect(status).toContainText("7か月");
  await expect(status).toContainText("6か月");
  await clear();
  await post(...machine(60000, 20000));
  await expect(status).toContainText("できました");

  await next();
  await calc(80000);
  await next();
  await calc(12000);
  await next();
  await expect(page.getByText("ステップ7 / 8")).toBeVisible();
  await post(...scooter(48000, 6000));
  await expect(status).toContainText("8か月");
  await expect(status).toContainText("9か月");
  await clear();
  await post(...scooter(60000, 18000));
  await expect(status).toContainText("10か月");
  await expect(status).toContainText("9か月");
});
