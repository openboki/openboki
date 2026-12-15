"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { JournalLine } from "@/lib/accounting";
import { FIRST_UNIT_AFTER_TUTORIAL, updateTutorial } from "@/lib/tutorial-store";
import { SpotlightRing, useTargetRect } from "./spotlight";

// 操作しながら使い方を覚えるツアー。対象を明るく残して周りを暗くし、ユーザーの操作が済むまで待つ(docs/ide-design.md)

export type TourPane = "guide" | "work" | "result";

export interface TourContext {
  stepIndex: number;
  postedCount: number;
  debit: JournalLine[];
  credit: JournalLine[];
}

interface TourStep {
  target?: string;
  // スマートフォンでは1ペインずつ表示するので、対象のあるペインへ切り替える
  pane?: TourPane;
  title: string;
  body: string;
  // 操作が済んだらtrue。無ければ「次へ」で進む
  done?: (ctx: TourContext) => boolean;
  waiting?: string;
  // ボタンを押す段は、押し終えたら次の段へ進む(無くなったボタンを案内し続けないため)。
  // 入力の段は打鍵の途中で条件を満たすことがあり、進めるとフォーカスを奪うので付けない
  autoAdvance?: boolean;
}

// 6段目の文言が画面の数値と一致するよう、科目だけでなく金額まで確かめる
const hasLine = (lines: JournalLine[], account: string, amount: number) => lines.some((l) => l.account === account && l.amount === amount);

const STEPS: TourStep[] = [
  { title: "会計IDEへようこそ", body: "2分で使い方を体験します。実際に1件記帳してみましょう。いつでもスキップできます。" },
  { target: "guide", pane: "guide", title: "ここはガイド", body: "物語と「やること」を読む場所です。ステップごとに短い説明を読んだら、すぐ手を動かします。" },
  { target: "next-button", title: "次へ進む", body: "「次へ →」を押して、最初の課題に進みましょう。", done: (c) => c.stepIndex >= 1, waiting: "「次へ →」を押してください", autoAdvance: true },
  { target: "journal-debit", pane: "work", title: "借方(左)に書く", body: "科目に「現金」、金額に100000と入れます。科目は途中まで打つと候補が出ます。", done: (c) => hasLine(c.debit, "cash", 100000), waiting: "借方に 現金100,000を入れてください" },
  { target: "journal-credit", pane: "work", title: "貸方(右)に書く", body: "科目に「資本金」、金額に100000と入れます。", done: (c) => hasLine(c.credit, "capital_stock", 100000), waiting: "貸方に 資本金100,000を入れてください" },
  { target: "impact", pane: "work", title: "影響がその場で見える", body: "資産 +100,000、純資産 +100,000。借方と貸方の合計も一致しました。記帳する前に、何が動くかが分かります。" },
  { target: "post-button", pane: "work", title: "記帳する", body: "「記帳する」を押します(金額欄でEnterでも記帳できます)。", done: (c) => c.postedCount >= 1, waiting: "「記帳する」を押してください", autoAdvance: true },
  { target: "statements", pane: "result", title: "ここは結果", body: "お店の持ち物と元手を並べた表(貸借対照表)に現金と資本金が現れ、増えた額が「+」付きで出ました。記帳のたびにここが動きます。表の名前や科目名に触れると意味が出ます。" },
  { target: "shape", pane: "result", title: "会社のかたち", body: "上の帯は、左の資産が右の負債と純資産でまかなわれている様子です。帯の幅が記帳で変わっていきます。" },
  { target: "hint", pane: "guide", title: "迷ったら", body: "「ヒントを見る」で手がかりが出ます。答えを変えて2回間違えると「答えを見る」も使えます。" },
  { target: "help-button", title: "困ったら「使い方」", body: "右上の「使い方」と見出し横の ? で、いつでも説明を読めます。「使い方」からこのチュートリアルもやり直せます。" },
  { title: "できました", body: "使い方は以上です。ここからは3級パスの最初の単元で、カフェを開業するところから始めましょう。" },
];

const FOCUSABLE = "input:not([disabled]), button:not([disabled])";
const NEXT_BUTTON_STAGE = STEPS.findIndex((s) => s.target === "next-button");
const RESULT_STAGE = STEPS.findIndex((s) => s.target === "statements");
// tutorial/first-entryで仕訳課題があるステップ
const JOURNAL_UNIT_STEP = 1;

