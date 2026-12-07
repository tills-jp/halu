/***********************************************
 * Framework Name  :  Halu
 * (c) 2025 TILLS & Co.
***********************************************/
(function ($, $H) {
  // 名前空間を設定する
  let App = $H.Application.OrderDetailListMainte = {};

  // インスタンスプロパティを追加する
  class AppSpec extends $H.AppSpec {
    constructor(name) {
      $H.log("AppSpec init : start");
      super();
      this.name = name;
      this.nextname = "";
      this.beforename = "OrderList";

      $H.log("AppSpec init : end");
    }
  }
  // 共通モジュールを追加する
  AppSpec.include($H.Library.AppSpecMixin);

  AppSpec.include({
    // -----------------------------------------------------------------------------------------------
    // プログラム・JSONファイルのURL情報を定義する（サブシステム名・種類・Apps・プログラムフォルダ名）
    // -----------------------------------------------------------------------------------------------
    urlInfo: [
      { app: "Sample/Html/Apps/OrderDetailListMainte/" }
      , { json: "Sample/Json/Apps/OrderDetailListMainte/" }
    ]
    // -----------------------------------------------------------------------------------------------
    // JSONファイル情報を定義する
    // -----------------------------------------------------------------------------------------------
    , jsonInfo: [
      { dataset: "yes" }
      , { validation: "yes" }
    ]
    // -----------------------------------------------------------------------------------------------
    // トランザクション・リクエストチェック・レスポンス編集・エラーのコールバック関数を定義する
    // -----------------------------------------------------------------------------------------------
    , requestInfo: [
      ["select", "on照会OfCheckRequestData", "on照会OfEditResponseData", "onErrorResponseData"]
      , ["insert", "on登録OfCheckRequestData", "on登録OfEditResponseData", "onErrorResponseData"]
      , ["update", "on訂正OfCheckRequestData", "on訂正OfEditResponseData", "onErrorResponseData"]
      , ["delete", "on削除OfCheckRequestData", "on削除OfEditResponseData", "onErrorResponseData"]
      // ここから追加処理
    ]
    // -----------------------------------------------------------------------------------------------
    // 外部トランザクション定義する
    // 外部プログラム名・トランザクション・リクエストチェック・レスポンス編集・エラーのコールバック関数を定義する
    // -----------------------------------------------------------------------------------------------
    , externalInfo: [
      // ここから追加処理
    ]
    // -----------------------------------------------------------------------------------------------
    // エンター・タブとPFキーのコールバック関数を定義する
    // -----------------------------------------------------------------------------------------------
    , enterTabPFKey: {
      Enter: true
      , Tab: true
      , F1: "on実行"
      , F2: null
      , F3: null
      , F4: null
      , F5: null
      , F6: null
      , F7: null
      , F8: null
      , F9: null
      , F10: null
      , F11: null
      , F12: null
      , ESC: "on戻る"
      , Forms: 0
    }
    // -----------------------------------------------------------------------------------------------
    // イベント設定はセレクタ・イベント・コールバック関数の順に指定する
    // -----------------------------------------------------------------------------------------------
    // NAVボタンのイベントを定義する
    , navButtonEvent: [
      ["#戻る", "click", "on戻る"]
      , ["#実行", "click", "on実行"]
      , ["#mainTable td", "click", "onテーブル行クリック"]
      // ここから追加処理
      // C-044: 明細行の商品選択ボタン。行が複製されるためidではなくname属性で識別する
      , ["[name='商品選択']", "click", "on商品選択"]
      // Issue #29: 新規登録時の顧客選択（受注ヘッダ）
      , ["#顧客選択", "click", "on顧客選択"]
    ]
    // バリデーションのイベントを定義する
    , validationEvent: [
      ["#mainForm", "focus", "onFocus"]
      , ["#mainForm", "blur", "onBlur"]
    ]
    // その他セレクターイベントを定義する
    , selectorEvent: [
      ["[halu-ds-field='削除']", "change", "onChange削除"]
      , ["[halu-ds-field='受注ステータス']", "change", "onChangeSelectBox"]
      // ここから追加処理
    ]
    // -----------------------------------------------------------------------------------------------
    // カスタムイベント設定はイベント名・実行コンテキスト・コールバック関数の順に指定する
    // -----------------------------------------------------------------------------------------------
    // チェック用カスタムイベントを定義する
    , pubsubCheckEvent: [
      // ここから追加処理
    ]
    // 導出項目編集用カスタムイベントを定義する
    , pubsubDeriveEvent: [
      // ここから追加処理
      ["derive受注数量", "controller", "onDerive数量単価"]
      , ["derive受注単価", "controller", "onDerive数量単価"]
    ]
    // その他カスタムイベントを定義する
    , pubsubOtherEvent: [
      ["showヘッダータイトル", "view", "showヘッダータイトル"]
      // ここから追加処理
      // C-044: 商品選択ダイアログから戻った後の後処理（selectStorageResponseDataのafterfunctionから呼ばれる）
      , ["on商品選択後", "controller", "on商品選択後"]
      // Issue #29: 顧客選択ダイアログから戻った後の転記
      , ["on顧客選択後", "controller", "on顧客選択後"]
    ]
    // -----------------------------------------------------------------------------------------------
    // 画面が表示された時、最初にフォーカスを設定する項目を指定する
    // -----------------------------------------------------------------------------------------------
    , firstFocusItem: [
      // ここから追加処理
    ]
    // -----------------------------------------------------------------------------------------------
    // F12押下時、フォーカスを設定する項目を指定する
    // -----------------------------------------------------------------------------------------------
    , f12FocusItem: [
      // ここから追加処理
    ]
    // -----------------------------------------------------------------------------------------------
    // 画面ヘッダキー定義
    // （自画面のセッションストレージに保存される）
    // datasetid  : datasetのidを指定する
    // dataname   : datasetの項目名を指定する
    // classname  : HTMLのクラス名を指定する
    // typename   : HTMLのTYPEを指定する
    // -----------------------------------------------------------------------------------------------
    , sessionStorageHeaderKey: [
      {
        datasetid: "header"
        , dataname: ["受注番号"]
        , classname: ["受注番号"]
        , typename: ["text"]
      }
    ]
    // -----------------------------------------------------------------------------------------------
    // 画面明細キー定義
    // テーブル明細行をクリックしたときに設定するキー項目名を指定する
    // （自画面のセッションストレージに保存される）
    // datasetid  : datasetのidを指定する
    // dataname   : datasetの項目名を指定する
    // typename   : datasetもしくはHTMLのTYPEを指定する
    // -----------------------------------------------------------------------------------------------
    , sessionStorageDetailKey: [
      {
        datasetid: "detail"
        , dataname: ["明細番号"]
        , typename: ["text"]
      }
    ]
    // -----------------------------------------------------------------------------------------------
    // 画面フッターキー定義
    // （自画面のセッションストレージに保存される）
    // datasetid  : datasetのidを指定する
    // dataname   : datasetの項目名を指定する
    // typename   : datasetもしくはHTMLのTYPEを指定する
    // -----------------------------------------------------------------------------------------------
    , sessionStorageFooterKey: [
    ]
    // -----------------------------------------------------------------------------------------------
    // 次画面への引き継ぎデータ定義
    // （次画面のセッションストレージに保存される）
    // datasetid  : datasetのidを指定する
    // dataname   : datasetの項目名を指定する
    // validation : required(必須)もしくはnonrequired(省略可能)を指定する
    // titlename  : エラーメッセージのタイトルを指定する
    // -----------------------------------------------------------------------------------------------
    , nextStorageData: [
    ]
    // -----------------------------------------------------------------------------------------------
    // 前画面からの引き継ぎデータ定義
    // datasetid  : datasetのidを指定する
    // dataname   : datasetの項目名を指定する
    // classname  : HTMLのクラス名を指定する
    // typename   : datasetもしくはHTMLのTYPEを指定する
    // -----------------------------------------------------------------------------------------------
    , beforeStorageData: [
      {
        datasetid: "header"
        , dataname: ["受注番号"]
        , classname: ["受注番号"]
        , typename: ["dataset"]
      }
    ]
    // -----------------------------------------------------------------------------------------------
    // 選択画面への引き渡しデータ定義
    // requestname : 選択画面名を指定する
    // datasetid   : datasetのidを指定する
    // dataname    : datasetの項目名を指定する
    // value       : 空白（項目名の値がセットされ選択画面へ渡される）
    // ----- svelte用項目 -----
    // dialogid    : 画面に挿入する選択ダイアログのDOM要素idを指定する
    // dialogstyle : 選択ダイアログのstyle情報を指定する
    // -----------------------------------------------------------------------------------------------
    // C-044: 商品選択ダイアログ（iframe分離方式）
    // dataname は空配列とする。フレームワークの引き渡しは常にvalue[0]（先頭行）を読むため
    // 行単位の値は渡せず、渡す意味のある値が無い（呼び出し元・ダイアログ側とも maxSize>0 で守られている）
    , selectStorageRequestData: [
      {
        requestname: "ProductSelectionDialog"
        , datasetid: "detail"
        , dataname: []
        , value: []
        , dialogid: "ProductSelectionDialog"
        , dialogstyle: "width:700px; position:fixed; inset:0; margin: auto; max-height: 80vh;"
        , dialogtype: "iframe"
      }
      // Issue #29: 顧客選択ダイアログ（新規登録時の受注ヘッダ）
      , {
        requestname: "CustomerSelectionDialog"
        , datasetid: "header"
        , dataname: []
        , value: []
        , dialogid: "CustomerSelectionDialog"
        // Issue #130: 電話番号・住所の列を収めるため 900px
        , dialogstyle: "width:900px; position:fixed; inset:0; margin: auto; max-height: 80vh;"
        , dialogtype: "iframe"
      }
    ]
    // -----------------------------------------------------------------------------------------------
    // 選択画面からの引き渡しデータ定義
    // responsename  : 自画面名を指定する
    // datasetid     : datasetのidを指定する
    // dataname      : datasetの項目名を指定する
    // value         : 空白（選択画面からの引き渡しデータの値がセットされる）
    // afterfunction : 後処理関数を指定する（同時に、pubsubOtherEventにも設定する）
    // cancelfunction : キャンセル時の後処理関数名を指定する（pubsubOtherEventへの登録も必要）
    // -----------------------------------------------------------------------------------------------
    // C-044: 選択された商品を明細のクリック行へ転記する
    // dataname はダイアログ側 sessionStorageDetailKey の項目名と一致させること（項目名でsessionStorageから読み出される）
    , selectStorageResponseData: [
      {
        responsename: "OrderDetailListMainte"
        , datasetid: "detail"
        , dataname: ["商品ＩＤ", "商品名称", "受注単価"]
        , value: []
        , afterfunction: "on商品選択後"
        , cancelfunction: ""
      }
      // Issue #29: 顧客選択ダイアログの選択結果。ダイアログが返せる項目名は「検索顧客ＩＤ／検索顧客名称」
      // のため、受け口の項目へ受け取り、on顧客選択後で受注ヘッダの顧客ＩＤ・顧客名称へ転記する
      , {
        responsename: "OrderDetailListMainte"
        , datasetid: "header"
        , dataname: ["検索顧客ＩＤ", "検索顧客名称"]
        , value: []
        , afterfunction: "on顧客選択後"
        , cancelfunction: ""
      }
    ]
    // -----------------------------------------------------------------------------------------------
    // セレクトボックス定義
    // selectorid  : HTMLのIDを指定する
    // selectorname: HTMLのnameを指定する（テーブル内で使用する時に定義する）
    // init        :
    // initvalue   : 初期値（０）
    // inithtml    : 初期表示（～選択）
    // datasetid   : datasetのID名を指定する
    // valuename   : datasetに定義されているキー値の項目名
    // htmlname    : datasetに定義されている表示用データの項目名
    // change      :
    // datasetid   : datasetのID名を指定する
    // valuename   : 選択したキー値を格納するdatasetの項目名
    // htmlname    : 選択した表示値を格納するdatasetの項目名
    // -----------------------------------------------------------------------------------------------
    , selectbox: [
      {
        selectorid: "受注ステータス"
        , selectorname: ""
        , init: { initvalue: "", inithtml: "", datasetid: "", valuename: "list_受注ステータスコード", htmlname: "list_受注ステータス名称" }
        , change: { datasetid: "header", valuename: "受注ステータス", htmlname: "" }
      }
    ]
    // -----------------------------------------------------------------------------------------------
    // 明細行削除チェックボックス定義
    // selectorid  : HTMLのIDを指定する
    // selectorname: HTMLのnameを指定する（テーブル内で使用する時に定義する）
    // datasetid   : チェックボックスの値が設定されるdatasetのＩＤ名を指定する
    // datasetname : チェックボックスの値が設定されるdatasetの項目名を指定する
    // value       :
    // on          : チェックされた時に取る値を指定する
    // off         : チェックが外された時に取る値を指定する
    // -----------------------------------------------------------------------------------------------
    , checkboxDetail: [
      {
        selectorid: "", selectorname: "削除", datasetid: "detail", datasetname: "削除"
        , value: { on: "9", off: "0" }
      }
    ]
  });
  App.AppSpec = AppSpec;
}(jQuery, Halu));
