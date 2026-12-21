---
id: receivables-and-payables/temporary-and-deposits
title: 預かったお金、仮のお金
summary: スタッフの給料から税金を預かり、出張費を仮払いし、正体不明の入金を仮受金に置きながら、立替金・預り金・仮払金・仮受金の記録を身につける
level: 1
order: 3
introduces: [advances_and_deposits, suspense_accounts]
concepts: [asset, liability, expense, cash_over_and_short]
requires: [receivables-and-payables/other-receivables-and-payables]
scenario:
  company: カフェ「マメノキ」
  opening:
    - { account: cash, amount: 272000 }
    - { account: bank_deposit, amount: 199000 }
    - { account: checking_account, amount: 72500 }
    - { account: petty_cash, amount: 30000 }
    - { account: accounts_receivable, amount: 15000 }
    - { account: accounts_receivable_other, amount: 50000 }
    - { account: equipment, amount: 680000 }
    - { account: accounts_payable, amount: 30000 }
    - { account: accounts_payable_other, amount: 80000 }
    - { account: loans_payable, amount: 200000 }
    - { account: capital_stock, amount: 1000000 }
    - { account: retained_earnings, amount: 40000 }
    - { account: sales, amount: 130000 }
    - { account: purchases, amount: 95000 }
    - { account: rent_expense, amount: 50000 }
    - { account: communication_expense, amount: 6000 }
    - { account: cash_over_and_short, amount: 1000 }
    - { account: supplies_expense, amount: 6500 }
    - { account: travel_expense, amount: 2000 }
    - { account: interest_income, amount: 2000 }
    - { account: interest_expense, amount: 3000 }
---

## アルバイトの給料日
マメノキに初めてのアルバイトスタッフが入りました。今月の[[salaries_expense|給料]]は100,000円。ただし、給料から所得税3,000円を差し引いて、店が代わりに税務署へ納めます。

店が払う費用は100,000円。本人に渡るのは97,000円。差し引いた3,000円は店のお金ではなく、スタッフの代わりに預かっているだけです。このようなお金を[[advances_and_deposits|立替金・預り金]]で記録します。

```figure
type: flow
alt: 給料100,000円のうち所得税3,000円を預かり、手取り97,000円を払い、後日3,000円を税務署に納める
nodes: ["給料100,000", "税3,000を預かる", "手取り97,000を振り込む", "後日 税務署へ3,000"]
highlight: 1
```

## 給料を払う
```illustration
pay-envelope
```
[[salaries_expense|給料]]100,000円から所得税3,000円を差し引き、手取り97,000円を[[bank_deposit|普通預金]]から振り込みました。

左は給料100,000。費用は差し引く前の総額です。右は2行。振り込んだ普通預金97,000と、預かった3,000の「[[deposits_received|預り金]]」です。預り金は後で納める義務なので負債です。

