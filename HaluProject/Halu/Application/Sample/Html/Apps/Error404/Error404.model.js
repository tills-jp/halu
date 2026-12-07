/***********************************************
 * Framework Name  :  Halu
 * (c) 2025 TILLS & Co.
***********************************************/
(function($, $H){
  // 名前空間を設定する
  let App = $H.Application.Error404;

  // インスタンスプロパティを追加する
  class Model extends $H.Model {
    constructor(appspec) {
      $H.log("Model init : start");
      super();
      this.appspec = appspec;

      $H.log("Model init : end");
    }
  }

  // 共通モジュールを追加する
  Model.include($H.Library.ValidationMixin);
  Model.include($H.Library.ModelMixin);
  Model.include($H.Library.HtmlTransitionMixin);

  // 本画面は dataset を持たない静的画面のため、パターンミックスインは追加しない（Issue #3）

  // --------------------------------------------------------
  // パターンに含まれない処理を追加する
  // また、パターン内の処理を変更するときは、オーバライドする
  // --------------------------------------------------------
  Model.include({
    /**
     * 初期処理<br>
     * 本画面はdataset（JSON定義）を持たない（appspec.dataset="no"）ため、処理なし。
     * Controller側の空実装と対にする（C-069）。
     *
     * @memberof Model
     */
    initExecute: function () {
      $H.log("Model initExecute : start");
      $H.log("Model initExecute : end");
    },

    /**
     * 自画面のセッションストレージをクリアする
     *
     * @memberof Model
     */
    clearセッション情報: function () {
      $H.log("Model clearセッション情報 : start");

      // セッションストレージに識別名を保存する
      sessionStorage.setIdName(this.appspec.sysname + "." + this.appspec.name);
      sessionStorage.deleteAll("");

      $H.log("Model clearセッション情報 : end");
    }
  });
  App.Model = Model;
}(jQuery, Halu));