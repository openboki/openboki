---
id: cash-and-deposits/cash-over-and-short
title: 金庫のお金が合わない
summary: 月末に金庫を数えたら帳簿と3,000円ずれていた。差額をいったん「現金過不足」に預け、原因を探し、分からない分を決算で片づける流れを身につける
level: 1
order: 1
introduces: [cash_over_and_short, miscellaneous_loss_gain, temporary_account, transfer_entry]
concepts: [asset, expense, revenue, journal_entry]
requires: [bookkeeping-basics/five-elements]
scenario:
  company: カフェ「マメノキ」
  opening:
    - { account: cash, amount: 300000 }
    - { account: bank_deposit, amount: 500000 }
    - { account: equipment, amount: 600000 }
    - { account: accounts_payable, amount: 60000 }
    - { account: loans_payable, amount: 300000 }
    - { account: capital_stock, amount: 1000000 }
    - { account: retained_earnings, amount: 40000 }
    - { account: sales, amount: 80000 }
    - { account: purchases, amount: 30000 }
    - { account: rent_expense, amount: 50000 }
---

## 帳簿と金庫
```illustration
safe
```
少し時間を戻して、カフェ「マメノキ」の2年目の春です。去年のもうけ40,000円は「[[retained_earnings|繰越利益剰余金]]」として[[equity|純資産]]に残り、現金の多くは[[bank_deposit|普通預金]]に移しました。この単元は現金と預金の話なので、結果の表には商品を載せていません。

4月の末、金庫の現金を数えてみると297,000円。ところが結果の[[balance_sheet|貸借対照表]]の現金は300,000円です。3,000円、合いません。

帳簿は人が書くものなので、こういうずれは起こります。大事なのは、ずれをそのままにしないことです。

```figure
type: flow
alt: 帳簿の現金300,000円と、数えた現金297,000円の差額3,000円を、いったん現金過不足という科目に置く
nodes: ["帳簿の現金300,000", "金庫を数える297,000", "差額3,000を現金過不足へ", 原因を探す]
highlight: 2
```

## 帳簿を実際に合わせる
```illustration
ledger
```
まず、帳簿の現金を実際の297,000円に直します。右に「現金3,000」と書いて減らします。

左には何を書くでしょう。理由はまだ分かりません。そこで、正体が分かるまで差額を預けておく科目を使います。これが[[cash_over_and_short|現金過不足]]です。足りなかったときは左に書きます。

現金過不足のように、正しい科目や金額が決まるまで金額を仮に置いておく科目を[[temporary_account|仮勘定]]と呼びます。現金過不足は資産でも負債でもなく、原因が分かれば本来の科目へ移し、決算の[[financial_statements|財務諸表]]には残しません。

```task
type: post
transaction: 月末に現金を数えたところ、帳簿より3,000円少なかった。帳簿の現金を実際の金額に合わせた
answer:
  debit: [{ account: cash_over_and_short, amount: 3000 }]
  credit: [{ account: cash, amount: 3000 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: outflow_on_debit
    feedback: 現金は実際より多く書かれているので、右で減らします。差額の現金過不足は左です。
  - match: { debit: [{ account: miscellaneous_loss }] }
    misconception: shortage_is_loss
    feedback: 期中(決算の日より前)に分かった差額は、理由が分からないうちから費用にはしません。まず現金過不足に預けて、原因を探します。
  - match: { debit: [{ account: communication_expense }] }
    misconception: shortage_is_loss
    feedback: 原因がまだ分からないので通信費にはできません。まず現金過不足に預けて、原因を探します。
  - match: { credit: [{ account: bank_deposit }] }
    misconception: deposit_is_cash
    feedback: 数えて足りなかったのは金庫の現金です。普通預金の残高は変わっていないので、右で減らすのは現金のほうです。
  - match: { debit: [{ account: bank_deposit }] }
    no_misconception: 差額の預け先の取り違え。足りない3,000を口座へ移したわけではないが、振り替えでお金が動く誤解(決算の手続き)とは場面が違う
    feedback: 足りない3,000は口座へ移したのではなく、原因の分からない不足です。普通預金は動いていないので、左は理由が分かるまで差額を預けておく現金過不足です。
  - match: { credit: [{ account: miscellaneous_gain }] }
    misconception: shortage_is_gain
    feedback: 数えたら現金は帳簿より少なかったので、得(収益)の雑益ではありません。帳簿の現金を右で減らし、理由が分かるまで差額は現金過不足の左に預けます。
  - match: { debit: [{ account: cash_over_and_short, amount: 297000 }], credit: [{ account: cash, amount: 297000 }] }
    misconception: balance_instead_of_difference
    feedback: 297,000円は金庫を数えた残高です。仕訳に書くのは帳簿の300,000円との差額3,000円だけで、現金を3,000減らせば帳簿の残高は297,000に合います。
  - match: { debit: [{ account: cash_over_and_short, amount: 300000 }], credit: [{ account: cash, amount: 300000 }] }
    misconception: balance_instead_of_difference
    feedback: 300,000円は帳簿の現金の残高です。仕訳に書くのは金庫の297,000円との差額3,000円だけで、現金を3,000減らせば帳簿の残高は297,000に合います。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも3,000にしましょう。
hint: 左に現金過不足3,000、右に現金3,000です。
success: 現金が297,000になり、差額の3,000が現金過不足に預けられました。ここから原因を探します。
```

