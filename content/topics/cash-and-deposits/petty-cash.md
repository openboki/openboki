---
id: cash-and-deposits/petty-cash
title: 細かい支払いを任せる
summary: 切手代やお茶代のような小さな支払いを担当者に任せるため、小口現金を前もって渡し、週末の報告で費用を記録して補給する流れを身につける
level: 1
order: 3
introduces: [petty_cash, imprest_system]
concepts: [asset, expense, checking_account]
requires: [cash-and-deposits/checking-account]
scenario:
  company: カフェ「マメノキ」
  opening:
    - { account: cash, amount: 327000 }
    - { account: bank_deposit, amount: 300000 }
    - { account: checking_account, amount: 115000 }
    - { account: equipment, amount: 600000 }
    - { account: loans_payable, amount: 300000 }
    - { account: capital_stock, amount: 1000000 }
    - { account: retained_earnings, amount: 40000 }
    - { account: sales, amount: 110000 }
    - { account: purchases, amount: 55000 }
    - { account: rent_expense, amount: 50000 }
    - { account: communication_expense, amount: 2000 }
    - { account: cash_over_and_short, amount: 1000 }
---

## 細かい支払い
切手代、文房具、お客さん用のお茶。毎日の細かい支払いのたびに店主が財布を開くのは大変です。

そこで、担当のスタッフに一定のお金を前もって渡し、細かい支払いはそこから出してもらうことにしました。このお金が[[petty_cash|小口現金]]です。

```figure
type: flow
alt: 週の初めに小口現金を渡し、担当者が細かい支払いをし、週末に内訳を報告し、使った分だけ補給する
nodes: ["週の初めに30,000を渡す", "担当者が細かい支払い", "週末に内訳を報告", "使った分だけ補給"]
highlight: 0
```

## 小口現金を渡す
```illustration
cash-box
```
週の初めに、担当者へ30,000円を[[check|小切手]]で渡しました。

渡しただけでは、まだ何も買っていません。会社のお金が、[[checking_account|当座預金]]から担当者の手元へ移っただけです。だから費用ではなく、小口現金という資産が増えます。右は小切手なので当座預金です。

```task
type: post
transaction: 小口現金の担当者に、小切手を振り出して30,000円を前渡しした
answer:
  debit: [{ account: petty_cash, amount: 30000 }]
  credit: [{ account: checking_account, amount: 30000 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: outflow_on_debit
    feedback: 増えるのは小口現金なので左、減るのは当座預金なので右です。
  - match: { debit: [{ account: supplies_expense }] }
    misconception: petty_cash_is_expense
    feedback: 渡しただけでは、まだ何も使っていません。担当者の手元にある会社のお金なので、小口現金という資産です。
  - match: { credit: [{ account: cash }] }
    misconception: check_is_cash
    feedback: 小切手で渡したので、減るのは当座預金です。
  - match: { credit: [{ account: bank_deposit }] }
    misconception: deposit_kinds_confused
    feedback: 小切手で渡したので、落ちるのは当座預金です。普通預金は別の口座で科目も別なので、右は当座預金です。
  - match: { debit: [{ account: cash }] }
    misconception: petty_cash_is_cash
    feedback: 担当者に渡したお金は、店の金庫の現金とは分けて小口現金という科目で管理します。増えるのは現金ではなく小口現金です。
  - match: { debit: [{ account: suspense_payment }] }
    misconception: petty_cash_as_suspense
    feedback: 細かい支払いのために決まった金額を渡し、使い道の報告を受けて補給するお金は小口現金です。仮払金は、出張の旅費のように使い道や金額がまだ決まっていないお金を置く科目で、あとの単元で扱います。
  - match: { debit: [{ account: advance_payment }] }
    misconception: petty_cash_as_advance_payment
    feedback: 「前渡し」と言っても、細かい支払いのために決まった金額を担当者に渡し、使い道の報告を受けて補給するお金は小口現金です。前払金は、商品を受け取る前に払う手付金を置く科目で、あとの単元で扱います。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも30,000にしましょう。
hint: 左に小口現金30,000、右に当座預金30,000です。
success: 小口現金30,000が資産に並び、当座預金が同じだけ減りました。資産の合計は変わっていません。
```

## 担当者の1週間
```illustration
ledger
```
週の間、担当者は小口現金から切手代やお茶代を払い、自分の帳面(小口現金出納帳)に書いていきます。

この時点では、店の帳簿にはまだ何も書きません。担当者がいくら何に使ったかは、週末の報告で分かるからです。結果の[[financial_statements|財務諸表]]も、まだ動きません。

