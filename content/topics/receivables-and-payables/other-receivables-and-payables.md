---
id: receivables-and-payables/other-receivables-and-payables
title: 商品以外の後払いと手付金
summary: 古いショーケースを後払いで売り、新しい椅子を後払いで買い、豆の予約に手付金を払いながら、未収入金・未払金と前払金・前受金の使い分けを身につける
level: 1
order: 2
introduces: [non_trade_receivable_payable, advance_payment_receipt]
concepts: [accounts_receivable, accounts_payable, asset, liability]
requires: [receivables-and-payables/loans, merchandise/credit-transactions]
scenario:
  company: カフェ「マメノキ」
  opening:
    - { account: cash, amount: 277000 }
    - { account: bank_deposit, amount: 98000 }
    - { account: checking_account, amount: 72500 }
    - { account: petty_cash, amount: 30000 }
    - { account: equipment, amount: 650000 }
    - { account: loans_payable, amount: 100000 }
    - { account: capital_stock, amount: 1000000 }
    - { account: retained_earnings, amount: 40000 }
    - { account: sales, amount: 110000 }
    - { account: purchases, amount: 55000 }
    - { account: rent_expense, amount: 50000 }
    - { account: communication_expense, amount: 6000 }
    - { account: cash_over_and_short, amount: 1000 }
    - { account: supplies_expense, amount: 6500 }
    - { account: travel_expense, amount: 2000 }
    - { account: interest_income, amount: 2000 }
    - { account: interest_expense, amount: 4000 }
---

## 商品以外の売り買い
夏の模様替え。古いショーケースを近所の雑貨店に売り、新しい椅子を家具店から買うことにしました。どちらも代金は来月です。

このショーケースは、開店のあとに中古を50,000円で買い足し、現金で払ったものです。結果の表の備品650,000は、開店のときに買ったコーヒーマシン600,000とこのショーケース50,000の合計で、現金は先月の終わりより50,000円少なくなっています。

商品の後払いなら[[accounts_receivable|売掛金]]と[[accounts_payable|買掛金]]でした。でもショーケースや椅子は売り物ではありません。商品以外の後払いには、別の科目を使います。[[non_trade_receivable_payable|未収入金・未払金]]です。

```figure
type: compare
alt: 商品の後払いは売掛金と買掛金、商品以外の後払いは未収入金と未払金で記録する
left:
  title: 商品の売り買い
  figure:
    type: elements
    alt: 売掛金は資産の箱、買掛金は負債の箱
    items:
      - { account: accounts_receivable, highlight: true }
      - { account: accounts_payable, highlight: true }
right:
  title: 商品以外の売り買い
  figure:
    type: elements
    alt: 未収入金は資産の箱、未払金は負債の箱
    items:
      - { account: accounts_receivable_other, highlight: true }
      - { account: accounts_payable_other, highlight: true }
```

## 古いショーケースを売る
```illustration
showcase
```
開店のあとに買い足した古いショーケース(備品)は、帳簿に50,000円で載っています。これを雑貨店に50,000円で売りました。代金は来月振り込まれます。

備品が減り、「後で受け取る権利」が増えます。売り物ではないので売掛金ではなく[[accounts_receivable_other|未収入金]]。売上でもありません。左に未収入金、右に備品です。