## 原因が1つ分かった
```illustration
receipt
```
レシートを調べると、切手代2,000円を払ったのに記帳していませんでした。切手代は「[[communication_expense|通信費]]」という費用の科目で記録します。

3,000円のうち2,000円の正体が分かったので、その分を現金過不足から通信費へ移します。このように帳簿の中である科目の金額を別の科目へ移すことを[[transfer_entry|振り替え]]と呼びます。お金は動きません。ただし記帳のあとの表示では、資産が2,000減ったと出ます。この教材は現金過不足の残高を仮に資産の側で数えているので、仮に置いていた2,000円が費用に確定すると、資産の合計がそのぶん動くからです。金庫の現金297,000は変わりません。現金過不足は仮の置き場なので、ここでは費用と純資産の動きだけを予想してみましょう。仮の置き場にあった2,000円が「使ったお金」だと分かると、利益はどうなるでしょうか。

```task
type: predict
transaction: 現金の不足のうち2,000円は、切手代の記帳漏れだと分かった。現金過不足から通信費に振り替えた
entry:
  debit: [{ account: communication_expense, amount: 2000 }]
  credit: [{ account: cash_over_and_short, amount: 2000 }]
answer: { asset: decrease, liability: none, equity: decrease, revenue: none, expense: increase }
elements: [expense, equity]
wrong_patterns:
  - match: { expense: none }
    no_misconception: 費用が立つことの見落としで、どの誤解かをこの回答だけでは決められない
    feedback: 切手代は会社が使ったお金です。通信費という費用が増えます。
  - match: { equity: none }
    no_misconception: 費用と純資産のつながりの見落としで、現金過不足の考え方の誤りではない
    feedback: 費用が増えると当期純利益が減り、そのぶん純資産も減ります。
  - match: { expense: decrease }
    no_misconception: 費用の増減の向きの選び違いで、どの誤解かをこの回答だけでは決められない
    feedback: 切手代は使ったお金なので、通信費(費用)は減らずに増えます。
  - match: { equity: increase }
    misconception: expense_added_to_profit
    feedback: 切手代が費用になると当期純利益は減ります。純資産も増えるのではなく、そのぶん減ります。
hint: 現金過不足(仮の置き場)から2,000が出て、通信費(費用)が増えます。費用が増えれば利益も純資産も減ります。
success: 左に通信費2,000、右に現金過不足2,000の仕訳です。通信費が損益計算書に現れて利益が減り、現金過不足はそのぶん減りました。資産 −2,000と出るのは、仮に資産の側で数えていた現金過不足が減ったからで、現金は297,000のままです。残りは、まだ正体が分かりません。
```

## まだ分からない分
3,000円のうち2,000円は通信費でした。残りは原因を探し続けますが、[[closing|決算]]の日になっても分からなければ、仮の置き場に残したままにはできず、「[[miscellaneous_loss_gain|雑損]]」という費用に振り替えて片づけます。

