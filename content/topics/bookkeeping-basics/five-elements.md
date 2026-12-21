---
id: bookkeeping-basics/five-elements
title: 5つの要素と仕訳
summary: カフェを開く1か月を帳簿に書きながら、お金の動きを5つの箱に分けて記録する方法を身につける
level: 1
order: 1
introduces: [transaction, five_elements, asset, liability, equity, revenue, expense, account_title, debit_credit, journal_entry, balance_sheet, income_statement, net_income, t_account, closing, bookkeeping, account_books, book_entry, journal, general_ledger, balance, financial_statements, accounting_period]
concepts: []
requires: []
scenario:
  company: カフェ「マメノキ」
  opening: []
---

## カフェを開く
```illustration
cafe
```

あなたは今日、小さなカフェ「マメノキ」を開きます。元手は貯金の1,000,000円。これから1か月、お店で起きる出来事をひとつずつ[[account_books|帳簿]]に書いていきましょう。帳簿は、お金や物の動きを書きとめておくノートです。

帳簿をつけるのは、お店に何があり、そのお金を誰が出し、どれだけもうかっているかを、いつでも確かめられるようにするためです。記憶やレシートの束では、1か月後にこの3つを答えられません。

帳簿のつけ方の決まりが[[bookkeeping|簿記]]です。お金や物が動く出来事を、簿記では[[transaction|取引]]と呼び、取引を帳簿に書くことを[[book_entry|記帳]]と呼びます。

記帳した内容は、2つの表にまとまります。お店に何があり、そのお金を誰が出したかを映すのが[[balance_sheet|貸借対照表]]、どれだけもうかっているかを映すのが[[income_statement|損益計算書]]です。いまはどちらも空です。読み方は、表が埋まってから確かめます。

```figure
type: flow
alt: お店で取引が起きたら仕訳帳に書き、それが集まって貸借対照表と損益計算書になる
nodes: [取引, 仕訳帳に書く, 貸借対照表・損益計算書]
highlight: 1
```

## 元手をお店に入れる
```illustration
cash
```

貯金の1,000,000円を、お店の現金にしました。[[journal|仕訳帳]]で、左に「現金1,000,000」、右に「[[capital_stock|資本金]]1,000,000」と入れて、記帳してみましょう。

1つの取引には2つの面があります。ここでは「現金が増えた」という結果と、「元手を入れた」という原因です。お店に入れた元手を、帳簿では資本金と書きます。現金は左に、資本金は右に、同じ金額で書きます。どの取引も2つの面を同じ金額で書くので、左右の合計はいつも同じになります。

この左右に分けて書く記録を[[journal_entry|仕訳]]と呼びます。仕訳を取引の起きた順に書いていく帳簿が、いま書こうとしている仕訳帳です。「現金」「資本金」のように、何が増えたり減ったりしたかを表す決まった名前が[[account_title|勘定科目]]です。

```task
type: post
transaction: 元手として現金1,000,000円をお店に出資した
answer:
  debit: [{ account: cash, amount: 1000000 }]
  credit: [{ account: capital_stock, amount: 1000000 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: debit_means_increase
    feedback: 現金は左で増えます。左右を入れ替えてみましょう。
  - match: { credit: [{ account: sales }] }
    misconception: revenue_equals_cash_in
    feedback: このお金はコーヒーを売ってもうけたものではなく、あなたが出した元手です。右は資本金にしてみましょう。
  - match: { credit: [{ account: loans_payable }] }
    misconception: capital_loan_confused
    feedback: 借入金は、いつか返す義務があるお金です。このお金はあなたが出した元手で、返す義務はありません。右は資本金にしてみましょう。
  - match: { debit: [{ account: bank_deposit }] }
    misconception: deposit_is_cash
    feedback: 元手は貯金から下ろして、お店の現金として入れています。お店の口座に振り込んだわけではないので、左は現金にしてみましょう。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも1,000,000にしましょう。
hint: 増えた現金を左に、その元手である資本金を右に書きます。
success: 記帳できました。貸借対照表で、左に現金、右に資本金が同時に現れましたね。左が「何があるか」、右が「そのお金を誰が出したか」です。いまは全額があなたの元手です。
```

