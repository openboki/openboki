---
id: receivables-and-payables/electronic-records
title: 紙をやめて記録にする
summary: 買掛金と売掛金を電子の記録に置き換え、支払期日に口座で決済されるまでを記帳しながら、電子記録債権・電子記録債務の記録と、掛け・手形との書き分けを身につける
level: 1
order: 5
introduces: [electronically_recorded_claim, issuance_record]
concepts: [promissory_note, accounts_receivable, accounts_payable, asset, liability]
requires: [receivables-and-payables/promissory-notes]
sources:
  - title: 電子記録債権法(平成19年法律第102号)第15条、第62条
    note: 電子記録債権は発生記録をすることによって生ずる(第15条)。口座間送金決済は、支払期日に債務者の口座から債権者の口座へ払う取り決め(第62条)
scenario:
  company: カフェ「マメノキ」
  opening:
    - { account: cash, amount: 249000 }
    - { account: bank_deposit, amount: 152000 }
    - { account: checking_account, amount: 102500 }
    - { account: petty_cash, amount: 30000 }
    - { account: advances_paid, amount: 2000 }
    - { account: accounts_receivable, amount: 80000 }
    - { account: equipment, amount: 680000 }
    - { account: notes_payable, amount: 20000 }
    - { account: accounts_payable, amount: 45000 }
    - { account: accounts_payable_other, amount: 80000 }
    - { account: advance_received, amount: 5000 }
    - { account: loans_payable, amount: 200000 }
    - { account: capital_stock, amount: 1000000 }
    - { account: retained_earnings, amount: 40000 }
    - { account: sales, amount: 250000 }
    - { account: purchases, amount: 160000 }
    - { account: rent_expense, amount: 50000 }
    - { account: salaries_expense, amount: 100000 }
    - { account: communication_expense, amount: 6000 }
    - { account: cash_over_and_short, amount: 1000 }
    - { account: supplies_expense, amount: 6500 }
    - { account: travel_expense, amount: 20000 }
    - { account: interest_income, amount: 2000 }
    - { account: interest_expense, amount: 3000 }
---

## 紙をやめて記録にする
問屋からまた連絡がありました。「手形の用紙をやめて、電子の記録に切り替えたいのですが」。

[[promissory_note|約束手形]]は紙です。金額と[[maturity_date|満期日]]を書いて相手に届け、相手は満期日まで金庫にしまっておきます。作って届ける手間がかかり、失くしたり盗まれたりすれば、お金を受け取れなくなるおそれがあります。

そこで、紙を渡す代わりに、「いくらを、いつ払うか」という約束を専用の機関の帳簿に記録する仕組みができました。この機関を電子債権記録機関と言い、ここでは記録機関と呼びます。記録機関の帳簿に約束を記録することが[[issuance_record|発生記録]]で、記録されたその時に、受け取る権利と払う義務が生まれます。

こうして生まれる権利と義務が[[electronically_recorded_claim|電子記録債権・債務]]です。帳簿では、受け取る権利を[[electronic_receivable|電子記録債権]]、払う義務を[[electronic_payable|電子記録債務]]と書きます。

```figure
type: compare
alt: 紙の手形は受取手形と支払手形、記録機関の帳簿に記録した約束は電子記録債権と電子記録債務で記録する
left:
  title: 手形(紙の約束)
  figure:
    type: elements
    alt: 受取手形は資産の箱、支払手形は負債の箱
    items:
      - { account: notes_receivable, highlight: true }
      - { account: notes_payable, highlight: true }
right:
  title: 電子の記録
  figure:
    type: elements
    alt: 電子記録債権は資産の箱、電子記録債務は負債の箱
    items:
      - { account: electronic_receivable, highlight: true }
      - { account: electronic_payable, highlight: true }
```

お金が動く日は手形と同じで、記録した支払期日です。その日に、払う側の口座から受け取る側の口座へ自動で払われます。

今月の店は、問屋から豆45,000円分を掛けで[[purchase|仕入れ]]、近所の会社に豆を80,000円で掛けで売りました。どちらも記帳してあります。結果の表の[[accounts_payable|買掛金]]45,000と[[accounts_receivable|売掛金]]80,000がそれです。仕入は45,000増えて160,000、売上は80,000増えて250,000になっています。ほかは前の単元の終わりのままです。