では、決算の日まで残りの原因が分からなかったとき、雑損に振り替える金額はいくらでしょう。最初に数えた不足と、通信費へ移した分から考えてみましょう。

```task
type: calc
question: 決算の日まで残りの原因が分からなかったとき、雑損に振り替える金額はいくらですか(円)
answer: 1000
wrong_patterns:
  - match: 3000
    misconception: forget_transferred_portion
    feedback: 3,000円は最初に数えた不足の総額です。そのうち2,000円は通信費へ移してあるので、雑損にするのは3,000 − 2,000です。
  - match: 2000
    misconception: forget_transferred_portion
    feedback: 2,000円は正体が分かって通信費になった分で、もう現金過不足には残っていません。雑損にするのは、残っているそれ以外の分です。
hint: 3,000 − 2,000。
success: 雑損にするのは1,000円。原因が分からないまま現金過不足に残っている分で、結果の貸借対照表にも現金過不足(仮)1,000が残っています。原因を探し続けますが、決算の日までに分からなければ、この金額を雑損に振り替えます。
```

## 決算で片づける
```illustration
calendar
```
[[closing|決算]]の日になっても、残りの正体は分かりませんでした。現金過不足は「仮の置き場」なので、財務諸表には残せません。

分からないまま減ったお金は、「雑損」という費用にします。逆に多かった場合は「雑益」という収益です。この片づけ方を[[miscellaneous_loss_gain|雑損・雑益]]への[[transfer_entry|振り替え]]と呼びます。通信費へ移したときと同じで、お金は動きません。記帳のあとに出る資産の減りも通信費のときと同じで、仮に資産の側で数えていた現金過不足の残りが雑損に確定した分です。金額は、前のステップで決めたとおりです。

```task
type: post
transaction: 決算日になっても残りの現金の不足の原因が分からなかったので、雑損に振り替えた
answer:
  debit: [{ account: miscellaneous_loss, amount: 1000 }]
  credit: [{ account: cash_over_and_short, amount: 1000 }]
wrong_patterns:
  - match: { swapped: true }
    no_misconception: お金の動かない振替の向きの取り違えで、現金・預金の出入りで向きを決める誤解には当たらない(Issue #724)
    feedback: 現金過不足を消すので右、雑損(費用)が増えるので左です。
  - match: { credit: [{ account: cash }] }
    misconception: shortage_transfer_moves_money
    feedback: 現金は差額が分かったときにもう減らしてあります。この振り替えは帳簿の中で現金過不足を雑損へ移すだけで、お金は動きません。消すのは現金過不足のほうなので、右に書きます。
  - match: { debit: [{ account: miscellaneous_gain }] }
    misconception: shortage_is_gain
    feedback: 足りなかったので損です。雑益は多かったときに使います。
  - match: { credit: [{ account: miscellaneous_gain }] }
    misconception: shortage_is_gain
    feedback: 今回は現金が足りなかったので損(雑損)です。雑益は現金が多かったときに使います。足りなかった分は現金過不足の左に預けてあるので、右に書いて消します。
  - match: { debit: [{ account: communication_expense }] }
    misconception: unknown_shortage_as_known_expense
    feedback: 通信費は原因が分かった2,000円の分です。残りの1,000円は原因が分からないままなので、雑損にします。
  - match: { credit: [{ account: communication_expense }] }
    misconception: unknown_shortage_as_known_expense
    feedback: 通信費2,000は原因が分かった分で、もう移してあります。原因の分からない1,000円は現金過不足に残っているので、消すのは現金過不足のほうです。右に現金過不足1,000と書きます。
  - match: { credit: [{ account: bank_deposit }] }
    misconception: shortage_transfer_moves_money
    feedback: 普通預金は動いていません。この振り替えは、帳簿の中で現金過不足を雑損へ移すだけです。消すのは現金過不足のほうなので、右に書きます。
  - match: { debit: [{ account: miscellaneous_loss, amount: 3000 }], credit: [{ account: cash_over_and_short, amount: 3000 }] }
    misconception: forget_transferred_portion
    feedback: 3,000円は最初に数えた不足の総額です。そのうち2,000円は通信費へ移してあるので、現金過不足に残っているのは1,000円だけです。雑損にするのは残っている分です。
  - match: { debit: [{ account: miscellaneous_loss, amount: 2000 }], credit: [{ account: cash_over_and_short, amount: 2000 }] }
    misconception: forget_transferred_portion
    feedback: 2,000円は原因が分かって通信費へ移した分で、もう現金過不足には残っていません。現金過不足に残っているのは1,000円なので、雑損にするのはその1,000円です。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも1,000にしましょう。
hint: 左に雑損1,000、右に現金過不足1,000です。
success: 現金過不足が消え、雑損1,000が費用に並びました。仮の置き場は空になりました。資産 −1,000は、仮に資産の側で数えていた現金過不足が消えた分で、現金は動いていません。
```

