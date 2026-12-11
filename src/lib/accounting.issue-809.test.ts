import { describe, expect, it } from "vitest";
import { type AccountInfo, findAccountByName } from "./accounting";

const account = (id: string, name: string, contra: boolean): AccountInfo => ({ id, name, aliases: [], element: "asset", contra, short: "", why: "" });
const accounts = [account("cash", "現金", false), account("allowance_for_doubtful_accounts", "貸倒引当金", true)];

describe("findAccountByName(Issue #809)", () => {
  it.each(["貸倒引当金(控除)", "貸倒引当金（控除）", " 貸倒引当金(控除) "])("評価勘定は候補の表記「%s」でも引ける", (name) => {
    expect(findAccountByName(name, accounts)?.id).toBe("allowance_for_doubtful_accounts");
  });

  it("評価勘定でない科目に(控除)を付けた語は引けない", () => {
    expect(findAccountByName("現金(控除)", accounts)).toBeUndefined();
  });
});
