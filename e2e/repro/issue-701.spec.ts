import { expect, test } from "@playwright/test";

const UNIT = "/units/depreciation/sale-during-period";

// Issue #701: 別のタブで解いて進んだステップが、sessionStorageの控えを持つタブの再読み込みで未解答に戻っていた
test("別のタブで解いたステップは、再読み込みしたタブでも解答済みになる", async ({ context }) => {
  const a = await context.newPage();
  await a.goto(UNIT);
  await a.getByRole("button", { name: "今はしない" }).click();
  await a.getByRole("button", { name: "次へ →" }).click();
  await a.getByPlaceholder(/金額/).fill("60000");
  await a.getByRole("button", { name: "確認する" }).click();
  await expect(a.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  const saved = a.waitForResponse((r) => r.url().includes("/rest/v1/unit_progress") && r.request().method() === "POST");
  await a.getByRole("button", { name: "次へ →" }).click();
  await saved;
  await expect(a.getByText("ステップ3 / 8")).toBeVisible();

  const b = await context.newPage();
  await b.goto(UNIT);
  await b.getByRole("button", { name: "続きから" }).click();
  await expect(b.getByText("ステップ3 / 8")).toBeVisible();
  await b.getByPlaceholder(/金額/).fill("420000");
  await b.getByRole("button", { name: "確認する" }).click();
  await expect(b.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  const savedB = b.waitForResponse((r) => r.url().includes("/rest/v1/unit_progress") && r.request().method() === "POST");
  await b.getByRole("button", { name: "次へ →" }).click();
  await savedB;

  // サーバー描画はステップ1なので、控えからステップ3へ戻るまで待ってから判定する
  const progress = a.waitForResponse((r) => r.url().includes("/rest/v1/unit_progress") && r.request().method() === "GET");
  await a.reload();
  await progress;
  await expect(a.getByText("ステップ3 / 8")).toBeVisible();
  await expect(a.getByRole("status").filter({ hasText: "できました" })).toBeVisible();
  await expect(a.getByRole("button", { name: "次へ →" })).not.toHaveAttribute("aria-disabled", "true");
  await expect(a.getByPlaceholder(/金額/)).toHaveValue("420000");
});
