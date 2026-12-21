---
id: closing-adjustments/prepaid-and-accrued-expenses
title: 先に払った費用、まだ払っていない費用
summary: カフェ2年目の決算で、先に払ってあってまだ受けていない保険と家賃の分を前払費用へ移し、まだ払っていない利息を未払費用として足しながら、費用を受けた期間に合わせる決算整理を身につける
level: 2
order: 1
introduces: [closing_adjustment, prepaid_expense, accrued_expense]
concepts: [closing, accounting_period, accrual_basis, interest, advance_payment_receipt, non_trade_receivable_payable, asset, liability, expense]
requires: [receivables-and-payables/loans, receivables-and-payables/other-receivables-and-payables, depreciation/what-is-depreciation]
scenario:
  company: カフェ「マメノキ」
  opening:
    - { account: cash, amount: 180000 }
    - { account: bank_deposit, amount: 900000 }
    - { account: equipment, amount: 600000 }
    - { account: loans_payable, amount: 600000 }
    - { account: capital_stock, amount: 1000000 }
    - { account: retained_earnings, amount: 50000 }
    - { account: sales, amount: 1800000 }
    - { account: purchases, amount: 700000 }
    - { account: rent_expense, amount: 650000 }
    - { account: salaries_expense, amount: 300000 }
    - { account: insurance_expense, amount: 120000 }
---

## 払った日と受けた期間
```illustration
calendar
```
少し時間を戻して、カフェ「マメノキ」の2年目の終わりです。きょうは3月31日、[[closing|決算]]の日です。この単元は新しい帳簿で始めます。備品の[[depreciation|減価償却]]も決算の仕事ですが、ここでは省いています。

マメノキの[[accounting_period|会計期間]]は、4月1日から3月31日までです。この単元では、きょうで終わる1年を「今期」、あしたの4月1日から始まる1年を「来期」と呼びます。

帳簿には、今期の取引がもう入っています。8月1日には店の火災保険に入り、1年分の[[insurance_expense|保険料]]120,000円を[[bank_deposit|普通預金]]から払いました。全額を保険料という[[expense|費用]]で記帳してあります。けれども、保険の期間は7月31日まで続きます。きょうより後の分も、今期の費用に入ったままです。

反対の例もあります。12月1日に銀行から借りた600,000円の[[interest|利息]]は、返す日にまとめて払う約束なので、まだ払っていません。12月からお金を使っているのに、帳簿に利息はありません。

払った日で費用を数えると、今期の[[income_statement|損益計算書]]には来期の分の保険料が入り、今期の分の利息が抜けます。そこで決算の日に、帳簿の費用を今期に受けたサービスの分に直します。この手直しを[[closing_adjustment|決算整理]]と呼び、そのための仕訳を決算整理仕訳と呼びます。この単元では、今期の分より多く入っている費用と、まだ入っていない費用を直します。

## 今期の保険料はいくら
```illustration
calculator
```
保険料120,000円は、8月1日から7月31日までの12か月分です。

今期は3月31日で終わります。8月から3月まで、保険を受けた月を数えて、今期の費用になる金額を計算してみましょう。

```figure
type: timeline
alt: 1年分の保険料120,000円を12か月に分けると、1か月あたり10,000円になる。保険の期間は8月から次の7月まで
total: 120000
periods: 12
unit: か月
start_month: 8
label: 1年分の保険料
```

```task
type: calc
question: 8月1日に払った1年分の保険料120,000円のうち、3月31日までに保険を受けた期間の分はいくらですか(円)
answer: 80000
wrong_patterns:
  - match: 120000
    misconception: expense_at_payment
    feedback: それは払った金額の全額です。保険は7月まで続くので、今期の費用になるのは3月までの月数の分だけです。
  - match: 40000
    no_misconception: 来期の期間の分を答えた問いの読み違いで、考え方の誤りではない
    feedback: それは来期の4月から7月の分です。問われているのは、8月から3月までの今期の分です。
  - match: 70000
    no_misconception: 月数を7か月と数えた数え違いで、考え方の誤りではない
    feedback: 8月から3月までは、8月と3月の両方を入れて8か月です。月数を数え直しましょう。
  - match: 90000
    no_misconception: 月数を9か月と数えた数え違いで、考え方の誤りではない
    feedback: 8月から3月までは8か月です。月数を数え直しましょう。
hint: 8月から3月までは8か月です。120,000 ÷ 12 × 8。
success: 今期の保険料は80,000円。帳簿の保険料120,000円は、今期の分より40,000円多くなっています。
```