## コーヒーマシンを買う
```illustration
coffee-machine
```

仕訳の左側を[[debit_credit|借方]](かりかた)、右側を貸方(かしかた)と呼びます。難しそうな名前ですが、「左」と「右」の呼び名にすぎません。

どちらが左か迷ったら、ひらがなの形を見てください。かりかたの「り」は最後の払いが左下へ流れ、かしかたの「し」は右上へはねます。「り」が向かう左が借方、「し」が向かう右が貸方です。

開店に欠かせないコーヒーマシンを600,000円で買い、現金で払いました。マシンは「[[equipment|備品]]」という勘定科目で書きます。

現金や備品のようなお店の財産を[[asset|資産]]と呼びます。資産は、増えたら左、減ったら右に書きます。

勘定科目は、資産・負債・[[equity|純資産]]・収益・費用という[[five_elements|5つの箱]]のどれかに入ります。現金と備品が入るのは資産の箱です。残りの箱は、この先で順に説明します。

記帳の前に、資産がどう動くか予想してみましょう。現金が減ってマシンが増えると、資産の合計はどうなるでしょうか。

```figure
type: elements
alt: 5つの箱のうち、現金と備品はどちらも資産の箱に入る。資本金は純資産の箱
items:
  - { account: cash, highlight: true }
  - { account: equipment, highlight: true }
  - { account: capital_stock }
```

```task
type: predict
transaction: コーヒーマシン(備品)600,000円を現金で買った
entry:
  debit: [{ account: equipment, amount: 600000 }]
  credit: [{ account: cash, amount: 600000 }]
answer: { asset: none, liability: none, equity: none, revenue: none, expense: none }
elements: [asset]
wrong_patterns:
  - match: { asset: decrease }
    misconception: cash_is_only_asset
    feedback: 現金は減りましたが、同じ金額のマシン(備品)が資産として増えました。資産の中身が入れ替わっただけで、合計は変わりません。
  - match: { asset: increase }
    misconception: asset_transfer_changes_total
    feedback: マシン(備品)は増えましたが、同じ600,000の現金が減っています。資産の中で現金が備品に入れ替わっただけで、合計は変わりません。
hint: 現金(資産)が600,000減り、備品(資産)が600,000増えます。
success: 資産の合計は1,000,000のまま。貸借対照表の左で、現金が減って備品が現れたことを確かめましょう。
```

## 銀行からお金を借りる
```illustration
bank
```

開店資金が心もとないので、銀行から300,000円を借りて現金で受け取りました。現金が増えるので、左は「現金300,000」。では右は何でしょう。

借りたお金は、いつか返さなければなりません。この「返す義務」を[[liability|負債]]と呼びます。負債は資産と逆で、増えたら右、減ったら左に書きます。銀行から借りたお金を返す義務は、「[[loans_payable|借入金]]」という勘定科目で書きます。記帳して、貸借対照表の右に何が現れるか見てみましょう。

```task
type: post
transaction: 銀行から300,000円を借り入れ、現金で受け取った
answer:
  debit: [{ account: cash, amount: 300000 }]
  credit: [{ account: loans_payable, amount: 300000 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: debit_means_increase
    feedback: 増えた現金は左、返す義務である借入金は右です。左右を入れ替えてみましょう。
  - match: { credit: [{ account: sales }] }
    misconception: revenue_equals_cash_in
    feedback: お金は入りましたが、もうけではありません。同じ金額を返す義務が生まれています。右は借入金にしてみましょう。
  - match: { credit: [{ account: capital_stock }] }
    misconception: capital_loan_confused
    feedback: 資本金はあなたが出した元手です。銀行から借りたお金は返す義務なので、借入金を使います。
  - match: { debit: [{ account: bank_deposit }] }
    misconception: deposit_is_cash
    feedback: 借りた相手は銀行ですが、お金は現金で受け取っています。口座に入ったわけではないので、左は現金にしてみましょう。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも300,000にしましょう。
hint: 左に現金300,000、右に借入金300,000です。
success: 貸借対照表の左で現金が増えると同時に、右の「負債」の欄に借入金が現れました。資産は増えましたが、返す義務も同じだけ増えたので、お店が豊かになったわけではありません。
```

