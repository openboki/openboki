---
id: birth-of-double-entry/venetian-method-and-pacioli
title: ヴェネツィア式とパチョーリ
summary: 1494年、印刷された『スンマ』を手にした何代か後の店の主人が、覚え書き・仕訳帳・元帳の3帳簿と、もうけを集める「利益と損失」のページを使い、帳簿を閉じるまでを体験する
level: 1
order: 3
kind: history
introduces: [three_books, profit_and_loss_account]
concepts: [memorandum_book, double_entry, venture_accounting, journal_entry, debit_credit]
requires: [birth-of-double-entry/venture-profit-and-double-entry]
sources:
  - title: ルカ・パチョーリ『スンマ』(1494年、ヴェネツィア)第9部第11論「計算と記録の詳論」
    note: 持ち物と貸し借りの書き出し(inventario)、3帳簿(memoriale / giornale / quaderno)、仕訳の「Per / A」の形、利益と損失(pro e danno)の勘定、帳簿の確かめと締め切り。簿記論は商人が手持ちの財産と貸し借りをすべて書き出すことから始まり(第2章、例は第3章)、3帳簿は第5章から。毎年締めるのを勧める記述は第29章、締める前に仕訳帳と元帳を1行ずつ照らし合わせる手順は第32章、残高を新しい元帳へ繰り越し、利益と損失から元手へ振り替え、締めたあとに元帳の左右の総合計を比べる最後の確かめは第34章。原典はパブリックドメイン
  - title: John B. Geijsbeek, Ancient Double-Entry Bookkeeping (1914)
    note: 『スンマ』簿記論の英訳と解説。章の番号、論が財産の書き出し(第2〜3章)で始まり3帳簿が第5章からであること、締める前後の確かめの順序(第32章・第34章)はこの英訳で確かめた。パブリックドメイン
  - title: Alan Sangster, The Genesis of Double Entry Bookkeeping, The Accounting Review (2016)
    note: 複式簿記の起源が特定の都市の発明ではないこと、パチョーリが記述者であることの根拠
  - title: 福澤諭吉『帳合之法』(1873〜1874年)
    note: 西洋の簿記を日本に紹介した最初期の本。初編(単式)は1873年、二編(複式)は1874年
  - title: 友岡賛「シモン・ステヴィン『数学覚書』(1605-1608年)」(MediaNet No.21、2014年)
    note: 年ごとに利益を決めるやり方が16〜17世紀のネーデルラントで形になったこと
scenario:
  company: ヴェネツィアの商人バルトロメオの店(何代か後の主人)
  era: 1494年の暮れ、ヴェネツィア。『スンマ』の手順で今年の帳簿を閉じる
  currency: ドゥカート
  view: ledger
  accounts:
    - { id: giovanni, name: ジョヴァンニ, reading: [じょばんに], element: asset, why: 彼がこちらに負う残高を置く人名勘定です。, concepts: [personal_account] }
    - { id: niccolo, name: ニッコロ, reading: [にころ], element: liability, why: こちらが彼に負う残高を置く人名勘定です。, concepts: [personal_account] }
    - { id: cloth_venture, name: 絹(フランドル航海), reading: [きぬ], element: asset, mixed: true, why: 航海1口にかかった額と売った額を集める口別の勘定です。, concepts: [venture_accounting] }
    - { id: pepper_voyage, name: 胡椒(ベイルート航海), reading: [こしょう], element: asset, mixed: true, why: 航海1口にかかった額と売った額を集める口別の勘定です。, concepts: [venture_accounting] }
    - { id: profit_and_loss, name: 利益と損失, reading: [りえきとそんしつ], element: equity, why: 口ごとのもうけと損を1つのページに集め、帳簿を閉じるときに残りを元手へ移します。元手がいくら増えるかを決める元手の内訳のページなので、元手と同じ純資産に置きます。, concepts: [profit_and_loss_account] }
    - { id: owner_capital, name: 元手, reading: [もとで], element: equity, why: 商人が店に入れた財産と、そこに積み上がったもうけです。, concepts: [equity] }
  opening:
    - { account: cash, amount: 390 }
    - { account: pepper_voyage, amount: 10 }
    - { account: owner_capital, amount: 400 }
---