```task
type: post
transaction: 帳簿に50,000円で載っている古いショーケース(備品)を50,000円で売却し、代金は来月受け取ることにした
answer:
  debit: [{ account: accounts_receivable_other, amount: 50000 }]
  credit: [{ account: equipment, amount: 50000 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: outflow_on_debit
    feedback: 増えるのは未収入金(権利)なので左、減るのは備品なので右です。
  - match: { debit: [{ account: accounts_receivable }] }
    misconception: nontrade_as_trade
    feedback: 売掛金は商品を売ったときの科目です。備品のような商品以外の物は未収入金を使います。
  - match: { credit: [{ account: sales }] }
    misconception: asset_sale_is_sales
    feedback: 売上は商品を売ったときだけです。備品を売ったときは、備品そのものを減らします。
  - match: { credit: [{ account: gain_on_sale_of_fixed_assets }] }
    no_misconception: 売却代金をもうけと考えた誤解(sale_proceeds_is_gain)の説明は未習の帳簿価額を使うので、この単元では本文の言葉で返す
    feedback: 帳簿に50,000円で載っている物を50,000円で売ったので、もうけは出ていません。減ったのは備品そのものなので、右は備品です。
  - match: { debit: [{ account: accounts_payable_other }] }
    misconception: nontrade_receivable_payable_confused
    feedback: 未払金は「後で払う義務」(負債)です。ショーケースを売って代金をこれから受け取るので、増えるのは「後で受け取る権利」である未収入金です。
  - match: { debit: [{ account: equipment }], credit: [{ account: accounts_receivable }] }
    misconception: nontrade_as_trade
    feedback: 向きと科目の2つが違います。減る備品は右、増える「後で受け取る権利」は左です。その権利は、売ったのが商品ではなく備品なので、売掛金ではなく未収入金です。
  - match: { debit: [{ account: equipment }], credit: [{ account: accounts_payable_other }] }
    misconception: nontrade_receivable_payable_confused
    feedback: 向きと科目の2つが違います。減る備品は右、増える科目は左です。増えるのは「後で払う義務」の未払金ではなく、代金をこれから受け取る「後で受け取る権利」の未収入金です。
  - match: { debit: [{ account: cash }] }
    no_misconception: 代金は来月受け取るという取引文の読み落としで、考え方の誤解ではない
    feedback: 代金は来月振り込まれます。まだ受け取っていないので、増えるのは現金ではなく「後で受け取る権利」の未収入金です。
  - match: { debit: [{ account: bank_deposit }] }
    no_misconception: 代金は来月受け取るという取引文の読み落としで、考え方の誤解ではない
    feedback: 代金は来月振り込まれます。まだ受け取っていないので、増えるのは普通預金ではなく「後で受け取る権利」の未収入金です。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも50,000にしましょう。
hint: 左に未収入金50,000、右に備品50,000です。
success: 備品がコーヒーマシンだけの600,000に減り、未収入金50,000が現れました。資産の中で形が変わっただけです。
```

## 新しい椅子を買う
```illustration
chair
```
家具店から新しい椅子を80,000円で買いました。代金は来月払います。

椅子は売り物ではなく、店で長く使う物です。代金を「後で払う義務」は、商品の代金ではないので買掛金ではなく[[accounts_payable_other|未払金]]という負債で記録します。

では、買った椅子は使ったお金でしょうか、それとも財産でしょうか。記帳の前に、5つの箱がどう動くか予想してみましょう。

```task
type: predict
transaction: 家具店から店で使う椅子(備品)を80,000円で購入し、代金は来月支払うことにした
entry:
  debit: [{ account: equipment, amount: 80000 }]
  credit: [{ account: accounts_payable_other, amount: 80000 }]
answer: { asset: increase, liability: increase, equity: none, revenue: none, expense: none }
wrong_patterns:
  - match: { expense: increase }
    misconception: no_cost_allocation
    feedback: 椅子は長く使う物なので、費用ではなく備品(資産)です。
  - match: { liability: none }
    no_misconception: 後で払う義務の見落としで、未払金をどう考えたかはこの回答だけでは決められない
    feedback: 代金はまだ払っていません。「後で払う義務」である未払金が増えます。
  - match: { equity: increase }
    no_misconception: 資産と負債のつながりの見落としで、未払金の考え方の誤りではない
    feedback: 資産と負債が同じだけ増えるので、差し引きの純資産は変わりません。
hint: 備品(資産)と未払金(負債)が同じだけ増えます。
success: 椅子は長く使うので備品という資産です。備品が680,000に増え、未払金80,000が負債に並びました。費用は動いていません。
```

