# coding: utf-8

import json
import subprocess

from halumain.haluconf import HaluConf
from halurpc.batchserverconnect import check_batchserver_connection

class BatchExecute():
    """
    バッチ起動用ファイルをPythonから起動する。

    呼び出し元は次の2箇所（2026-11-10 Issue #73 現在の呼び出し元に合わせて記載を是正）
    - controller/maincontroller.py : sql.json に id='batchStartup' があるとき call() を実行する（画面からのバッチ起動）
    - batchservermodel/batchservermodel.py : バッチ終了処理で NEXT処理があるとき call_next() を実行する（連鎖起動）

    Parameters
    ----------
    clog : HaluLogger
        呼び出し元のロガーを受け取る（コントローラ用に限らない。バッチサーバからは batch/batchservermodel のロガーが渡る）
    clogname : str
        呼び出し元のログ名（clog に対応するログ名）
    """
    def __init__(self, clog, clogname):
        try:
            self.clog     = clog
            self.clogname = clogname
            self.clog.debug(self.clogname, 'BatchExecute init start')


        except Exception as e:
            self.clog.error(self.clogname, f'BatchExecute init exception message : {e}')

        finally:
            self.clog.debug(self.clogname, 'BatchExecute init end')




    def call(self, sql_info, sqldict):
        """
        MainController が sql.json に id='batchStartup' を見つけると
        BatchExecuteがインスタンスされ実行される

        Parameters
        ----------
        sql_info : dict バッチ処理名/バッチロードパス名の項目が設定されている
        sqldict  : dict sql.json（id="batchParam"にはバッチ用パラメータ項目が設定されている）

        Returns
        -------
        sqldict : dict バッチ起動結果（バッチが正常に起動されたかどうかの結果）
            バッチサーバーに接続できないときは起動せず status=ERROR を返す（2026-11-10 Issue #92）
            バッチサーバーを使わない起動（分割単位の再処理）も同じ扱いで、停止中は画面から起動できない
        """
        try:
            self.clog.debug(self.clogname, 'BatchExecute: call start')


            # バッチ起動用ロードパスを設定する
            conf        = HaluConf()
            w_batchname = sql_info["input"]["record"]["バッチ処理名"]["value"][0]
            w_passname  = conf.apppath + '/' + sql_info["input"]["record"]["バッチロードパス名"]["value"][0]

            # 2026-11-10 Issue #92 バッチサーバー停止中でも「バッチ処理を起動しました。」と成功表示されていたため、起動前に接続を確認する
            if not check_batchserver_connection():
                self.clog.error(self.clogname, f'BatchExecute バッチサーバーに接続できないため起動しない : {w_batchname}')
                sqldict['message']['status'] = 'ERROR'
                sqldict['message']['msg']    = 'バッチサーバーに接続できないため、バッチ処理を起動できませんでした。'
                return sqldict

            # バッチ用パラメータがある時、アーギュメントとして設定する
            arg_str = ""
            for param_info in sqldict['sqls']:
                if param_info['id'] == 'batchParam':
                    for key, value in param_info["input"]["record"].items():
                        # 2026-11-10 Issue #91 数値列（バッチ管理ＩＤ・分割数など）が int で渡ると文字列連結で TypeError になるため文字列化する
                        arg_str = arg_str + key + ":" + str(value["value"][0]) + " "
                    break
            
            # バッチ起動コマンドを設定する
            if arg_str == "":
                w_command  = "python " +  w_passname
            else:
                w_command  = "python " +  w_passname + ' ' + arg_str

            # バッチ起動
            self.clog.debug(self.clogname, f'BatchExecute バッチ処理名      : {w_batchname}')
            self.clog.debug(self.clogname, f'BatchExecute バッチロードパス名 : {w_passname}')
            self.clog.debug(self.clogname, f'BatchExecute バッチパラメータ   : {arg_str}')
            subprocess.Popen(w_command, shell=True)

            # sql.jsonのリターン値を設定する
            sqldict['message']['status'] = 'OK'
            sqldict['message']['msg']    = 'バッチ処理を起動しました。'
            return sqldict

        except Exception as e:
            self.clog.error(self.clogname, f'BatchExecute call exception message : {e}')
            sqldict['message']['status'] = 'ERROR'
            # 2026-11-10 Issue #91 例外オブジェクトのままでは msgpack 化できず RPC 応答で HTTP 500 になるため文字列にする
            sqldict['message']['msg'] = str(e)
            return sqldict

        finally:
            self.clog.debug(self.clogname, 'BatchExecute: call end')


    def call_next(self, next_info):
        """
        メイン処理（batchservermodel/batchservermodel.py の終了処理から呼び出される）
        最初のバッチが終了したとき、次に実行するバッチが指定されているかを判定し、
        次のバッチが指定されている時、呼び出される。

        Parameters
        ----------
        next_info : dict 次のバッチ処理名とロードパス名が設定されている
            ＮＥＸＴロードパス名は call() のバッチロードパス名と同じく、アプリケーションディレクトリからの相対パスで
            バッチ起動用ファイル（～.py）を指定する（例: Sample/Server/BatchLoad/BatchOrderUploadStart.py）
            起動時にアーギュメントは渡さない

        Returns
        -------
        result : str
            "OK"（起動した） / "ERROR"（ロードパス名が未設定、または起動時に例外）
        """
        try:
            self.clog.debug(self.clogname, 'BatchExecute: call_next start')

            # バッチ起動処理
            conf        = HaluConf()
            w_batchname = next_info["ＮＥＸＴ処理名"]

            # 2026-11-10 Issue #73 ロードパス名が未設定（空文字・NULL）のときは起動できないためエラーで返す
            w_loadpath  = next_info.get("ＮＥＸＴロードパス名")
            if not w_loadpath:
                self.clog.error(self.clogname, f'BatchExecute call_next ＮＥＸＴロードパス名が未設定のため起動しない : {w_batchname}')
                return "ERROR"

            # 2026-11-10 Issue #73 区切りなしで連結していたため call() と同じ相対パスを指定すると存在しないパスになっていた。区切りを補う（先頭の / は有無を問わない）
            w_passname  = conf.apppath + '/' + w_loadpath.lstrip('/')

            self.clog.debug(self.clogname, f'NEXT バッチ処理名 : {w_batchname}')
            self.clog.debug(self.clogname, f'NEXT バッチロードパス名 : {w_passname}')

            w_command  = "python " +  w_passname
            subprocess.Popen(w_command, shell=True)

            return "OK"

        except Exception as e:
            self.clog.error(self.clogname, f'BatchExecute call_next exception message : {e}')
            return "ERROR"

        finally:
            self.clog.debug(self.clogname, 'BatchExecute: call end')