## 印刷された本
```illustration
book
```
1494年11月、ヴェネツィア。バルトロメオの店は何代か後の主人に引き継がれ、その主人のもとに、印刷されたばかりの分厚い本が届きました。ルカ・パチョーリという修道士の数学者が書いた『スンマ』(算術・幾何・比および比例の総覧)です。数学の本ですが、その中の1つの論が「計算と記録」、つまり簿記に当てられています。

パチョーリは[[double_entry|複式簿記]]を発明したのではありません。先祖の代からヴェネツィアの商人たちが使ってきた方法を、順序立てて書き記したのです。

それでも、この本には先祖の店に無かった力がありました。印刷です。手で写すしかなかった商人の技が、同じ内容の本として何百部も作られ、イタリアの外へ運ばれていきます。

店の今年の商いは、春にフランドルへ送る絹を買い、秋にその絹が売れた便りをフランドルから受け取った、その2つです。どちらも[[memorandum_book|覚え書き]]に文章で書いたままで、まだ[[journal|仕訳帳]]と[[general_ledger|元帳]]には写していません。主人は、届いた本の手順どおりに今年の覚え書きを写し、年の終わりに帳簿を閉じるところまでをやってみることにしました。

この単元では、『スンマ』が書いた「ヴェネツィア式」の手順で、覚え書きの今年の行を仕訳帳と元帳へ写し、1年の終わりに帳簿を閉じるところまでを体験します。

結果の元帳には、絹のほかに胡椒(ベイルート航海)のページがあり、左に10残っています。先祖の代のアレクサンドリア航海とは別の口で、この主人が去年ベイルートへ送った航海です。袋のほとんどは去年のうちに売れましたが、売れ残った最後の袋が倉庫で傷んで売り物にならず、今年この口を閉じて10[[ducat]]の損になります。

取引相手のジョヴァンニとニッコロは、先祖の代から付き合いのある家です。どちらの家も当主が代々同じ名を継いでいるので、[[personal_account|人名勘定]]のページは1385年と同じ名前のままです。

## 3つの帳簿
『スンマ』はまず、店の持ち物と貸し借りをすべて書き出すことから始めます(第2〜3章)。手元の現金、倉庫の品物、人に貸している分と人から借りている分を書き並べ、それを帳簿の最初の行に写します。結果の元帳にある開始残高、現金390・胡椒10・元手400は、この主人が年の初めにこうして書き出したものです。

そのうえで『スンマ』は、帳簿を3冊に分けます(第5章から)。[[three_books|3帳簿]]と呼びましょう。

1冊目は[[memorandum_book|覚え書き]]。起きたことを起きた順に、誰でも書けるように文章で書きます。

2冊目は[[journal|仕訳帳]](giornale)。覚え書きの1行を、「Per(借方のページ)// A(貸方のページ)」の形に直して、額を1つ添えます。

3冊目は[[general_ledger|元帳]](quaderno)。仕訳帳の1行を、借方のページと貸方のページへ写します。

いまの会計IDEの仕訳帳は、この2冊目そのものです。あなたが前の単元で「左にジョヴァンニ、右に胡椒」と入れた形は、『スンマ』では「Per ジョヴァンニ // A 胡椒」と書かれています。次のステップから、今年の覚え書きの行を1つずつこの形に直していきます。

```figure
type: flow
alt: 覚え書きに文章で書き、仕訳帳で借方と貸方の組に直し、元帳の各ページへ写す。3冊の流れ
nodes: [覚え書き(文章), 仕訳帳(Per // A), 元帳(ページごと)]
highlight: 1
```

## 仕訳帳に書く
```illustration
cloth-bolt
```
覚え書きの今年の最初の行は春のものです。「フランドルへ送る絹20反を、ニッコロから100ドゥカートで買った。代金は後で払う」。この1行を仕訳帳に写します。左に「絹(フランドル航海)100」、右に「ニッコロ100」と入れて記帳してみましょう。ニッコロのページは、こちらが彼に負う側の右です。