## 多かったときは
```illustration
cash
```
今回は足りませんでしたが、逆に金庫のほうが多いこともあります。そのときは帳簿の現金を増やし、差額を現金過不足の右に置きます。

原因が分かればその科目へ、分からなければ決算で雑益(収益)に振り替えます。流れは同じで、左右が逆になるだけです。

```figure
type: compare
alt: 足りなかったときは現金過不足から費用か雑損へ、多かったときは現金過不足から収益か雑益へ振り替える
left:
  title: 足りなかったとき
  figure:
    type: flow
    alt: 不足を現金過不足に置き、原因が分かれば費用へ、分からなければ雑損へ
    nodes: [現金過不足(左), 原因が分かれば費用へ, 分からなければ雑損へ]
right:
  title: 多かったとき
  figure:
    type: flow
    alt: 超過を現金過不足に置き、原因が分かれば収益などへ、分からなければ雑益へ
    nodes: [現金過不足(右), 原因が分かれば収益などへ, 分からなければ雑益へ]
```

ここからは、切手代とは別の例です。金庫のほうが帳簿より2,000円多かったとします。帳簿の現金を増やすので左に現金2,000、差額は右に現金過不足2,000と書きます。この仕訳は帳簿に記帳してあるので、結果の貸借対照表では右に置いた現金過不足が「現金過不足(仮)」として負債の側に並びます。仕訳の下の増減は資産 ±0と出ます。現金が2,000増えた分を、仮に資産の側で数えている右の現金過不足2,000が打ち消すからです。

```journal
借方: 現金 2,000
貸方: 現金過不足 2,000
```

```task
type: observe
entries:
  - { memo: 金庫の現金が帳簿より2,000円多かったので、帳簿の現金を実際の金額に合わせた, debit: [{ account: cash, amount: 2000 }], credit: [{ account: cash_over_and_short, amount: 2000 }] }
```

## 多かった分を決算で片づける
決算の日になっても、この2,000円の原因は分かりませんでした。足りなかったときは、左に雑損、右に現金過不足と書いて仮の置き場を空にしました。多かったときも仮の置き場を空にしますが、預けてある側が違うので、消す側も相手の科目も変わります。どちらに何を書くか、自分で決めて記帳してみましょう。

記帳のあとに出る資産の増減の読み方は、雑損のときと同じです。お金が動くのではなく、仮に資産の側で数えていた現金過不足が確定した分です。

