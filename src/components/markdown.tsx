import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import wikiLink from "remark-wiki-link";
import { accountList, accountMap, glossaryMap } from "@/lib/content";
import { findAccountByName } from "@/lib/accounting";
import { parseJournalBlock, toEntryLines } from "@/lib/journal-block";
import { parse as parseYaml } from "yaml";
import { Figure, type FigureSpec } from "./figures/figure";
import { Term } from "./term";
import { JournalEditor } from "./journal-editor";
import { fromJournalEntry } from "@/lib/journal-editable";

// 単元本文の描画。[[id|表示語]]は用語ポップオーバー、```journalは仕訳エディタ(読み取り専用)になる

const TERM_HREF = /^\/glossary#(.+)$/;

// 用語ボタンはatomic inlineなので直後で改行でき、閉じ括弧や句読点だけが行頭に回る。行頭禁則の文字を用語と一緒に折り返さない単位へまとめる
const NO_LINE_START = /^[」』）)】〕〉》。、，．,.！？!?：；・…ー]+/;

type HastNode = { type: string; value?: string; tagName?: string; properties?: { className?: unknown }; children?: HastNode[] };

// remark-wiki-linkはclassNameを空白区切りの文字列で渡す
const isTermLink = (n: HastNode) =>
  n.type === "element" && n.tagName === "a" && typeof n.properties?.className === "string" && n.properties.className.split(" ").includes("term");

function keepTermWithPunctuation(node: HastNode) {
  const children = node.children;
  if (!children) return;
  for (let i = 0; i < children.length; i++) {
    const next = children[i + 1];
    const head = next?.type === "text" ? NO_LINE_START.exec(next.value!)?.[0] : undefined;
    if (isTermLink(children[i]) && head) {
      const group: HastNode = {
        type: "element",
        tagName: "span",
        properties: { className: ["whitespace-nowrap"] },
        children: [children[i], { type: "text", value: head }],
      };
      const rest = next.value!.slice(head.length);
      children.splice(i, 2, group, ...(rest ? [{ type: "text", value: rest }] : []));
    } else {
      keepTermWithPunctuation(children[i]);
    }
  }
}

const rehypeKeepTermWithPunctuation = () => keepTermWithPunctuation;

const components: Components = {
  a: ({ href, className, children }) => {
    const m = href ? TERM_HREF.exec(href) : null;
    if (m && typeof className === "string" && className.includes("term")) {
      const entry = glossaryMap.get(m[1]);
      if (!entry) throw new Error(`用語${m[1]}が用語集にありません`);
      // [[id]]と書かれた(表示語が無い)ときは用語の名前を出す
      const label = String(children) === entry.id ? entry.name : children;
      return <Term entry={entry}>{label}</Term>;
    }
    return <a href={href}>{children}</a>;
  },
  // 仕訳ブロックをdivで描画するため、preは素通しにする
  pre: ({ children }) => <>{children}</>,
  code: ({ className, children }) => {
    if (className === "language-journal") {
      const lines = parseJournalBlock(String(children));
      const entry = toEntryLines(lines, (name) => findAccountByName(name, accountList)?.id);
      return (
        <div className="my-4">
          <JournalEditor accounts={accountList} value={fromJournalEntry(entry, accountMap)} readOnly />
        </div>
      );
    }
    if (className === "language-figure") {
      // ビルド時にveliteが検査済みなので、ここでは解釈するだけ
      return <Figure spec={parseYaml(String(children)) as FigureSpec} />;
    }
    return className ? (
      <pre>
        <code className={className}>{children}</code>
      </pre>
    ) : (
      <code>{children}</code>
    );
  },
};

export function Markdown({ body }: { body: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[
        remarkGfm,
        [
          wikiLink,
          {
            aliasDivider: "|",
            pageResolver: (name: string) => [name],
            hrefTemplate: (id: string) => `/glossary#${id}`,
            wikiLinkClassName: "term",
            newClassName: "term-missing",
            permalinks: [...glossaryMap.keys()],
          },
        ],
      ]}
      rehypePlugins={[rehypeKeepTermWithPunctuation]}
      components={components}
    >
      {body}
    </ReactMarkdown>
  );
}