## 買掛金を記録に置き換える
```illustration
bank
```
問屋への買掛金45,000円について、取引銀行を通じて記録機関に発生記録を頼みました。支払期日は来月の20日、払う口座は[[checking_account|当座預金]]です。その日のうちに、記録されたという知らせが届きました。

紙は1枚も動いていません。それでも、口約束だった掛けは、記録機関の帳簿に載った約束に置き換わりました。

今日の帳簿で、減るものと増えるものは何でしょう。前の単元で手形を振り出した日を思い出してから、記帳してみましょう。

```task
type: post
transaction: 問屋への買掛金45,000円について、取引銀行を通じて発生記録を請求し、記録された(支払期日は来月20日)
answer:
  debit: [{ account: accounts_payable, amount: 45000 }]
  credit: [{ account: electronic_payable, amount: 45000 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: debit_means_increase
    feedback: 買掛金は負債なので、減るときは左に書きます。新しく負った電子記録債務は、負債が増えるので右です。左右を入れ替えてみましょう。
  - match: { credit: [{ account: notes_payable }] }
    misconception: e_record_as_note
    feedback: 支払手形は、紙の手形を振り出して負った義務です。今回は紙を渡さず、記録機関の帳簿に記録しました。右は電子記録債務です。
  - match: { credit: [{ account: checking_account }] }
    misconception: e_record_moves_money_at_recording
    feedback: 当座預金が減るのは、来月20日の支払期日です。今日は約束を記録しただけで、お金は動いていません。右には、支払期日に払う義務の電子記録債務を書きます。
  - match: { credit: [{ account: bank_deposit }] }
    misconception: e_record_moves_money_at_recording
    feedback: 今日は預金から払っていません。発生記録は約束を記録するだけで、お金が動くのは支払期日です。右には電子記録債務を書きます。
  - match: { credit: [{ account: cash }] }
    misconception: e_record_moves_money_at_recording
    feedback: 今日は現金を払っていません。発生記録は約束を記録するだけで、お金が動くのは支払期日です。右には電子記録債務を書きます。
  - match: { debit: [{ account: purchases }] }
    misconception: payable_payment_is_purchase
    feedback: 仕入は、豆を受け取った日にもう記録してあります。今日は、そのとき負った買掛金を左に書いて消します。
  - match: { credit: [{ account: electronic_receivable }] }
    misconception: e_record_receivable_payable_confused
    feedback: 電子記録債権は、受け取る側が持つ権利(資産)です。店は払う側なので、負うのは電子記録債務(負債)です。
  - match: { debit: [{ account: accounts_receivable }] }
    misconception: receivable_payable_confused
    feedback: 売掛金は、商品を売って後で受け取る権利(資産)です。今日消すのは、問屋に後で払う義務だった買掛金(負債)です。
  - match: { credit: [{ account: accounts_payable_other }] }
    misconception: trade_as_nontrade
    feedback: 未払金は、商品以外の物を後払いで買ったときの義務です。豆の代金を電子の記録で払う義務は、電子記録債務に書きます。
  - match: { credit: [{ account: loans_payable }] }
    misconception: payable_as_loan
    feedback: 借入金は、お金を借りて返す義務です。今回はお金を借りていません。支払期日に豆の代金を払う義務は電子記録債務です。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも45,000にしましょう。
hint: 左に買掛金45,000、右に電子記録債務45,000です。お金は今日は動きません。
success: 買掛金45,000が消え、電子記録債務45,000が負債に現れました。当座預金は102,500のままです。
```

## 通知が届く
```illustration
office-building
```
今度は受け取る側です。近所の会社から、「売掛金80,000円を電子の記録にしました」と連絡がありました。記録機関からも、発生記録がされたという通知が届いています。支払期日は来月の末、入金先は店の[[bank_deposit|普通預金]]です。

店は何も渡していませんし、何も受け取っていません。それでも、持っている権利の形は変わりました。口約束の売掛金が、記録機関の帳簿に載った電子記録債権になったのです。