## 手付金を払う
```illustration
cash
```
秋に向けて、問屋に新しい豆40,000円分を予約しました。予約のしるしに、手付金として10,000円を現金で払いました。

商品が届く前に払うお金は、「商品を受け取る権利」を先に買ったものです。この権利を記録する科目が「[[advance_payment|前払金]]」という資産で、[[advance_payment_receipt|前払金・前受金]]の片方です。今日払ったお金は、届いた豆の代金でしょうか、それとも、まだ届いていない豆を受け取る権利でしょうか。

```task
type: post
transaction: 問屋にコーヒー豆(商品)40,000円分を予約し、手付金10,000円を現金で支払った
answer:
  debit: [{ account: advance_payment, amount: 10000 }]
  credit: [{ account: cash, amount: 10000 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: outflow_on_debit
    feedback: 増えるのは前払金(権利)なので左、減るのは現金なので右です。
  - match: { debit: [{ account: purchases }] }
    misconception: advance_is_expense
    feedback: 豆はまだ届いていません。届くまでは仕入ではなく、前払金という資産です。
  - match: { debit: [{ account: advance_received }] }
    misconception: advance_payment_received_confused
    feedback: 前受金は手付金を受け取った側の科目です。払った側は前払金です。
  - match: { debit: [{ account: accounts_receivable_other }] }
    misconception: advance_payment_as_receivable
    feedback: 未収入金は、商品以外の物を売った代金を後で受け取る権利です。今回は何も売っていません。お金を先に払って「豆を受け取る権利」を持ったので、前払金です。
  - match: { debit: [{ account: cash }], credit: [{ account: purchases }] }
    misconception: advance_is_expense
    feedback: 向きと科目の2つが違います。払って減る現金は右、増える科目は左です。増えるのは仕入ではありません。豆はまだ届いていないので、届くまでは前払金という資産です。
  - match: { debit: [{ account: cash }], credit: [{ account: advance_received }] }
    misconception: advance_payment_received_confused
    feedback: 向きと科目の2つが違います。払って減る現金は右、増える科目は左です。前受金は手付金を受け取った側の科目で、払った側が増やすのは前払金です。
  - match: { debit: [{ account: cash }], credit: [{ account: accounts_receivable_other }] }
    misconception: advance_payment_as_receivable
    feedback: 向きと科目の2つが違います。払って減る現金は右、増える科目は左です。未収入金は商品以外の物を売った代金を受け取る権利で、今回は何も売っていません。お金を先に払って「豆を受け取る権利」を持ったので、前払金です。
  - match: { credit: [{ account: bank_deposit }] }
    misconception: deposit_is_cash
    feedback: 手付金は手元の現金で払いました。普通預金は動いていないので、右で減らすのは現金です。
  - match: { credit: [{ account: advance_received }] }
    misconception: advance_payment_received_confused
    feedback: 手付金を払って減ったのは現金なので、右は現金です。前受金は手付金を受け取った側が使う負債の科目で、払った側の仕訳には出てきません。
  - match: { debit: [{ account: advance_payment, amount: 40000 }], credit: [{ account: cash, amount: 40000 }] }
    misconception: order_amount_as_deposit
    feedback: 40,000円は予約した豆の代金の全額です。今日払ったのは、そのうち手付金の10,000円だけなので、前払金も現金も10,000です。40,000は豆が届いたときに仕入になる金額です。
  - match: { debit: [{ account: advance_payment, amount: 40000 }], credit: [{ account: accounts_payable }] }
    misconception: order_amount_as_deposit
    feedback: 40,000円は予約した豆の代金の全額です。今日払ったのは、そのうち手付金の10,000円だけなので、前払金も現金も10,000です。残りの30,000円は、豆が届いた日に買掛金になります。今日はまだ払う義務も生まれていません。
  - match: { credit: [{ account: accounts_payable }] }
    no_misconception: 手付金を現金で払ったという取引文の読み落としで、考え方の誤解ではない(前払金10,000は合っている)
    feedback: 前払金10,000は合っています。手付金は今日、手元の現金で払ったので、右で減らすのは現金です。予約しただけでは買掛金は生まれず、残りの30,000は豆が届いた日に買掛金になります。
  - match: { debit: [{ account: accounts_payable }], credit: [{ account: advance_payment }] }
    no_misconception: 向きの誤りと、手付金を現金で払ったという取引文の読み落としの組み合わせで、考え方の誤解ではない
    feedback: 向きと科目の2つが違います。増える前払金(権利)は左、払って減る現金は右です。予約しただけでは買掛金は生まれず、残りの30,000は豆が届いた日に買掛金になります。
  - match: { debit: [{ account: suspense_payment }] }
    misconception: prepaid_asset_accounts_confused
    feedback: 手付金は、予約した豆を受け取るために払ったお金なので前払金です。仮払金は、出張の旅費のように使い道や金額がまだ決まっていないお金を置く科目で、あとの単元で扱います。
  - match: { debit: [{ account: advances_paid }] }
    misconception: prepaid_asset_accounts_confused
    feedback: 手付金は、自分の店が豆を受け取るために払ったお金なので前払金です。立替金は、従業員や取引先の代わりに一時的に払い、あとで本人から返してもらうお金を置く科目で、あとの単元で扱います。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも10,000にしましょう。
hint: 左に前払金10,000、右に現金10,000です。
success: 前払金10,000が資産に現れました。豆が届いたときに、これを仕入に変えます。
```

