---
id: receivables-and-payables/promissory-notes
title: 約束を紙にする
summary: 問屋への支払いに約束手形を振り出し、得意先から手形を受け取りながら、受取手形・支払手形の記録と、お金が動くのは満期日であることを身につける
level: 1
order: 4
introduces: [promissory_note, maturity_date]
concepts: [accounts_receivable, accounts_payable, check, checking_account, asset, liability]
requires: [receivables-and-payables/temporary-and-deposits, cash-and-deposits/checking-account, merchandise/credit-transactions]
sources:
  - title: 全国銀行協会「電子交換所における手形・小切手の交換廃止について」(2026年6月18日)
    note: 電子交換所での手形・小切手の交換は2027年3月31日まで。ふりかえりの時期の記述の根拠
scenario:
  company: カフェ「マメノキ」
  opening:
    - { account: cash, amount: 249000 }
    - { account: bank_deposit, amount: 152000 }
    - { account: checking_account, amount: 72500 }
    - { account: petty_cash, amount: 30000 }
    - { account: advances_paid, amount: 2000 }
    - { account: equipment, amount: 680000 }
    - { account: accounts_payable, amount: 30000 }
    - { account: accounts_payable_other, amount: 80000 }
    - { account: advance_received, amount: 5000 }
    - { account: loans_payable, amount: 200000 }
    - { account: capital_stock, amount: 1000000 }
    - { account: retained_earnings, amount: 40000 }
    - { account: sales, amount: 110000 }
    - { account: purchases, amount: 95000 }
    - { account: rent_expense, amount: 50000 }
    - { account: salaries_expense, amount: 100000 }
    - { account: communication_expense, amount: 6000 }
    - { account: cash_over_and_short, amount: 1000 }
    - { account: supplies_expense, amount: 6500 }
    - { account: travel_expense, amount: 20000 }
    - { account: interest_income, amount: 2000 }
    - { account: interest_expense, amount: 3000 }
---

## 約束を紙にする
問屋から連絡がありました。「次の支払いから、[[promissory_note|約束手形]]でお願いできますか」。

これまでの[[credit_transaction|掛け取引]]は、「月末に払います」という当事者どうしの約束でした。帳簿には[[accounts_payable|買掛金]]と書きますが、相手の手元に残るのは請求書だけです。

約束手形は、その約束を1枚の紙にしたものです。「いくらを、いつ払うか」を書いて相手に渡します。書いて渡すことを、[[check|小切手]]と同じく「振り出す」と言います。手形に書いた払う日が[[maturity_date|満期日]]で、その日に振り出した側の[[checking_account|当座預金]]から引き落とされます。

小切手との違いは、お金が動く日です。小切手は、受け取った相手がすぐ銀行でお金に換えられます。手形は、満期日までお金に換えられません。

帳簿では、手形の約束を掛けと分けて書きます。手形を振り出して負った「満期日に払う義務」は[[notes_payable|支払手形]]、手形を受け取って持った「満期日に受け取る権利」は[[notes_receivable|受取手形]]です。

```figure
type: compare
alt: 口約束の掛けは売掛金と買掛金、約束を紙にした手形は受取手形と支払手形で記録する
left:
  title: 掛け(口約束)
  figure:
    type: elements
    alt: 売掛金は資産の箱、買掛金は負債の箱
    items:
      - { account: accounts_receivable, highlight: true }
      - { account: accounts_payable, highlight: true }
right:
  title: 手形(紙の約束)
  figure:
    type: elements
    alt: 受取手形は資産の箱、支払手形は負債の箱
    items:
      - { account: notes_receivable, highlight: true }
      - { account: notes_payable, highlight: true }
```

分けて書くのは、満期日に当座預金が足りないと手形のお金を払えず、銀行との取引を止められることもあるからです。いつ、いくら要るかを、帳簿から読めるようにしておきます。

結果の表は、前の単元の終わりのままです。買掛金30,000は、前に届いた豆の残りの代金です。

