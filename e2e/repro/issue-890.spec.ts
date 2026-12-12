import { devices, expect, test, type Page } from "@playwright/test";

// 390pxの概念マップで、図のラベルが左下の凡例(分野の色と形)の下に隠れない
type Label = { text: string; x: number; y: number; w: number; h: number };

// canvasのfillTextを横取りし、直前のフレームのラベルを画面座標の矩形で集める(issue-372と同じ)
async function captureLabels(page: Page) {
  await page.addInitScript(() => {
    const orig = CanvasRenderingContext2D.prototype.fillText;
    const w = window as unknown as { __labels: Label[] };
    w.__labels = [];
    let frame: Label[] = [];
    CanvasRenderingContext2D.prototype.fillText = function (text: string, x: number, y: number, ...rest: [number?]) {
      const m = this.getTransform();
      const width = this.measureText(text).width;
      const size = parseFloat(/(\d+(?:\.\d+)?)px/.exec(this.font)?.[1] ?? "11");
      const dpr = window.devicePixelRatio;
      const sw = (width * m.a) / dpr;
      frame.push({ text, x: (m.a * x + m.e) / dpr - sw / 2, y: (m.d * y + m.f) / dpr, w: sw, h: (size * m.d) / dpr });
      return orig.call(this, text, x, y, ...rest);
    };
    const tick = () => {
      if (frame.length) w.__labels = frame;
      frame = [];
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

const { defaultBrowserType: _, ...iPhone } = devices["iPhone 13"];
test.use(iPhone);

for (const { id, name } of [
  { id: "straight_line_method", name: "定額法" },
  { id: "depreciation", name: "減価償却" },
]) {
  test(`概念マップで${name}を選ぶと、図のラベルが凡例と重ならない`, async ({ page }) => {
    await captureLabels(page);
    await page.goto(`/map?c=${id}`);
    await page.waitForTimeout(4000);
    const canvas = await page.locator("canvas").first().boundingBox();
    const legend = await page.getByRole("list", { name: "分野の色と形" }).boundingBox();
    const labels = await page.evaluate(() => (window as unknown as { __labels: Label[] }).__labels);
    // ラベルはcanvas内の座標なので、凡例をcanvas基準に直して比べる
    const lx = legend!.x - canvas!.x, ly = legend!.y - canvas!.y;
    const hidden = labels
      .filter((l) => l.x < lx + legend!.width && lx < l.x + l.w && l.y - l.h < ly + legend!.height && ly < l.y + l.h)
      .map((l) => l.text);
    expect(labels.map((l) => l.text)).toContain(name);
    expect(hidden).toEqual([]);
  });
}
