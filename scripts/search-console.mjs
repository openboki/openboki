// Search Consoleの検索パフォーマンス(表示回数、クリック数、掲載順位)を表で出す。`make search-console`で回す。
// ログインの手順はdocs/deployment.mdの「Search Consoleの数字を読む」。
import { execFileSync } from "node:child_process";

const site = process.env.GSC_SITE || "sc-domain:openboki.org";
const days = Number(process.env.GSC_DAYS || 28);
const dimension = process.env.GSC_BY || "query";
const queryRegex = process.env.GSC_QUERY;

const post = async (url, init) => {
  const res = await fetch(url, { method: "POST", ...init });
  if (!res.ok) throw new Error(`${url} → ${res.status} ${await res.text()}`);
  return res.json();
};

const token = execFileSync("gcloud", ["auth", "application-default", "print-access-token"], {
  encoding: "utf8",
}).trim();

const headers = {
  Authorization: `Bearer ${token}`,
  "Content-Type": "application/json",
  // 利用者の資格情報で呼ぶときは、APIの割り当てを数えるプロジェクトを名指しする
  "x-goog-user-project": process.env.GSC_PROJECT || "openboki",
};

// GSC_BY=index: サイトマップの全URLについて、Googleに登録されているかを出す
if (dimension === "index") {
  const origin = `https://${site.replace("sc-domain:", "")}`;
  const sitemap = await (await fetch(`${origin}/sitemap.xml`)).text();
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const rows = [];
  for (const url of urls) {
    const { inspectionResult } = await post("https://searchconsole.googleapis.com/v1/urlInspection/index:inspect", {
      headers,
      body: JSON.stringify({ inspectionUrl: url, siteUrl: site }),
    });
    const status = inspectionResult.indexStatusResult;
    rows.push({ ページ: url.replace(origin, "") || "/", 状態: status.coverageState, 最終クロール: status.lastCrawlTime?.slice(0, 10) ?? "-" });
  }
  console.log(`${site} 登録済み${rows.filter((row) => row.状態 === "Submitted and indexed").length} / ${rows.length}ページ`);
  console.table(rows);
  process.exit(0);
}

const dimensions = dimension.split(",");
const day = (offset) => new Date(Date.now() - offset * 86_400_000).toISOString().slice(0, 10);
const { rows = [] } = await post(
  `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`,
  {
    headers,
    body: JSON.stringify({
      startDate: day(days),
      endDate: day(0),
      dimensions,
      rowLimit: 1000,
      ...(queryRegex && {
        dimensionFilterGroups: [
          { filters: [{ dimension: "query", operator: "includingRegex", expression: queryRegex }] },
        ],
      }),
    }),
  },
);

const sum = (field) => rows.reduce((total, row) => total + row[field], 0);
console.log(`${site} 直近${days}日${queryRegex ? ` 検索語 /${queryRegex}/` : ""}`);
console.log(`合計: 表示${sum("impressions")}回 クリック${sum("clicks")}回(${rows.length}行)`);
console.table(
  rows.map((row) => ({
    ...Object.fromEntries(dimensions.map((name, i) => [name, row.keys[i]])),
    表示: row.impressions,
    クリック: row.clicks,
    順位: Number(row.position.toFixed(1)),
  })),
);