記帳の前に、資産と収益がどう動くか予想してみましょう。

```task
type: predict
transaction: 近所の会社への売掛金80,000円について発生記録がされ、その通知を受けた(支払期日は来月末)
entry:
  debit: [{ account: electronic_receivable, amount: 80000 }]
  credit: [{ account: accounts_receivable, amount: 80000 }]
answer: { asset: none, liability: none, equity: none, revenue: none, expense: none }
elements: [asset, revenue]
wrong_patterns:
  - match: { asset: increase }
    misconception: e_record_is_new_claim
    feedback: 電子記録債権80,000が増えますが、同じ80,000の売掛金が消えます。権利の形が変わっただけで、資産の合計は変わりません。
  - match: { asset: decrease }
    no_misconception: 売掛金が消えることだけを見た読み違いで、発生記録の考え方の誤りとは決められない
    feedback: 売掛金80,000は消えますが、同じ80,000の電子記録債権が現れます。資産の合計は変わりません。
  - match: { revenue: increase }
    misconception: receivable_collection_is_sale
    feedback: 売上は、豆を渡した日にもう記録してあります。発生記録は、そのとき持った権利の形を変えるだけで、収益は増えません。
hint: 売掛金(資産)が消えて、同じ金額の電子記録債権(資産)が現れます。
success: 売掛金80,000が消え、電子記録債権80,000が現れました。資産の合計も売上も、通知の前と同じです。
```

## 期日にいくら要るか
前の単元で、手形を掛けと分けて書くのは、日付の決まった支払いを見落とさないためだと学びました。電子記録債務も同じです。

満期日や支払期日が来ると、銀行は当座預金から自動で引き落とします。その日に残高が足りなければ、払えません。

いま帳簿にある負債のうち、紙の手形と電子の記録で払うと約束したものは、合わせていくらでしょう。結果の[[balance_sheet|貸借対照表]]から選び出して、計算してみましょう。

```task
type: calc
question: 手形と電子の記録で払うと約束した金額は、合わせていくらですか(円)
answer: 65000
wrong_patterns:
  - match: 45000
    no_misconception: 前の単元で振り出した支払手形20,000の見落としで、考え方の誤りではない
    feedback: 45,000は電子記録債務だけの額です。前の単元で振り出した支払手形20,000も、満期日に当座預金から引き落とされます。
  - match: 20000
    misconception: e_record_as_trade_account
    feedback: 20,000は支払手形だけの額です。買掛金45,000は、発生記録がされて電子記録債務に変わりました。これも支払期日に当座預金から引き落とされます。
  - match: 110000
    misconception: e_record_is_new_claim
    feedback: 110,000は、買掛金45,000を残したまま電子記録債務45,000を足した額です。発生記録で買掛金は消えて、電子記録債務に置き換わっています。
  - match: 145000
    no_misconception: 未払金まで足した問いの読み違いで、考え方の誤りではない
    feedback: 145,000は未払金80,000まで足した額です。未払金は口約束の後払いで、手形でも電子の記録でもありません。
  - match: 350000
    no_misconception: 負債の合計を答えた問いの読み違いで、考え方の誤りではない
    feedback: 350,000は負債の合計です。そのうち、手形と電子の記録で払うと約束したものだけを足しましょう。
hint: 支払手形20,000 + 電子記録債務45,000。
success: 合わせて65,000円です。支払手形20,000と電子記録債務45,000が、それぞれの期日に当座預金から引き落とされます。当座預金の残高は102,500なので、いまのところ足ります。
```

## 支払期日が来る
```illustration
calendar
```
翌月の20日、支払期日です。銀行が店の当座預金から45,000円を引き落とし、問屋の口座へ払いました。店は何の手続きもしていません。

記録機関の帳簿からも、この約束は消えました。店の帳簿では、何を消せばよいでしょう。記帳してみましょう。

