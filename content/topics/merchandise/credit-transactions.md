---
id: merchandise/credit-transactions
title: 掛けで売る、掛けで買う
summary: 掛売り・掛買い(掛け取引)は、商品を先に渡し、代金を後で受け払いする取引。カフェ3か月目の納品と仕入を記帳しながら、売掛金と買掛金の正体を身につける
level: 1
order: 2
introduces: [credit_transaction, accounts_receivable, accounts_payable]
concepts: [asset, liability, revenue, expense]
requires: [merchandise/three-account-method]
scenario:
  company: カフェ「マメノキ」
  opening:
    - { account: cash, amount: 720000 }
    - { account: equipment, amount: 600000 }
    - { account: loans_payable, amount: 300000 }
    - { account: capital_stock, amount: 1000000 }
    - { account: sales, amount: 170000 }
    - { account: purchases, amount: 50000 }
    - { account: rent_expense, amount: 100000 }
---

## 代金は月末に
```illustration
calendar
```
カフェ「マメノキ」の3か月目。近所の会社から「会議用にコーヒー豆をまとめて納めてほしい、代金は月末にまとめて払う」と注文が入りました。問屋も「代金は月末でいいよ」と言ってくれています。

先月末に家賃50,000円を現金で払ったので、結果の表の現金は先月の終わりより50,000円少なく、[[rent_expense|支払家賃]]は2か月分の100,000円になっています。記帳し忘れではなく、ここから今月が始まります。

商品を先に渡し、代金は後でまとめて受け払いする約束の取引を[[credit_transaction|掛け取引]]と呼びます。お金が動かない日に、何を記帳すればよいのでしょう。

```figure
type: flow
alt: 掛け取引の流れ。商品を渡した日に売上と「受け取る権利」を記録し、月末に代金を受け取って権利が預金に変わる
nodes: [商品を渡す, 受け取る権利を記録, 月末に代金を受け取る]
highlight: 1
```

## 問屋から掛けで仕入れる
```illustration
coffee-beans
```
問屋からコーヒー豆を40,000円分[[purchase|仕入れ]]ました。豆は受け取りましたが、代金は月末に払います。

商品を受け取ったので、左は先月と同じく「仕入」で、金額は40,000です。

右は現金ではありません。まだ払っていないからです。代わりに「後で払う義務」を書きます。この義務が[[accounts_payable|買掛金]]で、[[loans_payable|借入金]]と同じ負債の仲間です。

```figure
type: elements
alt: 掛けで仕入れると、仕入は費用の箱に、買掛金は借入金と同じ負債の箱に入る。現金は動かない
items:
  - { account: purchases, highlight: true }
  - { account: accounts_payable, highlight: true }
  - { account: loans_payable }
  - { account: cash }
```

記帳すると、結果の表のもうけの行が変わります。費用の合計(今回の分を足した仕入90,000と支払家賃100,000)が売上170,000を上回るので、もうけはマイナス20,000です。収益より費用が多くてマイナスになったもうけは、当期純利益ではなく[[net_income|当期純損失]]と呼び、△を付けて「当期純損失 △20,000」と示します。記帳の間違いではなく、次のステップで売上が入れば当期純利益に戻ります。

