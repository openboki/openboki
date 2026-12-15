"use client";

import { useEffect, useRef } from "react";

/**
 * 結果ペインの用語ボタン(button.term)をroving tabindexにし、Tab停止を1つにまとめて矢印キーで移れるようにする。
 * 科目の数だけTabで通ると「次へ →」が遠い(Issue #265、#1023)。返り値はペインの包みの要素に渡す。
 */
export function useRovingTerms() {
  const root = useRef<HTMLDivElement>(null);
  const active = useRef<HTMLButtonElement | null>(null);
  const activeAccount = useRef<string | null>(null);

  const terms = () => [...(root.current?.querySelectorAll<HTMLButtonElement>("button.term") ?? [])];
  useEffect(() => {
    const list = terms();
    // 同じ科目が試算と元帳の両方に並ぶので、まずフォーカスしたボタンそのものを探す
    const current =
      list.find((b) => b === active.current) ??
      list.find((b) => b.closest("[data-account]")?.getAttribute("data-account") === activeAccount.current) ??
      list[0];
    for (const b of list) b.tabIndex = b === current ? 0 : -1;
  });
  const onKeyDown = (e: React.KeyboardEvent) => {
    // ポップオーバーの中身はポータル越しにイベントが届くので、科目名そのものの打鍵だけを扱う
    const list = terms();
    const i = list.indexOf(e.target as HTMLButtonElement);
    if (i < 0) return;
    const next = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: list.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const target = list[Math.min(Math.max(next, 0), list.length - 1)];
    for (const b of list) b.tabIndex = b === target ? 0 : -1;
    target.focus();
  };
  const onFocus = (e: React.FocusEvent) => {
    if (!terms().includes(e.target as HTMLButtonElement)) return;
    active.current = e.target as HTMLButtonElement;
    activeAccount.current = e.target.closest("[data-account]")?.getAttribute("data-account") ?? null;
  };

  return { ref: root, onKeyDown, onFocus };
}