## 買掛金を手形で払う
```illustration
promissory-note
```
問屋への買掛金30,000円の支払日です。頼まれたとおり、30,000円の約束手形を振り出して渡しました。満期日は来月の25日です。

問屋の手元には、請求書の代わりに手形があります。掛けの約束は、手形の約束に置き換わりました。

今日の帳簿で、減るものと増えるものは何でしょう。当座預金の通帳がいまどうなっているかを思い浮かべてから、記帳してみましょう。

```task
type: post
transaction: 問屋への買掛金30,000円の支払いとして、約束手形(満期日は来月25日)を振り出して渡した
answer:
  debit: [{ account: accounts_payable, amount: 30000 }]
  credit: [{ account: notes_payable, amount: 30000 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: debit_means_increase
    feedback: 買掛金は負債なので、減るときは左に書きます。新しく負った支払手形は、負債が増えるので右です。左右を入れ替えてみましょう。
  - match: { credit: [{ account: checking_account }] }
    misconception: note_reduces_deposit_at_issue
    feedback: 当座預金が減るのは満期日です。今日は手形を渡しただけで、お金は動いていません。小切手は相手がすぐお金に換えられるので振り出した日に当座預金を減らしましたが、手形は満期日まで換えられません。右には、満期日に払う義務の支払手形を書きます。
  - match: { credit: [{ account: cash }] }
    misconception: note_issue_settles_debt
    feedback: 今日は現金を払っていません。手形を渡しても、払う義務は満期日まで残ります。右には、その義務である支払手形を書きます。
  - match: { credit: [{ account: bank_deposit }] }
    misconception: note_issue_settles_debt
    feedback: 今日は預金から払っていません。手形を渡しても、払う義務は満期日まで残ります。右には、その義務である支払手形を書きます。
  - match: { debit: [{ account: purchases }] }
    misconception: payable_payment_is_purchase
    feedback: 仕入は、豆を受け取った日にもう記録してあります。今日は、そのとき負った買掛金を左に書いて消します。
  - match: { credit: [{ account: notes_receivable }] }
    misconception: notes_receivable_payable_confused
    feedback: 受取手形は、手形を受け取った側が持つ権利(資産)です。今日は手形を振り出した側なので、負うのは支払手形(負債)です。
  - match: { credit: [{ account: accounts_payable_other }] }
    misconception: trade_as_nontrade
    feedback: 未払金は、商品以外の物を後払いで買ったときの義務です。豆の代金を手形で払う義務は、支払手形に書きます。
  - match: { credit: [{ account: loans_payable }] }
    misconception: payable_as_loan
    feedback: 借入金は、お金を借りて返す義務です。今回はお金を借りていません。手形を振り出して負った、満期日に代金を払う義務は支払手形です。
  - match: { debit: [{ account: accounts_receivable }] }
    misconception: receivable_payable_confused
    feedback: 売掛金は、商品を売って後で受け取る権利(資産)です。今日消すのは、問屋に後で払う義務だった買掛金(負債)です。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも30,000にしましょう。
hint: 左に買掛金30,000、右に支払手形30,000です。お金は今日は動きません。
success: 買掛金30,000が消え、支払手形30,000が負債に現れました。当座預金は72,500のままです。
```

## 負債は減ったか
手形を渡して、問屋への支払いはひと区切りつきました。では、店が負っている義務は軽くなったでしょうか。

手形を渡す前の負債は、買掛金30,000、[[accounts_payable_other|未払金]]80,000、[[advance_received|前受金]]5,000、[[loans_payable|借入金]]200,000でした。いまの負債の合計を、結果の[[balance_sheet|貸借対照表]]を見ずに計算してから、確かめてみましょう。