## 商品が届く
```illustration
coffee-beans
```
予約していた豆40,000円分が届きました。手付金10,000円を差し引いた残りの30,000円は、月末に払います。

豆が届いたので、今日が仕入です。先に払った手付金は「豆を受け取る権利」でしたから、豆を受け取った今日で役目を終えます。残りの代金は、月末に払う義務になります。消える権利と増える義務はどちら側に書くか、残りの代金は商品の代金として何という科目になるかを決めて、記帳してみましょう。

```task
type: post
transaction: 予約していたコーヒー豆(商品)40,000円分を受け取った。手付金10,000円を差し引き、残額30,000円は月末に支払う
answer:
  debit: [{ account: purchases, amount: 40000 }]
  credit:
    - { account: advance_payment, amount: 10000 }
    - { account: accounts_payable, amount: 30000 }
wrong_patterns:
  - match: { swapped: true }
    misconception: outflow_on_debit
    feedback: 届いた豆の仕入は費用が増えるので左です。役目を終えて消す前払金と、月末に払う義務の買掛金は右に書きます。
  - match: { debit: [{ account: advance_payment }] }
    misconception: advance_not_cleared_on_receipt
    feedback: 前払金は豆を受け取ったことで役目を終えます。右に書いて消します。
  - match: { credit: [{ account: cash }] }
    no_misconception: 今回は現金を払っていないという取引文の読み落としで、考え方の誤解ではない
    feedback: 今回は現金を払っていません。手付金はすでに払ってあり、残りは月末です。
  - match: { debit: [{ account: purchases, amount: 30000 }] }
    no_misconception: ステップ4で前払金を正しく記帳しないと進めないので、手付金を仕入にした事実は学習者の帳簿に無い。届いた日に前払金を消し忘れた誤りで、既存の誤解の説明は当てはまらない
    feedback: 仕入は豆の全額40,000です。手付金の10,000も、今日仕入に変わります。前払金10,000を右に書いて消し、残りの30,000を買掛金にします。
  - match: { credit: [{ account: advance_payment, amount: 40000 }] }
    misconception: order_amount_as_deposit
    feedback: 40,000は予約した豆の代金の全額です。先に払ってあった手付金は10,000だけなので、消す前払金も10,000です。残りの30,000は月末に払うので、買掛金として右に並べます。
  - match: { credit: [{ account: advance_received }] }
    misconception: advance_payment_received_confused
    feedback: 前受金は手付金を受け取った側の科目です。払ってあったのは前払金です。
  - match: { credit: [{ account: accounts_payable_other }] }
    misconception: trade_as_nontrade
    feedback: 未払金は商品以外の物の代金に使う科目です。豆は売り物の商品なので、残りの代金は買掛金です。
  - match: { credit: [{ account: loans_payable }] }
    misconception: payable_as_loan
    feedback: 借入金は銀行などからお金を借りて返す義務です。今回はお金を借りていません。豆の残りの代金30,000を月末に払う義務は買掛金です。
  - match: { credit: [{ account: accounts_receivable }] }
    misconception: receivable_payable_confused
    feedback: 売掛金は、商品を売って代金をあとで受け取る権利です。今回は豆を買った側なので、残りの30,000円をあとで払う義務は買掛金です。
  - match: { credit: [{ account: suspense_payment }] }
    misconception: prepaid_asset_accounts_confused
    feedback: ステップ4で手付金として払ったのは前払金なので、豆が届いた今日に消すのも前払金です。仮払金は、出張の旅費のように使い道や金額がまだ決まっていないお金を置く科目で、あとの単元で扱います。
  - match: { credit: [{ account: advances_paid }] }
    misconception: prepaid_asset_accounts_confused
    feedback: ステップ4で手付金として払ったのは前払金なので、豆が届いた今日に消すのも前払金です。立替金は、従業員や取引先の代わりに一時的に払い、あとで本人から返してもらうお金を置く科目で、あとの単元で扱います。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも40,000にしましょう。
  - match: { debit: [{ account: purchases, amount: 40000 }], credit: [{ account: accounts_payable, amount: 40000 }] }
    misconception: advance_not_cleared_on_receipt
    feedback: 先に払った手付金10,000は前払金として資産に残っています。右に前払金10,000を書いて消し、買掛金は残りの30,000だけです。
hint: 左に仕入40,000。右に前払金10,000と買掛金30,000の2行です。「行を追加」で行を増やせます。
success: 前払金が消えて仕入40,000になり、残りの30,000は買掛金に並びました。
```

