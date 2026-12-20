import { expect, test } from "@playwright/test";

// Issue #896: 固定資産の売却 ステップ6の仕分けで、売却益→純資産、売却損→資産、累計額→純資産に入れると
// 科目の説明だけが出て、売却益の説明が「純資産が増えた分だからです」と学習者の考えをそのまま返していた。
// 誤解は付けず、その箱に入れたときだけ出る否定文で収益と純資産、費用と資産、評価勘定と純資産の違いを説明する
test("売却の仕分けの取り違えに、入れた箱に合わせた説明が出る", async ({ page }) => {
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = page.getByRole("button", { name: "次へ →" });
  const fill = async (debit: [string, number][], credit: [string, number][]) => {
    for (const [side, lines] of [["借方", debit], ["貸方", credit]] as const) {
      for (let i = 0; i < lines.length; i++) {
        if (i > 0) await work.getByRole("button", { name: "行を追加" }).nth(side === "借方" ? 0 : 1).click();
        await work.getByLabel(`${side}の科目${i + 1}`).fill(lines[i][0]);
        await work.getByLabel(`${side}の金額${i + 1}`).fill(String(lines[i][1]));
      }
    }
  };
  const calc = async (v: string) => {
    await work.getByPlaceholder(/^金額\(/).fill(v);
    await work.getByRole("button", { name: "確認する" }).click();
    await expect(page.getByText("できました", { exact: true })).toBeVisible();
  };
  await page.goto("/units/depreciation/sale-of-fixed-assets");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  await next.click();
  await calc("900000");
  await next.click();
  await fill([["現金", 850000], ["車両運搬具減価償却累計額", 300000], ["固定資産売却損", 50000]], [["車両運搬具", 1200000]]);
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
  await next.click();
  await calc("30000");
  await next.click();
  await fill([["未収入金", 480000], ["備品減価償却累計額", 150000]], [["備品", 600000], ["固定資産売却益", 30000]]);
  await work.getByRole("button", { name: "記帳する" }).click();
  await expect(page.getByText("できました", { exact: true })).toBeVisible();
  await next.click();
  await expect(page.getByText("ステップ6 / 8")).toBeVisible();

  const board = work.getByRole("group", { name: "仕分けボード" });
  for (const [chip, box] of [["固定資産売却益", "純資産"], ["固定資産売却損", "資産"], ["未収入金", "資産"], ["備品減価償却累計額", "純資産"]]) {
    await board.getByRole("button", { name: chip, exact: true }).click();
    await board.getByRole("button", { name: `${box} ← ここに入れる`, exact: true }).click();
  }
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(page.getByText("もう一歩")).toBeVisible();
  await expect(page.getByText("3個の科目が別の箱に入っています。")).toBeVisible();
  await expect(page.getByText(/固定資産売却益は収益です。.*純資産そのものではありません。/)).toBeVisible();
  await expect(page.getByText(/固定資産売却損は費用です。.*資産そのものではありません。/)).toBeVisible();
  await expect(page.getByText(/備品減価償却累計額は資産です。.*純資産ではありません。/)).toBeVisible();
  await expect(page.getByText("純資産が増えた分だからです")).toHaveCount(0);
});