```task
type: post
transaction: アルバイトの給料100,000円から所得税3,000円を差し引き、残額97,000円を普通預金から振り込んだ
answer:
  debit: [{ account: salaries_expense, amount: 100000 }]
  credit:
    - { account: bank_deposit, amount: 97000 }
    - { account: deposits_received, amount: 3000 }
wrong_patterns:
  - match: { debit: [{ account: salaries_expense, amount: 97000 }] }
    misconception: net_pay_is_salary
    feedback: 給料は差し引く前の100,000円です。預かった3,000円は預り金として右に書きます。
  - match: { swapped: true }
    misconception: debit_means_increase
    feedback: 給料は費用なので左、普通預金と預り金は右です。
  - match: { credit: [{ account: cash, amount: 97000 }] }
    misconception: deposit_is_cash
    feedback: 手取りは普通預金から振り込みました。金庫の現金は動いていないので、右で減らすのは普通預金です。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも100,000にしましょう。
  - match: { debit: [{ account: salaries_expense, amount: 100000 }], credit: [{ account: bank_deposit, amount: 100000 }] }
    misconception: withholding_ignored
    feedback: 振り込んだのは差し引いた後の97,000円です。差し引いた3,000円は店のお金ではなく、スタッフの代わりに納めるまで預かっている義務(負債)なので、預り金として右に書きます。
  - match: { debit: [{ account: salaries_expense, amount: 100000 }], credit: [{ account: cash, amount: 100000 }] }
    misconception: withholding_ignored
    feedback: 手取りは普通預金から振り込みました。振り込んだのは差し引いた後の97,000円です。差し引いた3,000円は店のお金ではなく、スタッフの代わりに納めるまで預かっている義務(負債)なので、預り金として右に書きます。
  - match: { debit: [{ account: deposits_received }] }
    misconception: deposit_received_is_asset
    feedback: 預かった3,000円は店のものではなく、後で納める義務(負債)です。負債が増えるときは右に書きます。
  - match: { credit: [{ account: advances_paid }] }
    misconception: advances_deposits_side_confused
    feedback: 立替金は、店が代わりに払って後で返してもらう権利(資産)です。今回は逆に、スタッフのお金を店が預かっているので預り金です。
  - match: { credit: [{ account: accounts_payable_other }] }
    misconception: deposit_received_accounts_confused
    feedback: 未払金は、商品以外のものを買った代金を後で払う義務です。今回の3,000円は買い物の代金ではなく、スタッフから預かった税金なので預り金です。
  - match: { credit: [{ account: suspense_receipt }] }
    misconception: deposit_received_accounts_confused
    feedback: 仮受金は、正体の分からない入金を置く科目です。今回の3,000円は所得税だと分かっていて、スタッフの代わりに預かっているので預り金です。
  - match: { credit: [{ account: advance_received }] }
    misconception: deposit_received_accounts_confused
    feedback: 前受金は、商品を渡す前に受け取った手付金です。今回の3,000円は商品の代金ではなく、スタッフの所得税を代わりに納めるまで預かっているお金なので預り金です。
  - match: { credit: [{ account: miscellaneous_gain }] }
    misconception: deposit_is_revenue
    feedback: 差し引いた3,000円は店のもうけではありません。スタッフの代わりに税務署へ納めるまで預かっている義務(負債)なので、雑益ではなく預り金として右に書きます。
  - match: { credit: [{ account: sales }] }
    misconception: deposit_is_revenue
    feedback: 商品を売って得たお金ではありません。差し引いた3,000円は、スタッフの代わりに税務署へ納めるまで預かっている義務(負債)なので、売上ではなく預り金として右に書きます。
  - match: { credit: [{ account: interest_income }] }
    misconception: deposit_is_revenue
    feedback: お金を貸して受け取った利息ではありません。差し引いた3,000円は、スタッフの代わりに税務署へ納めるまで預かっている義務(負債)なので、受取利息ではなく預り金として右に書きます。
hint: 左に給料100,000。右に普通預金97,000と預り金3,000の2行です。「行を追加」で行を増やせます。
success: 給料100,000が費用に、預り金3,000が負債に並びました。預り金はスタッフのお金です。
```

## 預かった税金を納める
翌月、預かっていた所得税3,000円を税務署に現金で納めました。

店の現金は出ていきました。でも、これは給料と同じ「店が使ったお金」でしょうか。給料の日に負った「代わりに納める義務」は、納めた後どうなるでしょうか。記帳の前に、5つの箱がどう動くか予想してみましょう。

```task
type: predict
transaction: 給料から預かっていた所得税3,000円を、税務署に現金で納付した
entry:
  debit: [{ account: deposits_received, amount: 3000 }]
  credit: [{ account: cash, amount: 3000 }]
answer: { asset: decrease, liability: decrease, equity: none, revenue: none, expense: none }
wrong_patterns:
  - match: { expense: increase }
    misconception: withholding_tax_is_expense
    feedback: 納めたのはスタッフから預かっていたお金です。店の費用にはなりません。
  - match: { liability: increase }
    misconception: deposit_payment_increases_liability
    feedback: 納めると「代わりに納める義務」は果たされて消えます。預り金(負債)は増えるのではなく減ります。
  - match: { liability: none }
    no_misconception: 預り金が減ることの見落としで、納付をどう考えたかはこの回答だけでは決められない(費用と見た回答は費用の予想で捕まえる)
    feedback: 納めたことで「代わりに納める義務」が無くなります。預り金(負債)が減ります。
  - match: { equity: decrease, expense: none }
    misconception: payment_reduces_capital
    feedback: 現金と預り金が同じだけ減るので、純資産は変わりません。お金が出ていっても、費用でなければ純資産は減りません。
hint: 預り金(負債)と現金(資産)が同じだけ減ります。費用にはなりません。
success: 預り金という義務が消え、現金が同じだけ減りました。預かっていたお金を本人の代わりに渡しただけなので、店の費用にはなりません。給料の費用は、払った月の100,000円だけです。
```

