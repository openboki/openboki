import { test, expect } from "@playwright/test";
import { THEMES } from "../../src/themes";

/** 色の文字列から相対輝度を出す */
const lum = (c: string) => {
  const [r, g, b] = c.match(/[\d.]+/g)!.map(Number);
  const f = (v: number) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};

for (const { id: theme } of THEMES) {
  for (const mode of ["light", "dark"]) {
    test(`科目の候補で選んでいる行が見分けられる(${theme} / ${mode})`, async ({ page }) => {
      await page.goto("/units/bookkeeping-basics/five-elements");
      await page.evaluate(([t, m]) => {
        localStorage.theme = t;
        localStorage.mode = m;
      }, [theme, mode]);
      await page.reload();
      await page.getByRole("button", { name: "今はしない" }).click().catch(() => {});
      await page.getByRole("button", { name: "次へ →" }).first().click();
      const cb = page.getByRole("region", { name: "ワークスペース" }).getByLabel("借方の科目1");
      await cb.focus();
      await page.keyboard.type("げん");
      await page.keyboard.press("ArrowDown");
      await expect(page.locator("[role=listbox] [aria-selected=true]")).toHaveCount(1);
      const r = await page.evaluate(() => {
        const lb = document.querySelector("[role=listbox]")!;
        const act = lb.querySelector("[aria-selected=true]") as HTMLElement;
        const other = [...lb.querySelectorAll("[role=option]")].find((o) => o !== act) as HTMLElement;
        const bg = (e: Element | null) => {
          for (let x = e; x; x = x.parentElement) {
            const c = getComputedStyle(x).backgroundColor;
            if (!/rgba\(0, 0, 0, 0\)/.test(c)) return c;
          }
          return "rgb(255,255,255)";
        };
        const s = getComputedStyle(act);
        return { act: bg(act), other: bg(other), marked: s.outlineStyle !== "none" || s.boxShadow !== "none" };
      });
      const a = lum(r.act);
      const b = lum(r.other);
      const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      expect(r.marked || ratio >= 3).toBe(true);
    });
  }
}
