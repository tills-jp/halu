/***********************************************
 * Framework Name  :  Halu
 * (c) 2025 TILLS & Co.
***********************************************/
(function ($, $H) {
  // 名前空間を設定する
  let App = $H.Application.OrderDetailListMainte;

  // インスタンスプロパティを追加する
  class Controller extends $H.Controller {
    constructor(appspec, model, view) {
      $H.log("Controller init : start");
      super();
      this.appspec = appspec;
      this.model = model;
      this.view = view;
      this.createPubSubEvent();

      $H.log("Controller init : end");
    };
  }
  
  // 共通モジュールを追加する
  Controller.include($H.Library.EnterTabPFKeyMixin);
  Controller.include($H.Library.ControllerMixin);

  // マスターメンテパターンミックスインを追加する
  Controller.include($H.Library.SingleRecordFormControllerMixin);

  // --------------------------------------------------------
  // パターンに含まれない処理を追加する
  // また、パターン内の処理を変更するときは、オーバライドする
  // --------------------------------------------------------
  Controller.include({
    // ------------------------------------------------------------------------
    // 初期処理
    // ------------------------------------------------------------------------
    on初期処理: function () {
      $H.log("Controller on初期処理 : start");

      // 処理モードを取得する
      sessionStorage.setIdName(this.appspec.sysname + "." + this.appspec.name);
      var mode = sessionStorage.loadItem("処理モード");
      if (mode == undefined) {
        var mode = "insert";
        sessionStorage.saveItem("処理モード", "insert");
      }

      // Issue #30: 受注ステータスの選択肢を設定する（照会結果の選択値の表示より前に作っておく）
      this.view.onShowSelectBox(this.appspec.selectbox[0], $H.Application.OrderStatus.getSelectRecord());

      // 初期処理
      var arg = this.model.on初期処理();
      this.view.on初期処理(arg);

      if (mode != "insert") {
        // 初期処理：前画面の引き継ぎデータをデータセットに設定する
        var status1 = this.model.setFromBeforeStorageDataToDataset();
        if (status1 == "OK") {
          var dataSet = this.model.dataset.getData();
          this.view.fromJsonDataToView(dataSet);
        }
      }

      // 新規の時：キーなし、新規以外の時：キーが設定される
      this.ajaxExecute("select");
      // 項目の活性・非活性をセットする
      this.view.set項目制御(mode);

      $H.log("Controller on初期処理 : end");
    }
    // ------------------------------------------------------
    // チェンジ イベント処理（追加処理）
    // ------------------------------------------------------
    , onChange削除: function (event) {
      $H.log("Controller onChange削除 : start");

      var row = event.currentTarget.parentNode.parentNode.rowIndex;
      this.model.onChangeTableCheckBox(event, row, this.appspec.checkboxDetail);

      // 削除行の金額は後継に加算しない
      var arg1 = this.model.calc合計金額();
      if (arg1["status"] == "OK") {
        this.view.set合計金額(arg1);
      }

      $H.log("Controller onChange削除 : end");
    }
    // ------------------------------------------------------
    // 実行（C-044: 商品未選択チェックを追加）
    // ------------------------------------------------------
    /**
     * 商品が選択されていない入力行があれば警告して送信しない。
     * 問題なければパターンの実行処理へ委譲する
     */
    , on実行: function (event) {
      $H.log("Controller on実行(OrderDetailListMainte) : start");

      // Issue #29: 処理モードに応じたチェック（新規登録・削除）
      sessionStorage.setIdName(this.appspec.sysname + "." + this.appspec.name);
      var mode = sessionStorage.loadItem("処理モード");

      // 削除: 実行前に確認ダイアログを表示し、「はい」のときだけ送信する（onExecuteDialogAfter）
      if (mode == "delete") {
        var delArg = { title: "削除  実行確認", message: "削除を実行します。よろしいですか。" };
        this.pubsub.publish("executeDialog", delArg);
        $H.log("Controller on実行(OrderDetailListMainte) : end (削除確認)");
        return;
      }

      // 新規登録: 顧客の選択・明細の入力を確認する
      if (mode == "insert") {
        if (!this.model.is顧客選択済み()) {
          this.pubsub.publish("alertDialog", {
            title: "入力エラー", status: "WARNING"
            , message: ["顧客が選択されていません。"]
          });
          $H.log("Controller on実行(OrderDetailListMainte) : end (顧客未選択)");
          return;
        }
        if (this.model.get明細入力行数() == 0) {
          this.pubsub.publish("alertDialog", {
            title: "入力エラー", status: "WARNING"
            , message: ["明細を1行以上入力して下さい。"]
          });
          $H.log("Controller on実行(OrderDetailListMainte) : end (明細なし)");
          return;
        }
      }

      var row = this.model.get商品未選択行();
      if (row > 0) {
        var arg = {
          title: "入力エラー", status: "WARNING"
          , message: [row + "行目の商品が選択されていません。"]
        };
        this.pubsub.publish("alertDialog", arg);
        $H.log("Controller on実行(OrderDetailListMainte) : end (商品未選択)");
        return;
      }

      // C-067: 訂正で削除チェックを入れた明細があれば、確認ダイアログを表示して送信を止める
      // （「はい」のときの送信は onConfirmDialogAfter で行う）
      if (mode == "update") {
        var 削除件数 = this.model.get削除明細件数();
        if (削除件数 > 0) {
          var confirmArg = {
            title: "確認"
            , message: 削除件数 + " 件の明細を削除します。よろしいですか。"
          };
          this.pubsub.publish("confirmDialog", confirmArg);
          $H.log("Controller on実行(OrderDetailListMainte) : end (明細削除確認)");
          return;
        }
      }

      $H.Library.SingleRecordFormControllerMixin.on実行.call(this, event);

      $H.log("Controller on実行(OrderDetailListMainte) : end");
    }
    // ------------------------------------------------------
    // 明細削除の確認後の処理（C-067）
    // ------------------------------------------------------
    /**
     * 確認ダイアログを閉じた後に呼ばれる（はい・いいえ・×のどれで閉じても呼ばれる）。
     * 押したボタンは sessionStorage の "confirmDialog" に入る（1=はい、0=いいえ・×）ので、
     * 「はい」のときだけ訂正を送信する
     */
    , onConfirmDialogAfter: function () {
      $H.log("Controller onConfirmDialogAfter(OrderDetailListMainte) : start");

      var yesno = sessionStorage.getItem("confirmDialog");
      if (yesno == 1) {
        this.ajaxExecute("update");
      }

      $H.log("Controller onConfirmDialogAfter(OrderDetailListMainte) : end");
    }
    // ------------------------------------------------------
    // 削除確認後の処理・登録/削除の完了後（Issue #29）
    // ------------------------------------------------------
    /**
     * 削除確認ダイアログで「はい」のときだけ削除を送信する
     */
    , onExecuteDialogAfter: function () {
      $H.log("Controller onExecuteDialogAfter(OrderDetailListMainte) : start");

      var yesno = sessionStorage.getItem("executeDialog");
      if (yesno == 1) {
        this.ajaxExecute("delete");
      }

      $H.log("Controller onExecuteDialogAfter(OrderDetailListMainte) : end");
    }
    /**
     * 登録成功後は実行ボタンと入力欄を非活性にする（2度押しによる二重登録を防ぐ）
     */
    , on登録OfEditResponseData: function (responseData, mode) {
      $H.log("Controller on登録OfEditResponseData(OrderDetailListMainte) : start");

      $H.Library.SingleRecordFormControllerMixin.on登録OfEditResponseData.call(this, responseData, mode);
      this.view.set実行完了状態();

      $H.log("Controller on登録OfEditResponseData(OrderDetailListMainte) : end");
    }
    /**
     * 削除成功後は実行ボタンと入力欄を非活性にする（削除済みの受注に再実行させない）
     */
    , on削除OfEditResponseData: function (responseData, mode) {
      $H.log("Controller on削除OfEditResponseData(OrderDetailListMainte) : start");

      $H.Library.SingleRecordFormControllerMixin.on削除OfEditResponseData.call(this, responseData, mode);
      this.view.set実行完了状態();

      $H.log("Controller on削除OfEditResponseData(OrderDetailListMainte) : end");
    }
    // ------------------------------------------------------
    // 顧客選択（Issue #29。新規登録時の受注ヘッダ）
    // ------------------------------------------------------
    , on顧客選択: function (event, arg) {
      $H.log("Controller on顧客選択 : start");

      this.on選択ダイアログ表示(
        this.appspec.selectStorageRequestData[1],
        this.appspec.selectStorageResponseData[1],
        0
      );

      $H.log("Controller on顧客選択 : end");
    }
    /**
     * 顧客選択ダイアログから戻った後、受け口の検索顧客ＩＤ・検索顧客名称を
     * 受注ヘッダの顧客ＩＤ・顧客名称へ転記して表示する
     * （キャンセル時は返却値が空のため、既に選択済みの顧客は変更しない）
     */
    , on顧客選択後: function (arg) {
      $H.log("Controller on顧客選択後 : start");

      var dataSet = this.model.dataset.getData();
      var header = this.appspec.getJSONChunkByIdAtRecords(dataSet, "header")["record"];
      if (header["検索顧客ＩＤ"]["value"][0] != "") {
        header["顧客ＩＤ"]["value"][0] = header["検索顧客ＩＤ"]["value"][0];
        header["顧客名称"]["value"][0] = header["検索顧客名称"]["value"][0];
        this.view.fromJsonDataToView(dataSet);
      }

      $H.log("Controller on顧客選択後 : end");
    }
    // ------------------------------------------------------
    // 商品選択（C-044）
    // ------------------------------------------------------
    /**
     * 明細行の「選択」ボタン押下で商品選択ダイアログを開く
     * 押した行のindexを渡すことで、選択結果がその行へ転記される
     */
    , on商品選択: function (event, arg) {
      $H.log("Controller on商品選択 : start");

      // button → td → tr
      var row = event.currentTarget.parentNode.parentNode.rowIndex;
      this.on選択ダイアログ表示(
        this.appspec.selectStorageRequestData[0],
        this.appspec.selectStorageResponseData[0],
        row
      );

      $H.log("Controller on商品選択 : end");
    }
    /**
     * 商品選択ダイアログから戻った後の後処理
     * 標準単価が受注単価へ転記されるため、受注金額・合計金額を再計算する
     * （数量が未入力の行は金額を確定できないため計算しない。数量入力時にonDerive数量単価で計算される）
     */
    , on商品選択後: function (arg) {
      $H.log("Controller on商品選択後 : start");

      var row = arg["clickRow"];
      var dataSet = this.model.dataset.getData();
      var detailRecord = this.appspec.getJSONChunkByIdAtRecords(dataSet, "detail")["record"];
      if (detailRecord["受注数量"]["value"][row] != "") {
        var arg1 = this.model.calc受注金額({ row: row });
        if (arg1["status"] == "OK") {
          this.view.set受注金額(arg1);
        }
        var arg2 = this.model.calc合計金額();
        this.view.set合計金額(arg2);
      }

      $H.log("Controller on商品選択後 : end");
    }
    // ------------------------------------------------------
    // 導出項目編集用カスタムイベント処理
    // ------------------------------------------------------
    , onDerive数量単価: function (arg) {
      $H.log("Controller onDerive数量単価 : start");

      var arg1 = this.model.calc受注金額(arg);
      if (arg1["status"] == "OK") {
        this.view.set受注金額(arg1);
      }
      var arg2 = this.model.calc合計金額();
      this.view.set合計金額(arg2);

      $H.log("Controller onDerive数量単価 : end");
    }

  });
  App.Controller = Controller;
}(jQuery, Halu));