```task
type: post
transaction: ニッコロから絹20反を100ドゥカートで買った。代金は後で払う
answer:
  debit: [{ account: cloth_venture, amount: 100 }]
  credit: [{ account: niccolo, amount: 100 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: credit_purchase_as_claim
    feedback: 買ったので、絹の口にかかった額が左です。ニッコロはこちらが彼に負う側なので右です。
  - match: { credit: [{ account: cash }] }
    misconception: credit_purchase_as_cash_payment
    feedback: 代金はまだ払っていません。いま増えたのは、こちらがニッコロに負う分です。
  - match: { debit: [{ account: cash }] }
    no_misconception: 買った物を左に書く場所の取り違え。現金を左に書いて増やしているので、後払いで現金が減るという誤解には当たらない
    feedback: 現金は受け取っていないので、現金のページは動きません。買ったのは絹なので、左は絹(フランドル航海)のページに100です。
  - match: { credit: [{ account: giovanni }] }
    misconception: personal_account_wrong_party
    feedback: 絹を買った相手はニッコロです。ジョヴァンニのページは彼との貸し借りだけを書く場所なので、右はニッコロのページにします。
  - match: { debit: [{ account: giovanni }] }
    misconception: personal_account_wrong_party
    feedback: 絹を買った相手はニッコロです。ジョヴァンニのページは彼との貸し借りだけを書く場所です。この取引では左が絹、右がニッコロです。
  - match: { debit: [{ account: pepper_voyage }] }
    misconception: venture_account_mixed
    feedback: 買ったのは絹で、フランドルへ送る口です。かかった額はその商品の口の左に書くので、左は胡椒ではなく絹(フランドル航海)のページです。胡椒のページには、ベイルート航海の分だけを書きます。
  - match: { unbalanced: true }
    feedback: 借方と貸方には同じ額を書きます。どちらも100にしましょう。
hint: 「Per 絹 // A ニッコロ、100」。Perが左、Aが右です。
success: 記帳できました。元帳では絹のページの左と、ニッコロのページの右に100が写っています。
```

## フランドルからの便り
```illustration
letter
```
覚え書きの次の行は秋のものです。フランドルから便りが届き、絹20反は130ドゥカートで売れ、代金はジョヴァンニが受け取って預かり、こちらに負う形になっている、と書いてあります。この行も仕訳帳に写し、「Per ジョヴァンニ // A 絹、130」と書かれ、元帳に写されました。

```task
type: observe
entries:
  - { memo: フランドルで絹20反が130ドゥカートで売れた。代金はジョヴァンニがこちらに負う, debit: [{ account: giovanni, amount: 130 }], credit: [{ account: cloth_venture, amount: 130 }] }
```

## 絹の口のもうけ
```illustration
ledger
```
絹のページは左100、右130です。この口のもうけはいくらでしょう。

```task
type: calc
question: 絹(フランドル航海)の口のもうけはいくらか(ドゥカート)
answer: 30
wrong_patterns:
  - match: 130
    misconception: venture_sales_as_profit
    feedback: 130は売れた額です。絹にかかった100を引いたものが、この口のもうけです。
  - match: 100
    misconception: venture_cost_as_profit
    feedback: 100はかかった額です。売れた130から引きましょう。
  - match: 230
    misconception: venture_adds_both_sides
    feedback: 230は左100と右130を足した額です。絹のページの左はかかった額、右は売れた額で、向きが逆です。もうけは足さずに、右の売れた額から左のかかった額を引いて出します。
  - match: 20
    no_misconception: 損を正しく引いて今年のもうけを出しており、口のもうけと今年のもうけを取り違えただけで、損を引かない誤解(year_profit_ignores_loss)には当たらない
    feedback: 20は絹のもうけから胡椒の損10を引いた、今年全体のもうけです。ここで聞いているのは絹の口だけのもうけなので、胡椒の損は引かず、絹のページの右130から左100を引いた額を答えます。胡椒の損は、あとで利益と損失のページに集めてから引きます。
hint: 絹のページの右の合計から左の合計を引きます。
success: 30ドゥカートです。先祖の時代と同じ口別計算です。
```

## 利益と損失のページ
```illustration
ledger
```
1386年の先祖は口のもうけを、そのまま元手へ移していました。『スンマ』はもう1枚、ページを挟みます。「利益と損失(pro e danno)」のページです。口が閉じるたびに、もうけは右へ、損は左へ、すべてこの1ページに集めます。[[profit_and_loss_account|利益と損失の勘定]]です。

こうすると、今年どの口でいくらもうけ、どの口でいくら損をしたかが、1ページで読めます。帳簿を閉じるときには、このページに残った額を元手へ移します。元手がいくら増えるかを決める、元手の内訳のページです。だから科目の候補では、元手と同じ「[[equity|純資産]]」の見出しの下に並びます。

