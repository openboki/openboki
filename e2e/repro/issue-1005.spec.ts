import { expect, test } from "@playwright/test";

// Issue #1005: ステップ7とふりかえりは「決算でマイナスが残っていれば当座借越へ移す」と手順だけを書き、
// なぜ決算で移すのか(資産のマイナスのままだと貸借対照表の読み手が借金を見落とす)と、期中はマイナスのままでよい理由が無かった
test("小切手で払う ステップ7・9: 決算で当座借越へ移す理由を、振替の手順より前に書く", async ({ page }) => {
  await page.goto("/units/cash-and-deposits/checking-account");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 8000 }).catch(() => {});
  const guide = page.getByRole("region", { name: "ガイド" });
  const ws = page.getByRole("region", { name: "ワークスペース" });
  const next = () => page.getByRole("button", { name: "次へ →" }).click();
  const ok = () => expect(page.getByText("できました", { exact: true })).toBeVisible();
  const post = async (d: string, c: string, amt: number) => {
    await ws.getByLabel("借方の科目1").fill(d);
    await ws.getByLabel("借方の金額1").fill(String(amt));
    await ws.getByLabel("貸方の科目1").fill(c);
    await ws.getByLabel("貸方の金額1").fill(String(amt));
    await ws.getByRole("button", { name: "記帳する" }).click();
    await ok();
  };
  await next();
  await post("当座預金", "普通預金", 200000);
  await next();
  for (const [k, v] of [["資産", "減る"], ["負債", "減る"], ["純資産", "変わらない"], ["収益", "変わらない"], ["費用", "変わらない"]])
    await ws.getByLabel(`${k}の予想`, { exact: true }).selectOption({ label: v });
  await ws.getByRole("button", { name: "予想して記帳する" }).click();
  await ok();
  await next();
  await post("仕入", "当座預金", 25000);
  await next();
  await post("現金", "売上", 30000);
  await next();
  await ws.getByPlaceholder(/金額/).fill("115000");
  await ws.getByRole("button", { name: "確認する" }).click();
  await ok();
  await next();

  // ステップ7: 読み手が何を見誤るかの文が、「期中は…決算で…移します」の手順より前にある
  await expect(page.getByText("ステップ7 / 9")).toBeVisible();
  await expect(guide).toContainText("負債の欄に出ず");
  const text = await guide.innerText();
  expect(text.indexOf("負債の欄に出ず")).toBeLessThan(text.indexOf("期中は当座預金のマイナスのまま"));
  await expect(guide).toContainText("決算でマイナスが残っていれば、その分を当座預金から当座借越へ移します");
  await next();

  // ステップ8: 箱に分ける
  const board = page.getByRole("group", { name: "仕分けボード" });
  for (const [account, box] of [["当座預金", "資産"], ["当座借越", "負債"], ["現金", "資産"], ["買掛金", "負債"]]) {
    await board.getByRole("button", { name: account, exact: true }).click();
    await board.getByRole("button", { name: `${box} ← ここに入れる`, exact: true }).click();
  }
  await ws.getByRole("button", { name: "確認する" }).click();
  await ok();
  await next();

  // ステップ9: ふりかえりも手順だけでなく理由を言う
  await expect(page.getByText("ステップ9 / 9")).toBeVisible();
  await expect(guide).toContainText("負債の欄に出ないからです");
});