## 手付金を受け取る
```illustration
coffee-sale
```
今度は手付金を受け取る側です。近所の会社から「秋のイベント用にコーヒーを50杯分、当日に届けてほしい」と注文があり、前金として5,000円を現金で受け取りました。

コーヒーはまだ渡していません。先に受け取った手付金は「[[advance_received|前受金]]」という負債の科目で記録します。受け取った側が「渡す義務」(渡せなければ返す義務)を負うからです。

現金は確かに増えましたが、売上にしてよいでしょうか。記帳の前に、5つの箱がどう動くか予想してみましょう。

```task
type: predict
transaction: 近所の会社からイベント用コーヒーの注文を受け、前金として5,000円を現金で受け取った
entry:
  debit: [{ account: cash, amount: 5000 }]
  credit: [{ account: advance_received, amount: 5000 }]
answer: { asset: increase, liability: increase, equity: none, revenue: none, expense: none }
wrong_patterns:
  - match: { revenue: increase }
    misconception: advance_received_is_revenue
    feedback: コーヒーはまだ渡していません。渡すまでは売上ではなく、前受金という負債です。
  - match: { liability: none }
    no_misconception: 渡す義務の見落としで、前金を売上と読んだかはこの回答だけでは決められない
    feedback: 前金を受け取った分、「渡す義務」を負っています。負債が増えます。
  - match: { equity: increase }
    misconception: advance_received_is_revenue
    feedback: 現金と負債が同じだけ増えるので、純資産は変わりません。もうけになるのは当日です。
hint: 現金(資産)と前受金(負債)が同じだけ増えます。
success: 現金が増え、前受金5,000が負債に並びました。コーヒーをまだ渡していないので売上ではありません。当日コーヒーを渡したときに、売上に変わります。
```