あなたが最初の単元で見た[[income_statement|損益計算書]]は、[[revenue|収益]]と[[expense|費用]]を並べて[[net_income|当期純利益]]を出し、その当期純利益が[[balance_sheet|貸借対照表]]の純資産に積まれる表でした。もうけと損を1か所に集め、残りを元手に積む。『スンマ』はこの仕事を、収益と費用の科目を分ける前に、この1ページで済ませていました。損益計算書はこのページから育った表です。

絹の口のもうけ30を、利益と損失へ移しましょう。左に「絹(フランドル航海)30」、右に「利益と損失30」です。

```task
type: post
transaction: 絹の口のもうけ30ドゥカートを利益と損失のページへ移した
answer:
  debit: [{ account: cloth_venture, amount: 30 }]
  credit: [{ account: profit_and_loss, amount: 30 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: closing_side_confused
    feedback: 絹のページは右に30残っています。消すには反対の左に30を書き、利益と損失の右へ移します。
  - match: { debit: [{ account: owner_capital }], credit: [{ account: cloth_venture }] }
    misconception: closing_side_confused
    feedback: 絹のページは右に30残っています。消すには反対の左に30を書きます。移す先も元手へ直接ではなく、『スンマ』の手順ではいったん利益と損失のページに集めるので、右は利益と損失30です。
  - match: { debit: [{ account: cloth_venture, amount: 30 }], credit: [{ account: owner_capital, amount: 30 }] }
    misconception: profit_skips_profit_and_loss
    feedback: 先祖のやり方ならそれで合っています。『スンマ』の手順では、いったん利益と損失のページに集めてから元手へ移します。
  - match: { credit: [{ account: cash }] }
    misconception: profit_is_cash
    feedback: もうけは現金のページには書きません。絹の代金130はジョヴァンニがこちらに負う分のままで、現金は動いていません。『スンマ』では、もうけは元手へ直接ではなく、いったん利益と損失のページに集めます。右に書くのは利益と損失30です。
  - match: { debit: [{ account: cash }] }
    misconception: profit_is_cash
    feedback: もうけで現金が増えたのではありません。絹の代金130はジョヴァンニがこちらに負う分のままで、現金は動いていません。左に書くのは、右に30が残っている絹(フランドル航海)のページです。右は、もうけを集める利益と損失のページです。
  - match: { debit: [{ account: cloth_venture, amount: 30 }, { account: pepper_voyage }], credit: [{ account: profit_and_loss }] }
    misconception: closing_side_confused
    feedback: 絹の30を左に書くところは合っています。胡椒の口は損で、ページの左に10残っています。左にもう一度書くと残りは消えずに倍になり、損がもうけに足されます。損は右に書いて消し、利益と損失の左へ移しますが、それは次のステップで別に行います。ここで移すのは絹の30だけです。
  - match: { debit: [{ account: cloth_venture, amount: 30 }, { account: profit_and_loss }], credit: [{ account: profit_and_loss, amount: 30 }, { account: pepper_voyage }] }
    no_misconception: 絹のもうけと胡椒の損の両方を正しい側へ移しており、次のステップの振替を先取りしただけで考え方の誤解ではない
    feedback: 絹の30を利益と損失の右へ移すところは合っています。胡椒の損を利益と損失の左へ移すのも正しい手順ですが、それは次のステップで別に行います。ここで移すのは絹の30だけなので、胡椒の行と利益と損失の左の行は消しましょう。
  - match: { debit: [{ account: profit_and_loss, amount: 10 }], credit: [{ account: pepper_voyage, amount: 10 }] }
    no_misconception: 胡椒の損を正しい側へ移しており、次のステップの振替を先取りしただけで考え方の誤解ではない
    feedback: 胡椒の損10を利益と損失の左へ移すのは正しい手順ですが、それは次のステップで別に行います。ここで移すのは絹の30です。右に30が残っている絹(フランドル航海)を左に、利益と損失を右に書きます。
  - match: { debit: [{ account: pepper_voyage, amount: 10 }], credit: [{ account: profit_and_loss, amount: 10 }] }
    misconception: closing_side_confused
    feedback: 胡椒の口は損で、ページの左に10残っています。左にもう一度書くと残りは消えずに倍になり、損がもうけに足されます。損は右に書いて消し、利益と損失の左へ移しますが、それは次のステップで別に行います。ここで移すのは絹の30で、右に30が残っている絹(フランドル航海)を左に書きます。
  - match: { debit: [{ account: pepper_voyage }] }
    misconception: venture_account_mixed
    feedback: 移すのは絹の口のもうけです。右に30が残っているのは絹(フランドル航海)のページなので、左に30を書くのは胡椒ではなく絹のページです。胡椒の口は次に、損として別に移します。
  - match: { credit: [{ account: pepper_voyage }] }
    misconception: venture_account_mixed
    feedback: 絹の口のもうけを、胡椒の口へ移すのではありません。口はそれぞれ別のページで、絹のもうけは絹の口のものです。もうけを集める先は利益と損失のページで、右に30と書きます。胡椒の口は次に、損として別に移します。
  - match: { debit: [{ account: giovanni }] }
    misconception: personal_account_wrong_party
    feedback: この振替は人との貸し借りではなく、口のもうけを集める仕事です。ジョヴァンニのページは彼との貸し借りだけを書く場所で、彼がこちらに負う130はもうけが出ても増えません。右に30が残っているのは絹(フランドル航海)のページなので、左はそこに書きます。
  - match: { credit: [{ account: giovanni }] }
    misconception: personal_account_wrong_party
    feedback: この振替は人との貸し借りではなく、口のもうけを集める仕事です。ジョヴァンニのページは彼との貸し借りだけを書く場所で、彼がこちらに負う130はそのままです。もうけを集める先は利益と損失のページで、右に30と書きます。
  - match: { debit: [{ account: niccolo }] }
    misconception: personal_account_wrong_party
    feedback: この振替は人との貸し借りではなく、口のもうけを集める仕事です。ニッコロのページは彼との貸し借りだけを書く場所で、こちらが彼に負う100はもうけが出ても変わりません。右に30が残っているのは絹(フランドル航海)のページなので、左はそこに書きます。
  - match: { credit: [{ account: niccolo }] }
    misconception: personal_account_wrong_party
    feedback: この振替は人との貸し借りではなく、口のもうけを集める仕事です。ニッコロのページは彼との貸し借りだけを書く場所で、こちらが彼に負う100はそのままです。もうけを集める先は利益と損失のページで、右に30と書きます。
  - match: { debit: [{ amount: 130 }] }
    misconception: venture_sales_as_profit
    feedback: 130は売れた額です。絹にかかった100を引いた30が、この口のもうけです。
  - match: { debit: [{ amount: 100 }] }
    misconception: venture_cost_as_profit
    feedback: 100は絹にかかった額です。売れた130から引いた30が、この口のもうけです。
  - match: { debit: [{ amount: 230 }] }
    misconception: venture_adds_both_sides
    feedback: 230は絹のページの左100と右130を足した額です。左はかかった額、右は売れた額で、向きが逆なので足しません。右130から左100を引いた30が、ページの右に残っている口のもうけです。
  - match: { debit: [{ amount: 20 }] }
    no_misconception: 絹のもうけから胡椒の損を正しく引いて今年のもうけを出しており、口のもうけと今年のもうけを取り違えただけ。ステップ5の同じ20と同じく、損を引かない誤解(year_profit_ignores_loss)には当たらない
    feedback: 20は絹のもうけ30から胡椒の損10を引いた、今年全体のもうけです。ここで移すのは絹の口だけのもうけで、絹のページの右に残っている30です。胡椒の損は次のステップで別に利益と損失の左へ移し、今年のもうけはそのページで引き算されます。
  - match: { unbalanced: true }
    feedback: 借方と貸方には同じ額を書きます。どちらも30にしましょう。
hint: 口のもうけは利益と損失の右へ。損なら左へ。
success: 絹のページが0になり、利益と損失の右に30が入りました。
```

