import type { Progress } from "@/lib/progress";
import { FIRST_UNIT_AFTER_TUTORIAL, TUTORIAL_UNIT_ID, type TutorialStatus } from "@/lib/tutorial-store";

export interface HomeStartUnit {
  title: string;
  kind: string;
  nextId?: string;
  requires?: string[];
}

export interface HomeStartTarget {
  label: string;
  unitId: string;
  /** 勧める単元の前提(さらにその前提へたどる)のうち未完了で、今すぐ始められる単元。無ければ持たない */
  missing?: string[];
}

/** 前提をたどり、未完了で自分の前提が済んでいるもの(学び始める位置)をコンテンツの順で返す(Issue #1017) */
function missingRequires(units: Record<string, HomeStartUnit>, unitId: string, done: (id: string) => boolean): string[] {
  const found = new Set<string>();
  const seen = new Set<string>();
  const visit = (id: string) => {
    if (seen.has(id)) return;
    seen.add(id);
    const requires = (units[id]?.requires ?? []).filter((r) => units[r]);
    if (id !== unitId && !done(id) && requires.every(done)) found.add(id);
    // 済んだ前提の先も見る。途中から入った人は、済んだ単元の前提を飛ばしている
    requires.forEach(visit);
  };
  visit(unitId);
  return Object.keys(units).filter((id) => found.has(id));
}

/** トップの最初の導線を進捗から決める。nullは進捗なし(チュートリアルを勧める)、"all-done"は全単元を完了済み。
 * unitsはコンテンツの順で並べて渡す(未完了の単元を探す順になる) */
export function homeStartTarget(
  units: Record<string, HomeStartUnit>,
  progress: Progress["units"],
  tourStatus: TutorialStatus,
  recorded: string[] = [],
): HomeStartTarget | "all-done" | null {
  // コンテンツから消えた単元の進捗は無視する。ツアーが済んでいないチュートリアルは
  // 開くとステップ0から始まり直す(#44)ので、「続きから」を約束しない(Issue #317)
  const tutorialStarted = ([id, u]: [string, { status: string }]) => id === TUTORIAL_UNIT_ID && u.status === "started";
  const tourPending = tourStatus === "pending";
  let latest = Object.entries(progress)
    .filter((entry) => units[entry[0]] && !(tourPending && tutorialStarted(entry)))
    .sort(([, a], [, b]) => b.updatedAt.localeCompare(a.updatedAt));
  // ツアーを「閉じる」で抜けたチュートリアルはstartedのまま残るので、他の単元の進捗があればそちらを優先する(Issue #695)
  if (latest.some((entry) => !tutorialStarted(entry))) latest = latest.filter((entry) => !tutorialStarted(entry));
  const started = latest.find(([, u]) => u.status === "started");
  // ツアーを最後まで済ませたなら、残りは読むだけのステップなので完了と同じく次の単元を勧める(Issue #1049)
  if (started && !(tourStatus === "done" && tutorialStarted(started))) return { label: "続きから", unitId: started[0] };
  const completedId = latest[0]?.[0];
  if (!completedId) {
    // 未完了に戻した単元はprogressから外れるが、記録のある学習者なので初めての人として扱わない(Issue #656)
    const resetId = recorded.find((id) => units[id] && id !== TUTORIAL_UNIT_ID);
    return resetId ? { label: "続きから", unitId: resetId } : null;
  }
  const done = (id: string) => progress[id]?.status === "completed";
  const nextId = completedId === TUTORIAL_UNIT_ID ? FIRST_UNIT_AFTER_TUTORIAL : units[completedId].nextId;
  const next = (unitId: string): HomeStartTarget => {
    const missing = missingRequires(units, unitId, done);
    return missing.length > 0 ? { label: "次の単元へ", unitId, missing } : { label: "次の単元へ", unitId };
  };
  if (nextId && !done(nextId)) return next(nextId);
  // テーマ末尾の単元や、次の単元を先に終えていた場合は、コンテンツの順で最初の未完了の単元へ(Issue #360)。
  // nextUnitと同じく、3級の単元から歴史の単元へ誘導しないよう同じkindを優先する
  const remaining = Object.keys(units).filter((id) => id !== TUTORIAL_UNIT_ID && !done(id));
  const kind = units[completedId].kind;
  const fallback = remaining.find((id) => units[id].kind === kind) ?? remaining[0];
  return fallback ? next(fallback) : "all-done";
}
