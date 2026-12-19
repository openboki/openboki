#!/usr/bin/env bash
# 検索とアクセスの数字をまとめて取り、logs/traffic/<日付>.txtに保存する。`make traffic`で回す。
# 前回のファイルと見比べるために残す(.claude/skills/site-traffic/)。
set -euo pipefail
cd "$(dirname "$0")/.."

out="logs/traffic/$(date +%F).txt"
mkdir -p logs/traffic
{
  node scripts/search-console.mjs
  GSC_BY=page,query node scripts/search-console.mjs
  GSC_BY=date node scripts/search-console.mjs
  GSC_BY=index node scripts/search-console.mjs
  scripts/umami.sh
} > "$out"
echo "$out"
