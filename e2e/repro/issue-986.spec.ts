import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

type Concept = { id: string; summary: string; requires: string[] };
const read = (f: string) => JSON.parse(readFileSync(`.velite/${f}.json`, "utf8"));
const concepts: Concept[] = read("domains").flatMap((d: { concepts: Concept[] }) => d.concepts);
const concept = (id: string) => {
  const c = concepts.find((c) => c.id === id);
  if (!c) throw new Error(`概念が無い: ${id}`);
  return c;
};

// 用語集で前提を辿った先の語が、パスの順でまだ定義されていないと、読む人に説明の無い語が見える
test("3級パスで単元が導入する概念の前提を、後の単元で初めて導入しない", () => {
  const units: { id: string; introduces: string[] }[] = read("units");
  const path = read("paths").find((p: { id: string }) => p.id === "boki-3");
  const order: string[] = path.sections.flatMap((s: { units: string[] }) => s.units);
  const introducedAt = new Map<string, number>();
  order.forEach((unitId, i) =>
    units.find((u) => u.id === unitId)?.introduces.forEach((c) => introducedAt.has(c) || introducedAt.set(c, i)),
  );
  const later: string[] = [];
  for (const [id, at] of introducedAt) {
    for (const r of concept(id).requires) {
      const rAt = introducedAt.get(r);
      if (rAt !== undefined && rAt > at) later.push(`${id}(${order[at]}) -> ${r}(${order[rAt]})`);
    }
  }
  expect(later).toEqual([]);
});

// 発生主義は「期中の売却」で初めて定義するので、それより前の単元で導入する2つの概念の説明に出さない
test("費用配分の原則と月割り計算の説明と前提に発生主義を使わない", () => {
  for (const id of ["cost_allocation", "monthly_proration"]) {
    expect(concept(id).summary).not.toContain("発生主義");
    expect(concept(id).requires).not.toContain("accrual_basis");
  }
});

// 発生主義を新しい語として出すとき、すでに学んだ費用配分・月割り計算と同じ考え方だと結ぶ
test("期中の売却は、発生主義を費用配分と月割り計算につなげて導入する", () => {
  const src = readFileSync("content/topics/depreciation/sale-during-period.md", "utf8");
  const step = src.split("## 売る日までに使った分\n")[1]?.split(/^## /m)[0] ?? "";
  const intro = step.split("[[accrual_basis|発生主義]]")[0];
  expect(intro).toContain("[[cost_allocation|");
  expect(intro).toContain("[[monthly_proration|");
});
