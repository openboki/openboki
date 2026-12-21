---
id: closing-adjustments/reversing-entries
title: 期首に元へ戻す
summary: カフェ3年目の期首に、前期の決算で送った前払費用と未払費用を再振替仕訳で費用へ戻し、返済の日に払う利息が今期の分だけ費用に残ることを確かめる
level: 2
order: 2
introduces: [reversing_entry]
concepts: [closing_adjustment, prepaid_expense, accrued_expense, reverse_entry, accounting_period, interest, expense, asset, liability]
requires: [closing-adjustments/prepaid-and-accrued-expenses, merchandise/returns-and-costs]
scenario:
  company: カフェ「マメノキ」
  opening:
    - { account: cash, amount: 180000 }
    - { account: bank_deposit, amount: 900000 }
    - { account: prepaid_expense, amount: 90000 }
    - { account: equipment, amount: 660000 }
    - { account: accrued_expense, amount: 4000 }
    - { account: accounts_payable_other, amount: 60000 }
    - { account: loans_payable, amount: 600000 }
    - { account: capital_stock, amount: 1000000 }
    - { account: retained_earnings, amount: 166000 }
---

## 新しい期の帳簿
```illustration
calendar
```
決算の翌日、4月1日です。カフェ「マメノキ」の3年目が始まりました。この単元では、きのうで終わった1年を「前期」、きょう始まった1年を「今期」と呼びます。

帳簿は新しい期のものに変わっています。売上や仕入、[[rent_expense|支払家賃]]、給料、[[insurance_expense|保険料]]、[[interest_expense|支払利息]]といった[[revenue|収益]]と[[expense|費用]]は、期ごとに数えるので0から始まります。前期の[[net_income|当期純利益]]は[[retained_earnings|繰越利益剰余金]]に入り、166,000円になりました。[[asset|資産]]と[[liability|負債]]は、前期の終わりの金額をそのまま引き継いでいます。

引き継いだ中に、前期の[[closing_adjustment|決算整理]]で今期へ送った2つがあります。[[prepaid_expense|前払費用]]90,000円と、[[accrued_expense|未払費用]]4,000円です。

前払費用90,000円の中身は、4月から7月までの保険料40,000円と、4月分の家賃50,000円でした。どちらも、今期に受けるサービスの分です。ところが今期の帳簿の保険料と支払家賃は0で、このままでは、保険を受けても店を使っても費用になりません。この単元では、今期へ送った前払費用と未払費用を、期首にどう扱うかを学びます。

## 前払いの保険はどこへ行く
前払費用のうち40,000円は、4月から7月まで保険を受けられる権利でした。お金は前期の8月に払い終えていて、今期に保険料を払う予定はありません。

この4か月の保険は、今期に受けます。期首のきょう、この40,000円を帳簿の上で動かします。記帳の前に、5つの要素がどう動くか予想してみましょう。

```task
type: predict
transaction: 期首にあたり、前期の決算で今期へ送った保険料の4か月分40,000円を戻した
entry:
  debit: [{ account: insurance_expense, amount: 40000 }]
  credit: [{ account: prepaid_expense, amount: 40000 }]
answer: { asset: decrease, liability: none, equity: decrease, revenue: none, expense: increase }
wrong_patterns:
  - match: { expense: none }
    misconception: deferral_left_after_closing
    feedback: 4月から7月の保険は今期に受けるので、その40,000は今期の費用です。前払費用のまま残すと、どの期の費用にもなりません。
  - match: { asset: none }
    misconception: deferral_left_after_closing
    feedback: 前払費用は、今期に受ける保険の分として送った資産です。今期の費用に変えるので、資産は40,000減ります。
  - match: { asset: increase }
    misconception: reversal_same_direction_as_adjustment
    feedback: 資産が増えたのは、前期の決算で費用から前払費用へ移したときです。期首はその逆で、前払費用を費用へ戻すので資産は減ります。
  - match: { expense: decrease }
    misconception: reversal_same_direction_as_adjustment
    feedback: 費用が減ったのは、前期の決算で来期の分を外したときです。期首はその逆で、外した分を今期の費用に入れます。
  - match: { liability: decrease }
    misconception: prepaid_accrued_confused
    feedback: 前払費用は、先に払ってある分を表す資産です。後で払う義務ではないので、負債は動きません。
  - match: { equity: none }
    no_misconception: 費用と純資産のつながりの見落としで、再振替の考え方の誤りではない
    feedback: 費用が増えると当期純利益が減り、そのぶん純資産も減ります。
hint: 前払費用(資産)が減り、今期の保険料(費用)が増えます。
success: 前払費用が90,000から50,000に減り、損益計算書に保険料40,000が現れました。4月から7月の保険の分が、今期の費用になっています。普通預金は900,000のままです。
```