```task
type: post
transaction: 問屋からコーヒー豆(商品)40,000円分を仕入れ、代金は月末に支払うことにした
answer:
  debit: [{ account: purchases, amount: 40000 }]
  credit: [{ account: accounts_payable, amount: 40000 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: debit_means_increase
    feedback: 仕入は費用なので左、払う義務である買掛金は右です。左右を入れ替えてみましょう。
  - match: { debit: [{ account: loans_payable }], credit: [{ account: purchases }] }
    misconception: payable_as_loan
    feedback: 向きと科目の2つが違います。費用の仕入は左、増える「後で払う義務」は右です。その義務は銀行から借りたお金の借入金ではなく、商品の代金を後で払う買掛金です。
  - match: { debit: [{ account: accounts_payable_other }], credit: [{ account: purchases }] }
    misconception: trade_as_nontrade
    feedback: 向きと科目の2つが違います。費用の仕入は左、増える「後で払う義務」は右です。その義務は商品以外の物を買ったときの未払金ではなく、商品の代金を後で払う買掛金です。
  - match: { debit: [{ account: accounts_receivable }], credit: [{ account: purchases }] }
    misconception: receivable_payable_confused
    feedback: 向きと科目の2つが違います。費用の仕入は左、増える「後で払う義務」は右です。売掛金は商品を売って後で受け取る権利(資産)で、問屋に後で払う義務は買掛金(負債)です。
  - match: { debit: [{ account: accounts_payable }], credit: [{ account: merchandise_inventory }] }
    misconception: purchase_is_asset
    feedback: 向きと科目の2つが違います。買った豆は左、増える「後で払う義務」の買掛金は右です。左に書くのは繰越商品ではありません。掛けでも、買ったときは仕入という費用で記録します。
  - match: { credit: [{ account: cash }] }
    misconception: credit_purchase_paid_in_cash
    feedback: 代金はまだ払っていないので、現金は減りません。「後で払う義務」を右に書きます。
  - match: { credit: [{ account: bank_deposit }] }
    misconception: credit_purchase_paid_in_cash
    feedback: 代金はまだ払っていないので、口座からもお金は出ていきません。「後で払う義務」を右に書きます。
  - match: { credit: [{ account: checking_account }] }
    no_misconception: まだ学んでいない当座預金を置いた科目の取り違えで、掛け取引の考え方の誤りとは決められない(Issue #912)
    feedback: 代金はまだ払っていないので、この取引でお金は動きません。当座預金は後の単元で扱う別の口座の科目で、ここでは使いません。右には「後で払う義務」の買掛金を書きます。
  - match: { credit: [{ account: loans_payable }] }
    misconception: payable_as_loan
    feedback: 借入金は銀行から借りたお金です。商品の代金を後で払う義務は買掛金を使います。
  - match: { debit: [{ account: merchandise_inventory }] }
    misconception: purchase_is_asset
    feedback: 掛けでも、買ったときは仕入という費用で記録します。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも40,000にしましょう。
  - match: { credit: [{ account: accounts_receivable }] }
    misconception: receivable_payable_confused
    feedback: 売掛金は商品を売って後で受け取る権利(資産)です。問屋に後で払う義務は買掛金(負債)なので、右は買掛金です。
  - match: { credit: [{ account: accounts_payable_other }] }
    misconception: trade_as_nontrade
    feedback: 未払金は商品以外の物を買ったときの義務です。商品の代金を後で払う義務は買掛金を使います。
  - match: { credit: [{ account: sales }] }
    no_misconception: 仕入の相手に売上を置いた科目の取り違えで、掛け取引の考え方の誤りではない
    feedback: 売上は商品を売ったときの収益です。ここでは豆を買っただけで、まだ何も売っていません。右には「後で払う義務」の買掛金を書きます。
hint: 左に仕入40,000、右に買掛金40,000です。
success: 負債の箱に買掛金が現れました。現金は1円も動いていないのに、仕入はきちんと記録されています。もうけの行は当期純損失 △20,000に変わりましたが、費用が売上を上回っただけで、記帳は正しいです。
```

## 会社に掛けで納品する
```illustration
office-building
```
注文のあった会社にコーヒー豆60,000円分を納品しました。代金は月末に振り込んでもらう約束です。

記帳の前に予想してみましょう。お金はまだ入っていませんが、豆はもう渡しました。売上はいつ記録するべきでしょうか。