## スタッフの代わりに払う
```illustration
parcel
```
スタッフが私物を実家に送るのに、店の宅配便の集荷に一緒に出し、送料2,000円を店の現金で払いました。後で本人から返してもらいます。

店が使ったお金ではないので費用ではありません。「本人から返してもらう権利」なので、[[advances_paid|立替金]]という資産です。[[loans_receivable|貸付金]]も返してもらう権利ですが、あれはお金そのものを貸したときの科目です。今回はお金を貸したのではなく、本人が払うはずの送料を代わりに払っています。

```task
type: post
transaction: スタッフの私物の送料2,000円を店の現金で立て替えた(後日本人から受け取る)
answer:
  debit: [{ account: advances_paid, amount: 2000 }]
  credit: [{ account: cash, amount: 2000 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: outflow_on_debit
    feedback: 増えるのは立替金(権利)なので左、減るのは現金なので右です。
  - match: { debit: [{ account: shipping_expense }] }
    misconception: advance_for_others_is_expense
    feedback: 店の商品を送ったわけではありません。本人から返してもらうお金なので、立替金という資産です。
  - match: { debit: [{ account: communication_expense }] }
    misconception: advance_for_others_is_expense
    feedback: 店の電話代や切手代ではありません。スタッフの私物の送料を代わりに払い、本人から返してもらうお金なので、費用ではなく立替金という資産です。
  - match: { debit: [{ account: supplies_expense }] }
    misconception: advance_for_others_is_expense
    feedback: 店が使う物を買ったわけではありません。スタッフの私物の送料を代わりに払い、本人から返してもらうお金なので、費用ではなく立替金という資産です。
  - match: { debit: [{ account: salaries_expense }] }
    misconception: advance_for_others_is_expense
    feedback: 働いてもらった対価として渡したお金ではありません。スタッフの私物の送料を代わりに払い、本人から返してもらうお金なので、給料ではなく立替金という資産です。
  - match: { debit: [{ account: travel_expense }] }
    misconception: advance_for_others_is_expense
    feedback: 店の仕事で移動したり物を運んだりした代金ではありません。スタッフの私物の送料を代わりに払い、本人から返してもらうお金なので、旅費交通費ではなく立替金という資産です。
  - match: { debit: [{ account: deposits_received }] }
    misconception: advances_deposits_side_confused
    feedback: 預り金は、預かったお金を後で納める義務です。今回は逆に、店が先に払ってあげたので立替金です。
  - match: { debit: [{ account: advance_payment }] }
    misconception: prepaid_asset_accounts_confused
    feedback: 前払金は、商品を受け取る前に払う手付金です。今回は商品の仕入ではなく、スタッフの代わりに払って本人から返してもらうお金なので立替金です。
  - match: { debit: [{ account: suspense_payment }] }
    misconception: prepaid_asset_accounts_confused
    feedback: 仮払金は、使い道や金額がまだ決まっていないお金を置く科目です。今回は送料2,000円と決まっていて、スタッフの代わりに払ったお金なので立替金です。
  - match: { debit: [{ account: loans_receivable }] }
    misconception: advance_for_others_is_loan
    feedback: 貸付金は、お金そのものを貸して後で返してもらう権利です。今回はスタッフにお金を貸したのではなく、本人が払うはずの送料を代わりに払いました。返してもらう権利は同じでも、代わりに払ったお金は立替金です。
  - match: { credit: [{ account: bank_deposit }] }
    misconception: deposit_is_cash
    feedback: 送料は店の現金で払いました。普通預金は動いていないので、右で減らすのは現金です。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも2,000にしましょう。
hint: 左に立替金2,000、右に現金2,000です。
success: 立替金2,000が資産に並びました。本人から受け取ったときに消えます。
```

