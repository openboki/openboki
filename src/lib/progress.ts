import { isAuthRetryableFetchError, type Session } from "@supabase/supabase-js";
import { createClient } from "./supabase/client";

// 学習者の回答と進捗の保存(docs/architecture.md 3.2 / 5章)。
// 匿名サインインは閲覧時ではなく最初の回答の書き込みの直前に行う。

export type UnitStatus = "started" | "completed";

export interface AttemptRecord {
  unitId: string;
  exerciseId: string;
  correct: boolean;
  misconceptionId?: string;
  answer: unknown;
}

export interface Progress {
  userId: string;
  isAnonymous: boolean;
  units: Record<string, { status: UnitStatus; step: number; updatedAt: string }>;
  // 単元ごとの正解済みステップindex(attemptsのcorrect行のexercise_id = `${unitId}#${index}`)
  solved: Record<string, number[]>;
  // 単元 → ステップindex → 最後の回答(正誤を問わない)。predictは間違えても進めるので、再開時の復元に使う
  answers: Record<string, Record<number, unknown>>;
  // 単元 → ステップindex → 誤答の回数。再開時に「答えを見る」の条件(2回誤答)を引き継ぐ(Issue #21)
  wrong: Record<string, Record<number, number>>;
  // 誤解IDごとの発生回数(立ち止まりの判断に使う)
  misconceptions: Record<string, number>;
  // 進捗か回答の記録がある単元。unitsとanswersが外す、未完了に戻した単元と戻す前の回答も含める(Issue #656)
  recorded: string[];
  // 単元ごとの未完了に戻した時刻(DBの値のまま)。同じタブの控えがどの周のものかを見分ける(Issue #908)
  resetAt: Record<string, string>;
}

const supabase = createClient();

// サインイン中だけPromiseを共有し、同時に複数の書き込みが走っても匿名ユーザーを1人しか作らない
let signInPromise: Promise<string> | null = null;

// getSession()はCookieの中身を検証しない。refresh_tokenが空で期限切れなら例外を投げ、userが無くてもsessionを返す。
// どちらも使えないので無いものとして扱い、次のサインインでCookieを上書きする(Issue #136)
async function loadSession(): Promise<Session | null> {
  try {
    const { data } = await supabase.auth.getSession();
    return data.session?.user ? data.session : null;
  } catch {
    return null;
  }
}

/** Cookieに書けずセッションを保持できない。再読み込みでは直らないので、他の保存失敗と区別する */
export class CookieBlockedError extends Error {
  name = "CookieBlockedError";
}

function canStoreCookie(): boolean {
  const probe = "cookie-probe=1";
  // サンドボックス化されたiframeなどではdocument.cookieの参照自体が例外になる
  try {
    document.cookie = `${probe}; path=/; SameSite=Lax`;
    const stored = document.cookie.split("; ").includes(probe);
    document.cookie = `${probe}; path=/; SameSite=Lax; max-age=0`;
    return stored;
  } catch {
    return false;
  }
}

async function signIn(): Promise<string> {
  // ロックを待つ間に別タブがサインインしていれば、Cookie経由でそのセッションを使う
  const current = await loadSession();
  if (current) return current.user.id;
  const { data: signed, error } = await supabase.auth.signInAnonymously();
  if (error || !signed.user) throw new Error(`匿名サインインに失敗しました: ${error?.message}`);
  return signed.user.id;
}

// signInPromiseはタブ内でしか共有されず、signInAnonymouslyもタブ間で排他されない(Issue #134)
async function acrossTabs<T>(task: () => Promise<T>): Promise<T> {
  // navigator.locksが無い非セキュアコンテキスト(HTTPのLAN接続など)でも保存は止めない
  if (!navigator.locks) return task();
  return navigator.locks.request("anonymous-sign-in", task);
}

// PostgRESTが401を返した後に呼ぶ。refreshできれば同じユーザーのまま、できなければローカルのセッションを捨てる
async function recoverSession(): Promise<void> {
  await acrossTabs(async () => {
    // ロックを待つ間に別タブや並行した読み書きが直していれば、捨てて上書きしない
    const { error: invalid } = await supabase.auth.getUser();
    if (!invalid) return;
    const { error } = await supabase.auth.refreshSession();
    // 通信やサーバーの失敗ではセッションの無効が確定しないので、ゲストの記録を手放さない
    if (!error || isAuthRetryableFetchError(error) || (error.status ?? 0) >= 500) return;
    await supabase.auth.signOut({ scope: "local" });
  });
}