## 家賃も戻す
```illustration
shop-key
```
結果の[[balance_sheet|貸借対照表]]に「当期純損失」と出ました。今期の売上をまだ記帳していないので、費用の分だけ損に見えているだけです。この単元の帳簿では売上や仕入などの取引を省いているので、当期純利益や当期純損失は今期のもうけを表しません。

いまの仕訳は、前期の決算整理仕訳と科目も金額も同じで、左右だけが逆でした。元の仕訳の左右を入れ替えた仕訳を、[[reverse_entry|逆仕訳]]と呼びました。

前払費用や未払費用のように、決算で次の期へ送った金額は、期首に逆仕訳で元へ戻します。この仕訳を[[reversing_entry|再振替仕訳]]と呼びます。送った金額を、受ける期の費用に入れ直す仕訳です。お金は動きません。[[depreciation|減価償却]]のような、次の期へ送る金額の無い決算整理は戻しません。

前払費用には、4月分の家賃がまだ残っています。前期の決算でこの家賃をどう整理したかを思い出して、再振替仕訳を自分で組み立ててみましょう。

```task
type: post
transaction: 期首にあたり、前期の決算で今期へ送った4月分の家賃を、今期の費用に戻した
answer:
  debit: [{ account: rent_expense, amount: 50000 }]
  credit: [{ account: prepaid_expense, amount: 50000 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: reversal_same_direction_as_adjustment
    feedback: それは前期の決算整理仕訳と同じ向きです。再振替仕訳はその逆仕訳なので、左右を入れ替えます。
  - match: { credit: [{ account: cash }] }
    misconception: adjustment_as_cash_movement
    feedback: 4月分の家賃は、前期の3月末に払い終えています。きょうお金は動きません。右は、今期へ送ってあった前払費用です。
  - match: { credit: [{ account: bank_deposit }] }
    misconception: adjustment_as_cash_movement
    feedback: 4月分の家賃は、前期の3月末に払い終えています。きょうお金は動きません。右は、今期へ送ってあった前払費用です。
  - match: { credit: [{ account: advance_payment }] }
    misconception: deferral_vs_advance_confused
    feedback: 前払金は、商品を受け取る前に払う手付金の科目です。家賃を先に払った分は、前払費用に入っています。
  - match: { credit: [{ account: accrued_expense }] }
    misconception: prepaid_accrued_confused
    feedback: 未払費用は、受けたのにまだ払っていない分です。4月分の家賃は先に払ってあるので、戻すのは前払費用です。
  - match: { debit: [{ account: insurance_expense }] }
    no_misconception: 費用の科目の読み違いで、再振替の考え方の誤りではない
    feedback: 保険料の分は前のステップで戻しました。今度は家賃なので、費用は支払家賃です。
  - match: { debit: [{ account: rent_expense, amount: 90000 }] }
    no_misconception: 保険料の分を戻し済みであることの見落としで、考え方の誤りではない
    feedback: 90,000は期首の前払費用の全額です。保険料の40,000は戻してあるので、残っている家賃の分だけを戻します。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも50,000にしましょう。
hint: 前期の決算整理仕訳は「左に前払費用50,000、右に支払家賃50,000」でした。その左右を入れ替えます。
success: 前払費用が0になり、損益計算書に支払家賃50,000が現れました。4月に店を使う分が、今期の費用になっています。
```

