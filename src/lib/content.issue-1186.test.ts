import { describe, expect, it } from "vitest";
import { accountMap, misconceptionMap, unitMap } from "./content";

// Issue #1186: 「約束を紙にする」が「手形は満期日まで銀行に持っていってもお金に換わりません」と言い切っていた。
// 手形は満期日前に割り引いて換金でき、裏書で支払いにも使えるので、小切手との違いは
// 「満期日が来るまで振り出した人から払ってもらえない」という支払いを受ける日の話として書く
const unit = unitMap.get("receivables-and-payables/promissory-notes")!;

// 「満期日まで(お金に)換えられない」「満期日まで換わらない」「銀行に持っていってもお金に換わらない」の言い切り
const cashingDenied = [/銀行に持っていってもお金に換わ/, /満期日まで(は|お金に)*換/];

describe("手形の満期日前の換金を否定しない", () => {
  it("単元の本文・feedback・hintに換金を否定する文が無い", () => {
    for (const re of cashingDenied) expect(unit.body).not.toMatch(re);
  });

  it("本文は満期日まで払ってもらえないことを小切手との違いとして書く", () => {
    expect(unit.body).toContain("満期日が来るまで");
    expect(unit.body).toContain("払ってもらえません");
  });

  it.each(["note_received_is_money", "note_reduces_deposit_at_issue", "check_treated_as_note"])("誤解 %s の見方に換金を否定する文が無い", (id) => {
    const m = misconceptionMap.get(id)!;
    for (const re of cashingDenied) expect(m.correct).not.toMatch(re);
  });

  it("受取手形のwhyに換金を否定する文が無い", () => {
    const why = accountMap.get("notes_receivable")!.why;
    for (const re of cashingDenied) expect(why).not.toMatch(re);
  });
});