// 書き込みのたびに現在のセッションを読む。user_idを持ち続けると、Cookieが消えた・別タブで別のゲストに
// 入れ替わったときに古いuser_idで書いてRLSに弾かれ続ける(Issue #14)
async function ensureUserId(): Promise<string> {
  const session = await loadSession();
  if (session) return session.user.id;
  // セッションの置き場はCookieだけなので、書けないままサインインすると保存に使えない匿名ユーザーが書き込みごとに増える。
  // CookieをブロックしたブラウザはWeb Locksも拒否するので、ロックを取る前に確かめる
  if (!canStoreCookie()) throw new CookieBlockedError("Cookieを保存できないため匿名サインインを行いません");
  if (!signInPromise) {
    signInPromise = acrossTabs(signIn).finally(() => {
      signInPromise = null;
    });
  }
  return signInPromise;
}

// 進捗だけでは匿名ユーザーを作らない(Issue #214)。最初の回答のサインインが進行中なら、その完了を待って同じユーザーで書く
async function existingUserId(): Promise<string | null> {
  const session = await loadSession();
  if (session) return session.user.id;
  // 回答しても保存できない環境なので、進捗でも回答と同じ案内を出す(Issue #137)
  if (!canStoreCookie()) throw new CookieBlockedError("Cookieを保存できないため進捗を保存しません");
  return signInPromise;
}

// 401はトークンが無効という合図。再読み込みしても同じCookieが読まれるだけなので、ここでセッションを立て直して1回やり直す。
// ユーザーが無ければ書かずにnullを返す。書いたユーザーも返し、呼び出し側がゲストの入れ替わりに気づけるようにする(Issue #325)
async function writeAsUser<T extends { status: number }>(
  write: (userId: string) => PromiseLike<T>,
  getUserId: () => Promise<string | null> = ensureUserId,
): Promise<{ userId: string; result: T } | null> {
  const userId = await getUserId();
  if (!userId) return null;
  const result = await write(userId);
  if (result.status !== 401) return { userId, result };
  await recoverSession();
  const retryId = await getUserId();
  return retryId ? { userId: retryId, result: await write(retryId) } : null;
}

/** 回答を書いたユーザーのIDを返す */
export async function recordAttempt(record: AttemptRecord): Promise<string> {
  const written = await writeAsUser((userId) =>
    supabase.from("attempts").insert({
      user_id: userId,
      unit_id: record.unitId,
      exercise_id: record.exerciseId,
      correct: record.correct,
      misconception_id: record.misconceptionId ?? null,
      answer: record.answer,
      content_version: process.env.NEXT_PUBLIC_CONTENT_VERSION ?? "unknown",
    }),
  );
  if (!written) throw new Error("回答の保存に失敗しました: セッションを立て直せませんでした");
  if (written.result.error) throw new Error(`回答の保存に失敗しました: ${written.result.error.message}`);
  return written.userId;
}

/** 進捗を書いたユーザーのIDを返す。まだ回答していない閲覧者(セッションが無い)の進捗は保存せずnullを返す */
export async function setUnitProgress(unitId: string, status: UnitStatus, step: number): Promise<string | null> {
  const written = await writeAsUser(
    (userId) =>
      supabase
        .from("unit_progress")
        .upsert({ user_id: userId, unit_id: unitId, status, step, updated_at: new Date().toISOString() }),
    existingUserId,
  );
  if (written?.result.error) throw new Error(`進捗の保存に失敗しました: ${written.result.error.message}`);
  return written?.userId ?? null;
}

// 後退防止のトリガーがあるので、ステップを減らした単元の範囲外のstepはupsertでは下げられない(Issue #197)
export async function resetOutOfRangeStep(unitId: string, stepCount: number): Promise<void> {
  const { error } = await supabase.rpc("reset_out_of_range_step", { p_unit_id: unitId, p_step_count: stepCount });
  if (error) throw new Error(`進捗の修正に失敗しました: ${error.message}`);
}

/** 同じタブで単元を離れて戻るための控え(Issue #83)を置くsessionStorageのキー */
export const unitSessionKey = (unitId: string) => `ide-session:${unitId}`;

// 送ったBroadcastChannel自身には届かないので、送受信を1つにまとめ、戻したタブ自身を古いタブと取り違えない
let resetChannel: BroadcastChannel | null | undefined;
function unitResetChannel() {
  if (resetChannel === undefined) resetChannel = typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel("unit-progress-reset");
  return resetChannel;
}

/**
 * 同じブラウザの別のタブで単元を未完了に戻したときに呼ぶ。開いたままのタブは完了時の到達位置を持っていて、
 * 後退防止のトリガーはreset後のstartedから完了への更新を通すので、知らせないと書き戻してしまう(Issue #528)
 */
export function onUnitResetElsewhere(listener: (unitId: string) => void): () => void {
  const channel = unitResetChannel();
  if (!channel) return () => {};
  const onMessage = (e: MessageEvent) => {
    if (typeof e.data === "string") listener(e.data);
  };
  channel.addEventListener("message", onMessage);
  return () => channel.removeEventListener("message", onMessage);
}

/** 未完了に戻した単元は、次のステップへ進むまで未着手として扱う(Issue #492) */
function isUntouchedSinceReset(row: { status: unknown; step: unknown; reset_at: unknown }): boolean {
  return Boolean(row.reset_at) && row.status === "started" && row.step === 0;
}