## 週末の報告
```illustration
receipt
```
週末、担当者から報告がありました。切手代4,000円、文房具6,500円、電車代2,000円、合わせて12,500円。

結果の[[income_statement|損益計算書]]には仕入や[[rent_expense|支払家賃]]、通信費2,000がすでに並んでいます。これはこの週より前の分で、この単元で費用を記録するのはここが初めてです。使い道の報告を受けたので、ここで初めて費用になります。切手代、文房具、電車代は使い道が違うので、[[communication_expense|通信費]]・[[supplies_expense|消耗品費]]・[[travel_expense|旅費交通費]]と費用の科目を分けて記録します。3つの費用が増え、担当者が実際に払ったお金が合計の分だけ減ります。ステップ2で増やしたどの資産が減るのか、費用が増えるのは左右のどちら側かを決めて書きましょう。

```task
type: post
transaction: 週末、小口現金の担当者から、切手代4,000円、文房具代6,500円、電車代2,000円を支払ったと報告を受けた
answer:
  debit:
    - { account: communication_expense, amount: 4000 }
    - { account: supplies_expense, amount: 6500 }
    - { account: travel_expense, amount: 2000 }
  credit: [{ account: petty_cash, amount: 12500 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: outflow_on_debit
    feedback: 費用は左で増え、小口現金は右で減ります。
  - match: { credit: [{ account: checking_account }] }
    misconception: petty_report_as_replenishment
    feedback: 支払ったのは担当者の手元の小口現金です。まず小口現金を減らします。補給は次のステップです。
  - match: { credit: [{ account: bank_deposit }] }
    misconception: petty_report_as_replenishment
    feedback: 支払ったのは担当者の手元の小口現金で、預金はまだ動いていません。まず小口現金を減らします。補給は次のステップで、小切手なので当座預金から出ます。
  - match: { credit: [{ account: cash }] }
    misconception: petty_cash_is_cash
    feedback: 担当者の手元のお金は、店の金庫の現金とは分けて小口現金という科目で管理しています。支払いに使ったので、減るのは小口現金です。
  - match: { credit: [{ account: suspense_payment }] }
    misconception: petty_cash_as_suspense
    feedback: ステップ2で担当者に渡して増やしたのは小口現金なので、支払いの報告で減らすのも小口現金です。仮払金は、出張の旅費のように使い道や金額がまだ決まっていないお金を置く科目で、あとの単元で扱います。
  - match: { credit: [{ account: advance_payment }] }
    misconception: petty_cash_as_advance_payment
    feedback: ステップ2で担当者に前渡しして増やしたのは小口現金なので、支払いの報告で減らすのも小口現金です。前払金は、商品を受け取る前に払う手付金を置く科目で、あとの単元で扱います。
  - match: { debit: [{ account: miscellaneous_loss }] }
    misconception: reported_payments_as_miscellaneous_loss
    feedback: 雑損は、原因が分からないまま減った現金の不足などに使う科目です。担当者から切手代、文房具代、電車代と使い道の報告があるので、通信費・消耗品費・旅費交通費に分けて記録します。
  - match: { debit: [{ account: supplies_expense, amount: 4000 }, { account: supplies_expense, amount: 6500 }] }
    misconception: postage_as_supplies
    feedback: 切手代4,000円は、郵便のための代金なので通信費です。消耗品費にするのは文房具代6,500円だけです。
  - match: { debit: [{ account: supplies_expense, amount: 10500 }] }
    misconception: postage_as_supplies
    feedback: 切手代4,000円は、郵便のための代金なので通信費です。消耗品費にするのは文房具代6,500円だけです。
  - match: { unbalanced: true, debit: [{ account: communication_expense }, { account: supplies_expense }, { account: travel_expense }], credit: [{ account: petty_cash }] }
    no_misconception: 科目は3つともそろっていて金額の打ち間違いなので、どの誤解でもない。左右のどちらが違うかは決めつけない(Issue #361)
    feedback: 科目は合っていますが、左の3つの費用の合計と右の小口現金がそろっていません。報告の切手代4,000円、文房具代6,500円、電車代2,000円と、書いた金額を1行ずつ見比べましょう。
  - match: { debit: [{ account: communication_expense }, { account: supplies_expense }, { account: travel_expense }], credit: [{ account: petty_cash }] }
    no_misconception: 科目は合っていて金額の割り当てだけが違うので、どの科目の誤解でもない(Issue #359)
    feedback: 科目は合っています。切手代、文房具代、電車代のどの金額をどの行に書いたか見直しましょう。
  - match: { debit: [{ account: communication_expense, amount: 12500 }] }
    misconception: petty_expenses_lumped
    feedback: 通信費になるのは切手代だけです。報告された3つの支払いは使い道が違うので、文房具代と電車代はそれぞれの費用の科目に分けます。
  - match: { debit: [{ account: supplies_expense, amount: 12500 }] }
    misconception: petty_expenses_lumped
    feedback: 消耗品費になるのは文房具代だけです。報告された3つの支払いは使い道が違うので、切手代と電車代はそれぞれの費用の科目に分けます。
  - match: { debit: [{ account: travel_expense, amount: 12500 }] }
    misconception: petty_expenses_lumped
    feedback: 旅費交通費になるのは電車代だけです。報告された3つの支払いは使い道が違うので、切手代と文房具代はそれぞれの費用の科目に分けます。
  - match: { debit: [{ account: communication_expense, amount: 4000 }, { account: supplies_expense, amount: 8500 }] }
    misconception: petty_expenses_lumped
    feedback: 消耗品費8,500には電車代2,000円が入っています。電車代は乗り物に使ったお金なので旅費交通費です。報告された3つの支払いは使い道が違うので、消耗品費は文房具代6,500だけにして、旅費交通費の行を足します。
  - match: { debit: [{ account: communication_expense, amount: 6000 }, { account: supplies_expense, amount: 6500 }] }
    misconception: petty_expenses_lumped
    feedback: 通信費6,000には電車代2,000円が入っています。電車代は乗り物に使ったお金なので旅費交通費です。報告された3つの支払いは使い道が違うので、通信費は切手代4,000だけにして、旅費交通費の行を足します。
  - match: { debit: [{ account: communication_expense, amount: 4000 }, { account: travel_expense, amount: 8500 }] }
    misconception: petty_expenses_lumped
    feedback: 旅費交通費8,500には文房具代6,500円が入っています。文房具代は使って無くなる物の代金なので消耗品費です。報告された3つの支払いは使い道が違うので、旅費交通費は電車代2,000だけにして、消耗品費の行を足します。
  - match: { debit: [{ account: communication_expense, amount: 10500 }, { account: travel_expense, amount: 2000 }] }
    misconception: petty_expenses_lumped
    feedback: 通信費10,500には文房具代6,500円が入っています。文房具代は使って無くなる物の代金なので消耗品費です。報告された3つの支払いは使い道が違うので、通信費は切手代4,000だけにして、消耗品費の行を足します。
  - match: { debit: [{ account: supplies_expense, amount: 6500 }, { account: travel_expense, amount: 6000 }] }
    misconception: petty_expenses_lumped
    feedback: 旅費交通費6,000には切手代4,000円が入っています。切手代は郵便のための代金なので通信費です。報告された3つの支払いは使い道が違うので、旅費交通費は電車代2,000だけにして、通信費の行を足します。
  - match: { debit: [{ account: communication_expense, amount: 4000 }, { account: supplies_expense, amount: 6500 }], credit: [{ account: petty_cash, amount: 10500 }] }
    misconception: petty_payment_omitted
    feedback: 報告された支払いは3つですが、電車代2,000円の分が書かれていません。旅費交通費の行を足して、右の小口現金も3つの合計にしましょう。
  - match: { debit: [{ account: communication_expense, amount: 4000 }, { account: travel_expense, amount: 2000 }], credit: [{ account: petty_cash, amount: 6000 }] }
    misconception: petty_payment_omitted
    feedback: 報告された支払いは3つですが、文房具代6,500円の分が書かれていません。消耗品費の行を足して、右の小口現金も3つの合計にしましょう。
  - match: { debit: [{ account: supplies_expense, amount: 6500 }, { account: travel_expense, amount: 2000 }], credit: [{ account: petty_cash, amount: 8500 }] }
    misconception: petty_payment_omitted
    feedback: 報告された支払いは3つですが、切手代4,000円の分が書かれていません。通信費の行を足して、右の小口現金も3つの合計にしましょう。
  - match: { debit: [{ account: communication_expense, amount: 4000 }, { account: supplies_expense, amount: 6500 }], credit: [{ account: petty_cash, amount: 12500 }] }
    misconception: petty_payment_omitted
    feedback: 報告された支払いは3つですが、電車代2,000円の分が書かれていません。右の小口現金12,500は3つの合計で合っているので、左に旅費交通費の行を足しましょう。
  - match: { debit: [{ account: communication_expense, amount: 4000 }, { account: travel_expense, amount: 2000 }], credit: [{ account: petty_cash, amount: 12500 }] }
    misconception: petty_payment_omitted
    feedback: 報告された支払いは3つですが、文房具代6,500円の分が書かれていません。右の小口現金12,500は3つの合計で合っているので、左に消耗品費の行を足しましょう。
  - match: { debit: [{ account: supplies_expense, amount: 6500 }, { account: travel_expense, amount: 2000 }], credit: [{ account: petty_cash, amount: 12500 }] }
    misconception: petty_payment_omitted
    feedback: 報告された支払いは3つですが、切手代4,000円の分が書かれていません。右の小口現金12,500は3つの合計で合っているので、左に通信費の行を足しましょう。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。報告の3つの支払いの合計を、左右のどちらにも書きましょう。
hint: 払ったのは担当者の手元の小口現金で、当座預金はまだ動いていません。左に通信費4,000、消耗品費6,500、旅費交通費2,000の3行。右に小口現金12,500です。「行を追加」で行を増やせます。
success: 損益計算書では通信費が2,000から6,000に増え、消耗品費6,500と旅費交通費2,000が加わりました。小口現金は17,500に減りました。
```

