import { expect, test } from "@playwright/test";

// 科目の候補で、同じ要素の見出しが続けて2回出ない
test("科目欄に「借」「売」と打つと、同じ要素の見出しが連続しない", async ({ page }) => {
  await page.goto("/units/bookkeeping-basics/five-elements");
  await page.getByRole("button", { name: "今はしない" }).click();
  await page.getByRole("button", { name: "次へ →" }).click();
  const box = page.getByRole("region", { name: "ワークスペース" }).getByLabel("貸方の科目1");
  for (const q of ["借", "売"]) {
    await box.fill(q);
    const list = page.getByRole("listbox", { name: "科目の候補" });
    await expect(list.getByRole("option").first()).toBeVisible();
    const heads = await list.getByRole("group").evaluateAll((gs) => gs.map((g) => g.firstElementChild!.textContent!.trim()));
    const repeated = heads.filter((h, i) => i > 0 && heads[i - 1] === h);
    expect(repeated, `「${q}」の見出し: ${heads.join(" / ")}`).toEqual([]);
  }
});