```task
type: predict
transaction: 会社にコーヒー豆(商品)60,000円分を納品し、代金は月末に受け取ることにした
entry:
  debit: [{ account: accounts_receivable, amount: 60000 }]
  credit: [{ account: sales, amount: 60000 }]
answer: { asset: increase, liability: none, equity: increase, revenue: increase, expense: none }
wrong_patterns:
  - match: { revenue: none }
    misconception: revenue_only_when_cash
    feedback: 豆はもう渡しているので、売上はこの日に記録します。お金を受け取る日まで待ちません。
  - match: { revenue: decrease }
    misconception: debit_means_increase
    feedback: 売上は右(貸方)に書きますが、右に書いたから減るのではありません。左で増えるのは資産と費用で、収益は右で増えます。売上60,000が増え、そのぶん純資産も増えます。
  - match: { asset: none }
    misconception: cash_is_only_asset
    feedback: 現金は増えませんが、「後で代金を受け取る権利」が増えます。この権利は資産です。
  - match: { liability: increase }
    misconception: receivable_payable_confused
    feedback: 増えたのは受け取る権利で、払う義務ではありません。負債は動きません。
  - match: { equity: none }
    no_misconception: 収益と純資産のつながりの見落としで、掛け取引の考え方の誤りではない
    feedback: 売上が増えると当期純利益が増え、そのぶん純資産も増えます。
  - match: { asset: decrease }
    misconception: purchase_is_asset
    feedback: 豆は受け取った日に、仕入という費用で記録済みです。三分法では帳簿の資産に載せていないので、渡しても帳簿の資産は減りません。増えるのは「後で代金を受け取る権利」です。
  - match: { expense: increase }
    misconception: purchase_is_asset
    feedback: 豆の代金は、受け取った日に仕入として記録済みです。売るときに費用をもう一度記録しないので、費用は動きません。
hint: 売上(収益)が増え、受け取る権利(資産)が増えます。収益が増えれば純資産も増えます。
success: 豆を渡した時点で、お店の義務は果たされ、代金を受け取る権利が確定します。だから納品の日が売上になり、入金はその権利がお金に変わるだけです。左に現れた「売掛金」がこの権利で、現金と同じ資産の箱に入ります。
```

## ここまでのもうけ
掛けで納品した60,000円も、掛けで仕入れた40,000円も、代金はまだ1円も動いていません。もし簿記が「売上は入金の日に、仕入は支払いの日に書く」決まりだったら、ここまでのもうけはいくらになっていたでしょう。

先月までの売上170,000と仕入50,000は、代金を現金で受け払いした分です。家賃は毎月末に50,000円を払っているので、[[rent_expense|支払家賃]]は先月までの2か月分です。この決まりで数えたもうけは結果の表には出てこないので、お金が動いた取引だけで収益の合計から費用の合計を引いて、自分で出してみましょう。答えたら、結果の[[income_statement|損益計算書]]の[[net_income|当期純利益]]と見比べます。

```task
type: calc
question: もし売上は入金の日に、仕入は支払いの日に書く決まりだったら、ここまでのもうけはいくらになりますか(円)
answer: 20000
wrong_patterns:
  - match: 40000
    no_misconception: 結果の損益計算書の当期純利益をそのまま答えたもので、問いの「お金が動いた日に書く決まりだったら」を当てていない読み違い。掛け取引の考え方の誤りとは決められない
    feedback: 40,000は結果の表にある実際の当期純利益で、掛けの売上60,000と仕入40,000が入っています。問いは、お金が動いた日に書く決まりだったらの数字です。まだ代金が動いていない掛けの分を外して数え直しましょう。
  - match: -20000
    misconception: credit_purchase_paid_in_cash
    feedback: 掛けの売上60,000は外せていますが、掛けで仕入れた40,000が仕入に入ったままです。問屋への代金もまだ払っていないので、支払いの日に書く決まりなら仕入にも入りません。
  - match: 80000
    misconception: receivable_is_cash
    feedback: 掛けの仕入40,000は外せていますが、掛けで納品した60,000が売上に入ったままです。会社からの代金はまだ振り込まれていないので、入金の日に書く決まりなら売上にも入りません。
  - match: 230000
    no_misconception: 結果の表の売上の合計を答えた問いの読み違いで、考え方の誤りではない
    feedback: 230,000は結果の表の売上の合計で、掛けの60,000が入っています。この決まりなら売上は170,000で、そこから費用(仕入50,000と支払家賃100,000)を引きます。
  - match: 170000
    no_misconception: お金を受け取った売上だけを答えた問いの読み違いで、考え方の誤りではない
    feedback: 170,000はお金を受け取った売上の合計です。問いはもうけなので、費用(仕入50,000と支払家賃100,000)を引きましょう。
  - match: 120000
    no_misconception: 支払家賃の引き忘れで、掛け取引の考え方の誤りではない
    feedback: 費用は仕入だけではありません。支払家賃も引いていますか。家賃は先月までの2か月分100,000です。
  - match: 70000
    no_misconception: 仕入50,000の引き忘れか、家賃を1か月分で数えた計算の違いで、掛け取引の考え方の誤りではない
    feedback: 仕入50,000を引き忘れたか、支払家賃を1か月分で数えていませんか。お金が動いた取引は、売上170,000、仕入50,000、支払家賃100,000(2か月分)です。
  - match: 60000
    no_misconception: 掛けで納品した金額をそのまま答えた問いの読み違いで、考え方の誤りではない
    feedback: 60,000は掛けで納品した金額です。問いはもうけなので、お金が動いた売上170,000から仕入50,000と支払家賃100,000を引きます。
hint: お金が動いた取引だけで、売上170,000 − 仕入50,000 − 支払家賃100,000。
success: 20,000円です。結果の損益計算書で実際の当期純利益を読んでみましょう。40,000と、20,000多くなっています。差の20,000は、掛けで納品した売上60,000から掛けで仕入れた仕入40,000を引いた分で、代金は1円も動いていないのに取引の日にもう数えられています。簿記はこちらの決まりで書きます。
```

