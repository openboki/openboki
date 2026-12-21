import { expect, test } from "@playwright/test";
import fs from "node:fs";

type Line = { account: string; amount: number };
type Unit = {
  id: string;
  scenario: { opening: Line[] };
  steps: { task?: { type: string; answer?: { debit: Line[]; credit: Line[] } } }[];
};

// Issue #1149: 「売れ残りと売上原価」ステップ1は「前の単元を終えたときの仕入も132,000円」と書いていたが、
// #906で「返品と運賃」にステップ7が足されて前の単元の終わりの仕入は148,800になっていた。
// 前の単元の正解の仕訳から終わりの仕入を計算し、本文が言う金額と一致することを確かめる
test("売れ残りと売上原価の本文が言う前の単元の仕入は、前の単元を終えたときの仕入と一致する", async ({ page }) => {
  const units: Unit[] = JSON.parse(fs.readFileSync(".velite/units.json", "utf8"));
  const prev = units.find((u) => u.id === "merchandise/returns-and-costs")!;
  let purchases = prev.scenario.opening.find((o) => o.account === "purchases")!.amount;
  for (const step of prev.steps) {
    const answer = step.task?.type === "post" ? step.task.answer : undefined;
    if (!answer) continue;
    for (const l of answer.debit) if (l.account === "purchases") purchases += l.amount;
    for (const l of answer.credit) if (l.account === "purchases") purchases -= l.amount;
  }

  await page.goto("/units/merchandise/cost-of-goods-sold");
  await page.getByRole("button", { name: "今はしない" }).click({ timeout: 8000 }).catch(() => {});
  const guide = page.getByRole("region", { name: "ガイド" });
  await expect(guide).toContainText("前の単元を終えたときの仕入");
  const m = (await guide.innerText()).match(/前の単元を終えたときの仕入[はも]([\d,]+)円/);
  expect(m, "本文に「前の単元を終えたときの仕入は◯円」が無い").not.toBeNull();
  expect(Number(m![1].replace(/,/g, ""))).toBe(purchases);
  // 前の単元の終わりの仕入と2年目の仕入はもう同じ数字ではないので、偶然の一致を断る文は残さない
  await expect(guide).not.toContainText("たまたま同じ");
});
