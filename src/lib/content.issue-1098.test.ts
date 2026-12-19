import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Issue #1098: 「航海の儲けと複式の発見」のふりかえりが「前の単元で「左と右の呼び名」と言った借方・貸方」と書くが、
// そう言ったのは2つ前の「5つの要素と仕訳」。この単元の他の「前の単元」が指す「覚え書きと人名勘定」は、
// 借方・貸方を人名勘定の「相手が借りている側」「相手が貸している側」の名前だと言い直している。
// 「前の単元」は同じ単元の中で同じ単元を指す
describe("航海の儲けと複式の発見のふりかえり(Issue #1098)", () => {
  const body = readFileSync("content/topics/birth-of-double-entry/venture-profit-and-double-entry.md", "utf8");
  const review = body.slice(body.indexOf("## ふりかえり"));

  it("前の単元の言い方として5つの要素と仕訳の言葉を引かない", () => {
    expect(review).not.toContain("前の単元で「左と右の呼び名」と言った");
  });

  it("前の単元(覚え書きと人名勘定)の説明を受けて借方・貸方を振り返る", () => {
    expect(review).toContain("相手が借りている側");
    expect(review).toContain("相手が貸している側");
  });
});