```task
type: post
transaction: 決算日になっても、金庫の現金が帳簿より多かった2,000円の原因が分からなかったので、現金過不足から本来の科目へ振り替えた
answer:
  debit: [{ account: cash_over_and_short, amount: 2000 }]
  credit: [{ account: miscellaneous_gain, amount: 2000 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: debit_means_increase
    feedback: 雑益は収益なので、増えるのは右です。現金過不足は右に預けてあるので、左に書いて消します。足りなかったときの「左に雑損、右に現金過不足」とは左右が逆になります。
  - match: { debit: [{ account: miscellaneous_loss }] }
    misconception: surplus_is_loss
    feedback: 今回は金庫の現金が帳簿より多かったので、得(収益)の雑益です。雑損(費用)は足りなかったときに使います。
  - match: { credit: [{ account: miscellaneous_loss }] }
    misconception: surplus_is_loss
    feedback: 現金過不足を左で消すところは合っています。ただ、多かった分は損ではなく得なので、費用の雑損ではなく収益の雑益にします。
  - match: { debit: [{ account: cash }] }
    misconception: shortage_transfer_moves_money
    feedback: 現金は多かったと分かったときに、もう2,000増やしてあります。この振り替えは帳簿の中で現金過不足を雑益へ移すだけで、お金は動きません。消すのは右に預けてある現金過不足なので、左に書きます。
  - match: { debit: [{ account: bank_deposit }] }
    misconception: shortage_transfer_moves_money
    feedback: 普通預金は動いていません。この振り替えは、帳簿の中で現金過不足を雑益へ移すだけです。消すのは右に預けてある現金過不足なので、左に書きます。
  - match: { credit: [{ account: cash }] }
    no_misconception: 超過を記帳した1つ目の仕訳を打ち消す形で、どの誤解かをこの回答だけでは決められない
    feedback: 現金を減らすと、多かったと分かったときに増やした2,000を取り消してしまいます。金庫の現金は実際に2,000多いままです。右に書くのは、原因の分からない得を表す収益の科目です。
  - match: { debit: [{ account: communication_expense }] }
    misconception: unknown_shortage_as_known_expense
    feedback: 通信費は、切手代だと原因が分かった分の科目です。この2,000円は原因が分からないままなので、原因不明の得を表す雑益にします。
  - match: { credit: [{ account: communication_expense }] }
    misconception: unknown_shortage_as_known_expense
    feedback: 通信費2,000は、不足の例で切手代だと原因が分かった分です。今回の多かった2,000円とは別の話で、原因が分からないまま多かった分は収益の雑益にします。
  - match: { debit: [{ account: cash_over_and_short, amount: 1000 }], credit: [{ account: miscellaneous_gain, amount: 1000 }] }
    no_misconception: 不足の例で雑損にした1,000の金額の取り違えで、考え方の誤解ではない
    feedback: 1,000円は不足の例で雑損にした金額です。今回の例で現金過不足に預けてあるのは、多かった2,000円です。
  - match: { debit: [{ account: cash_over_and_short, amount: 3000 }], credit: [{ account: miscellaneous_gain, amount: 3000 }] }
    no_misconception: 不足の例で最初に数えた3,000の金額の取り違えで、考え方の誤解ではない
    feedback: 3,000円は不足の例で最初に数えた差額です。今回の例で現金過不足に預けてあるのは、多かった2,000円です。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも2,000にしましょう。
hint: 右に預けてある現金過不足2,000を左に書いて消し、右に雑益2,000です。
success: 現金過不足が消え、雑益2,000が収益に並びました。足りなかったときの「左に雑損、右に現金過不足」と左右が逆です。資産 +2,000・収益 +2,000と出るのは、お金が動いたからではなく、仮に資産の側で数えていた現金過不足2,000が雑益に確定して、1つ目の仕訳で増やした2,000円の現金がここで初めて資産の合計に現れたからです。
```

## 決算の日に初めて分かったら
ここまでの差額は、どれも4月の末に数えて見つけたものでした。差額をいったん[[cash_over_and_short|現金過不足]]に預けたのは、[[closing|決算]]の日まで原因を調べる時間があったからです。

では、また別の例です。決算の日に金庫を数えて、初めて帳簿より500円少ないと分かりました。その日のうちに原因は分からず、調べる時間はもうありません。預けておく理由が無いとき、差額の500円はどの科目で記帳するでしょうか。4月のときと同じで、帳簿の現金は実際の金額に合わせます。仮の置き場を通すかどうかを自分で決めて、記帳してみましょう。