## 残りの40,000円は何か
4月から7月の分にあたる40,000円は、今期の費用ではありません。決算整理仕訳で、この40,000円を来期へ送ります。

マメノキはお金を払い終えています。保険会社は、7月31日まで店を守ると約束しています。まだ受けていない4か月分の保険は、マメノキにとって何にあたるでしょう。記帳の前に、5つの要素がどう動くか予想してみましょう。

```task
type: predict
transaction: 決算にあたり、払ってある1年分の保険料120,000円のうち、来期の4か月分40,000円を整理した
entry:
  debit: [{ account: prepaid_expense, amount: 40000 }]
  credit: [{ account: insurance_expense, amount: 40000 }]
answer: { asset: increase, liability: none, equity: increase, revenue: none, expense: decrease }
wrong_patterns:
  - match: { asset: none }
    misconception: prepaid_expense_not_asset
    feedback: お金は払い終えていますが、7月まで保険を受けられる権利が残っています。この権利の40,000が資産として増えます。
  - match: { asset: decrease }
    misconception: adjustment_as_cash_movement
    feedback: お金は8月に払い終えていて、決算の日には動きません。これから保険を受けられる権利の40,000が、資産として増えます。
  - match: { expense: none }
    misconception: expense_at_payment
    feedback: 払った120,000の全額が今期の費用になるわけではありません。来期の分の40,000を、今期の費用から外します。
  - match: { expense: increase }
    misconception: prepaid_accrued_confused
    feedback: 帳簿の保険料は、今期の分より40,000多くなっています。足すのではなく、来期の分を外すので費用は減ります。
  - match: { liability: increase }
    misconception: prepaid_accrued_confused
    feedback: お金は払い終えているので、後で払う義務はありません。残っているのは保険を受けられる権利で、資産です。
  - match: { equity: none }
    no_misconception: 費用と純資産のつながりの見落としで、前払いの考え方の誤りではない
    feedback: 費用が減ると当期純利益が増え、そのぶん純資産も増えます。
hint: 来期の分の保険料(費用)が減り、これから保険を受けられる権利(資産)が増えます。
success: 損益計算書の保険料が120,000から80,000に減り、貸借対照表の資産に「前払費用」という行が40,000で現れました。この科目は次のステップで説明します。費用が減ったぶん、当期純利益は30,000から70,000に増えています。普通預金は900,000のままです。
```

## 4月分の家賃
```illustration
shop-key
```
先に払ってあって、まだ受けていないサービスの分を、[[prepaid_expense|前払費用]]と呼びます。これからサービスを受けられる権利なので、[[asset|資産]]です。払ったお金が戻るわけではありません。帳簿の中で、金額を費用から資産へ移す[[transfer_entry|振替]]です。

同じことが家賃にも起きています。家賃は月50,000円で、その月の分を月末に払ってきました。この3月から、翌月の分を前の月の末に払う契約に変わりました。3月末には3月分と4月分を払ったので、[[rent_expense|支払家賃]]は13か月分の650,000円になっています。

4月に店を使う分は、来期の費用です。今度は、決算整理仕訳を自分で組み立てて記帳してみましょう。