/**
 * 完了した単元を未完了に戻す(Issue #492)。回答は消さず、fetchProgressが戻した時刻より前の回答を復元に使わなくなる。
 * 別のタブですでに戻っていて完了でなければ何もせず、fetchProgressと同じ判定での今の学習状況を返す(Issue #839)
 */
export async function resetUnitProgress(unitId: string): Promise<{ reset: true } | { reset: false; status: UnitStatus | null }> {
  // RPCは完了の行しか更新せず件数も返さない。戻していないのに通知すると、学習中のタブが保存を止める(Issue #713)
  const current = await supabase.from("unit_progress").select("status,step,reset_at").eq("unit_id", unitId).maybeSingle();
  if (current.error) throw new Error(`未完了に戻せませんでした: ${current.error.message}`);
  if (current.data?.status !== "completed") {
    return { reset: false, status: current.data && !isUntouchedSinceReset(current.data) ? (current.data.status as UnitStatus) : null };
  }
  const { error } = await supabase.rpc("reset_unit_progress", { p_unit_id: unitId });
  if (error) throw new Error(`未完了に戻せませんでした: ${error.message}`);
  unitResetChannel()?.postMessage(unitId);
  // このタブの控えには完了時の位置と答えが残っている
  try {
    window.sessionStorage.removeItem(unitSessionKey(unitId));
  } catch {
    // sessionStorageを使えないブラウザには控えも無い
  }
  return { reset: true };
}

// PostgRESTのmax_rows(既定1000)を超えた行はエラーなしで切られる
const ATTEMPTS_PAGE_SIZE = 1000;

// 最後の回答を後勝ちで復元するので、古い順のまま全件読む(Issue #202)。created_atが同時刻でもページがずれないようidでも並べる
async function queryAttempts() {
  const rows: Record<string, unknown>[] = [];
  for (;;) {
    const page = await supabase
      .from("attempts")
      .select("unit_id,exercise_id,correct,misconception_id,answer,created_at")
      .order("created_at")
      .order("id")
      .range(rows.length, rows.length + ATTEMPTS_PAGE_SIZE - 1);
    if (page.error) return page;
    rows.push(...page.data);
    if (page.data.length < ATTEMPTS_PAGE_SIZE) return { ...page, data: rows };
  }
}

function queryProgress() {
  return Promise.all([supabase.from("unit_progress").select("unit_id,status,step,updated_at,reset_at"), queryAttempts()]);
}

/** セッションが無ければnull(まだ何も回答していない閲覧者) */
export async function fetchProgress(): Promise<Progress | null> {
  let session = await loadSession();
  if (!session) return null;
  let [unitsRes, attemptsRes] = await queryProgress();
  if (unitsRes.status === 401 || attemptsRes.status === 401) {
    await recoverSession();
    // 閲覧だけでユーザーを作らないので、捨てたセッションの代わりは次の書き込みまで作らない
    session = await loadSession();
    if (!session) return null;
    [unitsRes, attemptsRes] = await queryProgress();
  }
  if (unitsRes.error) throw new Error(unitsRes.error.message);
  if (attemptsRes.error) throw new Error(attemptsRes.error.message);
  const units: Progress["units"] = {};
  const resetAt: Record<string, string> = {};
  const recorded = new Set<string>();
  for (const row of unitsRes.data) {
    recorded.add(row.unit_id);
    if (row.reset_at) resetAt[row.unit_id] = row.reset_at;
    if (isUntouchedSinceReset(row)) continue;
    units[row.unit_id] = { status: row.status as UnitStatus, step: row.step as number, updatedAt: row.updated_at as string };
  }
  const misconceptions: Record<string, number> = {};
  const solved: Progress["solved"] = {};
  const answers: Progress["answers"] = {};
  const wrong: Progress["wrong"] = {};
  for (const row of attemptsRes.data) {
    const id = row.misconception_id as string | null;
    if (id) misconceptions[id] = (misconceptions[id] ?? 0) + 1;
    const index = Number((row.exercise_id as string).split("#")[1]);
    const unitId = row.unit_id as string;
    recorded.add(unitId);
    if (!Number.isInteger(index)) continue;
    // 未完了に戻す前の回答は、解いた状態の復元に使わない(誤解の回数には数える)
    if (Date.parse(row.created_at as string) <= (resetAt[unitId] ? Date.parse(resetAt[unitId]) : -Infinity)) continue;
    (answers[unitId] ??= {})[index] = row.answer;
    if (row.correct && !solved[unitId]?.includes(index)) (solved[unitId] ??= []).push(index);
    if (!row.correct) (wrong[unitId] ??= {})[index] = (wrong[unitId][index] ?? 0) + 1;
  }
  return { userId: session.user.id, isAnonymous: session.user.is_anonymous ?? false, units, misconceptions, solved, answers, wrong, recorded: [...recorded], resetAt };
}