## 出張の仮払い
```illustration
suitcase
```
店主が焙煎の研修で2日間の出張に行くことになり、出発前に概算で20,000円を現金で持ち出しました。

いくら何に使うかは帰ってくるまで分かりません。金額や使い道が決まるまでのお金は「[[suspense_payment|仮払金]]」に置きます。これが[[suspense_accounts|仮払金・仮受金]]の片方です。[[cash_over_and_short|現金過不足]]と同じ[[temporary_account|仮勘定]]の仲間ですが、渡したお金はまだ店のお金なので、仮払金は資産です。

```task
type: post
transaction: 店主の出張にあたり、旅費の概算額20,000円を現金で仮払いした
answer:
  debit: [{ account: suspense_payment, amount: 20000 }]
  credit: [{ account: cash, amount: 20000 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: outflow_on_debit
    feedback: 増えるのは仮払金なので左、減るのは現金なので右です。
  - match: { debit: [{ account: travel_expense }] }
    misconception: suspense_is_expense
    feedback: まだいくら使うか分かりません。金額が確定するまでは、旅費交通費ではなく仮払金に置きます。
  - match: { debit: [{ account: advance_payment }] }
    misconception: prepaid_asset_accounts_confused
    feedback: 「前もって払う」点は似ていますが、前払金は商品を受け取る前に払う手付金です。今回は何にいくら使うかが帰ってくるまで分からないお金なので仮払金です。
  - match: { debit: [{ account: advances_paid }] }
    misconception: prepaid_asset_accounts_confused
    feedback: 立替金は、他人の代わりに払って本人から返してもらうお金です。今回は店の出張に使うお金で、使い道と金額がまだ決まっていないので仮払金です。
  - match: { credit: [{ account: bank_deposit }] }
    misconception: deposit_is_cash
    feedback: 概算の20,000円は手元の現金で渡しました。普通預金は動いていないので、右で減らすのは現金です。
  - match: { debit: [{ account: suspense_receipt }] }
    misconception: advances_deposits_side_confused
    feedback: 仮受金は、正体の分からない入金を置く負債です。今回は店主に渡したお金で、戻ってくるまでは店のお金のままなので、資産の仮払金に置きます。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも20,000にしましょう。
hint: 左に仮払金20,000、右に現金20,000です。
success: 仮払金20,000が資産に並びました。精算のときに、使った分だけが費用になります。
```

## 精算する
```illustration
receipt
```
出張から戻った店主が精算しました。電車代と宿泊費で18,000円を使い、残りの2,000円は現金で返しました。

出発前に置いた仮払金は、精算で役目を終えて全額消えます。使った分は[[travel_expense|旅費交通費]]という費用になり、戻ってきた分だけ現金が増えます。費用と現金が増えるのは左右のどちら側で、仮払金が減るのはどちら側でしたか。