## 初めての売上
```illustration
coffee-sale
```

開店初日、コーヒーがよく売れて、現金で80,000円を受け取りました。さっきの借入と同じ「現金が増える」出来事ですが、今度は返す必要がありません。

お店のもうけの元になるものを[[revenue|収益]]と呼びます。収益は、増えたら右に書きます。コーヒーを売って受け取った代金は、「[[sales|売上]]」という勘定科目で書きます。記帳すると、損益計算書が初めて動きます。確かめてみましょう。

```task
type: post
transaction: コーヒーを売り、代金80,000円を現金で受け取った
answer:
  debit: [{ account: cash, amount: 80000 }]
  credit: [{ account: sales, amount: 80000 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: debit_means_increase
    feedback: 増えた現金は左、売上は右です。左右を入れ替えてみましょう。
  - match: { credit: [{ account: loans_payable }] }
    misconception: sale_proceeds_as_capital_or_loan
    feedback: 売上は返す必要のないお金です。借入金ではなく売上を使います。
  - match: { credit: [{ account: capital_stock }] }
    misconception: sale_proceeds_as_capital_or_loan
    feedback: 資本金はあなたが出した元手です。お客さんから受け取った代金は売上です。
  - match: { debit: [{ account: bank_deposit }] }
    misconception: deposit_is_cash
    feedback: コーヒーの代金は、お客さんから現金で受け取っています。口座に振り込まれたわけではないので、左は現金にしてみましょう。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも80,000にしましょう。
hint: 左に現金80,000、右に売上80,000です。
success: 損益計算書の「収益」に売上が現れ、当期純利益が80,000になりました。これがお店の最初のもうけです。もうけは元手と同じくあなたのものなので、貸借対照表の純資産にも、同じ80,000が当期純利益として出ています。
```

## 家賃を払う
```illustration
shop-key
```

月末、お店の家賃50,000円を現金で払いました。現金が減るので、右に「現金50,000」。左には何を書くでしょう。

もうけを得るために使い、あとに財産として残らないお金を[[expense|費用]]と呼びます。費用は収益と逆で、増えたら左に書きます。お店の家賃は、「[[rent_expense|支払家賃]]」という勘定科目で書きます。

```task
type: post
transaction: お店の家賃50,000円を現金で支払った
answer:
  debit: [{ account: rent_expense, amount: 50000 }]
  credit: [{ account: cash, amount: 50000 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: outflow_on_debit
    feedback: 費用は左で増え、現金は右で減ります。左右を入れ替えてみましょう。
  - match: { debit: [{ account: accounts_payable }] }
    misconception: expense_as_liability
    feedback: 家賃はもう払い終えているので、誰かに支払う義務は残っていません。使ったお金として、支払家賃を左に書きます。
  - match: { debit: [{ account: loans_payable }] }
    misconception: expense_as_liability
    feedback: 借入金は銀行に返す義務です。家賃は使ってしまったお金なので、支払家賃という費用になります。
  - match: { debit: [{ account: equipment }] }
    misconception: expense_as_asset
    feedback: 家賃は払ったら消えてしまい、マシンのように財産としては残りません。支払家賃を使います。
  - match: { debit: [{ account: capital_stock }] }
    misconception: payment_reduces_capital
    feedback: 家賃を払っても、あなたが出した元手の金額(資本金)は書き換えません。使ったお金は支払家賃という費用として左に書きます。費用の分だけもうけが減り、それで純資産が減ります。
  - match: { credit: [{ account: loans_payable }] }
    misconception: expense_as_liability
    feedback: 家賃は現金で払い終えたので、銀行に返す義務は増えていません。減ったのは現金です。右は現金にしてみましょう。
  - match: { credit: [{ account: accounts_payable_other }] }
    misconception: expense_as_liability
    feedback: 未払金は、後で払う約束のお金を表す科目です。家賃はその場で現金で払い終えたので、後で払う義務は残っていません。減ったのは現金です。右は現金にしてみましょう。
  - match: { credit: [{ account: accounts_payable }] }
    misconception: expense_as_liability
    feedback: 買掛金は、商品を仕入れて代金を後で払う義務を表す科目です。家賃は商品の代金ではなく、現金で払い終えています。減ったのは現金です。右は現金にしてみましょう。
  - match: { credit: [{ account: bank_deposit }] }
    misconception: deposit_is_cash
    feedback: 家賃は手元の現金で払っています。口座から引き落とされたわけではないので、減ったのは現金です。右は現金にしてみましょう。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも50,000にしましょう。
hint: 左に支払家賃50,000、右に現金50,000です。
success: 損益計算書の「費用」に支払家賃が現れ、当期純利益が80,000から30,000に減りました。貸借対照表の純資産の中の当期純利益も、同じ30,000になっています。
```