```task
type: calc
question: 手形を渡したあとの、負債の合計はいくらですか(円)
answer: 315000
wrong_patterns:
  - match: 285000
    misconception: note_issue_settles_debt
    feedback: 285,000は、買掛金30,000を引いただけの額です。手形を渡しても払う義務は消えず、支払手形30,000に置き換わって残っています。
  - match: 345000
    no_misconception: 買掛金を消さずに支払手形を足した二重の計上で、手形の考え方の誤りとは決められない
    feedback: 345,000は、買掛金30,000を残したまま支払手形30,000を足した額です。同じ30,000の義務が、掛けから手形に置き換わりました。買掛金はもう消えています。
  - match: 30000
    no_misconception: 支払手形だけを答えた問いの読み違いで、考え方の誤りではない
    feedback: 30,000は支払手形だけの額です。未払金、前受金、借入金も足して、負債の合計を答えましょう。
  - match: 115000
    no_misconception: 借入金200,000の足し忘れで、負債でないと考えたかはこの回答だけでは決められない
    feedback: 115,000は借入金200,000が入っていない額です。借入金も、いまの負債です。
hint: 支払手形30,000 + 未払金80,000 + 前受金5,000 + 借入金200,000。
success: 負債の合計は315,000円で、手形を渡す前と同じです。買掛金が支払手形に置き換わっただけで、義務は1円も減っていません。
```

## 満期日が来る
翌月の25日、満期日が来ました。銀行が店の当座預金から30,000円を引き落とし、問屋に払いました。

```figure
type: flow
alt: 約束手形の流れ。手形を振り出して渡し、満期日を待ち、満期日に当座預金から引き落とされる。いまは3つ目の引き落としの日
nodes: [手形を振り出して渡す, 満期日を待つ, 当座預金から引き落とされる]
highlight: 2
```

手形の約束は、これで果たされました。記帳の前に、資産・負債・費用がどう動くか予想してみましょう。

```task
type: predict
transaction: 振り出していた約束手形30,000円の満期日になり、当座預金から引き落とされた
entry:
  debit: [{ account: notes_payable, amount: 30000 }]
  credit: [{ account: checking_account, amount: 30000 }]
answer: { asset: decrease, liability: decrease, equity: none, revenue: none, expense: none }
elements: [asset, liability, expense]
wrong_patterns:
  - match: { liability: none }
    misconception: note_issue_settles_debt
    feedback: 手形を渡した日には、義務は支払手形として残っていました。その義務が消えるのは、お金を払った今日です。負債は減ります。
  - match: { asset: none }
    misconception: note_reduces_deposit_at_issue
    feedback: 当座預金は、手形を渡した日には減っていません。引き落とされた今日、初めて減ります。資産は減ります。
  - match: { expense: increase }
    misconception: expense_at_payment
    feedback: お金を払った日に費用が出るのではありません。豆の仕入は、受け取った日にもう費用として記録してあります。今日は、残っていた義務をお金で果たしただけです。
hint: 当座預金(資産)が減り、支払手形(負債)が消えます。
success: 当座預金が42,500に減り、支払手形が消えました。費用は動いていません。豆の仕入は、受け取った日にもう記録してあるからです。
```

## 仕入を手形で払う
```illustration
coffee-beans
```
問屋から新しい豆20,000円分を[[purchase|仕入れ]]ました。今回は掛けにせず、その場で20,000円の約束手形を振り出して渡しました。満期日は2か月後です。

前回は、先に買掛金があり、それを手形に置き換えました。今回は、豆を受け取ったその日に手形を渡しています。帳簿に買掛金は出てくるでしょうか。記帳してみましょう。