## 損も同じページへ
```illustration
pepper-sack
```
胡椒(ベイルート航海)の口は、去年売れ残った最後の袋が倉庫で傷み、売り物になりませんでした。もう売る物が無いので、この口は今年閉じます。ページは左に10残ったままで、これがこの口の損です。

絹のもうけは、右に残っていた30を左に書いて消しました。胡椒の損は向きが反対です。残っている側を見て、どちらに書けば消えるか、利益と損失のどちらに集めるかを決め、この10を利益と損失のページへ移しましょう。

```task
type: post
transaction: 胡椒の口の損10ドゥカートを利益と損失のページへ移した
answer:
  debit: [{ account: profit_and_loss, amount: 10 }]
  credit: [{ account: pepper_voyage, amount: 10 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: closing_side_confused
    feedback: 胡椒のページは左に10残っています。左にもう一度書くと残りは消えずに倍になり、損がもうけに足されます。消すには反対の右に10を書き、利益と損失の左へ移します。右に残っていた絹のもうけとは、書く側が逆です。
  - match: { debit: [{ account: pepper_voyage }], credit: [{ account: owner_capital }] }
    misconception: closing_side_confused
    feedback: 胡椒のページは左に10残っています。消すには反対の右に10を書きます。移す先も元手へ直接ではなく、『スンマ』の手順ではいったん利益と損失のページに集めるので、左は利益と損失10です。
  - match: { debit: [{ account: owner_capital, amount: 10 }], credit: [{ account: pepper_voyage, amount: 10 }] }
    misconception: profit_skips_profit_and_loss
    feedback: 胡椒の右に10を書いて消すところは合っています。『スンマ』の手順では、損ももうけと同じく、いったん利益と損失のページに集めてから元手へ移します。左に書くのは利益と損失10です。
  - match: { credit: [{ account: owner_capital }] }
    misconception: profit_skips_profit_and_loss
    feedback: 元手へ移すのは、帳簿を閉じるときに利益と損失に集めた残りで、それは次のステップです。ここでは左に10が残っている胡椒(ベイルート航海)のページの右に10を書いて消し、利益と損失の左へ移します。
  - match: { credit: [{ account: cloth_venture }] }
    misconception: venture_account_mixed
    feedback: 損が出たのは胡椒の口です。絹のページは前のステップで利益と損失へ移し、もう0です。左に10残っている胡椒(ベイルート航海)のページの右に10を書いて消します。
  - match: { debit: [{ account: cloth_venture }] }
    misconception: venture_account_mixed
    feedback: 絹の口はもうけが出て、前のステップで利益と損失へ移し、ページは0です。いま閉じるのは損が出た胡椒の口で、損を集める先は利益と損失のページです。
  - match: { credit: [{ account: cash }] }
    misconception: profit_is_cash
    feedback: 損は現金のページには書きません。傷んだ袋で現金は動いておらず、この帳簿の現金は390のままです。右に書くのは、左に10残っている胡椒(ベイルート航海)のページです。
  - match: { debit: [{ account: cash }] }
    misconception: profit_is_cash
    feedback: 損で現金が入ってくるのではありません。傷んだ袋で現金は動いておらず、この帳簿の現金は390のままです。左に書くのは、損を集める利益と損失のページです。
  - match: { debit: [{ account: giovanni }] }
    misconception: personal_account_wrong_party
    feedback: この振替は人との貸し借りではなく、口の損を集める仕事です。ジョヴァンニのページは彼との貸し借りだけを書く場所で、彼がこちらに負う130は損が出ても変わりません。損を集める先は利益と損失のページで、左に10と書きます。
  - match: { credit: [{ account: giovanni }] }
    misconception: personal_account_wrong_party
    feedback: この振替は人との貸し借りではなく、口の損を集める仕事です。ジョヴァンニのページは彼との貸し借りだけを書く場所で、彼がこちらに負う130はそのままです。左に10が残っているのは胡椒(ベイルート航海)のページなので、右はそこに書きます。
  - match: { debit: [{ account: niccolo }] }
    misconception: personal_account_wrong_party
    feedback: この振替は人との貸し借りではなく、口の損を集める仕事です。ニッコロのページは彼との貸し借りだけを書く場所で、こちらが彼に負う100は損が出ても変わりません。損を集める先は利益と損失のページで、左に10と書きます。
  - match: { credit: [{ account: niccolo }] }
    misconception: personal_account_wrong_party
    feedback: この振替は人との貸し借りではなく、口の損を集める仕事です。ニッコロのページは彼との貸し借りだけを書く場所で、こちらが彼に負う100はそのままです。左に10が残っているのは胡椒(ベイルート航海)のページなので、右はそこに書きます。
  - match: { debit: [{ amount: 30 }] }
    misconception: venture_account_mixed
    feedback: 30は絹の口のもうけで、前のステップで移し終えています。ここで移すのは胡椒の口の損で、胡椒のページの左に残っている10です。
  - match: { debit: [{ amount: 20 }] }
    no_misconception: 右30から左10を引いた今年のもうけを出しており、次のステップの元手への振替を先取りしただけで考え方の誤解ではない
    feedback: 20は利益と損失の右30から胡椒の損10を引いた今年のもうけで、それを元手へ移すのは次のステップです。ここで移すのは胡椒の損10だけです。
  - match: { unbalanced: true }
    feedback: 借方と貸方には同じ額を書きます。どちらも10にしましょう。
hint: 胡椒のページに残っているのは左です。消すには反対の側に同じ額を書き、利益と損失には損を集める側に書きます。
success: 胡椒のページが0になり、利益と損失の左に10が入りました。利益と損失のページは右30、左10で、右に20残っています。もうけは左に書いて消し、損は右に書いて消す。残っている側の反対に書くのは同じです。
```