## 5つの箱に分ける
ここまでに出てきた勘定科目を、5つの箱に分けてみましょう。箱は資産・負債・[[equity|純資産]]・収益・費用です。簿記では、この5つを「5つの要素」と呼びます。

純資産は資産から負債を引いた残りで、あなたの元手(資本金)と、これまでのもうけが入ります。負債と同じく、増えたら右に書きます。

迷ったら、「財産か、返す義務か、元手か、もうけの元か、使って残らないお金か」と考えてみましょう。

```task
type: classify
accounts: [cash, equipment, loans_payable, capital_stock, sales, rent_expense]
misconceptions:
  loans_payable:
    revenue: revenue_equals_cash_in
    equity: capital_loan_confused
  capital_stock:
    liability: capital_loan_confused
  sales:
    liability: sale_proceeds_as_capital_or_loan
  rent_expense:
    liability: expense_as_liability
    asset: expense_as_asset
  equipment:
    expense: expense_at_payment
hint: 現金と備品は財産、借入金は返す義務、資本金は元手、売上はもうけの元、支払家賃は使って残らないお金です。
success: 6つの科目が5つの箱に収まりました。どの勘定科目も、必ずこの5つのどれかに属します。
```

## もうけはいくら?
1か月が終わりました。損益計算書を読んでみましょう。損益計算書は、この1か月という期間の成績を示す表です。載っているのは収益と費用だけです。出資、マシンの購入、借入は、もうけにも損にもならないので、この表には出てきません。

収益の合計から費用の合計を引いた金額を[[net_income|当期純利益]]と呼びます。表の最下行の当期純利益30,000は、売上80,000から支払家賃50,000を引いた金額です。

では、もしこの月の家賃が50,000円ではなく70,000円だったら、当期純利益はいくらになるでしょう。表の数字を使って計算してみましょう。

```task
type: calc
question: 家賃が70,000円だったら、この1か月の当期純利益はいくらですか(円)
answer: 10000
wrong_patterns:
  - match: 310000
    misconception: revenue_equals_cash_in
    feedback: 借入金の300,000は収益ではありません。収益は売上の80,000だけです。
  - match: -590000
    misconception: expense_at_payment
    feedback: コーヒーマシンの600,000は費用ではなく資産です。費用は家賃の70,000だけです。
  - match: 80000
    misconception: revenue_is_profit
    feedback: それは売上の金額で、まだ家賃の70,000を引き忘れています。売上はもうけそのものではなく、収益から費用を引いた残りが当期純利益です。
  - match: 150000
    misconception: expense_added_to_profit
    feedback: 売上80,000と家賃70,000を足しています。費用は足すのではなく引きます。収益は純資産を増やし、費用は純資産を減らすので、当期純利益 = 収益 − 費用です。
  - match: 30000
    no_misconception: 表の当期純利益をそのまま写したもので、家賃が70,000に変わったことの読み落とし。考え方の誤解ではない
    feedback: 30,000は表に出ている、家賃が50,000のときの当期純利益です。家賃を70,000に変えて計算し直しましょう。
hint: 売上80,000 − 支払家賃70,000。
success: 当期純利益は10,000円。家賃が20,000増えると、もうけも同じ20,000減ります。表の30,000も同じ式(80,000 − 50,000)で出ていて、貸借対照表の純資産の中にも載っています。
```