## いま負債はいくら
後で果たす義務が増えました。[[loans_payable|借入金]]、未払金、買掛金はお金を払う義務、前受金は商品を渡す義務です。いまの負債の合計はいくらでしょう。結果の[[balance_sheet|貸借対照表]]を見ずに計算してから、確かめてみましょう。

```task
type: calc
question: いまの負債の合計はいくらですか(円)
answer: 215000
wrong_patterns:
  - match: 210000
    misconception: advance_received_is_revenue
    feedback: 前受金5,000も負債です。まだ渡していないコーヒーの分は、これから渡す義務として残っています。
  - match: 135000
    no_misconception: 未払金80,000の足し忘れで、負債でないと考えたかはこの回答だけでは決められない
    feedback: 椅子の未払金80,000を忘れていませんか。
  - match: 185000
    no_misconception: 買掛金30,000の足し忘れで、負債でないと考えたかはこの回答だけでは決められない
    feedback: 豆の残額の買掛金30,000も負債です。
  - match: 225000
    misconception: advance_not_cleared_on_receipt
    feedback: 225,000は手付金10,000の分が余計に入った額です。豆の買掛金は、先に払った手付金10,000を差し引いた残りの30,000だけです。40,000で数えると、もう払った分まで負債に載ります。
  - match: 115000
    no_misconception: この単元で増えた負債だけを足し、前の単元から残っている借入金100,000を落とした足し忘れで、負債の考え方の誤りではない
    feedback: 115,000はこの単元で増えた負債だけの合計です。開店のときに借りて、前の単元で200,000を返した残りの借入金100,000も、いまの負債です。
  - match: 265000
    misconception: nontrade_receivable_payable_confused
    feedback: 265,000は未収入金50,000まで足した額です。未収入金は「後で受け取る権利」なので資産で、負債には入りません。
  - match: 1203500
    no_misconception: 貸借対照表の右側の合計をそのまま読んだ表の読み違いで、負債の考え方の誤りではない
    feedback: 1,203,500は結果の貸借対照表の「負債・純資産合計」で、負債に純資産(資本金など)まで足した額です。後で果たす義務である負債だけを足しましょう。
hint: 借入金100,000 + 未払金80,000 + 買掛金30,000 + 前受金5,000。
success: 負債の合計は215,000円。お金を払う義務が3種類と、商品を渡す義務が1種類並んでいます。
```

## 予約の品を渡す
```illustration
calendar
```
イベント当日。注文どおりコーヒー50杯分(20,000円)を会社に届けました。前金の5,000円を差し引いた残りは、請求書を出して月末に振り込んでもらいます。

コーヒーを渡したので、今日が売上です。先に受け取った前金は、コーヒーという商品を渡す義務でしたから、渡した今日で役目を終えます。残りの代金は、後で受け取る権利になります。売上はいくらか、消える義務はどちら側に書くか、残りの代金は商品の代金なので何という科目になるかを決めて、記帳してみましょう。ステップ5で豆を受け取ったときの記帳と見比べると、形が見えてきます。

