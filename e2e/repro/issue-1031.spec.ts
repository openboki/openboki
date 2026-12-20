import { expect, test } from "@playwright/test";

// 科目の候補で、同じ要素の見出しが離れて2度出るときは、2度目の前に「名前の途中に一致」の区切りがある
test("科目欄に「現」「減価」と打つと、区切りの前後それぞれで同じ要素の見出しが1回だけ出る", async ({ page }) => {
  await page.goto("/units/bookkeeping-basics/five-elements");
  await page.getByRole("button", { name: "今はしない" }).click();
  await page.getByRole("button", { name: "次へ →" }).click();
  const box = page.getByRole("region", { name: "ワークスペース" }).getByLabel("借方の科目1");
  for (const q of ["現", "減価"]) {
    await box.fill(q);
    const list = page.getByRole("listbox", { name: "科目の候補" });
    await expect(list.getByRole("option").first()).toBeVisible();
    const names = await list
      .getByRole("group")
      .evaluateAll((gs) => gs.map((g) => g.getAttribute("aria-labelledby")!.split(" ").map((id) => document.getElementById(id)!.textContent!.trim())));
    const split = names.findIndex((n) => n[0] === "名前の途中に一致");
    expect(split, `「${q}」の見出し: ${names.map((n) => n.join(" ")).join(" / ")}`).toBeGreaterThan(0);
    await expect(list.getByText("名前の途中に一致")).toBeVisible();
    const heads = names.map((n) => n.at(-1)!);
    for (const tier of [heads.slice(0, split), heads.slice(split)]) expect(new Set(tier).size, `「${q}」の見出し: ${heads.join(" / ")}`).toBe(tier.length);
  }
});