## お店の姿を読む
今度は貸借対照表です。損益計算書が1か月という期間の成績なら、貸借対照表は月末という時点のお店の姿です。左の資産が「いま何があるか」、右の負債と純資産が「そのお金を誰が出したか」を示します。銀行から借りたお金が負債、あなたの元手とこれまでのもうけが純資産です。

左右の合計は一致します。どの取引も、左と右に同じ金額を書いてきたからです。

貸借対照表の現金730,000は、どこから来た数字でしょう。ワークスペースの「総勘定元帳(T勘定)」タブで、現金の欄を見てください。左の合計から右の合計を引くと730,000になります。この差を[[balance|残高]]と呼び、貸借対照表には科目ごとの残高が載ります。科目ごとに左右の増減を並べたこの形が[[t_account|T勘定]]、全科目のT勘定を集めた帳簿が[[general_ledger|総勘定元帳]]です。

では、もし月末に家賃をもう1か月分、50,000円払ったとしたら、現金の残高はいくらになるでしょう。T勘定のどちら側に載るかを考えて計算してみましょう。

```task
type: calc
question: 家賃をもう50,000円払ったら、現金の残高はいくらになりますか(円)
answer: 680000
wrong_patterns:
  - match: 730000
    no_misconception: T勘定にいま出ている残高をそのまま写したもので、追加の支払いの読み落とし。考え方の誤解ではない
    feedback: 730,000は払う前の残高です。50,000を払うと現金はどちら側に載り、残高はどう変わるかを考えてみましょう。
  - match: 780000
    misconception: outflow_on_debit
    feedback: 払った現金はT勘定の右(減る側)に載るので、残高は増えずに減ります。左の合計1,380,000から、右の合計に50,000を足した金額を引きましょう。
  - match: 1280000
    misconception: total_assets_as_cash
    feedback: 1,330,000は現金と備品を合わせた資産の合計で、現金の残高ではありません。現金の残高は、現金のT勘定の左の合計から右の合計を引いた730,000です。
hint: 左の合計1,380,000 − (右の合計650,000 + 50,000)。
success: 現金の残高は680,000円。払った50,000はT勘定の右に載り、左の合計1,380,000 − 右の合計700,000 = 680,000です。実際の帳簿では、資産1,330,000 = 負債300,000 + 純資産1,030,000で左右がぴったり合っています。
```

## 借りたお金を一部返す
月末、コーヒーの売上で現金に余裕ができたので、銀行から借りていた300,000円のうち100,000円を現金で返しました。

ここまでの記帳は、本文が勘定科目とどちら側に書くかを先に示していました。今回は自分で決めてみましょう。手がかりは2つです。この取引で何が減ったか、そして減ったものがそれぞれ5つの箱のどれに入っているか。箱が決まれば、どちら側に書くかも決まります。