```task
type: post
transaction: 電子記録債務45,000円の支払期日になり、当座預金から引き落とされた
answer:
  debit: [{ account: electronic_payable, amount: 45000 }]
  credit: [{ account: checking_account, amount: 45000 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: debit_means_increase
    feedback: 電子記録債務は負債なので、消えるときは左です。減る当座預金は資産なので右に書きます。左右を入れ替えてみましょう。
  - match: { debit: [{ account: accounts_payable }] }
    misconception: e_record_as_trade_account
    feedback: 買掛金は、発生記録がされた日にもう消してあります。いま残っているのは、置き換えた後の電子記録債務です。左は電子記録債務です。
  - match: { debit: [{ account: notes_payable }] }
    misconception: e_record_as_note
    feedback: 支払手形は、紙の手形を振り出して負った義務です。今日払われたのは、記録機関の帳簿に記録した約束なので、消すのは電子記録債務です。
  - match: { debit: [{ account: purchases }] }
    misconception: payable_payment_is_purchase
    feedback: 仕入は、豆を受け取った日にもう記録してあります。今日は、残っていた電子記録債務を左に書いて消します。
  - match: { debit: [{ account: electronic_receivable }] }
    misconception: e_record_receivable_payable_confused
    feedback: 電子記録債権は、受け取る側が持つ権利(資産)です。店が払って消えるのは、払う義務の電子記録債務(負債)です。
  - match: { credit: [{ account: bank_deposit }] }
    misconception: deposit_kinds_confused
    feedback: 引き落とされたのは当座預金です。普通預金とは別の口座なので、右は当座預金です。
  - match: { credit: [{ account: cash }] }
    no_misconception: 引き落とされた口座が当座預金だという取引文の読み落としで、考え方の誤解ではない
    feedback: お金は手元から払ったのではなく、当座預金から引き落とされました。右は当座預金です。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも45,000にしましょう。
hint: 左に電子記録債務45,000、右に当座預金45,000です。
success: 電子記録債務が消え、当座預金が57,500に減りました。費用は動いていません。豆の仕入は、受け取った日にもう記録してあるからです。
```

## 期日に入金される
```illustration
coffee-sale
```
月末、もう1つの支払期日です。近所の会社の口座から、店の普通預金に80,000円が入金されました。

入ってきたお金と引き換えに、帳簿から消えるものは何でしょう。豆を売った日と、通知が届いた日の帳簿を思い出してから、記帳してみましょう。

```task
type: post
transaction: 電子記録債権80,000円の支払期日になり、普通預金に入金された
answer:
  debit: [{ account: bank_deposit, amount: 80000 }]
  credit: [{ account: electronic_receivable, amount: 80000 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: outflow_on_debit
    feedback: 増えるのは普通預金なので左、役目を終えて消える電子記録債権は右です。左右を入れ替えてみましょう。
  - match: { credit: [{ account: sales }] }
    misconception: receivable_collection_is_sale
    feedback: 売上は、豆を渡した日にもう記録してあります。今日は、持っていた電子記録債権を右に書いて消します。
  - match: { credit: [{ account: interest_income }] }
    misconception: receivable_collection_is_revenue
    feedback: 入ってきた80,000は、豆を売った代金です。売った日に売上として記録してあるので、今日は収益は増えません。電子記録債権を右に書いて消します。
  - match: { credit: [{ account: miscellaneous_gain }] }
    misconception: receivable_collection_is_revenue
    feedback: 入ってきた80,000は、豆を売った代金です。売った日に売上として記録してあるので、今日は収益は増えません。電子記録債権を右に書いて消します。
  - match: { credit: [{ account: accounts_receivable }] }
    misconception: e_record_as_trade_account
    feedback: 売掛金は、通知が届いた日にもう消してあります。いま残っているのは、置き換えた後の電子記録債権です。右は電子記録債権です。
  - match: { credit: [{ account: notes_receivable }] }
    misconception: e_record_as_note
    feedback: 受取手形は、紙の手形を受け取って持った権利です。今日入金されたのは、記録機関の帳簿に記録した約束なので、消すのは電子記録債権です。
  - match: { credit: [{ account: electronic_payable }] }
    misconception: e_record_receivable_payable_confused
    feedback: 電子記録債務は、払う側が負う義務(負債)です。店が持っていたのは受け取る権利なので、消すのは電子記録債権(資産)です。
  - match: { debit: [{ account: checking_account }] }
    misconception: deposit_kinds_confused
    feedback: 入金されたのは普通預金です。当座預金とは別の口座なので、左は普通預金です。
  - match: { debit: [{ account: cash }] }
    no_misconception: 入金先が普通預金だという取引文の読み落としで、考え方の誤解ではない
    feedback: お金は手元に届いたのではなく、普通預金に入金されました。左は普通預金です。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも80,000にしましょう。
hint: 左に普通預金80,000、右に電子記録債権80,000です。
success: 電子記録債権が消え、普通預金が232,000に増えました。資産の中で、権利がお金に変わっただけです。売上は250,000のままです。
```