## 帳簿を閉じる
年の終わりです。覚え書きの今年の行は、すべて仕訳帳と元帳に写し終えました。『スンマ』は、元帳がいっぱいになったときのほか、年が改まるごとに帳簿を締めて新しい帳簿へ繰り越す土地の習慣を紹介し、毎年締めるのはよいことだ、組合を組んでいるならなおさらだ、と勧めています。閉じる前の確かめとして『スンマ』が書くのは、仕訳帳の1行ごとに元帳の写しを探して照らし合わせ、済んだ行に印を付けていく手順です(第32章)。写し忘れや二重の写しは、ここで見つけます。

結果の試算の欄は、これとは別の確かめです。元帳のすべてのページの左の合計と右の合計を並べ、同じ数になることを見せています。『スンマ』がこの総合計の突き合わせを書くのは、帳簿を閉じたあとの最後の確かめとしてです(第34章)。閉じる前に試算で左右をそろえておく手順は、のちの簿記の実務で形になったものです。

会計IDEでは試算をいつでも見られます。左右が合っていることを見てから、利益と損失のページの残りを元手へ移します。利益と損失は右に30、左に10で、右に20残っています。これを元手へ移すと、今年のもうけ20が商人の財産に積み上がり、元手は20増えます。絹のもうけ、胡椒の損と同じく、残っている側を見て、どちらに書けば消えるかを決めましょう。

