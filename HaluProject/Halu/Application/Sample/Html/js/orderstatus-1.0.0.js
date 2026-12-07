/***********************************************
 * Framework Name  :  Halu
 * (c) 2025 TILLS & Co.
***********************************************/
(function ($, $H) {
  /**
   * 受注ステータスの固定選択肢（Issue #30）
   *
   * 受注ステータスはマスタを持たず、画面側の固定選択肢で持つ（要件定義書 REQ-015）。
   * セレクトボックスの選択肢（OrderList の検索条件・OrderDetailListMainte のヘッダ）と、
   * OrderList の一覧の表示名称への変換は、いずれも本ファイルの対応表を使う。
   * サーバー側（SQL）はコード値（'1'・'2'・'9'）をそのまま扱い、名称の対応表を持たない。
   *
   * @namespace OrderStatus
   */
  let OrderStatus = {
    /** 受注ステータスの対応表（コード値と表示名称） */
    list: [
      { code: "1", name: "受注" },
      { code: "2", name: "完了" },
      { code: "9", name: "キャンセル" }
    ],

    /**
     * コード値から表示名称を返す（該当なしは空文字）
     * @param {string} code - 受注ステータスのコード値
     * @returns {string} 表示名称
     */
    getName: function (code) {
      for (let i = 0; i < this.list.length; i++) {
        if (this.list[i].code == code) {
          return this.list[i].name;
        }
      }
      return "";
    },

    /**
     * セレクトボックス表示（view.onShowSelectBox）に渡す選択肢レコードを返す
     * （appspec.selectbox の init.valuename／htmlname に合わせた項目名）
     * @returns {object} 選択肢レコード
     */
    getSelectRecord: function () {
      let codes = [];
      let names = [];
      for (let i = 0; i < this.list.length; i++) {
        codes.push(this.list[i].code);
        names.push(this.list[i].name);
      }
      return {
        "list_受注ステータスコード": { value: codes },
        "list_受注ステータス名称": { value: names }
      };
    }
  };

  $H.Application.OrderStatus = OrderStatus;
}(jQuery, Halu));