## 未払いの利息を戻す
```illustration
ledger
```
未払費用4,000円も、期首に再振替仕訳で戻します。

この4,000円は、[[loans_payable|借入金]]600,000円の利息のうち、前期の12月から3月までの4か月分でした。まだ払っていませんが、費用としては前期の[[income_statement|損益計算書]]にもう載せてあります。前期の決算では、支払利息を増やし、同じ金額の未払費用を立てました。

その決算整理仕訳の逆仕訳を、自分で組み立ててみましょう。

```task
type: post
transaction: 期首にあたり、前期の決算で計上した未払いの利息4,000円を、再振替仕訳で戻した
answer:
  debit: [{ account: accrued_expense, amount: 4000 }]
  credit: [{ account: interest_expense, amount: 4000 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: reversal_same_direction_as_adjustment
    feedback: それは前期の決算整理仕訳と同じ向きです。再振替仕訳はその逆仕訳なので、左右を入れ替えます。
  - match: { credit: [{ account: cash }] }
    misconception: adjustment_as_cash_movement
    feedback: 利息を払うのは11月30日の返済の日です。きょうお金は動きません。右は、前期の決算で増やした支払利息です。
  - match: { credit: [{ account: bank_deposit }] }
    misconception: adjustment_as_cash_movement
    feedback: 利息を払うのは11月30日の返済の日です。きょうお金は動きません。右は、前期の決算で増やした支払利息です。
  - match: { debit: [{ account: loans_payable }] }
    misconception: accrued_interest_as_loan
    feedback: 借りた元本は600,000のままです。戻すのは、利息を払う義務として立ててあった未払費用です。
  - match: { debit: [{ account: accounts_payable_other }] }
    misconception: deferral_vs_advance_confused
    feedback: 未払金は、備品を買ったときのような、1回の買い物の代金の後払いに使う科目です。利息の未払いの分は、未払費用に入っています。
  - match: { debit: [{ account: prepaid_expense }] }
    misconception: prepaid_accrued_confused
    feedback: 前払費用は、先に払ってある分です。利息はまだ払っていないので、戻すのは未払費用です。
  - match: { credit: [{ account: interest_income }] }
    misconception: interest_income_expense_confused
    feedback: 受取利息は、貸した側が受け取る利息です。マメノキは借りた側なので、戻すのは費用の支払利息です。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも4,000にしましょう。
hint: 前期の決算整理仕訳は「左に支払利息4,000、右に未払費用4,000」でした。その左右を入れ替えます。
success: 未払費用が0になり、損益計算書の支払利息は△4,000、つまりマイナス4,000で始まりました。
```

## 今期の利息はいくら
```illustration
calculator
```
損益計算書の支払利息に、マイナスを表す△が付いて△4,000と出ています。費用がマイナスというのは見慣れない形ですが、このあとの支払いで意味が分かります。

その前に、今期の費用になる利息を確かめておきます。借入金600,000円は、11月30日に利息と一緒に返す約束です。[[annual_interest_rate|年利率]]は2%です。今期に借りている期間は、4月1日から11月30日までです。

```task
type: calc
question: 600,000円を年利率2%で借りています。今期の4月1日から返済の日の11月30日までの期間の利息はいくらですか(円)
answer: 8000
wrong_patterns:
  - match: 12000
    misconception: interest_full_year_for_months
    feedback: それは1年分の利息で、返済の日に払う金額です。今期に借りているのは4月から11月までなので、その月数の分に直しましょう。
  - match: 96000
    misconception: interest_months_not_divided
    feedback: 月数をそのまま掛けています。年利率は1年分の率なので、月数は12で割ってから掛けましょう。
  - match: 4000
    no_misconception: 前期の期間の分を答えた問いの読み違いで、考え方の誤りではない
    feedback: それは前期の12月から3月の4か月分です。問われているのは、4月から11月までの今期の分です。
  - match: 7000
    no_misconception: 月数を7か月と数えた数え違いで、考え方の誤りではない
    feedback: 4月から11月までは、4月と11月の両方を入れて8か月です。月数を数え直しましょう。
hint: 4月から11月までは8か月です。600,000 × 0.02 × 8 ÷ 12。
success: 今期の利息は8,000円。返済の日に払うのは1年分の12,000円ですが、今期の費用になるのは8か月分です。
```