```task
type: post
transaction: 決算日に金庫の現金を数えたところ、帳簿より500円少なかった。その日のうちに原因は分からなかったので、帳簿の現金を実際の金額に合わせ、差額も片づけた
answer:
  debit: [{ account: miscellaneous_loss, amount: 500 }]
  credit: [{ account: cash, amount: 500 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: outflow_on_debit
    feedback: 現金は実際より多く書かれているので、右で減らします。原因の分からない損の雑損は左です。
  - match: { debit: [{ account: cash_over_and_short }] }
    misconception: closing_day_shortage_suspended
    feedback: 現金過不足に預けるのは、決算の日まで原因を調べる時間があるからです。今日が決算の日で原因も分からないので、預ける理由がありません。現金過不足を通さず、左に直接、原因の分からない損の科目である雑損500を書きます。
  - match: { debit: [{ account: cash }], credit: [{ account: cash_over_and_short }] }
    no_misconception: 足りなかったのに多かったときに預ける形で書いた取り違えで、預ける誤解か向きの誤解かをこの回答だけでは決められない
    feedback: 左に現金、右に現金過不足は、金庫のほうが多かったときに預ける形です。今回は帳簿より少なかったので、現金は右に書いて減らします。決算の日で預ける理由もないので、左は雑損500です。
  - match: { credit: [{ account: cash_over_and_short }] }
    misconception: closing_day_shortage_suspended
    feedback: 今回は現金過不足に何も預けていないので、消すものがありません。帳簿の現金もまだ実際より500多いままです。決算の日に分かった差額は現金過不足を通さず、右に現金500と書いて減らします。
  - match: { debit: [{ account: miscellaneous_gain }] }
    misconception: shortage_is_gain
    feedback: 足りなかったので損です。雑益は多かったときに使います。
  - match: { credit: [{ account: miscellaneous_gain }] }
    misconception: shortage_is_gain
    feedback: 数えたら現金は帳簿より少なかったので、得(収益)の雑益ではありません。右に現金500と書いて減らし、左は原因の分からない損の雑損です。
  - match: { credit: [{ account: bank_deposit }] }
    misconception: deposit_is_cash
    feedback: 数えて足りなかったのは金庫の現金です。普通預金の残高は変わっていないので、右で減らすのは現金のほうです。
  - match: { debit: [{ account: communication_expense }] }
    misconception: unknown_shortage_as_known_expense
    feedback: 通信費は、原因が切手代だと分かった分の科目です。この500円は原因が分からないままなので、雑損にします。
  - match: { debit: [{ account: miscellaneous_loss, amount: 1000 }], credit: [{ account: cash, amount: 1000 }] }
    no_misconception: 不足の例で雑損にした1,000の金額の取り違えで、考え方の誤解ではない
    feedback: 1,000円は4月に見つけた不足のうち、決算で雑損にした金額です。今回決算の日に数えて分かった差額は500円です。
  - match: { debit: [{ account: miscellaneous_loss, amount: 2000 }], credit: [{ account: cash, amount: 2000 }] }
    no_misconception: 前の例の2,000(通信費、または多かった分)の金額の取り違えで、考え方の誤解ではない
    feedback: 2,000円は前の例の金額です。今回決算の日に数えて分かった差額は500円です。
  - match: { debit: [{ account: miscellaneous_loss, amount: 3000 }], credit: [{ account: cash, amount: 3000 }] }
    no_misconception: 不足の例で最初に数えた3,000の金額の取り違えで、考え方の誤解ではない
    feedback: 3,000円は4月に最初に数えた差額です。今回決算の日に数えて分かった差額は500円です。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも500にしましょう。
hint: 左に雑損500、右に現金500です。現金過不足は使いません。
success: 現金過不足を通さず、雑損500が費用に並び、現金は298,500になりました。4月に数えたときとの違いは、決算の日まで原因を調べる時間が残っているかどうかだけです。
```

## ふりかえり
[[accounting_period|期中]](決算の日より前)に金庫と帳簿が合わなかったら、まず帳簿を実際の金額に直し、差額を現金過不足に預けます。原因が分かった分は本来の科目へ移し、決算まで分からなかった分だけが雑損か雑益になります。

「分からないからすぐ費用」ではなく、「分かるまで預ける」のが現金過不足の役目です。この「仮の置き場」という考え方は、後の[[suspense_payment|仮払金]]・[[suspense_receipt|仮受金]]でも出てきます。

ただし、預けるのは原因を調べる時間があるからです。決算の日に初めて差額が分かり、その日に原因も分からなければ、預ける理由がないので、現金過不足を通さず直接、左に雑損、右に現金と書きます(多かったときは左に現金、右に雑益)。

次は、現金の代わりに小切手で支払う「当座預金」です。