```task
type: post
transaction: 借りていたお金のうち100,000円を、銀行に現金で返した
answer:
  debit: [{ account: loans_payable, amount: 100000 }]
  credit: [{ account: cash, amount: 100000 }]
wrong_patterns:
  - match: { swapped: true }
    misconception: debit_means_increase
    feedback: 借入金は負債で、負債は増えたら右、減ったら左です。返して減った借入金は左に、出ていった現金は右に書きます。借方がいつも増える側なのではありません。
  - match: { debit: [{ account: interest_expense }] }
    misconception: repayment_is_expense
    feedback: 返したお金は使って消えたのではなく、銀行に返す義務を消しました。もうけは変わらないので費用ではありません。左は借入金にしてみましょう。
  - match: { debit: [{ account: rent_expense }] }
    misconception: repayment_is_expense
    feedback: 支払家賃は、家賃を払って使い切ったお金の費用です。返済はもうけを減らさず、銀行に返す義務を減らします。左は借入金にしてみましょう。
  - match: { debit: [{ account: capital_stock }] }
    misconception: payment_reduces_capital
    feedback: 返しても、あなたが出した元手の金額(資本金)は書き換えません。減ったのは銀行に返す義務です。左は借入金にしてみましょう。
  - match: { credit: [{ account: bank_deposit }] }
    misconception: deposit_is_cash
    feedback: 手元の現金で返しています。口座から引き落とされたわけではないので、右は現金にしてみましょう。
  - match: { credit: [{ account: accounts_payable_other }] }
    no_misconception: 現金で返し終えた取引に、後で払う義務の科目を書いたもの。この単元では未払金を扱っておらず、科目の選び間違いで、特定の誤解ではない
    feedback: 未払金は、後で払う約束のお金を表す科目です。借りたお金はその場で現金で返し終えたので、新しく払う義務は生まれていません。減ったのは現金です。右は現金にしてみましょう。
  - match: { credit: [{ account: accounts_payable }] }
    no_misconception: 現金で返し終えた取引に、商品の代金を後で払う義務の科目を書いたもの。この単元では買掛金を扱っておらず、科目の選び間違いで、特定の誤解ではない
    feedback: 買掛金は、商品を仕入れて代金を後で払う義務を表す科目です。借りたお金は商品の代金ではなく、現金で返し終えています。減ったのは現金です。右は現金にしてみましょう。
  - match: { unbalanced: true }
    feedback: 左の合計と右の合計がそろっていません。どちらも100,000にしましょう。
hint: 減ったのは、銀行に返す義務(借入金)と現金です。負債は左で減り、資産は右で減ります。
success: 貸借対照表の借入金が200,000に、現金が630,000に減りました。借入金は左に書いたのに減りましたね。資産と費用は左で増えて右で減り、負債・純資産・収益は右で増えて左で減ります。当期純利益の30,000は変わっていません。
```

## ふりかえり
1か月で、あなたは6つの取引を記帳しました。どの取引も、左と右に同じ金額を書いたので、貸借対照表はいつも左右の合計がそろっていましたね。

現金が入ってきても、借入なら返す義務も同じだけ増えるので、もうけではありません。お金を払っても、マシンのように長く使う物は費用ではなく資産です。収益から費用を引いた残りが当期純利益になり、純資産に足されます。

勘定科目はどれも5つの要素のどれかに属し、要素が決まれば、どちら側で増えるかが決まります。資産と費用は借方(左)、負債・純資産・収益は貸方(右)です。借方がいつも増える側なのではありません。最後の返済では、負債の借入金を借方に書いて減らしました。

```figure
type: proportion
alt: 月末の会社のかたち。資産1,230,000円は、負債200,000円と純資産1,030,000円でまかなわれている
assets:
  - { account: cash, amount: 630000 }
  - { account: equipment, amount: 600000 }
liabilities:
  - { account: loans_payable, amount: 200000 }
equity:
  - { account: capital_stock, amount: 1000000 }
  - { label: 当期純利益, amount: 30000 }
```

この単元では、1か月で区切ってもうけを計算しました。もうけは、期間を区切らないと計算できません。こうして区切った期間を[[accounting_period|会計期間]]と呼び、ほとんどの会社が1年にしています。会計期間の終わりには、貸借対照表と損益計算書を作ります。この手続きを[[closing|決算]]と呼び、できあがる2つの表をまとめて[[financial_statements|財務諸表]]と呼びます。

ここまでで、仕訳と5つの要素、貸借対照表と損益計算書という[[bookkeeping|簿記]]の土台がそろいました。この単元は複数の学習パスに含まれています。進んでいるパスの続きは、下の学習パスの一覧から開けます。

仕訳帳は自由に使えるので、気になる取引を試してから進んでも構いません。
