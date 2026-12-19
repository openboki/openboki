#!/usr/bin/env bash
# 本番のUmamiのデータベースをSSH越しに読み、訪問者数、参照元、ページ、国を表で出す。`make umami`で回す。
# 読み取りだけを行う。手順はdocs/deployment.mdの「Umamiの数字を読む」。
set -euo pipefail

target="${UMAMI_SSH:-ubuntu@openboki.org}"
days="${UMAMI_DAYS:-28}"
[[ "$days" =~ ^[0-9]+$ ]] || { echo "UMAMI_DAYSは日数で指定します: $days" >&2; exit 1; }

# 日付は日本時間で区切る。参照元はリンクに付けたutm_sourceを優先する
ssh "$target" 'sudo docker exec -i "$(sudo docker ps --format "{{.Names}}" | grep "^db-")" psql -U postgres -d umami -q -v ON_ERROR_STOP=1 -v days='"$days" <<'SQL'
set timezone = 'Asia/Tokyo';
create temp view pv as
  select e.*, s.country from website_event e join session s using (session_id)
  where e.event_type = 1 and e.created_at >= now() - :'days' * interval '1 day';
set default_transaction_read_only = on;

\echo == 合計 ==
select count(distinct session_id) as 訪問者, count(distinct session_id) filter (where country = 'JP') as うち日本,
  count(distinct visit_id) as 訪問, count(*) as ページビュー from pv;

\echo == 日別 ==
select created_at::date as 日, count(distinct session_id) as 訪問者,
  count(distinct session_id) filter (where country = 'JP') as うち日本, count(*) as ページビュー
from pv group by 1 order by 1;

\echo == 参照元 ==
select coalesce(utm_source, nullif(referrer_domain, ''), '(なし)') as 参照元, count(distinct session_id) as 訪問者, count(*) as ページビュー
from pv group by 1 order by 2 desc, 3 desc limit 20;

\echo == ページ ==
select url_path as ページ, count(distinct session_id) as 訪問者, count(*) as ページビュー
from pv group by 1 order by 2 desc, 3 desc limit 30;

\echo == 国 ==
select coalesce(country, '(不明)') as 国, count(distinct session_id) as 訪問者 from pv group by 1 order by 2 desc limit 10;
SQL