```task
type: post
transaction: 出張から戻り、仮払金20,000円を精算した。旅費交通費は18,000円で、残額2,000円は現金で返金された
answer:
  debit:
    - { account: travel_expense, amount: 18000 }
    - { account: cash, amount: 2000 }
  credit: [{ account: suspense_payment, amount: 20000 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: outflow_on_debit
    feedback: 増えるのは旅費交通費(費用)と戻ってきた現金なので左、消す仮払金は右です。
  - match: { debit: [{ account: suspense_payment }] }
    misconception: temporary_account_not_cleared
    feedback: 仮払金は出張の前に渡したときに左に書いてあります。精算で役目を終えるので、右に書いて消します。
  # 旅費交通費20,000 / 現金20,000は費用の額より仮払金を消していないことが中心の誤りなので、貸方の現金を先に見る(Issue #985)
  - match: { credit: [{ account: cash }] }
    misconception: settlement_credits_cash
    feedback: 現金は、出張の前に渡したときにもう減らしてあります。精算で消すのは、そのとき置いた仮払金です。
  - match: { debit: [{ account: travel_expense, amount: 20000 }] }
    misconception: settlement_full_amount_is_expense
    feedback: 費用になるのは実際に使った18,000円だけです。残りの2,000円は現金として戻ります。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも20,000にしましょう。
  - match: { credit: [{ account: suspense_payment, amount: 18000 }] }
    misconception: settlement_clears_only_spent
    feedback: 18,000円だけ消すと、仮払金が2,000円残ってしまいます。精算では仮払金を全額消します。戻ってきた2,000円の現金も記録しましょう。
  - match: { debit: [{ account: bank_deposit }] }
    misconception: deposit_is_cash
    feedback: 残りの2,000円は店主から現金で返ってきました。普通預金には入っていないので、左で増やすのは現金です。
  - match: { credit: [{ account: suspense_receipt }] }
    misconception: advances_deposits_side_confused
    feedback: 仮受金は、正体の分からない入金を置く負債です。出張の前に店主へ渡したお金は仮払金に置いたので、精算で右に書いて消すのも仮払金です。
hint: 左に旅費交通費18,000と現金2,000の2行。右に仮払金20,000です。「行を追加」で行を増やせます。
success: 仮払金が消え、旅費交通費18,000が費用に、現金2,000が戻りました。
```

## 正体不明の入金
```illustration
passbook
```
普通預金の通帳を見ると、50,000円の入金がありました。でも、誰から何のお金か分かりません。

分かるまで放っておくわけにはいきません。こういうお金のために「[[suspense_receipt|仮受金]]」という科目があります。現金過不足や仮払金と同じ[[temporary_account|仮勘定]]の仲間で、正体が分かるまで置いておきます。返すことになるかもしれないお金なので、仮受金は負債です。

通帳の残高は増えましたが、これは売上でしょうか。記帳の前に、5つの箱がどう動くか予想してみましょう。

```task
type: predict
transaction: 普通預金に50,000円の入金があったが、内容が不明だった
entry:
  debit: [{ account: bank_deposit, amount: 50000 }]
  credit: [{ account: suspense_receipt, amount: 50000 }]
answer: { asset: increase, liability: increase, equity: none, revenue: none, expense: none }
wrong_patterns:
  - match: { revenue: increase }
    misconception: suspense_receipt_is_revenue
    feedback: 何のお金か分からないうちは売上にできません。仮受金という負債に置いて、理由を調べます。
  - match: { liability: none, revenue: none }
    no_misconception: 仮受金が増えることの見落としで、入金をどう考えたかはこの回答だけでは決められない(売上と見た回答は収益の予想で捕まえる)
    feedback: 返すことになるかもしれないお金なので、仮受金という負債に置きます。
  - match: { asset: none }
    no_misconception: 普通預金が増えることの見落としで、考え方の誤解ではない
    feedback: 普通預金は実際に増えています。資産は増えます。
hint: 普通預金(資産)と仮受金(負債)が同じだけ増えます。
success: 普通預金が増え、同じだけ仮受金50,000が負債に並びました。売上にはしていません。正体が分かったら、本来の科目へ移します。
```

## 正体が分かった
```illustration
showcase
```
雑貨店に電話すると、この50,000円は先月売った古いショーケースの代金でした。つまり、[[accounts_receivable_other|未収入金]]の回収です。

仮受金を消して、未収入金を減らします。どちらも減るだけで、売上ではありません。負債が減るのは左右のどちら側で、資産が減るのはどちら側でしたか。

