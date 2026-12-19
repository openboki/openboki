# 公開の手順

mainに統合しただけでは公開されない。`production`ブランチを進めると、GitHub Actionsがイメージを作り、承認のあとVPSでデプロイが始まる(ADR 0006、ADR 0012)。VPSとCoolifyの初期設定は`docs/vps-setup.md`。本番のSupabaseとUmamiは`deploy/README.md`。

## 公開する

```sh
make publish
```

`scripts/publish.sh`が次の順に進める。

1. `origin/main`の先頭を専用のworktreeに出し、関門をE2E全件つきで回す(`scripts/full-check.sh`、10分前後)。
2. 通ったら、そのコミットを`production`へfast-forwardでpushする。落ちたら何もpushしない。

途中のコミットまで公開するときは`make publish PUBLISH_REF=<コミット>`。mainに無いコミットと、`production`より前のコミットは断る。

pushを受けて`.github/workflows/deploy.yml`が動く。

1. `build`: Dockerイメージを作り、`ghcr.io/openboki/openboki:<コミットのSHA>`としてpushする。
2. `deploy`: Actionsの画面で承認すると、VPSにSSHで入り、そのSHAのデプロイを起動する。承認するまで本番は変わらない。

夜間ループの最後に公開まで進めるときは`QUALITY_PUBLISH=1`を付ける(`make quality-night QUALITY_UNTIL=06:00 QUALITY_PUBLISH=1`)。既定では進めない。この場合も承認は人が行う。

## 巻き戻す

`production`は戻さない(force pushは禁止)。前のコミットのイメージを指定してデプロイし直す。

```sh
gh workflow run deploy.yml --ref production -f sha=<戻したいコミットの40桁のSHA>
```

ビルドは走らず、`deploy`だけが承認待ちになる。指定できるのは、過去に`production`へpushされてGHCRにイメージがあるコミット。

巻き戻したあと、原因をmainで直して`make publish`すれば、`production`はそのまま前へ進む。直すまでの間に`make publish`を打つと、壊れた版がまた公開されるので打たない。

## GitHub側の設定

リポジトリの設定に次を置く。値を変えたら、次の公開から効く。

| 種類 | 名前 | 中身 |
|---|---|---|
| Environment | `production` | 必須レビュアーに運営者を置く。デプロイできるブランチを`production`に限る |
| Variable | `NEXT_PUBLIC_SUPABASE_URL` | `https://api.openboki.org` |
| Variable | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `deploy/anon-key.mjs`で作ったanonキー |
| Variable | `UMAMI_URL`、`UMAMI_WEBSITE_ID` | Umamiを公開するURLと、登録したサイトのID。空なら計測しない |
| Variable | `DEPLOY_HOST`、`DEPLOY_USER` | VPSのホスト名と、デプロイ用のユーザー |
| Variable | `DEPLOY_KNOWN_HOSTS` | VPSのホスト鍵(`ssh-keyscan <ホスト>`の出力を、VPSの上で見た指紋と照らしてから置く) |
| Secret | `DEPLOY_SSH_KEY` | デプロイ用の秘密鍵 |

`DEPLOY_`の5つは`production`のEnvironmentに置くと、承認の前には読めない。

デプロイ用の鍵は、VPSの`authorized_keys`で実行できるコマンドを1つに固定する。ワークフローが渡すのはコミットのSHAだけで、VPS側のコマンドがそれを検査してCoolifyのデプロイを呼ぶ。鍵が漏れても、できるのは過去にビルドした版のデプロイに限られる。

GHCRのイメージは、最初のpushのあとパッケージの設定で公開にする(VPSが認証なしでpullできる)。イメージに秘密の値は入っていない。

## Search Consoleの数字を読む
`make search-console`は、Search Console APIから検索語ごとの表示回数、クリック数、掲載順位を取って表にする(ADR 0011)。指名検索だけを見るときは`make search-console GSC_QUERY='open簿記|オープン簿記|openboki'`、日ごとの推移は`GSC_BY=date`、ページごとの検索語は`GSC_BY=page,query`、期間は`GSC_DAYS=90`で変える。`GSC_BY=index`は、サイトマップの全URLがGoogleに登録されているかを出す。数字は2〜3日遅れて入り、件数がごく少ない検索語は省かれる。

認証はSearch Consoleを見られるGoogleアカウントで行う。最初に1回だけ、閲覧のスコープを付けてログインする。資格情報は`~/.config/gcloud/`に入り、リポジトリには何も置かない。

```sh
gcloud auth application-default login \
  --scopes=https://www.googleapis.com/auth/webmasters.readonly,https://www.googleapis.com/auth/cloud-platform
```

APIの割り当てはGoogle Cloudのプロジェクト`openboki`で数える(Search Console APIを有効にしてある。別のプロジェクトなら`GSC_PROJECT`で渡す)。サービスアカウントは使わない。2026年12月の時点で、新しく作ったサービスアカウントはSearch Consoleの「ユーザーを追加」で「メールアドレスが見つかりませんでした」と断られる。

## Umamiの数字を読む
`make umami`は、VPSのUmamiのデータベースをSSH越しに読み、直近28日の訪問者数、日別の推移、参照元、ページ、国を表にする(ADR 0011)。期間は`UMAMI_DAYS=90`で変える。読み取りだけを行い、日付は日本時間で区切る。

VPSに`ubuntu`でSSHできることが前提になる(`docs/vps-setup.md`)。接続先は既定で`ubuntu@openboki.org`、別の名前で入るときは`UMAMI_SSH`で渡す。

告知のリンクには`https://openboki.org/?utm_source=zenn`のように`utm_source`を付ける。参照元の表は`utm_source`を優先して数えるので、どこから何人来たかを分けて見られる。アプリ内のブラウザなどリファラーが付かない訪問も、これで見分けられる。

訪問者にはJavaScriptを実行するボットが混じる。海外のデータセンターから来てトップページを1回開くだけの訪問が多いので、「うち日本」の列を合わせて見る。
