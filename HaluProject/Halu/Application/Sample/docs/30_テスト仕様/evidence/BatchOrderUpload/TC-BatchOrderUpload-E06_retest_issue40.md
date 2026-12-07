# TC-BatchOrderUpload-E06（再） 再実施エビデンス（Issue #40 修正後・OK）

- 対象ケース: TC-BatchOrderUpload-E06（再）（商品ＩＤを解決できない行のエラー終了と再処理による復旧）。あわせて、分割の途中で SQL エラー（外部キー違反）になったときの止まり方と、正常な取込の無回帰を確認した。これまでの記録は `TC-BatchOrderUpload-E01_E03_E04_E06.md`（2026-09-28）
- 実施日: 2026-11-18 10:48〜10:54
- 実施者: AI（API 直リクエスト＋CLI。ブラウザは使っていない）
- 環境: Docker（app／db）。`docker compose restart app` の後に実施。ログイン ADMIN001。アップロード・取込チェック・実行は画面と同じ `/HaluASGI/HaluUpload`・`/HaluASGI/Halumain`（OrderUpload の check／execute）へ直接送った
- 前提: フレームワーク Issue #40 の修正。バッチ本体の分割ループ（`batchclientserver/batchclientmainserver.py`）が業務処理の戻り値の status を見て、ERROR（または戻り値なし）の行で分割を止めるようにした。修正前は残りの行も空回りし、分割の終了日時の更新で `KeyError: 'sample'` になって止まっていた（真因は直前の ERROR ログ）

## 1. 正常な取込（無回帰）

1. 受注ＣＳＶ `i40_ok.csv`（外部受注番号 X40OK01〜03・各2明細・顧客1／5・ST001）をアップロード→check（status OK）→execute（「バッチ処理を起動しました。」）
2. バッチ管理ID17＝分割数3・分割終了数3・終了日時あり（10:48:07〜10:48:13）。受注ヘッダ3件・受注明細6件を登録
3. `Logs/batch/` の全ログに `<ERROR>` なし

## 2. 分割の途中の SQL エラー（外部キー違反）

1. 受注ＣＳＶ `i40_ng.csv`（X40NG01〜03・各2明細・顧客は全て存在する値）を check で取り込んだあと、取込済みデータの X40NG02（2分割目＝row 3・4）の顧客ＩＤを SQL で 999（顧客マスタに無い値）に書き換えた。※顧客ＩＤ 999 のまま CSV を送ると、check で「顧客マスタに登録されていない顧客ＩＤです。」として弾かれ、execute は MSG-016（取込対象なし）のエラーになる（正しい挙動）
2. execute→「バッチ処理を起動しました。」→バッチ管理ID18＝分割終了数1・終了日時なし。分割1は終了、分割2・3は開始日時なし（分割2はロールバック、分割3は実行されない）。登録されたのは X40NG01（分割1）の2明細だけ
3. `batch/batchclientmodel.log`: `IntegrityError`（`受注ヘッダ_顧客_FK` の外部キー違反・`Key (顧客ＩＤ)=(999)`）→ `BatchClientModel call exception message : SQL実行 エラー`
4. `batch/batchclientserver.log`: `10:52:08,678 <ERROR> : BatchClientMainServer 業務処理がエラーのため分割を中断する バッチ管理ＩＤ=18 分割=2 row=3 msg=SQL実行 エラー`（row 4 以降は処理していない）
5. `batch/batchserver.log`: `BatchServer abnormal message : バッチ業務処理エラー バッチ管理ＩＤ=18 分割=2 row=3 msg=SQL実行 エラー`。`Logs/batch/` のどのログにも `KeyError` は無い（修正前は最終エラーが `KeyError: 'sample'` だった）
6. 復旧: 取込済みデータの顧客ＩＤを 5 に戻し、`BatchRerun.py sample 18 2 3`・`BatchRerun.py sample 18 3 3` を実行（いずれも終了コード0）→分割終了数3・終了日時あり。X40NG02・03 も各2明細を登録

## 3. E06（商品ＩＤを解決できない行）

1. バッチ管理ID18 の分割1で取り込んだ X40NG01（受注番号 0000000018）の明細1を削除し、商品 ST001（商品ＩＤ1）の削除フラグを '9' にした
2. `BatchRerun.py sample 18 1 3` → 終了コード1。最終行 `RuntimeError: バッチ業務処理エラー バッチ管理ＩＤ=18 分割=1 row=1 msg=SQL実行 エラー`（修正前は `KeyError: 'sample'`）
3. `batch/batchclientmodel.log`: `10:53:23,583 <ERROR> : BatchOrderUploadProc_model checkProductResolvedOfBatchProc 商品未解決 : 受注番号 = X40NG01, 明細番号 = 1, 商品コード = ST001`（ERROR レベル。NOT NULL 制約違反のログなし）。続けて `before メソッドが 'ERROR' を返したため処理を中断する id=Minsert`
4. `batch/batchclientserver.log`: `10:53:23,586 <ERROR> : BatchClientMainServer 業務処理がエラーのため分割を中断する バッチ管理ＩＤ=18 分割=1 row=1 msg=SQL実行 エラー`
5. 受注明細は1件（明細2）のまま、分割終了数は3のまま
6. 商品の削除フラグを '0' に戻して `BatchRerun.py sample 18 1 3` → 終了コード0。明細1が商品ＩＤ1・4×800＝3,200 で復活し、明細2は重複なし。商品の削除フラグ '0'・更新日時（2026-08-04 17:14:29）は元のまま。分割終了数は 3→4（再処理が成功するたびに加算される既知の動き。2026-09-28 の E06 と同じ）

## 4. 後始末

- 受注明細12件・受注ヘッダ6件（外部受注番号 X40OK01〜03・X40NG01〜03）・受注ＣＳＶ6件を削除。受注ヘッダは実施前と同じ14件。受注番号の採番は 0000000015〜0000000020 を消費した（欠番になる）
- バッチ管理ID17・18 とその分割・キー・パラメータ管理の行は、これまでの実施と同じく履歴として残した
- アップロードした CSV は実行時の after フック（`deleteUploadFile`）で削除済み（`UpLoad/Apps/OrderUpload/` は空）