## 月末、代金が振り込まれる
```illustration
bank
```
月末になり、会社から60,000円が[[bank_deposit|普通預金]](銀行に預けてあるお金)に振り込まれました。納品の日に左に記録した「後で受け取る権利」が[[accounts_receivable|売掛金]]です。その権利が、預金というお金に変わった瞬間です。

売上はもう納品の日に記録してあります。ここで売上をもう一度書いてしまうと、二重になってしまいます。何が増えて何が減るかだけを書いてみましょう。

```task
type: post
transaction: 月末、納品した会社から代金60,000円が普通預金に振り込まれた
answer:
  debit: [{ account: bank_deposit, amount: 60000 }]
  credit: [{ account: accounts_receivable, amount: 60000 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: outflow_on_debit
    feedback: 増えた預金は左、減った売掛金は右です。左右を入れ替えてみましょう。
  - match: { debit: [{ account: accounts_receivable }], credit: [{ account: cash }] }
    misconception: deposit_is_cash
    feedback: 向きと科目の2つが違います。増えた預金は左、消える売掛金は右です。代金は銀行の口座に振り込まれたので、増えるのは手元の現金ではなく普通預金です。
  - match: { debit: [{ account: sales }], credit: [{ account: bank_deposit }] }
    misconception: receivable_collection_is_sale
    feedback: 向きと科目の2つが違います。増えた普通預金は左、減る科目は右です。右に書くのは売上ではありません。売上は納品の日に記録済みで、ここでは売掛金(権利)が預金に変わっただけなので、右は売掛金です。
  - match: { credit: [{ account: sales }] }
    misconception: receivable_collection_is_sale
    feedback: 売上は納品の日に記録済みです。ここでは売掛金(権利)が預金に変わっただけなので、右は売掛金です。
  - match: { debit: [{ account: cash }] }
    misconception: deposit_is_cash
    feedback: 代金は銀行の口座に振り込まれたので、手元の現金は増えていません。左は普通預金です。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも60,000にしましょう。
  - match: { credit: [{ account: accounts_payable }] }
    misconception: receivable_payable_confused
    feedback: 買掛金は商品を仕入れて後で払う義務(負債)です。ここで消えるのは売って受け取る権利のほうなので、右は売掛金です。
  - match: { debit: [{ account: checking_account }] }
    misconception: deposit_kinds_confused
    feedback: 振り込まれた先は普通預金の口座です。当座預金は別の種類の口座で科目も別なので、左は普通預金です。
  - match: { credit: [{ account: checking_account }] }
    no_misconception: 普通預金は合っていて、消える売掛金の代わりにまだ学んでいない当座預金を置いた科目の取り違えで、売掛金の意味の誤解とは決められない(Issue #912)
    feedback: この取引で動いたのは普通預金と売掛金です。当座預金は後の単元で扱う別の口座の科目で、ここでは使いません。消えるのは「後で受け取る権利」の売掛金なので、右は売掛金です。
  - match: { credit: [{ account: accounts_receivable_other }] }
    misconception: trade_as_nontrade
    feedback: 未収入金は商品以外の物を売ったときの権利です。商品の代金を受け取る権利は売掛金なので、右は売掛金です。
hint: 左に普通預金60,000、右に売掛金60,000です。
success: 売掛金が消えて、普通預金が現れました。資産の中身が変わっただけで、売上も利益も動いていません。
```

