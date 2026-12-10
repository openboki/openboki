import { describe, expect, it } from "vitest";
import { HELP_TOPICS, canShowTarget, currentTopics, helpTopic, onView, topicBody } from "./help-topics";

// Issue #677: view: noneの単元で「使い方」が画面に無い仕訳帳・元帳・さかのぼりを案内していた

const BOOK_IDS = ["journal", "impact", "posted", "ledger", "rewind"];
const base = { postedCount: 2, isLast: false, hasHint: true, currency: "ドゥカート" } as const;

describe("issue 677", () => {
  it.each(["observe", "calc"] as const)("view: none(%s)では記帳の場を前提にした項目を出さない", (taskType) => {
    const ctx = { ...base, taskType, view: "none" } as const;
    const shown = HELP_TOPICS.filter((t) => onView(t, ctx)).map((t) => t.id);
    const current = currentTopics(ctx).map((t) => t.id);
    for (const id of BOOK_IDS) {
      expect(shown).not.toContain(id);
      expect(current).not.toContain(id);
      expect(canShowTarget(helpTopic(id), ctx)).toBe(false);
    }
    expect(HELP_TOPICS.filter((t) => (t.category === "work" || t.category === "result") && onView(t, ctx))).toEqual([]);
    expect(topicBody(helpTopic("guide"), ctx)).not.toContain("仕訳帳");
  });

  it.each(["ledger", "statements"] as const)("view: %sでは従来どおり出す", (view) => {
    const ctx = { ...base, taskType: "post", view } as const;
    const shown = HELP_TOPICS.filter((t) => onView(t, ctx)).map((t) => t.id);
    expect(shown).toEqual(expect.arrayContaining(BOOK_IDS));
    expect(topicBody(helpTopic("guide"), ctx)).toContain("仕訳帳の金額欄");
  });
});