```task
type: post
transaction: 決算にあたり、3月末に払った4月分の家賃を、来期の費用として整理した
answer:
  debit: [{ account: prepaid_expense, amount: 50000 }]
  credit: [{ account: rent_expense, amount: 50000 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: outflow_on_debit
    feedback: この向きだと、支払家賃がさらに50,000増えてしまいます。費用は右で減ります。来期の分を外す支払家賃は右、増える資産の前払費用は左です。
  - match: { debit: [{ account: advance_payment }] }
    misconception: deferral_vs_advance_confused
    feedback: 前払金は、商品を受け取る前に払う手付金の科目です。家賃のように期間で受けるサービスを先に払った分は、前払費用です。
  - match: { debit: [{ account: cash }] }
    misconception: adjustment_as_cash_movement
    feedback: 払った家賃は戻ってきません。決算の日にお金は動かないので、左は4月に店を使える権利を表す前払費用です。
  - match: { debit: [{ account: bank_deposit }] }
    misconception: adjustment_as_cash_movement
    feedback: 払った家賃は戻ってきません。決算の日にお金は動かないので、左は4月に店を使える権利を表す前払費用です。
  - match: { credit: [{ account: cash }] }
    misconception: adjustment_as_cash_movement
    feedback: 家賃は3月末に払い終えています。決算の日にお金は動きません。右は、今期の分より多くなっている支払家賃です。
  - match: { credit: [{ account: bank_deposit }] }
    misconception: adjustment_as_cash_movement
    feedback: 家賃は3月末に払い終えています。決算の日にお金は動きません。右は、今期の分より多くなっている支払家賃です。
  - match: { credit: [{ account: insurance_expense }] }
    no_misconception: 費用の科目の読み違いで、前払いの考え方の誤りではない
    feedback: 今度は保険ではなく家賃です。減らす費用は支払家賃です。
  - match: { debit: [{ account: prepaid_expense, amount: 600000 }] }
    no_misconception: 今期の分の金額を移した問いの読み違いで、考え方の誤りではない
    feedback: 600,000は今期の12か月分で、今期の費用として残す金額です。移すのは来期の分の50,000だけです。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも50,000にしましょう。
hint: 左に前払費用50,000、右に支払家賃50,000です。
success: 支払家賃が650,000から600,000に減り、今期の12か月分になりました。前払費用は、保険料の40,000と合わせて90,000です。
```

## 帳簿に無い費用
```illustration
bank
```
今度は逆の場合です。12月1日に銀行から600,000円を借りました。帳簿の[[loans_payable|借入金]]600,000円がその記録です。[[annual_interest_rate|年利率]]は2%で、利息は1年後の11月30日に、元本と一緒に払う約束です。まだ払っていないので、帳簿に[[interest_expense|支払利息]]はありません。

けれども、マメノキは12月からきょうまで、銀行のお金を使ってきました。借りていた期間の利息は、払う日が来期でも今期の費用です。今期の分の利息を計算してみましょう。

```task
type: calc
question: 12月1日に600,000円を年利率2%で借りました。3月31日の決算までの期間の利息はいくらですか(円)
answer: 4000
wrong_patterns:
  - match: 12000
    misconception: interest_full_year_for_months
    feedback: それは1年分の利息です。借りていたのは12月から3月までなので、その月数の分に直しましょう。
  - match: 48000
    misconception: interest_months_not_divided
    feedback: 月数をそのまま掛けています。年利率は1年分の率なので、月数は12で割ってから掛けましょう。
  - match: 0
    misconception: expense_at_payment
    feedback: まだ払っていなくても、12月から3月まで借りていた分の利息は今期の費用です。月数の分を計算しましょう。
  - match: 8000
    no_misconception: 来期の期間の分を答えた問いの読み違いで、考え方の誤りではない
    feedback: それは来期の4月から11月の8か月分です。問われているのは、12月から3月までの今期の分です。
  - match: 3000
    no_misconception: 月数を3か月と数えた数え違いで、考え方の誤りではない
    feedback: 12月から3月までは、12月と3月の両方を入れて4か月です。月数を数え直しましょう。
hint: 12月から3月までは4か月です。600,000 × 0.02 × 4 ÷ 12。
success: 今期の分の利息は4,000円。まだ払っていませんが、今期の損益計算書に載せる費用です。
```

## まだ払っていない利息
```illustration
ledger
```
4,000円の利息を、今期の費用として記帳します。

お金はまだ払っていません。借りた600,000円が増えたわけでもありません。あるのは、11月30日の返済の日に、この4か月分の利息を払うという約束です。

サービスを受けたのに、まだ払っていない分を、[[accrued_expense|未払費用]]と呼びます。前払費用とは逆の立場です。未払費用が5つの要素のどれにあたるかを考えて、記帳してみましょう。