## 問屋に代金を払う
```illustration
cash
```
同じ月末、問屋への代金40,000円を現金で払いました。買掛金という義務を、お金で消す取引です。

仕入は豆を受け取った日に記録してあります。ここでも、もう一度仕入を書かないように気をつけましょう。

```task
type: post
transaction: 月末、問屋に買掛金40,000円を現金で支払った
answer:
  debit: [{ account: accounts_payable, amount: 40000 }]
  credit: [{ account: cash, amount: 40000 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: debit_means_increase
    feedback: 負債は右で増え、左で減ります。義務が消えるので買掛金は左、減った現金は右です。
  - match: { debit: [{ account: cash }], credit: [{ account: loans_payable }] }
    misconception: payable_as_loan
    feedback: 向きと科目の2つが違います。払って減る現金は右、消える義務は左です。その義務は銀行から借りたお金の借入金ではなく、問屋に代金を払う買掛金です。
  - match: { debit: [{ account: bank_deposit }], credit: [{ account: accounts_payable }] }
    misconception: deposit_is_cash
    feedback: 向きと科目の2つが違います。消える買掛金は左、払って減るお金は右です。問屋には手元の現金で払ったので、減るのは普通預金ではなく現金です。
  - match: { debit: [{ account: cash }], credit: [{ account: purchases }] }
    misconception: payable_payment_is_purchase
    feedback: 向きと科目の2つが違います。払って減る現金は右、消える科目は左です。左に書くのは仕入ではありません。仕入は豆を受け取った日に記録済みで、ここで減るのは買掛金(義務)です。
  - match: { debit: [{ account: cash }], credit: [{ account: accounts_receivable }] }
    misconception: receivable_payable_confused
    feedback: 向きと科目の2つが違います。払って減る現金は右、消える科目は左です。売掛金は商品を売って後で受け取る権利(資産)で、ここで消えるのは問屋に払う義務の買掛金(負債)です。
  - match: { debit: [{ account: purchases }] }
    misconception: payable_payment_is_purchase
    feedback: 仕入は豆を受け取った日に記録済みです。ここでは買掛金(義務)が減るだけなので、左は買掛金です。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも40,000にしましょう。
  - match: { debit: [{ account: accounts_receivable }] }
    misconception: receivable_payable_confused
    feedback: 売掛金は商品を売って後で受け取る権利(資産)です。ここで消えるのは問屋に払う義務のほうなので、左は買掛金です。
  - match: { credit: [{ account: bank_deposit }] }
    misconception: deposit_is_cash
    feedback: 問屋には手元の現金で払ったので、銀行の口座は動いていません。右は現金です。
  - match: { credit: [{ account: checking_account }] }
    no_misconception: 買掛金は合っていて、払った現金の代わりにまだ学んでいない当座預金を置いた科目の取り違えで、現金と普通預金の取り違え(deposit_is_cash)とは決められない(Issue #912)
    feedback: 問屋には手元の現金で払ったので、この取引で動いたのは現金です。当座預金は後の単元で扱う別の口座の科目で、ここでは使いません。右は現金です。
  - match: { credit: [{ account: accounts_receivable }] }
    no_misconception: 買掛金は合っていて、払ったお金の代わりに売掛金を置いた科目の取り違えで、売掛金・買掛金の意味の誤解ではない
    feedback: 売掛金は別の会社から後で受け取る権利で、問屋への支払いには使えません。問屋にはお金で払ったので、右は現金です。
  - match: { credit: [{ account: purchases }] }
    misconception: payable_payment_is_purchase
    feedback: 仕入は豆を受け取った日の記録のままで、払っても取り消されません。ここで減るのは払ったお金なので、右は現金です。
  - match: { debit: [{ account: accounts_payable_other }] }
    misconception: trade_as_nontrade
    feedback: 未払金は商品以外の物を買ったときの義務です。商品の代金を払って消えるのは買掛金なので、左は買掛金です。
  - match: { debit: [{ account: loans_payable }] }
    misconception: payable_as_loan
    feedback: 借入金は銀行から借りたお金です。ここで消えるのは問屋に代金を払う義務なので、左は買掛金です。
hint: 左に買掛金40,000、右に現金40,000です。
success: 買掛金が消えました。負債が減り、現金も減る。仕入や費用はここでは動きません。
```

