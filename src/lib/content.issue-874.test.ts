import { describe, expect, it } from "vitest";
import { findAccountByName, matchesAccountQuery } from "./accounting";
import { accountList as accounts } from "./content";

// Issue #874: 貸倒引当金・貸倒損失は「貸し倒れ〜」の別名を持つのに、繰入と戻入には無く、送り仮名付きで打つと科目として読まれなかった
describe("貸倒引当金繰入・戻入の送り仮名付きの別名(Issue #874)", () => {
  it.each([
    ["貸し倒れ引当金繰入", "provision_for_doubtful_accounts"],
    ["貸し倒れ引当金繰入額", "provision_for_doubtful_accounts"],
    ["貸し倒れ引当金戻入", "reversal_of_allowance"],
    ["貸し倒れ引当金戻入益", "reversal_of_allowance"],
  ])("「%s」で%sが引ける", (typed, id) => {
    expect(findAccountByName(typed, accounts)?.id).toBe(id);
    expect(accounts.filter((a) => matchesAccountQuery(a, typed)).map((a) => a.id)).toEqual([id]);
  });
});