## 使った分を補給する
```illustration
check
```
報告を受けたら、報告の合計と同じ12,500円を小切手で補給して、小口現金を30,000円に戻します。

手元に残った17,500円と報告の合計12,500円を足すと、渡した30,000円にちょうど戻ります。いつも決まった金額に戻すので、手元のお金を数えて報告の合計と足し、30,000円にならなければどこかで食い違いがあると分かります。この方法を[[imprest_system|定額資金前渡法]]と呼びます。記帳の前に、5つの箱がどう動くか予想してみましょう。

```task
type: predict
transaction: 小口現金の担当者に、使った分12,500円を小切手を振り出して補給した
entry:
  debit: [{ account: petty_cash, amount: 12500 }]
  credit: [{ account: checking_account, amount: 12500 }]
answer: { asset: none, liability: none, equity: none, revenue: none, expense: none }
wrong_patterns:
  - match: { expense: increase }
    misconception: petty_cash_is_expense
    feedback: 費用は報告を受けたときに記録済みです。補給は、当座預金から小口現金へお金を移すだけです。
  - match: { asset: decrease }
    misconception: asset_transfer_changes_total
    feedback: 当座預金は減りますが、小口現金が同じだけ増えます。資産の合計は変わりません。
  - match: { asset: increase }
    misconception: asset_transfer_changes_total
    feedback: 小口現金は増えますが、当座預金が同じだけ減ります。資産の合計は変わりません。
hint: 当座預金(資産)から小口現金(資産)へ移すだけなので、5つの箱の合計はどれも動きません。
success: 小口現金が30,000に戻り、当座預金が12,500減りました。資産の中でお金が移動しただけです。
```