```task
type: post
transaction: 今年の利益と損失の残り20ドゥカートを元手へ移した
answer:
  debit: [{ account: profit_and_loss, amount: 20 }]
  credit: [{ account: owner_capital, amount: 20 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: closing_side_confused
    feedback: 利益と損失のページは右に20残っています。消すには反対の左に20を書き、元手の右へ移します。
  - match: { debit: [{ account: cloth_venture }], credit: [{ account: owner_capital }] }
    misconception: profit_skips_profit_and_loss
    feedback: 絹の口のもうけ30は、前のステップで利益と損失のページへ移していて、絹のページはもう0です。『スンマ』の手順では口から元手へ直接は移さず、利益と損失に集めた残りを元手へ移します。左に書くのは利益と損失20、右は元手20です。
  - match: { debit: [{ account: owner_capital }], credit: [{ account: pepper_voyage }] }
    misconception: profit_skips_profit_and_loss
    feedback: 胡椒の口の損10は、前のステップで利益と損失のページへ移していて、胡椒のページはもう0です。『スンマ』の手順では口から元手へ直接は移さず、利益と損失に集めた残りを元手へ移します。利益と損失は右30、左10で右に20残っているので、左に利益と損失20、右に元手20と書きます。
  - match: { debit: [{ amount: 30 }] }
    misconception: year_profit_ignores_loss
    feedback: 30は絹のもうけだけです。胡椒の損10を引いた20が、今年のもうけです。
  - match: { debit: [{ amount: 40 }] }
    misconception: year_profit_ignores_loss
    feedback: 40は右の30に左の10を足した額です。利益と損失のページでは、もうけは右に、損は左に集まります。左の10は胡椒の損なので、右の30に足すのではなく引きます。残りの20が今年のもうけです。
  - match: { debit: [{ amount: 10 }] }
    misconception: year_profit_ignores_loss
    feedback: 10は胡椒の損だけです。利益と損失のページは右に絹のもうけ30、左に胡椒の損10があり、右に20残っています。元手へ移すのは、右の30から左の10を引いた残りの20です。
  - match: { credit: [{ account: cash }] }
    misconception: profit_is_cash
    feedback: もうけを元手に移しても、現金は動きません。この帳簿で現金は一度も動いておらず、絹の代金130はジョヴァンニがこちらに負う分のままです。もうけは現金が増えたことではなく、元手が増えたことです。
  - match: { debit: [{ account: cash }] }
    misconception: profit_is_cash
    feedback: もうけで現金が増えたのではありません。この帳簿で現金は一度も動いておらず、絹の代金130はジョヴァンニがこちらに負う分のままです。もうけは現金が増えたことではなく、元手が増えたことです。左に書くのは、右に20が残っている利益と損失のページです。
  - match: { debit: [{ account: giovanni }] }
    misconception: personal_account_wrong_party
    feedback: この振替は人との貸し借りではなく、今年のもうけを商人の財産に積む仕事です。ジョヴァンニのページは彼との貸し借りだけを書く場所で、彼がこちらに負う130はそのままです。左に書くのは、右に20が残っている利益と損失のページです。
  - match: { credit: [{ account: giovanni }] }
    misconception: personal_account_wrong_party
    feedback: この振替は人との貸し借りではなく、今年のもうけを商人の財産に積む仕事です。ジョヴァンニのページは彼との貸し借りだけを書く場所で、彼がこちらに負う130はそのままです。利益と損失の残り20を移す先は元手のページで、右に20と書きます。
  - match: { debit: [{ account: niccolo }] }
    misconception: personal_account_wrong_party
    feedback: この振替は人との貸し借りではなく、今年のもうけを商人の財産に積む仕事です。ニッコロのページは彼との貸し借りだけを書く場所で、こちらが彼に負う100はそのままです。左に書くのは、右に20が残っている利益と損失のページです。
  - match: { credit: [{ account: niccolo }] }
    misconception: personal_account_wrong_party
    feedback: この振替は人との貸し借りではなく、今年のもうけを商人の財産に積む仕事です。ニッコロのページは彼との貸し借りだけを書く場所で、こちらが彼に負う100はそのままです。利益と損失の残り20を移す先は元手のページで、右に20と書きます。
  - match: { unbalanced: true }
    feedback: 借方と貸方には同じ額を書きます。どちらも20にしましょう。
hint: 右に残った20を左に書いて消し、同じ20を元手の右に書きます。
success: 元手が420になりました。絹と胡椒のページは閉じて0です。残高の残る現金と人のページ、そして元手を、新しい帳簿の最初の行に写して来年に持ち越します。『スンマ』では、ここまで済ませてから古い元帳の左右の総合計を比べ、帳簿が正しく付けられていたことを最後に確かめます。
```

