import { expect, test } from "@playwright/test";

// 18日に後払いで買った8の扱いを、ステップ2・4・5の誤解の見方が同じ向き(貸しから引く)で説明する(Issue #719)
test("覚え書きと人名勘定で、買って負った分の扱いをステップ2・4・5が同じ見方で説明する", async ({ page }) => {
  await page.goto("/units/birth-of-double-entry/memorandum-and-personal-accounts");
  const skip = page.getByRole("button", { name: "今はしない" });
  if (await skip.isVisible().catch(() => false)) await skip.click();
  const work = page.getByRole("region", { name: "ワークスペース" });
  const next = page.getByRole("button", { name: "次へ →" });
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  const done = page.getByRole("status").filter({ hasText: "できました" });

  // ステップ2: 買った8と払った5を両方引いた60
  await next.click();
  await work.getByPlaceholder(/金額/).fill("60");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(status).toContainText("相手に払った分も貸しから引く");
  await expect(status).not.toContainText("貸しとは別");
  await expect(status).toContainText("相手から買って負った額");
  await work.getByPlaceholder(/金額/).fill("70");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(done).toBeVisible();
  await next.click();
  await next.click();

  // ステップ4: 18日の買いだけを左に置く
  const board = page.getByRole("group", { name: "仕分けボード" });
  const place = async (label: string, box: string) => {
    await board.getByRole("button", { name: new RegExp("^" + label) }).first().click();
    await board.getByRole("button", { name: new RegExp("^" + box) }).first().click();
  };
  for (const [l, b] of [["3月9日", "左"], ["3月14日", "右"], ["3月18日", "左"], ["3月20日", "左"], ["3月22日", "左"]]) await place(l, b);
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(status).toContainText("後払いで買っても貸し");
  await expect(status).toContainText("貸しからは引く");
  await place("3月18日", "右");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(done).toBeVisible();
  await next.click();

  // ステップ5: 18日までの左右の合計を足した135。右には18日の買い(こちらの負いが増えた行)があるので、右全体を「彼の負いを減らした分」と呼ばない
  await work.getByPlaceholder(/金額/).fill("135");
  await work.getByRole("button", { name: "確認する" }).click();
  await expect(status).toContainText("残高を左右の合計の和と思う");
  await expect(status).not.toContainText("右は彼の負いを減らした分");
  await expect(status).not.toContainText("右の行は左の負いを減らした分");
  await expect(status).toContainText("こちらの負いが増えた行");
});