```task
type: post
transaction: 問屋からコーヒー豆(商品)20,000円分を仕入れ、代金として約束手形(満期日は2か月後)を振り出して渡した
answer:
  debit: [{ account: purchases, amount: 20000 }]
  credit: [{ account: notes_payable, amount: 20000 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: debit_means_increase
    feedback: 仕入は費用なので左、満期日に払う義務の支払手形は負債なので右です。左右を入れ替えてみましょう。
  - match: { credit: [{ account: accounts_payable }] }
    misconception: note_as_trade_account
    feedback: 月末に払う口約束なら買掛金ですが、今回は手形を渡しました。満期日に払う義務は、買掛金と分けて支払手形に書きます。
  - match: { credit: [{ account: checking_account }] }
    misconception: note_reduces_deposit_at_issue
    feedback: 当座預金が減るのは、2か月後の満期日です。今日は手形を渡しただけで、お金は動いていません。右には支払手形を書きます。
  - match: { credit: [{ account: cash }] }
    misconception: note_issue_settles_debt
    feedback: 今日は現金を払っていません。手形を渡して、満期日に払う義務を負いました。右には支払手形を書きます。
  - match: { credit: [{ account: bank_deposit }] }
    misconception: note_issue_settles_debt
    feedback: 今日は預金から払っていません。手形を渡して、満期日に払う義務を負いました。右には支払手形を書きます。
  - match: { credit: [{ account: notes_receivable }] }
    misconception: notes_receivable_payable_confused
    feedback: 受取手形は、手形を受け取った側が持つ権利(資産)です。今日は手形を振り出した側なので、右は支払手形(負債)です。
  - match: { debit: [{ account: merchandise_inventory }] }
    misconception: purchase_is_asset
    feedback: 手形で払うときも、買った豆は仕入という費用で記録します。
  - match: { credit: [{ account: accounts_payable_other }] }
    misconception: trade_as_nontrade
    feedback: 未払金は、商品以外の物を後払いで買ったときの義務です。豆の代金を手形で払う義務は、支払手形に書きます。
  - match: { credit: [{ account: loans_payable }] }
    misconception: payable_as_loan
    feedback: 借入金は、お金を借りて返す義務です。今回はお金を借りていません。満期日に豆の代金を払う義務は支払手形です。
  - match: { debit: [{ account: equipment }] }
    misconception: purchase_is_asset
    feedback: 豆は売るための商品で、マシンのように長く使う備品ではありません。手形で払うときも、左は仕入です。
  - match: { debit: [{ account: supplies_expense }] }
    misconception: merchandise_as_supplies
    feedback: 消耗品費は、お店で使い切る物の代金です。売り物の豆は仕入です。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも20,000にしましょう。
hint: 左に仕入20,000、右に支払手形20,000です。買掛金は使いません。
success: 仕入20,000が費用に、支払手形20,000が負債に並びました。買掛金を通さず、初めから支払手形です。当座預金は42,500のままで、2か月後の満期日に20,000が要ります。
```

## 手形を受け取る
```illustration
office-building
```
今度は受け取る側です。近所の会社に、イベント用のコーヒー豆を60,000円で売りました。代金として、その会社が振り出した60,000円の約束手形を受け取りました。満期日は来月の末です。

手元に来たのは1枚の紙です。以前、お客さんから小切手を受け取ったときは、すぐ銀行でお金に換えられるので現金として記録しました。手形は、満期日まで銀行に持っていってもお金に換わりません。

豆を渡したので、売上は今日のものです。その相手に何を書くかを決めて、記帳してみましょう。