## 返済の日
```illustration
bank
```
11月30日になりました。4月1日からきょうまでの売上、仕入、家賃などの取引は、この単元の帳簿では省いたままです。

きょうは返済の日です。元本600,000円と、1年分の利息12,000円を、合わせて[[bank_deposit|普通預金]]から払いました。

払った利息12,000円には、前期の4か月分と今期の8か月分が入っています。期首の再振替仕訳のあと、帳簿がどうなっているかを確かめて、この支払いを記帳してみましょう。

```figure
type: timeline
alt: 1年分の利息12,000円を12か月に分けると、1か月あたり1,000円になる。12月から3月までの4か月が前期の分で、4月から11月までの8か月が今期の分
total: 12000
periods: 12
unit: か月
start_month: 12
highlight: 4
label: 返済の日に払う1年分の利息
```

```task
type: post
transaction: 11月30日、借りていた600,000円と、1年分の利息12,000円を、合わせて普通預金から払った
answer:
  debit: [{ account: loans_payable, amount: 600000 }, { account: interest_expense, amount: 12000 }]
  credit: [{ account: bank_deposit, amount: 612000 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: debit_means_increase
    feedback: 借入金は負債なので、減らすときは左です。支払利息は費用なので左で増え、減る普通預金は右です。左右を入れ替えてみましょう。
  - match: { debit: [{ account: accrued_expense }] }
    misconception: accrued_cleared_at_payment_after_reversal
    feedback: 未払費用は期首の再振替仕訳で0にしてあるので、ここで減らすとマイナスになります。払った利息は12,000の全額を支払利息に書きます。
  - match: { debit: [{ account: interest_expense, amount: 8000 }] }
    misconception: accrued_cleared_at_payment_after_reversal
    feedback: 8,000は今期の分ですが、払った利息は12,000です。期首に4,000を引いてあるので、12,000の全額を書けば、差し引きで8,000が残ります。
  - match: { debit: [{ account: loans_payable, amount: 612000 }] }
    misconception: interest_reduces_principal
    feedback: 借入金から減るのは元本の600,000だけです。利息の12,000は、支払利息として別の行に書きます。
  - match: { debit: [{ account: interest_expense, amount: 612000 }] }
    misconception: repayment_is_expense
    feedback: 払った全部が費用ではありません。元本の600,000は返す義務が消えただけなので借入金を減らし、費用になるのは利息の12,000です。
  - match: { debit: [{ account: interest_income }] }
    misconception: interest_income_expense_confused
    feedback: 受取利息は、貸した側が受け取る利息です。マメノキは払う側なので、費用の支払利息です。
  - match: { credit: [{ account: cash }] }
    misconception: deposit_is_cash
    feedback: 払ったのは普通預金からです。金庫の現金は動いていません。
  - match: { credit: [{ account: checking_account }] }
    misconception: deposit_kinds_confused
    feedback: 払ったのは普通預金からです。当座預金は、小切手で払うための別の預金です。
  - match: { debit: [{ account: prepaid_expense }] }
    misconception: prepaid_accrued_confused
    feedback: 前払費用は、先に払ってあってまだ受けていない分です。この利息は借りていた1年の分で、払った12,000は支払利息に書きます。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。左は600,000と12,000、右は612,000です。
hint: 左に借入金600,000と支払利息12,000、右に普通預金612,000です。
success: 借入金が0になり、普通預金は288,000に減りました。支払利息は、期首のマイナス4,000に12,000が足されて8,000です。前のステップで計算した今期の8か月分と合っています。
```

