# coding: utf-8

import traceback

from commons.jsoncache import JsonCache
from commons.appcache  import AppCache
from view.view         import View


# 2026-11-18 Issue #40 ビュー処理が例外で終わったときに呼び出し元へ返すエラー応答
VIEW_ERROR_MSG = 'サーバー処理に失敗しました。サーバーログを確認してください。'


def makeViewErrorResponse():
    """
    ビュー処理の例外時に返すレスポンスデータ（status=ERROR）。

    tran.json が読めない等でレスポンスデータ自体を作れなかったときも、None ではなくこの辞書を返す。
    クライアントはこの message.msg をサーバエラーダイアログに表示する。
    """
    return {'message': {'status': 'ERROR', 'msg': VIEW_ERROR_MSG}}


class MainView():
    """
    AppServer から呼び出される。
    コントローラから渡されたリクエストデータと
    SQLデータを使ってViewをインスタンスし、
    レスポンスデータを取得する。

    Attributes
    ----------
    log : MvcLogger
    json_cache : JsonCache
    app_cache : AppCache
    """
    def __init__(self, vlog, vlogname):
        try:
            self.vlog     = vlog
            self.vlogname = vlogname
            self.vlog.debug(self.vlogname, 'MainView init start')

            # 利用する外部クラスをインスタンス
            self.json_cache = JsonCache(self.vlog, self.vlogname, 'tran.json')
            self.app_cache  = AppCache(self.vlog, self.vlogname, 'view.py')

        except Exception as e:
            self.vlog.error(self.vlogname, f'MainView init exception message : {e}')

        finally:
            self.vlog.debug(self.vlogname, 'MainView init end\n')


    def call(self, requestdict, sqldict):
        """
        メイン処理（コントローラから呼び出される）

        Parameters
        ----------
        requestdict ： dict
            リクエストデータ
        sqldict ： dict
            SQLデータ

        Returns
        -------
        responsedict ： dict
            レスポンスデータ -> view.call の戻り値
        """
        try:
            self.vlog.debug(self.vlogname, f'MainView: call start requestdict : {requestdict}')
            self.vlog.debug(self.vlogname, f'MainView:            sqldict     : {sqldict}')

            # ビューをインスタンスし、callを実行、レスポンスデータを取得する
            view = View(self.vlog, self.vlogname, requestdict, sqldict)
            responsedict = view.call(self.json_cache, self.app_cache)

            # レスポンスデータをコントローラへリターン
            self.vlog.debug(self.vlogname, f'MainView: ビューが処理した responsedict : {responsedict}')
            return responsedict

        except Exception as e:
            self.vlog.error(self.vlogname, f'MainView call exception message : {e}')
            # 2026-11-18 Issue #40 例外時に None を返していたため、status=ERROR の応答を返す（真因は traceback で残す）
            self.vlog.error(self.vlogname, f'MainView call exception traceback : {traceback.format_exc()}')
            return makeViewErrorResponse()

        finally:
            self.vlog.debug(self.vlogname, 'MainView: call end\n')
