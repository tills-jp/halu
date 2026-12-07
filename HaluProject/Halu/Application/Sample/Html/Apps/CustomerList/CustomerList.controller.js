/***********************************************
 * Framework Name  :  Halu
 * (c) 2025 TILLS & Co.
***********************************************/
(function ($, $H) {
  // 名前空間を設定する
  let App = $H.Application.CustomerList;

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
    }
  }

  // 共通モジュールを追加する
  Controller.include($H.Library.EnterTabPFKeyMixin);
  Controller.include($H.Library.ControllerMixin);

  // マスター一覧パターンミックスインを追加する
  Controller.include($H.Library.MultiTableListFormControllerMixin);

  // --------------------------------------------------------
  // パターンに含まれない処理を追加する
  // また、パターン内の処理を変更するときは、オーバライドする
  // （初期処理はパターンの既定を使う。選択肢を持たないため init トランザクションは無い）
  // --------------------------------------------------------
  Controller.include({
    /**
     * 検索条件「連絡先未登録の顧客のみ表示」の変更イベント（C-040）<br>
     * チェックの状態を appspec の checkboxDetail の値（オン="1"／オフ="0"）で
     * データセットへ反映する。検索は「検索」ボタンで行う（変更しただけでは検索しない）。<br>
     * パターンの onChangeCheckBox はテーブル内チェックボックス用の処理を呼ぶため使わず、
     * 単票項目用の ModelMixin.onChangeCheckBox を直接呼ぶ（HaluDocGen DocGenerate と同じ方式）。
     *
     * @param {event} event - イベント情報
     */
    on連絡先未登録チェック: function (event) {
      $H.log("Controller on連絡先未登録チェック : start");

      this.model.onChangeCheckBox(event, this.appspec.checkboxDetail);

      $H.log("Controller on連絡先未登録チェック : end");
    }

  });
  App.Controller = Controller;
}(jQuery, Halu));