```task
type: post
transaction: 決算にあたり、12月1日に借りた600,000円について、きょうまでの4か月分の利息4,000円を計上した。利息は11月30日の返済の日に払う
answer:
  debit: [{ account: interest_expense, amount: 4000 }]
  credit: [{ account: accrued_expense, amount: 4000 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: debit_means_increase
    feedback: 支払利息は費用なので左で増えます。未払費用は後で払う義務なので、右で増えます。左右を入れ替えてみましょう。
  - match: { credit: [{ account: cash }] }
    misconception: adjustment_as_cash_movement
    feedback: 利息を払うのは11月30日の返済の日です。決算の日にお金は動きません。右は、後で払う義務を表す未払費用です。
  - match: { credit: [{ account: bank_deposit }] }
    misconception: adjustment_as_cash_movement
    feedback: 利息を払うのは11月30日の返済の日です。決算の日にお金は動きません。右は、後で払う義務を表す未払費用です。
  - match: { credit: [{ account: accounts_payable_other }] }
    misconception: deferral_vs_advance_confused
    feedback: 未払金は、備品を買ったときのような、1回の買い物の代金の後払いに使う科目です。利息のように期間で受けるサービスの未払いの分は、未払費用です。
  - match: { credit: [{ account: loans_payable }] }
    misconception: accrued_interest_as_loan
    feedback: 借りた元本は600,000のままです。利息を払う義務は、借入金とは分けて未払費用に書きます。
  - match: { credit: [{ account: prepaid_expense }] }
    misconception: prepaid_accrued_confused
    feedback: 前払費用は、先に払ってあってまだ受けていない分です。利息は受けたのにまだ払っていないので、未払費用です。
  - match: { debit: [{ account: prepaid_expense }] }
    misconception: prepaid_accrued_confused
    feedback: 前払費用は、先に払ってあってまだ受けていない分です。利息はまだ払っていません。左は費用の支払利息、右は未払費用です。
  - match: { debit: [{ account: interest_income }] }
    misconception: interest_income_expense_confused
    feedback: 受取利息は、貸した側が受け取る利息です。マメノキは借りた側なので、払う利息は支払利息という費用です。
  - match: { debit: [{ account: interest_expense, amount: 12000 }] }
    misconception: interest_full_year_for_months
    feedback: 12,000は1年分の利息です。今期の費用になるのは、12月から3月までの4か月分の4,000です。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも4,000にしましょう。
hint: 左に支払利息4,000、右に未払費用4,000です。
success: 損益計算書に支払利息4,000が載り、貸借対照表の負債に未払費用4,000が現れました。普通預金は900,000のままです。
```

## もうけはいくら変わったか
未払費用は、後で払う義務なので[[liability|負債]]です。前払費用は資産、未払費用は負債。どちらの決算整理でも、お金は動きませんでした。

動いたのは費用と、[[net_income|当期純利益]]です。決算整理は3つで、保険料40,000円、家賃50,000円、利息4,000円でした。

費用を減らした整理と増やした整理を見分けて、当期純利益がいくら増えたかを計算してみましょう。

```task
type: calc
question: 保険料40,000円と家賃50,000円の前払いの整理、利息4,000円の未払いの整理で、当期純利益は決算整理の前よりいくら増えましたか(円)
answer: 86000
wrong_patterns:
  - match: 94000
    misconception: prepaid_accrued_confused
    feedback: 3つとも足しています。未払いの利息4,000は費用を増やす整理なので、当期純利益を減らします。
  - match: 90000
    misconception: expense_at_payment
    feedback: 利息の4,000が入っていません。まだ払っていなくても今期の費用なので、当期純利益から引きます。
  - match: 116000
    no_misconception: 整理後の当期純利益を答えた問いの読み違いで、考え方の誤りではない
    feedback: それは決算整理のあとの当期純利益です。問われているのは、整理の前からいくら増えたかです。
  - match: 4000
    no_misconception: 未払いの整理の金額だけを答えた問いの読み違いで、考え方の誤りではない
    feedback: それは利息の整理で減る分です。前払いの整理で増える40,000と50,000から、この4,000を引きましょう。
hint: 前払いの整理は費用を減らし、未払いの整理は費用を増やします。40,000 + 50,000 − 4,000。
success: 当期純利益は86,000円増えて、30,000円から116,000円になりました。前払いの整理は費用を減らして利益を増やし、未払いの整理は費用を増やして利益を減らします。
```

## 似た名前を見分ける
前払費用と未払費用には、名前のよく似た科目があります。[[advance_payment|前払金]]と[[accounts_payable_other|未払金]]です。