```task
type: post
transaction: 近所の会社にコーヒー豆(商品)を60,000円で売り、代金として相手が振り出した約束手形(満期日は来月末)を受け取った
answer:
  debit: [{ account: notes_receivable, amount: 60000 }]
  credit: [{ account: sales, amount: 60000 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: debit_means_increase
    feedback: 受取手形は資産なので、増えるときは左です。売上は収益なので右に書きます。左右を入れ替えてみましょう。
  - match: { debit: [{ account: cash }] }
    misconception: note_received_is_money
    feedback: 小切手はすぐお金に換えられるので現金として記録しましたが、手形は満期日までお金に換わりません。持っているのは「満期日に受け取る権利」なので、左は受取手形です。
  - match: { debit: [{ account: checking_account }] }
    misconception: note_received_is_money
    feedback: 当座預金に入金されるのは、来月末の満期日です。今日はまだ口座のお金は増えていません。持っているのは「満期日に受け取る権利」なので、左は受取手形です。
  - match: { debit: [{ account: bank_deposit }] }
    misconception: note_received_is_money
    feedback: 今日は口座にお金は入っていません。手形は満期日までお金に換わらないので、持っているのは「満期日に受け取る権利」です。左は受取手形です。
  - match: { debit: [{ account: accounts_receivable }] }
    misconception: note_as_trade_account
    feedback: 月末に払ってもらう口約束なら売掛金ですが、今回は手形を受け取りました。満期日に受け取る権利は、売掛金と分けて受取手形に書きます。
  - match: { debit: [{ account: notes_payable }] }
    misconception: notes_receivable_payable_confused
    feedback: 支払手形は、手形を振り出した側が負う義務(負債)です。今日は手形を受け取った側なので、左は受取手形(資産)です。
  - match: { debit: [{ account: accounts_receivable_other }] }
    misconception: trade_as_nontrade
    feedback: 未収入金は、商品以外の物を売った代金を後で受け取る権利です。豆の代金として手形を受け取ったので、左は受取手形です。
  - match: { credit: [{ account: purchases }] }
    misconception: purchase_is_asset
    feedback: 売ったときに仕入を減らす必要はありません。手形で受け取るときも、右は売上です。
  - match: { credit: [{ account: merchandise_inventory }] }
    misconception: purchase_is_asset
    feedback: 買ったときに繰越商品へ記録していないので、売ったときに減らすものがありません。右は売上です。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも60,000にしましょう。
hint: 左に受取手形60,000、右に売上60,000です。
success: 受取手形60,000が資産に現れ、売上は170,000になりました。現金も預金も、今日は増えていません。
```

## 手形が入金される
```illustration
bank
```
来月の末、満期日です。銀行から、手形の60,000円が店の当座預金に入金されたと連絡がありました。

手形は役目を終えて、手元を離れました。入ってきたお金と引き換えに、帳簿から何を消せばよいでしょう。記帳してみましょう。

```task
type: post
transaction: 受け取っていた約束手形60,000円の満期日になり、当座預金に入金された
answer:
  debit: [{ account: checking_account, amount: 60000 }]
  credit: [{ account: notes_receivable, amount: 60000 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: outflow_on_debit
    feedback: 増えるのは当座預金なので左、役目を終えて消える受取手形は右です。左右を入れ替えてみましょう。
  - match: { credit: [{ account: sales }] }
    misconception: receivable_collection_is_sale
    feedback: 売上は、豆を渡した日にもう記録してあります。今日は、そのとき持った受取手形を右に書いて消します。
  - match: { credit: [{ account: interest_income }] }
    misconception: receivable_collection_is_revenue
    feedback: 入ってきた60,000は、豆を売った代金です。売った日に売上として記録してあるので、今日は収益は増えません。受取手形を右に書いて消します。
  - match: { credit: [{ account: miscellaneous_gain }] }
    misconception: receivable_collection_is_revenue
    feedback: 入ってきた60,000は、豆を売った代金です。売った日に売上として記録してあるので、今日は収益は増えません。受取手形を右に書いて消します。
  - match: { credit: [{ account: accounts_receivable }] }
    misconception: note_as_trade_account
    feedback: 売掛金は、口約束の掛けで持った権利です。この代金は手形で受け取っていたので、消すのは受取手形です。
  - match: { credit: [{ account: notes_payable }] }
    misconception: notes_receivable_payable_confused
    feedback: 支払手形は、手形を振り出した側が負う義務(負債)です。持っていたのは受け取った手形なので、消すのは受取手形(資産)です。
  - match: { debit: [{ account: bank_deposit }] }
    misconception: deposit_kinds_confused
    feedback: 入金されたのは当座預金です。普通預金とは別の口座なので、左は当座預金です。
  - match: { debit: [{ account: cash }] }
    no_misconception: 入金先が当座預金だという取引文の読み落としで、考え方の誤解ではない
    feedback: お金は手元に届いたのではなく、当座預金に入金されました。左は当座預金です。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも60,000にしましょう。
hint: 左に当座預金60,000、右に受取手形60,000です。
success: 受取手形が消え、当座預金が102,500に増えました。資産の中で、権利がお金に変わっただけです。売上は170,000のままです。
```