```task
type: post
transaction: 内容不明だった入金50,000円は、雑貨店に売却したショーケースの代金(未収入金)の回収だと分かった
answer:
  debit: [{ account: suspense_receipt, amount: 50000 }]
  credit: [{ account: accounts_receivable_other, amount: 50000 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: debit_means_increase
    feedback: 仮受金を消すので左、未収入金を減らすので右です。
  - match: { credit: [{ account: sales }] }
    misconception: receivable_collection_is_sale
    feedback: ショーケースを売ったときに、未収入金として記録済みです。今回はその権利が回収されただけなので、売上ではありません。
  - match: { credit: [{ account: interest_income }] }
    misconception: receivable_collection_is_revenue
    feedback: お金を貸して受け取った利息ではありません。ショーケースの代金は未収入金として記録済みで、今回はその権利が預金に変わっただけなので、収益にはなりません。右に未収入金を書いて権利を減らします。
  - match: { credit: [{ account: miscellaneous_gain }] }
    misconception: receivable_collection_is_revenue
    feedback: 思いがけず入ったもうけではありません。ショーケースの代金は売ったときに未収入金として記録済みで、今回はその権利が預金に変わっただけなので、雑益にはなりません。右に未収入金を書いて権利を減らします。
  - match: { credit: [{ account: accounts_payable_other }] }
    misconception: nontrade_receivable_payable_confused
    feedback: 未払金は、商品以外のものを買った代金を後で払う義務です。ショーケースは店が売った側なので、代金を受け取る権利の未収入金を記録してあります。名前は似ていますが、右に書いて減らすのは未収入金です。
  - match: { debit: [{ account: bank_deposit }] }
    misconception: temporary_account_not_cleared
    feedback: 普通預金は入金のときに増やしてあります。今回は左に仮受金を書いて消し、右の未収入金と相殺するだけです。
  - match: { credit: [{ account: accounts_receivable }] }
    misconception: nontrade_as_trade
    feedback: 売掛金は商品を売った代金の権利です。ショーケースは店の商品ではないので、売掛金ではなく未収入金を減らします。
  - match: { credit: [{ account: advance_received }] }
    misconception: suspense_receipt_moved_to_liability
    feedback: 前受金は、商品を渡す前に受け取った手付金です。今回の入金は手付金ではなく未収入金の回収なので、別の負債へ移すのではなく、右に未収入金を書いて権利を減らします。
  - match: { debit: [{ account: suspense_payment }] }
    misconception: advances_deposits_side_confused
    feedback: 仮払金は出張のために店が渡したお金で、精算で消してあります。入金のときに置いたのは仮受金なので、左に仮受金を書いて消します。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも50,000にしましょう。
hint: 左に仮受金50,000、右に未収入金50,000です。
success: 仮受金と未収入金が両方消えました。仮の置き場は、正体が分かった日に空になります。
```

## 立て替えたお金が戻る
数日後、スタッフが私物の送料2,000円を現金で返してくれました。

預り金は納めた日に、仮払金は精算した日に、仮受金は正体が分かった日に消えました。送料を代わりに払った日に書いた「本人から返してもらう権利」は、返してもらった後どうなるでしょうか。受け取った2,000円が店のもうけかどうかも考えて、記帳してみましょう。記帳できたら、結果の[[balance_sheet|貸借対照表]]から立替金が消えているかを確かめてください。