```task
type: post
transaction: 注文を受けていたイベント用コーヒー(商品)50杯分20,000円を届けた。前金5,000円を差し引き、残額15,000円は月末に受け取る
answer:
  debit:
    - { account: advance_received, amount: 5000 }
    - { account: accounts_receivable, amount: 15000 }
  credit: [{ account: sales, amount: 20000 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: debit_means_increase
    feedback: 売上は収益なので右に書きます。役目を終えて消す前受金と、月末に受け取る権利の売掛金は左です。
  - match: { credit: [{ account: advance_received }] }
    misconception: advance_received_not_cleared_on_delivery
    feedback: 前受金はコーヒーを渡したことで役目を終えます。左に書いて消します。右に書くと、渡す義務がもう一度増えてしまいます。
  - match: { debit: [{ account: accounts_receivable_other }] }
    misconception: trade_as_nontrade
    feedback: 未収入金は商品以外の物を売った代金に使う科目です。コーヒーは売り物の商品なので、残りの代金を受け取る権利は売掛金です。
  - match: { debit: [{ account: accounts_payable }] }
    misconception: receivable_payable_confused
    feedback: 買掛金は、商品を買って代金をあとで払う義務です。今回はコーヒーを売った側なので、残りの15,000円をあとで受け取る権利は売掛金です。
  - match: { debit: [{ account: advance_payment }] }
    misconception: advance_payment_received_confused
    feedback: 前払金は手付金を払った側の科目です。ステップ6で受け取って預かっていたのは前受金なので、今日消すのも前受金です。
  - match: { debit: [{ account: cash }] }
    no_misconception: 残りは月末に受け取るという取引文の読み落としで、考え方の誤解ではない
    feedback: 残りの代金は月末に振り込まれます。今日は受け取っていないので、増えるのは現金ではなく「後で受け取る権利」です。
  - match: { debit: [{ account: bank_deposit }] }
    no_misconception: 残りは月末に受け取るという取引文の読み落としで、考え方の誤解ではない
    feedback: 残りの代金は月末に振り込まれます。今日は受け取っていないので、増えるのは普通預金ではなく「後で受け取る権利」です。
  - match: { credit: [{ account: loans_payable }] }
    misconception: sale_proceeds_as_capital_or_loan
    feedback: 借入金は銀行などから借りて返す義務のあるお金です。今回はコーヒーを売って得た代金で、返す必要はありません。右は売上です。
  - match: { credit: [{ account: capital_stock }] }
    misconception: sale_proceeds_as_capital_or_loan
    feedback: 資本金は持ち主が出した元手です。今回はコーヒーを売って得た代金なので、右は売上です。
  - match: { debit: [{ account: advance_received, amount: 20000 }] }
    misconception: order_amount_as_deposit
    feedback: 20,000は注文の全額です。先に受け取っていた前金は5,000だけなので、消す前受金も5,000です。残りの15,000は月末に受け取る権利として、左に並べます。
  - match: { credit: [{ account: sales, amount: 15000 }] }
    misconception: advance_received_is_revenue
    feedback: 売上はコーヒーの全額20,000です。前金の5,000は受け取った日には売上にせず前受金にしてあったので、渡した今日、その分も売上に変わります。このままでは前受金5,000が負債に残ったままです。
  - match: { debit: [{ account: advance_received, amount: 5000 }], credit: [{ account: sales, amount: 5000 }] }
    misconception: revenue_only_when_cash
    feedback: 前受金を消す行は合っています。でも売上は、代金を受け取った分ではなく、渡したコーヒーの全額20,000です。残りの15,000は月末に受け取る権利として左に足します。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも20,000にしましょう。
  - match: { debit: [{ account: accounts_receivable, amount: 20000 }], credit: [{ account: sales, amount: 20000 }] }
    misconception: advance_received_not_cleared_on_delivery
    feedback: 先に受け取った前金5,000は前受金として負債に残っています。左に前受金5,000を書いて消し、売掛金は残りの15,000だけです。
hint: 右に売上20,000。左に前受金5,000と売掛金15,000の2行です。「行を追加」で行を増やせます。
success: 前受金が消えて売上20,000になり、残りの15,000は売掛金に並びました。ステップ5の前払金と左右対称の形です。
```

## ふりかえり
売掛金・買掛金は商品専用。商品以外の後払いは未収入金・未払金で記録して、本業と区別します。手付金は、商品が動くまでは前払金(資産)か前受金(負債)で、動いた日に仕入や売上に変わります。

どの科目も「まだ終わっていない取引の途中」を表しています。取引が終わったときに消えるのが共通点です。

次は、他人のお金を一時的に預かったり立て替えたりしたときと、正体の分からない入出金の記録です。