export function TutorialTour({
  ctx,
  pane,
  paneLabels,
  onExit,
  onPane,
  onLeaveUnit,
  returnTo,
}: {
  ctx: TourContext;
  pane: TourPane;
  paneLabels: Record<TourPane, string>;
  onExit: () => void;
  onPane: (pane: TourPane) => void;
  onLeaveUnit: () => void;
  // 単元の初回バナーから寄り道してきたときの戻り先。最後のカードを3級パスの最初の単元ではなくここへ向ける(Issue #651)
  returnTo?: { href: string; title: string };
}) {
  const [index, setIndex] = useState(0);
  const step = STEPS[index];
  const rect = useTargetRect(step.target, { reveal: true });
  const last = index === STEPS.length - 1;
  const satisfied = step.done ? step.done(ctx) : true;
  const card = useRef<HTMLDivElement>(null);
  // 入力欄を使ったまま段を進めたときは、カードへフォーカスを移さない(Issue #446)
  const keepFocus = useRef(false);
  // 記入の段で先に記帳した瞬間を捉える。件数の大小で見ると、記帳後に「← 前へ」で記入の段をたどり直せなくなる(Issue #437)
  const [seenPosted, setSeenPosted] = useState(ctx.postedCount);
  const justPosted = ctx.postedCount > seenPosted;
  if (ctx.postedCount !== seenPosted) setSeenPosted(ctx.postedCount);

  // 本体の「← 前へ」で最初のステップへ戻ると、記入以降の段の対象や文言が画面と合わなくなるので、「次へ →」を待つ段へ戻す(Issue #96)
  if (index > NEXT_BUTTON_STAGE && ctx.stepIndex === 0) setIndex(NEXT_BUTTON_STAGE);
  // 記入の段のまま本体が仕訳ステップより先へ進むと、下書きが消えて仕訳欄の無い画面に記入を求め続けるので、結果の段へ送る(Issue #215)。
  // postedCountで判定しないのは、記帳後に「← 前へ」で戻った場合は記入の段をたどり直せるようにするため
  else if (index > NEXT_BUTTON_STAGE && index < RESULT_STAGE && (ctx.stepIndex > JOURNAL_UNIT_STEP || justPosted)) setIndex(RESULT_STAGE);
  else if (step.autoAdvance && satisfied) setIndex(index + 1);

  useEffect(() => {
    if (!step.pane) return;
    onPane(step.pane);
    // 前のペインでのスクロールを持ち越すと、切り替え先の対象の先頭が画面外になりカードが内容に重なる
    window.scrollTo(0, 0);
  }, [step.pane, onPane]);

  // 開いた時と段が変わった時にカードへフォーカスを移す。吹き出しはDOMの末尾にあり、
  // 操作待ちの段では主ボタンが無効になってフォーカスがbodyに落ちるため(Issue #51)。
  // 「次へ →」でステップが変わった時も、続きの操作はカードにあるので移す(Issue #84)
  useEffect(() => {
    if (keepFocus.current) {
      keepFocus.current = false;
      return;
    }
    card.current?.focus();
  }, [index, ctx.stepIndex]);

  // 入力の段を済ませた学習者がTabで案内先より後ろの欄へ移ったら、その欄を使ったまま次の段へ進める。
  // カードの「次へ」はDOMの末尾で入力欄からは遠く、進めないと貸方を書く間も「借方に書く」が残る(Issue #446)。
  // マウスで移った学習者はカードの「次へ」を押せるので、これまでどおりカードで進める
  const leavesForward = !!step.done && !step.autoAdvance && satisfied && !!step.target;
  useEffect(() => {
    if (!leavesForward) return;
    let tabbed = false;
    const onKeyDown = (e: KeyboardEvent) => {
      tabbed = e.key === "Tab" && !e.shiftKey;
    };
    const onFocusIn = (e: FocusEvent) => {
      if (!tabbed) return;
      tabbed = false;
      const el = e.target as HTMLElement;
      const area = document.querySelector(`[data-tour="${step.target}"]`);
      if (!area || area.contains(el) || el.closest("[data-tour-card]")) return;
      if (!(area.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING)) return;
      keepFocus.current = true;
      setIndex(index + 1);
    };
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("focusin", onFocusIn);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("focusin", onFocusIn);
    };
  }, [leavesForward, step.target, index]);

  // 最後のカードを読んだら、閉じずにタブを離れても済んだ扱いにする(Issue #397)
  useEffect(() => {
    if (last) updateTutorial({ status: "done" });
  }, [last]);

  const finish = () => {
    updateTutorial({ status: "done" });
    onExit();
  };
  const skip = () => {
    // 最後のカードまで来ていれば完了扱い。途中なら「スキップ」として記録し、あとで「使い方」からやり直せる。
    // 案内を止めたことが「使い方」のチェックに映るようenabledも切る(Issue #165)
    updateTutorial(last ? { status: "done" } : { status: "skipped", enabled: false });
    onExit();
  };
  const next = () => {
    if (last) return finish();
    setIndex(index + 1);
  };

  // 対象が画面に無い(スマートフォンで別タブ)ときはカードだけ出す
  const spotlight = rect && rect.width > 0 ? rect : null;
  const cardStyle = spotlight ? placeCard(spotlight) : { left: "50%", bottom: "6rem", transform: "translateX(-50%)" };
  // 学習者が自分で別のタブへ移った時は、タップを打ち消さずに戻り方を示す(Issue #250)。
  // PC幅では対象が見えているので出さない
  const awayPane = step.pane && pane !== step.pane && !spotlight ? step.pane : null;

  // カードはDOMの末尾にあり、操作待ちの段のTabはページ先頭へ戻って画面全体を抜けることになるので、案内先へ直接移す(Issue #208)
  const tabToTarget = (e: React.KeyboardEvent) => {
    if (e.key !== "Tab" || e.shiftKey || satisfied || !spotlight) return;
    const area = document.querySelector<HTMLElement>(`[data-tour="${step.target}"]`);
    const field = area?.matches(FOCUSABLE) ? area : area?.querySelector<HTMLElement>(FOCUSABLE);
    if (!field) return;
    e.preventDefault();
    field.focus();
  };

  return (
    <div className="fixed inset-0 z-50 pointer-events-none" role="dialog" aria-modal="false" aria-label="チュートリアル">
      {spotlight ? (
        <SpotlightRing rect={spotlight} />
      ) : (
        <div className="absolute inset-0 bg-foreground/30" />
      )}
      {/* 「使い方」や「?」と同じくEscで閉じる(Issue #1042)。ツアーは非モーダルで案内先の入力欄にもEscの用途があるので、カードの中だけで拾う */}
      <div ref={card} data-tour-card tabIndex={-1} role="group" onKeyDown={(e) => e.key === "Escape" && skip()} aria-labelledby="tutorial-tour-title" aria-describedby="tutorial-tour-body" className="pointer-events-auto absolute w-80 max-w-[calc(100vw-2rem)] rounded-lg border bg-background p-4 shadow-lg text-sm space-y-2 focus:outline-none" style={cardStyle}>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            チュートリアル{index + 1} / {STEPS.length}
          </span>
          {/* 操作待ちの段では「次へ」が無効なので、スキップがカードの最後の操作になる */}
          <button type="button" className="underline" onClick={skip} onKeyDown={tabToTarget}>
            {last ? "閉じる" : "スキップ"}
          </button>
        </div>
        <p id="tutorial-tour-title" className="font-semibold">{step.title}</p>
        <p id="tutorial-tour-body">{last && returnTo ? `使い方は以上です。「${returnTo.title}」に戻って、続きを学びましょう。` : step.body}</p>
        {/* 入力の段は自動で進まないので、済んだことと、画面下の「次へ →」ではなくカードの「次へ」を押すことを示す(Issue #166) */}
        {step.waiting && (
          <p className="text-xs text-primary" aria-live="polite">
            {satisfied ? "できました。このカードの「次へ」で進みます" : step.waiting}
          </p>
        )}
        {awayPane && (
          <div className="flex items-center justify-between gap-2 rounded-md bg-muted/60 p-2 text-xs">
            <span>「{paneLabels[awayPane]}」のタブに戻ると続けられます</span>
            <Button size="sm" variant="outline" onClick={() => onPane(awayPane)}>
              {paneLabels[awayPane]}に戻る
            </Button>
          </div>
        )}
        <div className="flex justify-end gap-2 pt-1">
          {last ? (
            <>
              <Button size="sm" variant="outline" onClick={finish}>
                閉じる
              </Button>
              {/* 次の単元へ送るのでチュートリアル単元も完了にする。startedのまま残るとトップが「続きから」で引き戻す(Issue #310) */}
              <Button
                size="sm"
                asChild
                onClick={() => {
                  onLeaveUnit();
                  finish();
                }}
              >
                {returnTo ? <Link href={returnTo.href}>「{returnTo.title}」へ戻る</Link> : <Link href={`/units/${FIRST_UNIT_AFTER_TUTORIAL}`}>3級パスの最初の単元へ</Link>}
              </Button>
            </>
          ) : (
            <Button size="sm" onClick={next} disabled={!satisfied}>
              {index === 0 ? "はじめる" : "次へ"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function placeCard(r: DOMRect): React.CSSProperties {
  const margin = 12;
  const cardHeight = 200;
  const cardWidth = 320;
  const below = r.bottom + margin + cardHeight < window.innerHeight;
  const above = r.top - margin - cardHeight >= margin;
  // ガイドのような高さいっぱいの案内先は上下に入らず、案内先そのものに重なるので左右へ逃がす(Issue #369)
  if (!below && !above) {
    const sideTop = Math.min(Math.max(margin, r.top), window.innerHeight - cardHeight - margin);
    if (r.right + margin + cardWidth + margin <= window.innerWidth) return { left: r.right + margin, top: sideTop };
    if (r.left - margin - cardWidth >= margin) return { left: r.left - margin - cardWidth, top: sideTop };
  }
  const top = below ? r.bottom + margin : Math.max(margin, r.top - margin - cardHeight);
  const left = Math.min(Math.max(margin, r.left), window.innerWidth - cardWidth - margin);
  return { left, top };
}