前払金と未払金は、1回の売り買いの代金を、先に払うときと後で払うときの科目でした。前払費用と未払費用は、期間を決めて続けて受けるサービスで、払った期間と受けた期間のずれを決算で直すための科目です。どちらの組も「先に払う」「後で払う」は同じで、違いは何の代金かです。

決算整理をしているあいだに、注文してあった新しいレジが店に届きました。代金60,000円は来月払います。レジは売り物ではなく、店で長く使う物です。この「来月払う」は、未払費用でしょうか、未払金でしょうか。1回の売り買いの代金か、期間で受けるサービスかで決めて、記帳してみましょう。

```task
type: post
transaction: 注文してあった新しいレジ(店で長く使う物)が届いた。代金60,000円は来月払う
answer:
  debit: [{ account: equipment, amount: 60000 }]
  credit: [{ account: accounts_payable_other, amount: 60000 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: debit_means_increase
    feedback: 備品は資産なので左で増えます。未払金は後で払う義務なので、右で増えます。左右を入れ替えてみましょう。
  - match: { credit: [{ account: accrued_expense }] }
    misconception: deferral_vs_advance_confused
    feedback: 未払費用は、利息のように期間を決めて続けて受けるサービスの、受けたのにまだ払っていない分です。レジの代金は1回の買い物の代金なので、後で払う義務は未払金です。
  - match: { credit: [{ account: accounts_payable }] }
    misconception: nontrade_as_trade
    feedback: 買掛金は、商品の代金の後払いです。レジは売り物ではないので、代金の後払いは未払金です。
  - match: { credit: [{ account: loans_payable }] }
    misconception: payable_as_loan
    feedback: お金を借りたわけではありません。レジの代金を来月払う約束は、未払金です。
  - match: { credit: [{ account: cash }] }
    misconception: credit_purchase_as_cash_payment
    feedback: 代金は来月払います。きょうお金は動かないので、右は後で払う義務の未払金です。
  - match: { credit: [{ account: bank_deposit }] }
    misconception: credit_purchase_as_cash_payment
    feedback: 代金は来月払います。きょうお金は動かないので、右は後で払う義務の未払金です。
  - match: { credit: [{ account: prepaid_expense }] }
    misconception: prepaid_accrued_confused
    feedback: 前払費用は、先に払ってあってまだ受けていない分です。レジの代金はまだ払っていないので、右は後で払う義務の未払金です。
  - match: { debit: [{ account: supplies_expense }] }
    misconception: no_cost_allocation
    feedback: レジは店で長く使う物なので、買った日の費用ではなく備品という資産です。
  - match: { debit: [{ account: purchases }] }
    no_misconception: 売り物と店で使う物の読み違いで、後払いの科目の考え方の誤りではない
    feedback: 仕入は、売るための商品を買ったときの科目です。レジは店で使う物なので、左は備品です。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも60,000にしましょう。
hint: レジは長く使う物なので備品で、代金は1回の買い物の後払いです。左に備品60,000、右に未払金60,000です。
success: 備品が600,000から660,000に増え、貸借対照表の負債に未払金60,000が、未払費用4,000とは別の行で並びました。利息のように期間で受けるサービスの未払いは未払費用、レジの代金のような1回の買い物の後払いは未払金です。費用は動かず、当期純利益は116,000のままです。
```

## ふりかえり
費用は、払った日ではなく、サービスを受けた期間の損益計算書に載せます。払う日と受ける期間がずれるものは、決算の日に決算整理仕訳で直します。

先に払ってあって、まだ受けていない分は前払費用です。費用から外し、資産として来期へ送ります。受けたのにまだ払っていない分は未払費用です。費用に足し、負債として来期へ送ります。どちらもお金は動かず、費用と当期純利益が変わります。マメノキでは、3つの整理で当期純利益が30,000円から116,000円になりました。

買った年にまとめて費用にせず、使う年数に分ける減価償却と、考え方は同じです。

名前の似た前払金と未払金は、手付金やレジの代金のような1回の売り買いの代金に使い、期間のずれを直す前払費用・未払費用とは別の科目です。

来期へ送った前払費用90,000円と未払費用4,000円は、来期の帳簿でもう一度、費用とかかわります。次は、来期の期首に、この2つを元へ戻す仕訳です。
