# TC-BatchOrderUpload-E05（再） 再実施エビデンス（Issue #92 修正後・OK）

- 対象ケース: TC-BatchOrderUpload-E05（再）（バッチサーバー未起動時の起動操作・境界）。これまでの記録は `TC-BatchOrderUpload-E02_E05_NG.md`（初回・2026-09-28）、`TC-BatchOrderUpload-E05_retest.md`（A-036 是正後・2026-09-28）
- 実施日: 2026-11-10 16:26〜16:34
- 実施者: AI（ブラウザ実走）
- 環境: Docker（app／db）、ブラウザ、ログイン ADMIN001。停止中の確認は方式A（通常コンテナを停止し、同じイメージ・bind mount・環境変数で Web／App／帳票の3サーバーだけの一時コンテナ `halu_app_e92` を起動）
- 前提: フレームワーク Issue #92 の修正（起動前にバッチサーバーへの接続を確認する）を反映し、期待結果を「起動せずエラー表示」へ改訂したうえでの再実施。修正箇所は `halurpc/batchserverconnect.py`（新規）・`halurpc/batchserverrpc.py`・`batchstartup/batchstartupmaincontroller.py`・`batchstartup/batchexecute.py`

## 1. バッチサーバー稼働中（従来どおり起動すること）

1. サーバーログをクリアして `docker compose restart app`。80・18800・18810・18820 の待ち受けを確認
2. ログイン→受注データアップロードへ `order_upload_issue92_normal.csv`（TS26111091・1明細・顧客1・ST001×2・1,600円）を投入→`#実行`→「は い」
3. `#serverDialog`「サーバ処理確認」「バッチ処理を起動しました。」（16:27:21 `controller.log` に BatchExecute の起動ログ）
4. バッチ管理ID27＝分割数3・分割終了数3・開始 16:27:27・終了 16:27:33。受注ヘッダ 0000000014（外部受注番号 TS26111091・顧客1・1,600）を登録。起動結果ファイルは `"OK"`。全ログに `<ERROR>` なし

## 2. バッチサーバー停止中（画面からの実行）

1. `docker compose stop app`→一時コンテナを起動。`ss` で 80・18800・18810 のみ待ち受け、**18820 なし**を確認
2. 再ログイン→受注データアップロードへ `order_upload_issue92_e05.csv`（TS26111092・1明細・顧客2・ST004×1・2,400円）を投入→`#実行`→「は い」（16:28:56）
3. **`#alertDialog`「サーバエラー」「バッチサーバーに接続できないため、バッチ処理を起動できませんでした。」**（成功表示の `#serverDialog` は出ない）
4. 応答（`halu.log`）: `'message': {'status': 'ERROR', 'msg': 'バッチサーバーに接続できないため、バッチ処理を起動できませんでした。'}`
5. `controller.log`: `16:28:56,887 <ERROR> : BatchExecute バッチサーバーに接続できないため起動しない : 受注ヘッダ・受注明細データ更新`
6. バッチ管理は最大ID27・シーケンス27のまま（新規レコードなし）。受注ＣＳＶに TS26111092/1（採番受注番号 0000000015）が残存、受注ヘッダ未登録
7. 起動スクリプトは起動されていない（`batch/batchstartup.log` の最終起動は 16:27:23 のまま、起動結果ファイルの更新時刻も 16:27:23 のまま）
8. コンテナ標準出力の `ECONNREFUSED` は0件（修正前は5件）
9. アップロードファイルは実行時の after フック（`deleteUploadFile`）で削除済み（`model.log` 16:28:56 `deleteUploadFile end status = OK`）。復旧後は再アップロードして実行し直す

## 3. バッチサーバー停止中（バッチ分割一覧の再処理）

1. 同じ停止状態で、メニュー→バッチ一覧→ID27 を選択→`分割画面：F2`→分割No1 を選択→`再処理：F2`→「は い」（16:30:13）
2. **`#alertDialog`「サーバエラー」「バッチサーバーに接続できないため、バッチ処理を起動できませんでした。」**
3. `controller.log`: `16:30:13,667 <ERROR> : BatchExecute バッチサーバーに接続できないため起動しない : バッチ分割単位の再処理`。起動ログ（バッチロードパス名・バッチパラメータ）は出力されておらず、再処理は起動されていない

## 4. バッチサーバー停止中（起動スクリプトの直接実行）

1. 一時コンテナ内で `cd /home/halu_user/HaluProject/Halu/Application/Sample && python Server/BatchLoad/BatchOrderUploadStart.py ユーザＩＤ:1 ユーザ名称:admin`（16:30:28）
2. `batch/batchstartupcontroller.log`: `16:30:30,634 <ERROR> : MainController: call exception message : バッチサーバーに接続できません : localhost:18820`
3. 起動結果ファイル `BatchLoadOut/BatchOrderUploadStart_start_result.txt` は 16:30:30 に **`"ERROR"`** で更新（修正前は `"OK"`）
4. バッチ管理は最大ID27のまま

## 5. 復旧後（バッチ分割一覧の再処理が従来どおり通ること）

1. `docker rm -f halu_app_e92`→`docker compose start app`。4ポートの待ち受けを確認
2. バッチ分割一覧で分割No1 を選択→`再処理：F2`→「は い」（16:31:20）→エラー応答なし。`controller.log`: `BatchExecute バッチパラメータ   : ＤＢ名:sample バッチ管理ＩＤ:27 分割番号:1 分割数:3`。バッチ分割管理の分割1の開始・終了が 16:31:22 に更新

## 補足（実行中の誤検知がないこと）

バッチサーバーがバッチを実行している間（`batch/batchserver.log` 16:33:38〜16:33:47）に接続確認を4回行い、すべて「接続できる」（0.000〜0.007秒）。接続確認は待ち受けの有無だけを見るため、実行中のバッチがあっても起動は拒否されない。

## 後始末

受注ヘッダ／受注明細（0000000014）・バッチ管理／バッチ分割管理／バッチキー管理／バッチパラメータ管理（ID27）・受注ＣＳＶ を削除し、`受注番号_seq` を 13、`バッチ管理_バッチ管理ＩＤ_seq` を 26 へ戻した。件数は実走前（受注ヘッダ13・受注明細26・バッチ管理10・バッチ分割管理30・バッチキー管理10・バッチパラメータ管理10・受注ＣＳＶ0）に一致。起動結果ファイルは git の内容へ戻した

## 判定

OK（バッチサーバー停止中は、画面からの実行・再処理とも起動されずエラー表示となり、`controller.log` に ERROR が残る。起動スクリプトの直接実行も ERROR ログと起動結果ファイル `"ERROR"` で検知できる。稼働中は従来どおり起動・完了する）。
