import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

// Issue #1055: 預かったお金、仮のお金で、仮払金の精算(ステップ6)と仮受金の振り替え(ステップ8)の本文が
// 課題の直前に仕訳の左右と科目を書いていて、記帳が本文を写すだけになっていた。
// 単元で最初の記帳(ステップ2の源泉徴収)は見本として左右を残す(運営者の方針決定)
test("ステップ6・8の本文が仕訳の左右と科目を先に書かず、ステップ2は見本として残る", async () => {
  const units = JSON.parse(readFileSync(".velite/units.json", "utf8"));
  const unit = units.find((u: { id: string }) => u.id === "receivables-and-payables/temporary-and-deposits");
  const step = (n: number) => unit.steps[n - 1];
  const text = (n: number) => JSON.stringify(step(n).narrative);

  for (const n of [2, 6, 8]) expect(step(n).task.type).toBe("post");

  expect(text(2)).toMatch(/右は2行。振り込んだ普通預金97,000と、預かった3,000/);

  expect(text(6)).not.toMatch(/左は使った分の.*旅費交通費.*18,000と、戻ってきた現金2,000の2行。右は仮払金20,000/);
  expect(text(6)).not.toMatch(/左[はに]|右[はに]/);
  expect(text(6)).toMatch(/全額消え/);

  expect(text(8)).not.toMatch(/左に仮受金、右に未収入金/);
  expect(text(8)).not.toMatch(/左[はに]|右[はに]/);
  expect(text(8)).toMatch(/売上ではありません/);

  // 左右はヒントに残り、詰まった人はそこで読める
  expect(step(6).task.hint).toMatch(/左に旅費交通費18,000と現金2,000の2行。右に仮払金20,000/);
  expect(step(8).task.hint).toMatch(/左に仮受金50,000、右に未収入金50,000/);
});
