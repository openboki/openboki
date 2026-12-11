import { expect, test, type Page } from "@playwright/test";

// Issue #757: 科目と金額が埋まっていて、科目名だけが一覧に無い行に「入力が途中の行」と案内しない
const work = (page: Page) => page.getByRole("region", { name: "ワークスペース" });
const postButton = (page: Page) => work(page).getByRole("button", { name: "記帳する" });

async function fillLine(page: Page, debit: [string, string], credit: [string, string]) {
  await page.goto("/units/cash-and-deposits/checking-account");
  await page.getByRole("button", { name: "次へ →" }).click();
  await work(page).getByLabel("借方の科目1").fill(debit[0]);
  await work(page).getByLabel("借方の金額1").fill(debit[1]);
  await work(page).getByLabel("貸方の科目1").fill(credit[0]);
  await work(page).getByLabel("貸方の金額1").fill(credit[1]);
  await work(page).getByLabel("貸方の金額1").blur();
}

test("科目一覧に無い語を書いた完全な行に、「入力が途中の行」と案内しない", async ({ page }) => {
  await fillLine(page, ["受取手形", "200000"], ["普通預金", "200000"]);
  await expect(work(page).getByText("「受取手形」という科目はありません").first()).toBeVisible();
  await expect(postButton(page)).toBeDisabled();
  await expect(work(page).getByText("入力が途中の行があります")).toHaveCount(0);
  await expect(postButton(page)).toHaveAccessibleDescription("科目欄の案内に沿って科目を選び直すと記帳できます。");
});

test("科目名と金額の書き方の両方が違う行には、両方の欄の案内に沿うよう伝える", async ({ page }) => {
  await fillLine(page, ["受取手形", "200000"], ["普通預金", "123456789012345678901"]);
  await expect(work(page).getByText("桁が多すぎます").first()).toBeVisible();
  await expect(postButton(page)).toHaveAccessibleDescription("科目欄と金額欄の案内に沿って直すと記帳できます。");
});

test("科目「当座」だけの途中の行には従来の「入力が途中の行」を出す", async ({ page }) => {
  await fillLine(page, ["当座", ""], ["普通預金", "200000"]);
  await expect(postButton(page)).toHaveAccessibleDescription(
    "入力が途中の行があります。科目と金額をそろえるか、その行を削除すると記帳できます。",
  );
});