## 約束の形を見分ける
後で払う、後で受け取る約束には、3つの形がありました。口約束の掛け、紙の手形、電子の記録です。形が違えば、書く科目も変わります。

6つの場面を、その日の記帳で新しく書く「後で払う義務」か「後で受け取る権利」の科目の箱へ分けてみましょう。

```task
type: classify
labels:
  electronic_payable: 電子記録債務
  notes_payable: 支払手形
  accounts_payable: 買掛金
  electronic_receivable: 電子記録債権
  notes_receivable: 受取手形
items:
  - { id: payable_to_record, label: 買掛金を電子記録に, answer: electronic_payable }
  - { id: payable_to_note, label: 買掛金を手形で払う, answer: notes_payable }
  - { id: buy_on_credit, label: 仕入、月末に払う, answer: accounts_payable }
  - { id: buy_with_note, label: 仕入、手形を振出, answer: notes_payable }
  - { id: receivable_to_record, label: 売掛金が電子記録に, answer: electronic_receivable }
  - { id: sell_for_note, label: 売上、手形を受取, answer: notes_receivable }
misconceptions:
  payable_to_record:
    notes_payable: e_record_as_note
    accounts_payable: e_record_as_trade_account
    electronic_receivable: e_record_receivable_payable_confused
    notes_receivable: e_record_as_note
  payable_to_note:
    electronic_payable: e_record_as_note
    accounts_payable: note_as_trade_account
    notes_receivable: notes_receivable_payable_confused
    electronic_receivable: e_record_as_note
  buy_on_credit:
    electronic_payable: e_record_as_trade_account
    notes_payable: note_as_trade_account
  buy_with_note:
    electronic_payable: e_record_as_note
    accounts_payable: note_as_trade_account
    notes_receivable: notes_receivable_payable_confused
    electronic_receivable: e_record_as_note
  receivable_to_record:
    notes_receivable: e_record_as_note
    electronic_payable: e_record_receivable_payable_confused
    notes_payable: e_record_as_note
  sell_for_note:
    electronic_receivable: e_record_as_note
    notes_payable: notes_receivable_payable_confused
    electronic_payable: e_record_as_note
hint: 紙を渡したり受け取ったりしたら手形、記録機関の帳簿に記録したら電子記録、どちらでもなければ掛けです。
success: 口約束の掛けは買掛金、紙の手形は支払手形と受取手形、記録機関の帳簿に記録した約束は電子記録債務と電子記録債権です。約束の形で、書く科目が決まります。
```

## ふりかえり
電子記録債権・債務は、「いくらを、いつ払うか」の約束を、紙ではなく記録機関の帳簿に記録したものです。発生記録がされた時に生まれ、払う側は電子記録債務(負債)、受け取る側は電子記録債権(資産)で記録します。

発生記録は、掛けの約束を置き換えるだけです。買掛金は電子記録債務に、売掛金は電子記録債権に変わり、負債や資産の合計は変わりません。お金が動くのは支払期日で、その日に口座から口座へ自動で払われます。

掛け、手形、電子の記録。どれも「後で払う、後で受け取る」約束ですが、科目を分けておくと、いつ、どの口座から、いくら動くかを帳簿から読めます。帳簿には、前の単元で振り出した[[notes_payable|支払手形]]20,000がまだ残っています。

これで、現金・預金と債権・債務のテーマは終わりです。次は固定資産のテーマで、「買った年に全部費用にしない」考え方を学びます。
