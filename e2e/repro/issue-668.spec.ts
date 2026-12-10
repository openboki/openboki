import { expect, test } from "@playwright/test";

// 塗りの主ボタンにキーボードでフォーカスしたとき、輪がボタンの塗りと見分けられること。
// 輪の色がボタンと違うか、輪とボタンの間にボタンと違う色の隙間(ring-offset)があればよい

const themes = ["town-shop", "ai-shu", "ledger-paper", "workbench"];
const modes = ["light", "dark"];

for (const theme of themes) {
  for (const mode of modes) {
    test(`主ボタンのフォーカス枠がボタンと見分けられる(${theme} / ${mode})`, async ({ page }) => {
      await page.goto("/units/cash-and-deposits/petty-cash");
      await page.evaluate(
        ([t, m]) => {
          localStorage.setItem("theme", t);
          localStorage.setItem("mode", m);
        },
        [theme, mode],
      );
      await page.reload();
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      const next = page.getByRole("button", { name: "次へ →" });
      await next.focus();
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      await expect(next).toBeFocused();
      // transition-allで輪が伸びるので、描き終わるまで待つ
      await expect
        .poll(() =>
          next.evaluate((e) => {
            const cs = getComputedStyle(e);
            // 広がりがあり透明でない層の色を内側から順に並べる
            const colors = cs.boxShadow
              .split(/,(?![^(]*\))/)
              .map((l) => l.trim())
              .filter((l) => /\s[1-9][\d.]*px\s*$/.test(l))
              .map((l) => l.replace(/\s-?[\d.]+px.*$/, ""))
              .filter((c) => !/,\s*0\)$/.test(c) && c !== "transparent");
            const ring = colors.at(-1);
            // transition中は透明度が途中の値で色の文字列がずれるので、輪が不透明になるまで判定しない
            if (!ring || ring.startsWith("rgba")) return `描画中 ${cs.boxShadow}`;
            if (ring !== cs.backgroundColor) return "ok";
            return colors.slice(0, -1).some((c) => c !== cs.backgroundColor) ? "ok" : `ring=${ring} bg=${cs.backgroundColor}`;
          }),
        )
        .toBe("ok");
    });
  }
}
