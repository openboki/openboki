import { test, expect, type Page } from "@playwright/test";
import units from "../../.velite/units.json";
import accountsData from "../../.velite/accounts.json";

const UID = "depreciation/sale-of-fixed-assets";
const EL: Record<string, string> = { asset: "資産", liability: "負債", equity: "純資産", revenue: "収益", expense: "費用" };
const nameOf = (id: string) => accountsData.accounts.find((a) => a.id === id)?.name ?? id;

async function complete(page: Page) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const unit = (units as any[]).find((u) => u.id === UID);
  await page.goto(`/units/${UID}`);
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 3000 }).catch(() => {});
  const work = page.getByRole("region", { name: "ワークスペース" });
  for (const [i, step] of unit.steps.entries()) {
    const t = step.task;
    if (t.type === "calc") {
      await work.getByPlaceholder(/^金額\(/).fill(String(t.answer));
      await work.getByRole("button", { name: "確認する" }).click();
    }
    if (t.type === "post") {
      for (const side of ["debit", "credit"] as const) {
        const label = side === "debit" ? "借方" : "貸方";
        for (const [j, l] of t.answer[side].entries()) {
          if (j > 0) await work.getByRole("button", { name: "行を追加" }).nth(side === "debit" ? 0 : 1).click();
          await work.getByLabel(`${label}の科目${j + 1}`).fill(nameOf(l.account));
          await work.getByLabel(`${label}の金額${j + 1}`).fill(String(l.amount));
        }
      }
      await work.getByRole("button", { name: "記帳する" }).click();
    }
    if (t.type === "predict") {
      for (const [el, v] of Object.entries(t.answer)) await work.getByLabel(`${EL[el]}の予想`, { exact: true }).selectOption(v as string);
      await work.getByRole("button", { name: "予想して記帳する" }).click();
    }
    if (t.type === "classify") {
      const board = work.getByRole("group", { name: "仕分けボード" });
      for (const id of t.accounts) {
        const el = accountsData.accounts.find((a) => a.id === id)!.element;
        await board.getByRole("button", { name: nameOf(id), exact: true }).click();
        await board.getByRole("button", { name: `${EL[el]} ← ここに入れる`, exact: true }).click();
      }
      await work.getByRole("button", { name: "確認する" }).click();
    }
    if (t.type !== "observe") await expect(page.getByText("できました", { exact: true })).toBeVisible();
    if (i < unit.steps.length - 1) await page.getByRole("button", { name: "次へ →" }).click();
  }
}

test("別のタブで戻した直後の単元を戻そうとしても、一覧に「学習中」を付けない", async ({ page, context }) => {
  await complete(page);
  const other = await context.newPage();
  await page.goto("/topics/depreciation");
  await other.goto("/topics/depreciation");
  for (const p of [page, other]) {
    await p.getByRole("button", { name: /未完了に戻す/ }).first().click();
    await expect(p.getByRole("dialog")).toBeVisible();
  }
  await page.getByRole("dialog").getByRole("button", { name: "未完了に戻す" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await other.getByRole("dialog").getByRole("button", { name: "未完了に戻す" }).click();
  await expect(other.getByRole("dialog")).toHaveCount(0);
  const item = (p: Page) => p.getByRole("listitem").filter({ hasText: "固定資産の売却" });
  await expect(item(page)).not.toContainText("学習中");
  await expect(item(other)).not.toContainText("学習中");
});