## 報告と補給を同時に
報告を受けたその場で補給することも多いです。その場合は、費用の相手を小口現金ではなく当座預金にして、1つの仕訳にまとめます。

2段階に分けても、1つにまとめても、結果は同じです。小口現金は30,000円のまま、費用と当座預金の減少だけが残ります。この形は、あとのステップで自分で書きます。

```figure
type: compare
alt: 報告と補給を分けると小口現金がいったん減って戻る。同時に行うと費用の相手が当座預金になり、小口現金は動かない
left:
  title: 分けて記帳
  figure:
    type: flow
    alt: 報告で費用と小口現金の減少を記録し、補給で小口現金の増加と当座預金の減少を記録する
    nodes: ["報告: 費用 / 小口現金", "補給: 小口現金 / 当座預金"]
right:
  title: 同時に記帳
  figure:
    type: flow
    alt: 報告と同時に補給するので、費用の相手を直接当座預金にする
    nodes: [報告と補給を同時に, "費用 / 当座預金"]
```

```journal
借方: 通信費 4,000
借方: 消耗品費 6,500
借方: 旅費交通費 2,000
貸方: 当座預金 12,500
```

## 当座預金はいくら残った
担当者の手元の小口現金は、補給で30,000円に戻りました。では、そのお金の出どころはどうでしょう。この単元の初めに115,000円あった当座預金は、いまいくら残っているでしょう。結果の[[balance_sheet|貸借対照表]]を見ずに計算してから、確かめてみましょう。