## 広まる
『スンマ』のあと、16世紀のうちにアントウェルペン、ロンドン、ニュルンベルクなどで、それぞれの言葉で書かれた簿記の本が出ました。商人の技は印刷とともに国境を越え、「ヴェネツィア式」と呼ばれながら広まっていきます。日本に届くのは1873〜1874年、福澤諭吉の『帳合之法』が西洋の簿記を紹介したときです。1873年の初編が説いたのは単式で、この単元で学んだ複式は1874年の二編で紹介されました。

それでも、この帳簿にはまだ無いものがあります。「今年のもうけ」は、今年閉じた口の分だけです。2年がかりの航海は、来年閉じるまで利益にも損にもなりません。船そのものを買ったら、どの口にかかった額にするかも決まっていません。『スンマ』は毎年締めるのをよいことだと勧めましたが、年ごとに利益を「決める」規則までは書いていないのです。年ごとに利益を決めるやり方は、およそ100年後のネーデルラントで形になります。

## ふりかえり
『スンマ』のヴェネツィア式は、持ち物と貸し借りの書き出しから始まり、覚え書き・仕訳帳・元帳の3帳簿、Per // Aの形の仕訳、口ごとのもうけを集める利益と損失のページ、仕訳帳と元帳を照らし合わせてから帳簿を閉じ、閉じたあとに左右の総合計を比べる手順でできていました。いまの仕訳帳は2冊目の仕訳帳、収益と費用から当期純利益を出して純資産に積むいまの損益計算書は、利益と損失のページから育った表です。

パチョーリは発明者ではなく記述者で、印刷がこの方法を広めました。複式簿記そのものは、彼より1世紀以上前の商人たちの帳簿に残っています。

ここまでが、複式簿記の誕生と発展の話です。次の時代は、商いの1口ではなく「年」でもうけを決めるやり方がネーデルラントで形になった、そのさらに先にあります。何年も使う機関車や線路を買った鉄道会社が、株主に配当を払うために、減価償却を生み出します。いまの簿記の減価償却は、単元[「減価償却とは何か」](/units/depreciation/what-is-depreciation)で学べます。
