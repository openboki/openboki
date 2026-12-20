"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { type AccountInfo, findAccountByReading, groupAccountCandidates } from "@/lib/accounting";
import { ELEMENT_STYLE } from "@/lib/elements";
import { Input } from "@/components/ui/input";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";

// 仕訳帳の科目入力。候補を5要素ごとにまとめ、要素色の見出しで科目名と分類を見分けられるようにする(docs/ide-design.md 8章)。
// ブラウザの <datalist> は描画を制御できず、科目名と要素名が同じ見た目で並んで紛らわしかった(Issue #17)

interface Props {
  accounts: AccountInfo[];
  value: string;
  onChange: (value: string) => void;
  onCompositionChange?: (composing: boolean) => void;
  "aria-label": string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  placeholder?: string;
  className?: string;
}

export function AccountCombobox({ accounts, value, onChange, onCompositionChange, placeholder, className, "aria-label": ariaLabel, "aria-invalid": ariaInvalid, "aria-describedby": ariaDescribedBy }: Props) {
  const id = useId();
  const listId = `${id}-list`;
  const optionId = (accountId: string) => `${id}-${accountId}`;
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  // nullは候補を指していない状態。開いただけで先頭を指すと、Enterで選んでいない科目が入る(Issue #159)
  const [active, setActive] = useState<number | null>(null);

  const query = value.trim();
  const groups = useMemo(() => groupAccountCandidates(accounts, query), [accounts, query]);
  const options = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  // 候補が1件だけで、それが正式名と完全に一致したら選び終えたとみなして閉じる。別名では閉じず、正式名を見せる
  const shown = open && options.length > 0 && !(options.length === 1 && options[0].name === query);
  const activeIndex = active === null ? null : Math.min(active, options.length - 1);
  const activeOption = shown && activeIndex !== null ? options[activeIndex] : undefined;

  useEffect(() => {
    if (activeOption) document.getElementById(`${id}-${activeOption.id}`)?.scrollIntoView({ block: "nearest" });
  }, [activeOption, id]);

  const select = (account: AccountInfo) => {
    onChange(account.name);
    setOpen(false);
    inputRef.current?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // 変換中のEnterや矢印はIMEのもの。読みで候補が出ていても奪わない
    if (e.nativeEvent.isComposing) return;
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (shown) setActive(activeIndex === null ? 0 : Math.min(activeIndex + 1, options.length - 1));
        else {
          setActive(0);
          setOpen(true);
        }
        break;
      case "ArrowUp":
        e.preventDefault();
        if (shown) setActive(activeIndex === null ? options.length - 1 : Math.max(activeIndex - 1, 0));
        break;
      case "Enter":
        // 候補を確定するだけで、フォーム(記帳する)は送信しない
        if (shown) {
          e.preventDefault();
          if (activeOption) select(activeOption);
        } else {
          // 完全一致で一覧だけ隠れたopenを残すと、記帳で空に戻った欄に一覧が開き直し、先頭が指された状態になる
          setOpen(false);
        }
        break;
      case "Escape":
        if (shown) {
          e.preventDefault();
          setOpen(false);
        }
        break;
      case "Tab":
        setOpen(false);
        break;
    }
  };

  return (
    <Popover open={shown}>
      <PopoverAnchor asChild>
        <Input
          ref={inputRef}
          role="combobox"
          aria-label={ariaLabel}
          aria-invalid={ariaInvalid}
          aria-describedby={ariaDescribedBy}
          aria-autocomplete="list"
          aria-expanded={shown}
          aria-controls={listId}
          aria-activedescendant={activeOption ? optionId(activeOption.id) : undefined}
          autoComplete="off"
          placeholder={placeholder}
          value={value}
          className={className}
          onChange={(e) => {
            onChange(e.target.value);
            setActive(e.target.value.trim() ? 0 : null);
            setOpen(true);
          }}
          onCompositionStart={() => onCompositionChange?.(true)}
          onCompositionEnd={() => onCompositionChange?.(false)}
          // onFocusで開くと「行を追加」からのフォーカス移動でも開き、リストが「行を追加」を覆って次の押下が候補に当たる(Issue #104)
          onClick={() => {
            if (!open) setActive(null);
            setOpen(true);
          }}
          onBlur={() => {
            setOpen(false);
            // 読みや漢字の一部のままだと科目として数えられず、金額が合計に入らない(Issue #236)。select()はフォーカスを戻すので使わない
            if (!query) return;
            const account = options.length === 1 ? options[0] : findAccountByReading(query, options);
            if (account && account.name !== value) onChange(account.name);
          }}
          onKeyDown={onKeyDown}
        />
      </PopoverAnchor>
      <PopoverContent
        align="start"
        // 横向きのスマホでは上下どちらにも18remが無い。固定の高さのままだと画面外にはみ出し、先頭の候補に届かない(Issue #125)
        className="block w-[min(20rem,calc(100vw-2rem))] max-h-[min(18rem,var(--radix-popover-content-available-height))] overflow-y-auto overscroll-contain p-1"
        onOpenAutoFocus={(e) => e.preventDefault()}
        onCloseAutoFocus={(e) => e.preventDefault()}
        // 候補行・余白・スクロールバーを押しても入力欄をblurさせない(blurすると一覧が閉じる)。スクロールバーの操作自体は止まらない
        onMouseDown={(e) => e.preventDefault()}
        onInteractOutside={(e) => {
          if (e.target === inputRef.current) e.preventDefault();
        }}
      >
        <div role="listbox" id={listId} aria-label="科目の候補">
          {/* 前方一致と部分一致で同じ要素の見出しが2度出るので、keyとidは並び順で付ける */}
          {groups.map(({ element, items, partial }, index) => {
            // 仮勘定と口別の勘定はどの要素でもないので、ElementBadgeと同じく要素の色と記号を使わない
            const s =
              element === "temporary" || element === "mixed"
                ? { bg: "bg-popover", text: "text-muted-foreground", border: "border-border", symbol: null, label: element === "temporary" ? "仮勘定" : "口別の勘定" }
                : ELEMENT_STYLE[element];
            const groupId = `${id}-group-${index}`;
            // 段の境目に区切りを出し、2度目の同じ見出しを別の分類に見せない(Issue #1031)。listboxの子はgroupかoptionなので、区切りはグループの中に置いて名前にも含める
            const tierId = partial && index > 0 && !groups[index - 1].partial ? `${id}-partial` : undefined;
            return (
              <div key={index} role="group" aria-labelledby={tierId ? `${tierId} ${groupId}` : groupId}>
                {tierId && (
                  <div id={tierId} className="mt-1 border-t px-2 pt-1.5 pb-1 text-[11px] text-muted-foreground">
                    名前の途中に一致
                  </div>
                )}
                <div id={groupId} className={`sticky top-0 z-10 flex items-center gap-1 rounded-sm border px-2 py-1 text-[11px] font-semibold ${s.bg} ${s.text} ${s.border}`}>
                  {s.symbol && <span aria-hidden>{s.symbol}</span>}
                  {s.label}
                </div>
                {items.map((account) => (
                  <div
                    key={account.id}
                    id={optionId(account.id)}
                    role="option"
                    aria-selected={account === activeOption}
                    className={`flex cursor-pointer touch-manipulation items-baseline gap-2 rounded-r-sm border-l-2 px-2 py-1.5 ${s.border} ${account === activeOption ? "bg-accent ring-2 ring-inset ring-ring" : ""}`}
                    onMouseMove={() => setActive(options.indexOf(account))}
                    onClick={() => select(account)}
                  >
                    <span className="shrink-0 text-sm font-medium text-foreground">
                      {account.name}
                      {account.contra && <span className="text-muted-foreground">(控除)</span>}
                    </span>
                    <span className="ml-auto truncate text-xs text-muted-foreground">{account.short}</span>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