## 戻し忘れたら
払った12,000円をそのまま費用に書いただけで、支払利息は今期の分の8,000円になりました。期首の再振替仕訳で、支払利息をマイナスから始めておいたからです。

では、期首に未払費用の再振替仕訳を忘れていたら、どうなったでしょう。返済の日の記帳は、いまと同じだったとします。

```task
type: calc
question: 期首に未払費用の再振替仕訳をせず、返済の日に利息12,000円を全額支払利息で記帳しました。今期の支払利息は、正しい金額よりいくら多くなりますか(円)
answer: 4000
wrong_patterns:
  - match: 12000
    no_misconception: 戻し忘れたときの支払利息の金額を答えた問いの読み違いで、考え方の誤りではない
    feedback: それは戻し忘れたときの支払利息です。問われているのは、正しい金額の8,000よりいくら多いかです。
  - match: 8000
    no_misconception: 正しい金額を答えた問いの読み違いで、考え方の誤りではない
    feedback: それは今期の正しい支払利息です。戻し忘れると12,000になります。差を答えましょう。
  - match: 0
    misconception: deferral_left_after_closing
    feedback: 差は出ます。再振替仕訳が無いと支払利息は12,000のままで、前期の費用にした4,000を今期にもう一度数えてしまいます。
hint: 戻し忘れると、支払利息は払った12,000のままです。12,000 − 8,000。
success: 4,000円多くなります。前期の費用にした4か月分を、今期にもう一度数えてしまうからです。使われなかった未払費用4,000円も、負債に残ったままになります。
```

## 費用は増える? 減る?
決算整理仕訳と再振替仕訳は、同じ金額を逆の向きに書く仕訳でした。前払いと未払いでも、向きが逆になります。

期末と期首、前払いと未払いを組み合わせた場面を並べました。期中の支払いも2つ入っています。それぞれの仕訳で費用が増えるか減るかを考えて、箱へ分けてみましょう。

```task
type: classify
labels:
  up: 費用が増える
  down: 費用が減る
items:
  - { id: closing_prepaid, label: 期末に前払いを整理, answer: down }
  - { id: closing_accrued, label: 期末に未払いを整理, answer: up }
  - { id: opening_prepaid, label: 期首に前払費用を戻す, answer: up }
  - { id: opening_accrued, label: 期首に未払費用を戻す, answer: down }
  - { id: pay_interest, label: 返済日に利息を払う, answer: up }
  - { id: pay_insurance, label: 1年分の保険料を払う, answer: up }
misconceptions:
  closing_prepaid:
    up: prepaid_accrued_confused
  closing_accrued:
    down: prepaid_accrued_confused
  opening_prepaid:
    down: reversal_same_direction_as_adjustment
  opening_accrued:
    up: reversal_same_direction_as_adjustment
hint: 期末の整理は、前払いなら費用から外し、未払いなら費用に足します。期首の再振替仕訳は、その逆です。期中の支払いは、払った金額をそのまま費用にします。
success: 期末は、前払いを外して費用が減り、未払いを足して費用が増えます。期首はその逆で、前払費用を戻して費用が増え、未払費用を戻して費用が減ります。期中の支払いは、どれも払った金額がそのまま費用です。
```

## ふりかえり
前期の決算で今期へ送った前払費用と未払費用は、期首に逆仕訳で元へ戻します。これが[[reversing_entry|再振替仕訳]]です。お金は動きません。

前払費用は、期首に費用へ戻ります。前期に払ってあった保険料と家賃が、サービスを受ける今期の費用になりました。未払費用は、期首に費用をマイナスにして消します。返済の日に払った利息12,000円を全額費用に書くと、差し引きで今期の8か月分の8,000円が残りました。

期中の記帳は、払った金額をそのまま費用にするだけです。払った日と受けた期間のずれは、期末の決算整理仕訳と期首の再振替仕訳の2回で直ります。

同じずれは、先に受け取った代金やまだ受け取っていない利息のように、収益の側にも起こります。収益の側を学ぶ単元は、いま準備中です。