```task
type: post
transaction: スタッフの私物の送料として立て替えていた2,000円を、本人から現金で受け取った
answer:
  debit: [{ account: cash, amount: 2000 }]
  credit: [{ account: advances_paid, amount: 2000 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: outflow_on_debit
    feedback: 送料を払った日と同じ向きになっています。今日は現金が戻って増えるので左、立替金という権利は消えるので右です。
  - match: { credit: [{ account: miscellaneous_gain }] }
    misconception: receivable_collection_is_revenue
    feedback: 思いがけず入ったもうけではありません。送料を代わりに払った日に、本人から返してもらう権利を立替金として記録してあります。今回はその権利が現金に変わっただけなので、右に立替金を書いて権利を減らします。
  - match: { credit: [{ account: sales }] }
    misconception: receivable_collection_is_sale
    feedback: 商品を売った代金ではありません。立て替えていた送料が戻ってきただけなので、売上ではなく、右に立替金を書いて権利を減らします。
  - match: { credit: [{ account: interest_income }] }
    misconception: receivable_collection_is_revenue
    feedback: お金を貸して受け取った利息ではありません。立て替えていた送料が戻ってきただけなので、受取利息ではなく、右に立替金を書いて権利を減らします。
  - match: { credit: [{ account: shipping_expense }] }
    misconception: advance_for_others_is_expense
    feedback: 送料を払った日に費用にはしていません。本人から返してもらう権利として立替金に置いたので、戻ってきた今日は右に立替金を書いて消します。
  - match: { credit: [{ account: communication_expense }] }
    misconception: advance_for_others_is_expense
    feedback: 送料を払った日に通信費にはしていません。本人から返してもらう権利として立替金に置いたので、戻ってきた今日は右に立替金を書いて消します。
  - match: { credit: [{ account: travel_expense }] }
    misconception: advance_for_others_is_expense
    feedback: 送料を払った日に旅費交通費にはしていません。本人から返してもらう権利として立替金に置いたので、戻ってきた今日は右に立替金を書いて消します。
  - match: { credit: [{ account: loans_receivable }] }
    misconception: advance_for_others_is_loan
    feedback: 貸付金は、お金そのものを貸したときの科目です。送料を代わりに払ったお金は立替金に置いたので、戻ってきた今日に右に書いて消すのも立替金です。
  - match: { credit: [{ account: deposits_received }] }
    misconception: advances_deposits_side_confused
    feedback: 預り金は、預かったお金を後で納める義務です。送料を払った日に置いたのは、本人から返してもらう権利の立替金なので、右に書いて消すのも立替金です。
  - match: { credit: [{ account: suspense_receipt }] }
    misconception: advances_deposits_side_confused
    feedback: 仮受金は、正体の分からない入金を置く負債です。今回の2,000円は立て替えた送料が戻ってきたと分かっているので、右に立替金を書いて権利を減らします。
  - match: { credit: [{ account: suspense_payment }] }
    misconception: prepaid_asset_accounts_confused
    feedback: 仮払金は出張のために渡したお金で、精算で消してあります。送料を代わりに払った日に置いたのは立替金なので、右に書いて消すのも立替金です。
  - match: { credit: [{ account: advance_payment }] }
    misconception: prepaid_asset_accounts_confused
    feedback: 前払金は、商品を受け取る前に払う手付金です。送料を代わりに払った日に置いたのは立替金なので、右に書いて消すのも立替金です。
  - match: { credit: [{ account: accounts_receivable_other }] }
    no_misconception: 未収入金も立替金も「後で受け取る権利」で、権利を消す向きは合っている。ステップ4でどちらの科目に置いたかの取り違えで、考え方の誤解とは決められない
    feedback: 未収入金は、商品以外のものを売った代金を後で受け取る権利です。今回は何かを売ったのではなく、代わりに払った送料が戻ってきたので、右に書いて消すのは立替金です。
  - match: { debit: [{ account: bank_deposit }] }
    misconception: deposit_is_cash
    feedback: スタッフは現金で返してくれました。普通預金には入っていないので、左で増やすのは現金です。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも2,000にしましょう。
hint: 現金が増えて、送料を払った日に置いた権利が消えます。増える資産と減る資産は、左右のどちら側に書きましたか。
success: 立替金が消え、現金2,000が戻りました。立替金も預り金も仮払金も仮受金も「途中」のお金で、取引が終わると貸借対照表から消えます。
```

## ふりかえり
他人の代わりに払ったお金は立替金(資産)、他人から預かったお金は預り金(負債)。いくら何に使うかが決まっていないお金は仮払金(資産)、正体の分からない入金は仮受金(負債)。どれも、店のもうけや費用ではありません。

仮払金と仮受金は、現金過不足と同じ[[temporary_account|仮勘定]]で、「分かるまで置いておく場所」です。分かった日に本来の科目へ移し、[[closing|決算]]の日には残さないようにします。違いは箱です。現金過不足は資産でも負債でもないので、期中は結果の[[balance_sheet|貸借対照表]]に「現金過不足(仮)」と断って載せていますが、決算の日には残せません。仮払金は資産、仮受金は負債として扱います。

次は、後で払う約束を1枚の紙にして渡す、約束手形の記録です。
