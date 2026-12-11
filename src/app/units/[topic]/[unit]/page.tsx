import { Fragment } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { units } from "#content";
import { dependsOnUnit, glossaryMap, ideAccountList, misconceptionMap, nextUnit, pathsOfUnit, sortedTopics, unitMap } from "@/lib/content";
import { Markdown } from "@/components/markdown";
import { pageMetadata } from "@/lib/site";
import { IdeShell, type MisconceptionInfo } from "@/components/ide/ide-shell";

// 一覧に無いパラメータはnot-found.tsxの404に流す。ページでnotFound()を呼ぶと応答が__next_error__になり、
// テーマ初期化スクリプトを含まないHTMLで白い画面が出る(#726)
export const dynamicParams = false;

export function generateStaticParams() {
  return units.map((u) => {
    const [topic, unit] = u.id.split("/");
    return { topic, unit };
  });
}

export async function generateMetadata({ params }: { params: Promise<{ topic: string; unit: string }> }): Promise<Metadata> {
  const { topic, unit: unitSlug } = await params;
  const unit = unitMap.get(`${topic}/${unitSlug}`);
  return unit ? pageMetadata({ path: `/units/${unit.id}`, title: unit.title, description: unit.summary }) : {};
}

export default async function UnitPage({ params }: { params: Promise<{ topic: string; unit: string }> }) {
  const { topic: topicId, unit: unitSlug } = await params;
  const unit = unitMap.get(`${topicId}/${unitSlug}`);
  if (!unit) notFound();
  const next = nextUnit(unit);
  const learningPaths = pathsOfUnit(unit.id);
  // 非表示テーマ(チュートリアル)にだけ、バナーから来た単元へ戻るリンクの宛先を渡す。
  // ?from=の値をこの一覧で検証し、任意のURLへ飛ばさない(Issue #224)
  const shownTopics = new Set(sortedTopics.map((t) => t.id));
  const returnTitles = shownTopics.has(unit.topic) ? undefined : Object.fromEntries(units.filter((u) => shownTopics.has(u.topic)).map((u) => [u.id, u.title]));

  const misconceptions: Record<string, MisconceptionInfo> = {};
  for (const m of misconceptionMap.values()) {
    const remediation = unitMap.get(m.remediation)!;
    misconceptions[m.id] = { id: m.id, name: m.name, description: m.description, correct: m.correct, remediation: { id: remediation.id, title: remediation.title, isLater: dependsOnUnit(remediation, unit.id) } };
  }

  return (
    <IdeShell
      unit={{
        id: unit.id,
        title: unit.title,
        kind: unit.kind,
        company: unit.scenario.company,
        era: unit.scenario.era,
        currency: unit.scenario.currency,
        view: unit.scenario.view,
        opening: unit.scenario.opening,
        steps: unit.steps.map((s) => ({ title: s.title, task: s.task, illustration: s.illustration })),
        next: next ? { id: next.id, title: next.title } : undefined,
        requires: unit.requires.map((id) => ({ id, title: unitMap.get(id)!.title })),
      }}
      accounts={ideAccountList(unit)}
      netIncomeTerm={glossaryMap.get("net_income")!}
      balanceSheetTerm={glossaryMap.get("balance_sheet")!}
      incomeStatementTerm={glossaryMap.get("income_statement")!}
      misconceptions={misconceptions}
      returnTitles={returnTitles}
      narratives={unit.steps.map((s, i) => (
        <Fragment key={i}>
          <Markdown body={s.narrative} />
          {/* 「次の単元」ボタンはテーマ順なので、別のパスから来た学習者にはパスの続きへ戻る道をここで出す(Issue #623) */}
          {i === unit.steps.length - 1 && learningPaths.length > 0 && (
            <section className="not-prose mt-6 space-y-2 border-t pt-4 text-sm">
              <h3 className="font-medium">この単元を含む学習パス</h3>
              <ul className="space-y-1">
                {learningPaths.map((p) => (
                  <li key={p.id}>
                    <Link href={`/paths/${p.id}`} className="underline">
                      {p.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {/* 出典はふりかえりの下に並べる(ADR 0009) */}
          {i === unit.steps.length - 1 && unit.sources.length > 0 && (
            <section className="not-prose mt-6 space-y-2 border-t pt-4 text-sm">
              <h3 className="font-medium">出典</h3>
              <ul className="space-y-1">
                {unit.sources.map((src) => (
                  <li key={src.title}>
                    <p>{src.title}</p>
                    {src.note && <p className="text-muted-foreground">{src.note}</p>}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </Fragment>
      ))}
    />
  );
}