## 支払いの形を見分ける
代金の受け払いには、いくつもの形がありました。その場で振り出す小切手、月末に払う口約束の掛け、満期日を紙に書いた手形です。形が違えば、仕入や売上の相手に書く科目も変わります。

6つの場面を、その日の記帳で仕入・売上・買掛金の相手に書く科目の箱へ分けてみましょう。「振出」は店が振り出して渡した場面、「受取」は相手が振り出したものを受け取った場面です。

```task
type: classify
labels:
  notes_payable: 支払手形
  accounts_payable: 買掛金
  checking_account: 当座預金
  notes_receivable: 受取手形
  cash: 現金
items:
  - { id: buy_with_note, label: 仕入、手形を振出, answer: notes_payable }
  - { id: buy_on_credit, label: 仕入、月末に払う, answer: accounts_payable }
  - { id: buy_with_check, label: 仕入、小切手を振出, answer: checking_account }
  - { id: sell_for_note, label: 売上、手形を受取, answer: notes_receivable }
  - { id: sell_for_check, label: 売上、小切手を受取, answer: cash }
  - { id: payable_to_note, label: 買掛金を手形で払う, answer: notes_payable }
misconceptions:
  buy_with_note:
    checking_account: note_reduces_deposit_at_issue
    accounts_payable: note_as_trade_account
    notes_receivable: notes_receivable_payable_confused
    cash: note_issue_settles_debt
  buy_on_credit:
    notes_payable: note_as_trade_account
    checking_account: credit_purchase_paid_in_cash
    cash: credit_purchase_paid_in_cash
  buy_with_check:
    notes_payable: check_reduces_deposit_at_clearing
    accounts_payable: issued_check_leaves_payable
    cash: check_is_cash
  sell_for_note:
    cash: note_received_is_money
    checking_account: note_received_is_money
    notes_payable: notes_receivable_payable_confused
  sell_for_check:
    notes_receivable: received_check_is_receivable
    checking_account: received_check_is_checking_account
  payable_to_note:
    checking_account: note_reduces_deposit_at_issue
    accounts_payable: note_as_trade_account
    notes_receivable: notes_receivable_payable_confused
    cash: note_issue_settles_debt
hint: すぐお金に換えられる小切手は、振り出せば当座預金、受け取れば現金です。手形は満期日までお金が動きません。
success: 小切手はすぐお金が動くので当座預金と現金、手形は満期日まで動かないので支払手形と受取手形、口約束の掛けは買掛金です。お金がいつ動くかで、書く科目が決まります。
```

## ふりかえり
約束手形は、「いくらを、いつ払うか」を紙にした約束です。振り出した側は支払手形(負債)、受け取った側は受取手形(資産)で記録します。

手形を渡しても、義務は消えません。買掛金が支払手形に置き換わるだけで、お金が動くのは満期日です。すぐお金に換えられる小切手とは、そこが違います。

帳簿には支払手形20,000が残っています。2か月後の満期日には、当座預金にこの金額が要ります。掛けと分けて書いておくのは、日付の決まった支払いを見落とさないためです。

紙の手形は、使われなくなりつつあります。銀行どうしが手形を持ち寄って決済する仕組みは、2027年3月末で終わります。「いくらを、いつ払うか」という約束そのものは、紙を使わない電子の記録に引き継がれます。

これで、現金・預金と債権・債務のテーマは終わりです。次は固定資産のテーマで、「買った年に全部費用にしない」考え方を学びます。