## もう1社に掛けで納品する
```illustration
delivery-truck
```
隣町の会社からも「会議用に豆を30,000円分、代金は月末に」と注文が入り、納品しました。月末には約束どおり、30,000円が普通預金に振り込まれています。

この会社とのやりとりは、納品の日と月末の2回です。豆を渡した日に書くのは何と何か。月末にお金が入った日には、何が増えて何が減るのか。ステップ3では予想欄に仕訳が出ていましたが、今度は最初から自分で決めます。

本当の帳簿では日付ごとに別の仕訳ですが、ここでは納品の日の行と月末の行を、1つの仕訳欄に続けて書きます。「行を追加」で行を増やせます。

```task
type: post
transaction: 隣町の会社にコーヒー豆(商品)30,000円分を納品し、代金は月末に受け取ることにした。月末、その代金30,000円が普通預金に振り込まれた
answer:
  debit: [{ account: accounts_receivable, amount: 30000 }, { account: bank_deposit, amount: 30000 }]
  credit: [{ account: sales, amount: 30000 }, { account: accounts_receivable, amount: 30000 }]
wrong_patterns:
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。納品の日の行も月末の行も、左右が同じ金額になります。
  - match: { swapped: true }
    misconception: debit_means_increase
    feedback: 納品の日は、受け取る権利が左で売上が右。月末は、増えた普通預金が左で、消える権利が右です。左右を入れ替えてみましょう。
  - match: { debit: [{ account: accounts_receivable }, { account: bank_deposit }], credit: [{ account: sales }, { account: accounts_receivable }] }
    no_misconception: 4行の科目と左右は合っていて金額だけが違う。後ろの科目のパターンに渡さないために先に置く
    feedback: 4行の科目と左右は合っています。金額をもう一度確かめましょう。納品した金額も、振り込まれた金額も30,000です。
  - match: { credit: [{ account: sales, amount: 60000 }] }
    misconception: receivable_collection_is_sale
    feedback: 売上が2回分になっています。売上を書くのは豆を渡した納品の日の1回だけで、月末は権利が預金に変わるだけです。
  - match: { debit: [{ account: bank_deposit, amount: 30000 }], credit: [{ account: sales, amount: 30000 }] }
    misconception: receivable_collection_is_sale
    feedback: 普通預金の相手が売上になっています。売上は豆を渡した納品の日に、受け取る権利と一緒に書きます。月末に書くのは、その権利が預金に変わる2行だけです。
  - match: { debit: [{ account: accounts_receivable, amount: 30000 }], credit: [{ account: sales, amount: 30000 }] }
    no_misconception: 納品の日の2行は合っていて、月末の行の書き漏れ。入金を売上にはしていないので、掛け取引の考え方の誤りではない
    feedback: 納品の日の2行は合っています。月末に代金が振り込まれた日の行も、この仕訳欄に続けて書きましょう。
  - match: { debit: [{ account: bank_deposit, amount: 30000 }], credit: [{ account: accounts_receivable, amount: 30000 }] }
    no_misconception: 月末の2行は合っていて、納品の日の行の書き漏れ。売上をどこにも書いていないので、入金の日に売上を書く誤りとは決められない
    feedback: 月末の2行は合っています。豆を渡した納品の日に何が増えたかも、この仕訳欄に書きましょう。
  - match: { debit: [{ account: cash }] }
    misconception: deposit_is_cash
    feedback: 代金は銀行の口座に振り込まれたので、増えるのは手元の現金ではなく普通預金です。
  - match: { debit: [{ account: checking_account }] }
    misconception: deposit_kinds_confused
    feedback: 振り込まれた先は普通預金の口座です。当座預金は別の種類の口座で科目も別なので、左は普通預金です。
  - match: { credit: [{ account: checking_account }] }
    no_misconception: 月末に消える売掛金の代わりに、まだ学んでいない当座預金を置いた科目の取り違えで、売掛金の意味の誤解とは決められない(Issue #912)
    feedback: 当座預金は後の単元で扱う別の口座の科目で、ここでは使いません。月末に消えるのは「後で受け取る権利」の売掛金です。
  - match: { debit: [{ account: accounts_receivable_other }] }
    misconception: trade_as_nontrade
    feedback: 未収入金は商品以外の物を売ったときの権利です。豆は売り物の商品なので、後で受け取る代金は売掛金です。
  - match: { credit: [{ account: accounts_receivable_other }] }
    misconception: trade_as_nontrade
    feedback: 未収入金は商品以外の物を売ったときの権利です。月末に消えるのは商品の代金を受け取る権利なので、売掛金です。
  - match: { debit: [{ account: accounts_payable }] }
    misconception: receivable_payable_confused
    feedback: 買掛金は商品を仕入れて後で払う義務(負債)です。豆を売って後で受け取る権利は売掛金(資産)なので、納品の日の左は売掛金です。
  - match: { credit: [{ account: accounts_payable }] }
    misconception: receivable_payable_confused
    feedback: 買掛金は問屋に後で払う義務(負債)です。月末に消えるのは、会社から受け取る権利の売掛金(資産)です。
  - match: { credit: [{ account: merchandise_inventory }] }
    misconception: purchase_is_asset
    feedback: 豆は仕入れた日に仕入という費用で記録済みで、帳簿の資産には載っていません。渡した日に書くのは、売上と受け取る権利です。
  - match: { credit: [{ account: purchases }] }
    no_misconception: 売った側なのに仕入を置いた科目の取り違えで、掛け取引の考え方の誤りではない
    feedback: 仕入は豆を買ったときの費用です。ここでは豆を売ったので、納品の日の右に書くのは売上です。
  - match: { debit: [{ account: purchases }] }
    no_misconception: 売った側なのに仕入を置いた科目の取り違えで、掛け取引の考え方の誤りではない
    feedback: 仕入は豆を買ったときの費用で、売った取引には出てきません。納品の日に左に書くのは、代金を後で受け取る権利です。
  - match: { credit: [{ account: cash }] }
    misconception: deposit_is_cash
    feedback: この会社とのやりとりで現金は動いていません。月末に増えたのは振り込まれた普通預金で、減ったのは受け取る権利の売掛金です。
  - match: { credit: [{ account: loans_payable }] }
    misconception: sale_proceeds_as_capital_or_loan
    feedback: 借入金は銀行から借りたお金で、後で返す義務です。豆を売って受け取る代金は返さなくてよいので、納品の日の右は売上です。
  - match: { credit: [{ account: capital_stock }] }
    misconception: sale_proceeds_as_capital_or_loan
    feedback: 資本金は株主が元手として入れたお金です。豆を売って受け取る代金は商売のもうけのもとなので、納品の日の右は売上です。
hint: 納品の日は、左に売掛金30,000、右に売上30,000。月末は、左に普通預金30,000、右に売掛金30,000。合わせて4行です。
success: 納品の日に生まれた売掛金が、月末に普通預金に変わって消えました。売上を書いたのは納品の日の1回だけです。結果の表では普通預金と売上が30,000ずつ増え、売掛金は増えた分と消えた分が打ち消し合って動いて見えません。それでも、権利が生まれて消えた記録は帳簿に残っています。
```

## ふりかえり
掛け取引では、商品を渡した日に売上と売掛金、商品を受け取った日に仕入と買掛金を記録します。お金が動く月末に書くのは、権利と義務の後始末だけです。回収では売掛金という権利がお金に変わり、資産の中身が入れ替わるだけで合計は変わりません。支払いでは買掛金という義務をお金で消すので、負債と現金がともに減ります。どちらの日も、売上や仕入はもう一度書きません。

売掛金は「後で受け取る権利」で資産、買掛金は「後で払う義務」で負債。どちらも、お金の動きと取引の日がずれるときに橋渡しをする科目です。

この「お金が動いた日と、費用や収益を記録する日は別だ」という考え方は、後で減価償却を学ぶときにも顔を出します。

次の単元では、返品と運賃(諸掛)を扱います。元の取引を取り消す書き方と、運賃をどこに含めるかがテーマです。
