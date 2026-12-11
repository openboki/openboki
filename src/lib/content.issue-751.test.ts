import { describe, expect, it } from "vitest";
import { conceptMap } from "./content";

// Issue #751: 人名勘定のsummaryが、代金の受け取りを「こちらが相手に負う分」に括っていた。
// 受け取りは相手の負いが減る行で、反対側(右)に書く。単元本文と誤解personal_account_reduction_on_its_sideの見方に合わせる
describe("人名勘定のsummary", () => {
  const summary = conceptMap.get("personal_account")!.summary;

  it("受け取った・払ったを、こちらや相手が新しく負う分として括らない", () => {
    expect(summary).not.toContain("こちらが相手に負う分(受け取った");
    expect(summary).not.toContain("相手がこちらに負う分(売った、払った)");
  });

  it("受け取った・払ったを、負いが減る行として説明する", () => {
    expect(summary).toMatch(/負いが減る行\(払った\)/);
    expect(summary).toMatch(/負いが減る行\(受け取った\)/);
  });
});
