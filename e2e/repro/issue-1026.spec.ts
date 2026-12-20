import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

// Issue #1026: 「預かったお金、仮のお金」の最後の課題が、本文で箱を言い終えた4科目の箱分けで、
// 学習者が科目の箱を判断する場面が無いまま終わっていた。
// 立て替えた送料2,000円を本人から受け取る記帳(現金 / 立替金)に置き換え、立替金を消す記帳が無い(#1056)も満たす
const UNIT_ID = "receivables-and-payables/temporary-and-deposits";

test("預かったお金、仮のお金 の最後の課題は箱分けではなく記帳で、本文が箱を先に言わない", () => {
  const units = JSON.parse(readFileSync(".velite/units.json", "utf8"));
  const unit = units.find((u: { id: string }) => u.id === UNIT_ID);
  expect(unit.steps.some((s: { task?: { type: string } }) => s.task?.type === "classify")).toBe(false);
  const step = unit.steps[8];
  expect(step.task.type).toBe("post");
  expect(step.narrative).not.toMatch(/「払った側」は権利、「受け取った側」は義務/);
});

type Line = [string, string];

async function post(page: Page, debit: Line[], credit: Line[]) {
  const work = page.getByRole("region", { name: "ワークスペース" });
  for (const [side, lines] of [["借方", debit], ["貸方", credit]] as const) {
    for (let i = 0; i < lines.length; i++) {
      if (i > 0) await work.getByRole("button", { name: "行を追加" }).nth(side === "借方" ? 0 : 1).click();
      await work.getByLabel(`${side}の科目${i + 1}`).fill(lines[i][0]);
      await work.getByLabel(`${side}の金額${i + 1}`).fill(lines[i][1]);
    }
  }
  await work.getByRole("button", { name: "記帳する" }).click();
}

async function predict(page: Page, picks: Record<string, string>) {
  for (const name of ["資産", "負債", "純資産", "収益", "費用"])
    await page.getByLabel(`${name}の予想`, { exact: true }).selectOption({ label: picks[name] ?? "変わらない" });
  await page.getByRole("button", { name: "予想して記帳する" }).click();
}

test("ステップ9で立て替えた送料を現金で受け取ると、立替金が貸借対照表から消える", async ({ page }) => {
  await page.goto("/units/receivables-and-payables/temporary-and-deposits");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 5000 }).catch(() => {});
  const next = page.getByRole("button", { name: "次へ →" });
  const done = page.getByRole("status").filter({ hasText: "できました" });
  const steps: (() => Promise<void>)[] = [
    () => post(page, [["給料", "100000"]], [["普通預金", "97000"], ["預り金", "3000"]]),
    () => predict(page, { 資産: "減る", 負債: "減る" }),
    () => post(page, [["立替金", "2000"]], [["現金", "2000"]]),
    () => post(page, [["仮払金", "20000"]], [["現金", "20000"]]),
    () => post(page, [["旅費交通費", "18000"], ["現金", "2000"]], [["仮払金", "20000"]]),
    () => predict(page, { 資産: "増える", 負債: "増える" }),
    () => post(page, [["仮受金", "50000"]], [["未収入金", "50000"]]),
  ];
  for (const solve of steps) {
    await next.click();
    await solve();
    await expect(done).toBeVisible();
  }

  // ステップ9: 記帳の前は立替金2,000が資産に残っている
  await next.click();
  await expect(page.getByText("ステップ9 / 10")).toBeVisible();
  const sheet = page.locator("section[aria-label='貸借対照表']");
  await expect(sheet.locator("[data-account]").filter({ hasText: "立替金" })).toBeVisible();

  // 立替金を費用の戻りにすると、ステップ4と同じ誤解が付く
  await post(page, [["現金", "2000"]], [["発送費", "2000"]]);
  const status = page.getByRole("status").filter({ hasText: "もう一歩" });
  await expect(status).toContainText("立て替えたお金は費用");

  await post(page, [["現金", "2000"]], [["立替金", "2000"]]);
  await expect(done).toBeVisible();
  await expect(done).toContainText("立替金が消え");
  // 動いたステップでは残高0と減少を示す行が残り、次のステップで表から消える
  const row = sheet.locator("[data-account]").filter({ hasText: "立替金" });
  await expect(row).toContainText("減少");
  await expect(row).toContainText("2,000");
  await next.click();
  await expect(page.getByText("ステップ10 / 10")).toBeVisible();
  await expect(row).toHaveCount(0);
});
