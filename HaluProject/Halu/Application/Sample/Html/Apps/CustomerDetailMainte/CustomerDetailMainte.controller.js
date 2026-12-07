/***********************************************
 * Framework Name  :  Halu
 * (c) 2025 TILLS & Co.
***********************************************/
(function ($, $H) {
  // 名前空間を設定する
  let App = $H.Application.CustomerDetailMainte;

  // 納品先の項目（「顧客住所と同じ」がオンのときは空にして入力不可。C-040・REQ-003）
  const 納品先項目 = ["納品先名称", "納品先郵便番号", "納品先住所", "納品先電話番号", "納品先部署名", "納品先担当者名"];
  // うち「顧客住所と同じ」がオフのとき入力必須になる項目
  const 納品先必須項目 = ["納品先名称", "納品先郵便番号", "納品先住所", "納品先電話番号"];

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
    // ------------------------------------------------------
    // 初期処理
    // ------------------------------------------------------
    /**
     * 処理モードを決めて画面を初期化する。選択肢を持たないため init トランザクションは無く、
     * 新規以外のモードでは直接 select を実行する（UserDetailMainte は init の応答後に select する）
     */
    on初期処理: function () {
      $H.log("Controller on初期処理 : start");

      // 処理モードを取得する
      sessionStorage.setIdName(this.appspec.sysname + "." + this.appspec.name);
      let mode = sessionStorage.loadItem("処理モード");
      if (mode == undefined) {
        mode = "insert";
        sessionStorage.saveItem("処理モード", "insert");
      }
      this.処理モード = mode;

      // 初期処理
      let arg = this.model.on初期処理();
      this.view.on初期処理(arg);

      if (mode == "insert") {
        // 新規登録は「顧客住所と同じ」をオンで始める（設計書3章 #11 の初期値）
        this.model.dataset.setElementData("1", "納品先同一フラグ");
        this.apply納品先同一();
      }
      else {
        // 前画面の引き継ぎデータ（顧客ＩＤ）をデータセットに設定し、照会する
        let status1 = this.model.setFromBeforeStorageDataToDataset();
        if (status1 == "OK") {
          let dataSet = this.model.dataset.getData();
          this.view.fromJsonDataToView(dataSet);
        }
        this.ajaxExecute("select");
      }
      // 項目の活性・非活性をセットする
      this.view.set項目制御(mode);

      $H.log("Controller on初期処理 : end");
    }

    // ------------------------------------------------------
    //  レスポンスデータ編集処理
    // ------------------------------------------------------
    /**
     * 照会の応答を表示した後、DB の納品先同一フラグに合わせて
     * 「顧客住所と同じ」の表示と納品先欄の入力可否・必須をそろえる
     */
    , on照会OfEditResponseData: function (responseData, mode) {
      $H.log("Controller on照会OfEditResponseData(CustomerDetailMainte) : start");

      $H.Library.SingleRecordFormControllerMixin.on照会OfEditResponseData.call(this, responseData, mode);
      this.apply納品先同一();

      $H.log("Controller on照会OfEditResponseData(CustomerDetailMainte) : end");
    }

    // ------------------------------------------------------
    // 「顧客住所と同じ」の連動（C-040・REQ-003）
    // ------------------------------------------------------
    /**
     * 「顧客住所と同じ」チェックボックスの変更イベント。
     * チェックの状態を appspec の checkboxDetail の値（オン="1"／オフ="0"）でデータセットへ反映し、
     * 納品先欄の入力可否・必須を切り替える。
     * パターンの onChangeCheckBox はテーブル内チェックボックス用の処理を呼ぶため使わず、
     * 単票項目用の ModelMixin.onChangeCheckBox を直接呼ぶ（CustomerList の検索条件と同じ方式）
     *
     * @param {event} event - イベント情報
     */
    , on納品先同一チェック: function (event) {
      $H.log("Controller on納品先同一チェック : start");

      this.model.onChangeCheckBox(event, this.appspec.checkboxDetail);
      this.apply納品先同一();

      $H.log("Controller on納品先同一チェック : end");
    }
    /**
     * データセットの納品先同一フラグに合わせて、画面を次のようにそろえる。
     * - チェックボックスの表示（"0" のときだけオフ。空・"1" はオン）
     * - オンのとき: 納品先の6項目の値を空にし、入力不可にする。必須を外す
     * - オフのとき: 納品先の6項目を入力可にし（照会・削除モードを除く）、4項目を必須にする
     * 必須の切り替えは UserDetailMainte のパスワード（C-023）と同じく、共有の validation データ
     * （getTargetRule が返す参照）を書き換える。これにより blur 時・実行時に標準の「（必須入力です）」が出る
     */
    , apply納品先同一: function () {
      $H.log("Controller apply納品先同一 : start");

      let flag = this.model.dataset.getElementData("納品先同一フラグ");
      let same = (flag != "0");
      let editable = (this.処理モード != "select" && this.処理モード != "delete");
      let validation = this.model.getValidation();

      $("[halu-ds-id='header'][halu-ds-field='納品先同一フラグ']").prop("checked", same);

      納品先項目.forEach((name) => {
        let $item = $("[halu-ds-id='header'][halu-ds-field='" + name + "']");
        if (same) {
          this.model.dataset.setElementData("", name);
          $item.val("");
        }
        $item.prop("disabled", same || !editable);
      });

      納品先必須項目.forEach((name) => {
        let rule = validation.getTargetRule(name);
        if (rule) {
          if (same) {
            rule["validation"] = ["free"];
            rule["min"] = "0";
          }
          else {
            rule["validation"] = ["required", "free"];
            rule["min"] = "1";
          }
        }
        // 必須マーク（*）は「同じ」でないときだけ付ける
        $("[halu-ds-field='" + name + "']").closest(".halu-form-item").find(".halu-form-label")
          .toggleClass("required", !same);
      });

      $(".halu-ship-area").toggleClass("halu-ship-area-disabled", same);

      $H.log("Controller apply納品先同一 : end");
    }

    // ------------------------------------------------------
    // 削除完了後に一覧へ戻る（UserDetailMainte C-067 と同じ方式。REQ-006）
    // ------------------------------------------------------
    /**
     * 削除の応答を受けたら「削除完了」のフラグを立ててから、パターンの処理へ委譲する。
     * サーバ処理確認ダイアログのフック（onServerDialogAfter）は登録・訂正・削除で共通のため、
     * どの処理の完了ダイアログかをこのフラグで見分ける
     */
    , on削除OfEditResponseData: function (responseData, mode) {
      $H.log("Controller on削除OfEditResponseData(CustomerDetailMainte) : start");

      this.is削除完了 = true;
      $H.Library.SingleRecordFormControllerMixin.on削除OfEditResponseData.call(this, responseData, mode);

      $H.log("Controller on削除OfEditResponseData(CustomerDetailMainte) : end");
    }
    /**
     * サーバ処理確認ダイアログを閉じた後に呼ばれる（ＯＫ・×のどちらで閉じても呼ばれる）。
     * 押したボタンは sessionStorage の "serverDialog" に入る（1=ＯＫ、0=×）。
     * 削除完了のダイアログを「ＯＫ」で閉じたときだけ、「戻る」と同じ処理で一覧へ戻る
     */
    , onServerDialogAfter: function () {
      $H.log("Controller onServerDialogAfter(CustomerDetailMainte) : start");

      var is削除完了 = this.is削除完了;
      this.is削除完了 = false;

      var yesno = sessionStorage.getItem("serverDialog");
      if (is削除完了 && yesno == 1) {
        this.on戻る();
        $H.log("Controller onServerDialogAfter(CustomerDetailMainte) : end (一覧へ戻る)");
        return;
      }

      $H.Library.SingleRecordFormControllerMixin.onServerDialogAfter.call(this);

      $H.log("Controller onServerDialogAfter(CustomerDetailMainte) : end");
    }

  });
  App.Controller = Controller;
}(jQuery, Halu));
