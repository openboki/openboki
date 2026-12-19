import { expect, test } from "@playwright/test";

// 「航海の儲けと複式の発見」で、後払いの売りの右を現金にする(ステップ4)、写し忘れた行の相手をマッテオにする(ステップ6)と、
// 同じ単元の別のステップでは付く誤解が付かず汎用文だけが出ていた
test("後払いの売りの右を現金にする・写し忘れの相手をマッテオにすると、誤解が付く", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/venture-profit-and-double-entry");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const work = page.getByRole("region", { name: "ワークスペース" });
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  const fill = async (d: string, da: string, c: string, ca: string) => {
    await work.getByLabel("借方の科目1").fill(d);
    await work.getByLabel("借方の金額1").fill(da);
    await work.getByLabel("貸方の科目1").fill(c);
    await work.getByLabel("貸方の金額1").fill(ca);
  };
  const post = async (d: string, da: string, c: string, ca: string) => {
    await fill(d, da, c, ca);
    await work.getByRole("button", { name: "記帳する" }).click();
  };
  const confirm = async (d: string, da: string, c: string, ca: string) => {
    await fill(d, da, c, ca);
    await work.getByRole("button", { name: "確認する" }).click();
  };
  await next();
  await work.getByPlaceholder(/金額/).fill("30");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await next();
  await next();
  await expect(page.getByText("ステップ4 / 9")).toBeVisible();
  await post("ジョヴァンニ", "60", "現金", "60");
  await expect(status).toContainText("よくある思い込み: 片方の側を現金で埋める");
  await expect(status).toContainText("胡椒(アレクサンドリア航海)");
  await post("ジョヴァンニ", "60", "胡椒(アレクサンドリア航海)", "60");
  await expect(page.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await next();
  await next();
  await expect(page.getByText("ステップ6 / 9")).toBeVisible();
  await work.getByRole("radio").nth(2).check();
  await confirm("ジョヴァンニ", "50", "マッテオ", "50");
  await expect(status).toContainText("よくある思い込み: 人名勘定の相手を取り違える");
  await expect(status).toContainText("ワイン(クレタ航海)");
  await confirm("マッテオ", "50", "ワイン(クレタ航海)", "50");
  await expect(status).toContainText("よくある思い込み: 人名勘定の相手を取り違える");
  await expect(status).toContainText("ジョヴァンニ");
});