```task
type: calc
question: 補給が終わったあとの当座預金の残高はいくらですか(円)
answer: 72500
wrong_patterns:
  - match: 60000
    misconception: petty_report_as_replenishment
    feedback: 報告を受けたときに減ったのは担当者の手元の小口現金で、当座預金は動いていません。当座預金が減ったのは、小切手を振り出した前渡しと補給の2回です。
  - match: 115000
    misconception: check_is_cash
    feedback: 前渡しも補給も小切手で渡しました。自分が振り出した小切手は当座預金から引き落とされるので、当座預金は2回減っています。
  - match: 85000
    no_misconception: 補給12,500の小切手の引き忘れで、考え方の誤解ではない
    feedback: 前渡しの30,000円のあと、使った分12,500円も小切手で補給しました。補給の分も当座預金から減っています。
  - match: 102500
    no_misconception: 前渡し30,000の小切手の引き忘れで、考え方の誤解ではない
    feedback: 補給12,500円の前に、週の初めに前渡しの30,000円も小切手で渡しました。115,000 − 30,000 − 12,500です。
  - match: 30000
    no_misconception: 担当者の手元の小口現金の残高を答えていて、問いの読み違い
    feedback: 30,000は担当者の手元の小口現金です。ここで聞いているのは、そのお金の出どころの当座預金の残高です。
  - match: 42500
    no_misconception: 減った額の合計を答えていて、考え方の誤解ではない
    feedback: それは前渡しと補給で減った額の合計です。初めにあった115,000円から引いた、いま残っている額を答えましょう。
hint: 115,000 − 30,000 − 12,500。
success: 当座預金は72,500円。前渡しと補給、小切手を振り出した2回の分だけ減りました。担当者の手元は定額の30,000円に戻っています。
```

## その場で補給する
翌週末も、担当者から報告がありました。切手代3,000円、文房具代4,500円、電車代2,500円、合わせて10,000円。今度は報告を受けたその場で、使った分の小切手を振り出して補給しました。

ステップ4と5では、報告と補給を2つの仕訳に分けて書きました。今回は1つの仕訳にまとめます。小口現金はいったん減ってすぐ戻るので、動かないものとして書けます。費用の相手がどの科目になるか、ステップ6の図を思い出して決めましょう。

```task
type: post
transaction: 翌週末、小口現金の担当者から、切手代3,000円、文房具代4,500円、電車代2,500円を支払ったと報告を受け、その場で同額の小切手を振り出して補給した
answer:
  debit:
    - { account: communication_expense, amount: 3000 }
    - { account: supplies_expense, amount: 4500 }
    - { account: travel_expense, amount: 2500 }
  credit: [{ account: checking_account, amount: 10000 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: outflow_on_debit
    feedback: 費用は左で増え、当座預金は右で減ります。
  - match: { debit: [{ account: petty_cash }], credit: [{ account: petty_cash }] }
    no_misconception: 報告と補給の2本をそのまま並べた形で、考え方は合っている。1つにまとめる書き方だけを伝える
    feedback: 考え方は合っています。小口現金はいったん減ってすぐ戻るので、1つの仕訳にまとめると左右で打ち消し合って消えます。費用の相手を当座預金だけにしましょう。
  - match: { credit: [{ account: petty_cash }] }
    misconception: petty_replenishment_as_report
    feedback: その場で小切手を振り出して補給したので、小口現金は30,000のまま動きません。費用の相手は、小切手が引き落とされる当座預金です。
  - match: { credit: [{ account: bank_deposit }] }
    misconception: deposit_kinds_confused
    feedback: 小切手で補給したので、落ちるのは当座預金です。普通預金は別の口座で科目も別なので、右は当座預金です。
  - match: { credit: [{ account: cash }] }
    misconception: check_is_cash
    feedback: 小切手で補給したので、減るのは当座預金です。
  - match: { debit: [{ account: petty_cash }], credit: [{ account: checking_account }] }
    misconception: replenishment_without_expenses
    feedback: 補給の動きだけが書かれていて、報告された切手代、文房具代、電車代が費用になっていません。報告を受けた時点で費用が増えるのは、分けて書いたときと同じです。左を3つの費用にしましょう。
  - match: { debit: [{ account: miscellaneous_loss }] }
    misconception: reported_payments_as_miscellaneous_loss
    feedback: 雑損は、原因が分からないまま減った現金の不足などに使う科目です。担当者から切手代、文房具代、電車代と使い道の報告があるので、通信費・消耗品費・旅費交通費に分けて記録します。
  - match: { debit: [{ account: supplies_expense, amount: 3000 }, { account: supplies_expense, amount: 4500 }] }
    misconception: postage_as_supplies
    feedback: 切手代3,000円は、郵便のための代金なので通信費です。消耗品費にするのは文房具代4,500円だけです。
  - match: { debit: [{ account: supplies_expense, amount: 7500 }] }
    misconception: postage_as_supplies
    feedback: 切手代3,000円は、郵便のための代金なので通信費です。消耗品費にするのは文房具代4,500円だけです。
  - match: { debit: [{ account: communication_expense, amount: 10000 }] }
    misconception: petty_expenses_lumped
    feedback: 通信費になるのは切手代だけです。報告された3つの支払いは使い道が違うので、文房具代と電車代はそれぞれの費用の科目に分けます。
  - match: { debit: [{ account: supplies_expense, amount: 10000 }] }
    misconception: petty_expenses_lumped
    feedback: 消耗品費になるのは文房具代だけです。報告された3つの支払いは使い道が違うので、切手代と電車代はそれぞれの費用の科目に分けます。
  - match: { debit: [{ account: travel_expense, amount: 10000 }] }
    misconception: petty_expenses_lumped
    feedback: 旅費交通費になるのは電車代だけです。報告された3つの支払いは使い道が違うので、切手代と文房具代はそれぞれの費用の科目に分けます。
  - match: { debit: [{ account: communication_expense, amount: 3000 }, { account: supplies_expense, amount: 4500 }], credit: [{ account: checking_account, amount: 7500 }] }
    misconception: petty_payment_omitted
    feedback: 報告された支払いは3つですが、電車代2,500円の分が書かれていません。旅費交通費の行を足して、右の当座預金も3つの合計にしましょう。
  - match: { debit: [{ account: communication_expense, amount: 3000 }, { account: travel_expense, amount: 2500 }], credit: [{ account: checking_account, amount: 5500 }] }
    misconception: petty_payment_omitted
    feedback: 報告された支払いは3つですが、文房具代4,500円の分が書かれていません。消耗品費の行を足して、右の当座預金も3つの合計にしましょう。
  - match: { debit: [{ account: supplies_expense, amount: 4500 }, { account: travel_expense, amount: 2500 }], credit: [{ account: checking_account, amount: 7000 }] }
    misconception: petty_payment_omitted
    feedback: 報告された支払いは3つですが、切手代3,000円の分が書かれていません。通信費の行を足して、右の当座預金も3つの合計にしましょう。
  - match: { unbalanced: true, debit: [{ account: communication_expense }, { account: supplies_expense }, { account: travel_expense }], credit: [{ account: checking_account }] }
    no_misconception: 科目は4つともそろっていて金額の打ち間違いなので、どの誤解でもない
    feedback: 科目は合っていますが、左の3つの費用の合計と右の当座預金がそろっていません。報告の切手代3,000円、文房具代4,500円、電車代2,500円と、書いた金額を1行ずつ見比べましょう。
  - match: { debit: [{ account: communication_expense }, { account: supplies_expense }, { account: travel_expense }], credit: [{ account: checking_account }] }
    no_misconception: 科目は合っていて金額の割り当てだけが違うので、どの科目の誤解でもない
    feedback: 科目は合っています。切手代、文房具代、電車代のどの金額をどの行に書いたか見直しましょう。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。報告の3つの支払いの合計を、左右のどちらにも書きましょう。
hint: 小口現金は減ってすぐ戻るので書きません。左に通信費3,000、消耗品費4,500、旅費交通費2,500の3行。右に、小切手が引き落とされる当座預金10,000です。
success: 通信費9,000、消耗品費11,000、旅費交通費4,500に増え、当座預金は62,500に減りました。小口現金は30,000のまま動いていません。報告と補給を分けて書いたときと同じ結果です。
```

## ふりかえり
小口現金は、細かい支払いを担当者に任せるために前もって渡しておくお金です。渡しただけでは費用にならず、報告を受けたときに使い道ごとの費用を記録します。使った分だけ補給して定額に戻すのが定額資金前渡法です。報告と同時に補給するときは、小口現金を動かさず、費用の相手を当座預金にして1つの仕訳に書きます。

[[cash_over_and_short|現金過不足]]、当座預金、小口現金。この3つの単元で、「お金がどこにあり、いつ費用になるか」を正確に書く練習をしました。

次のテーマは、貸したお金と借りたお金、後払いや手付金など、「後で受け取る権利」と「後で払う義務」です。
