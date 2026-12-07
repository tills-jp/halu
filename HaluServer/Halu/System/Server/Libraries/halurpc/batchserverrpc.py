# coding: utf-8

import json
import msgpackrpc

from logger.halulogger                     import HaluLogger
from halumain.haluconf                     import HaluConf
from halurpc.batchserverconnect            import check_batchserver_connection
from batchservermodel.batchservermainmodel import BatchServerMainModel


class BatchServer():
    """
    起動元：halumain/batchserver.pyから起動される常駐型のバッチサーバ

    呼び出し元：BatchClient
    仮引数：sqldict
    戻り値：result（OK・ERROR）

    sqldictのid=batchkey , batchparam にバッチキー情報とバッチパラメータ情報が設定されている

    """
    
    def __init__(self):
        self.blog     = HaluLogger('batch/batchserver')  # ログファイル名を設定
        self.blogname = 'batch/batchserver'
        self.blog.debug(self.blogname, 'BatchServer init start')

        bmlog                      = HaluLogger('batch/batchservermodel')
        bmlogname                  = 'batch/batchservermodel'
        
        bdlog                      = HaluLogger('batch/batchserverdatabase')
        bdlogname                  = 'batch/batchserverdatabase'
        
        self.batchserver_mainmodel = BatchServerMainModel(bmlog, bmlogname, bdlog, bdlogname)


        self.blog.debug(self.blogname, 'BatchServer init end\n')


    def call(self, sqldict):
        try:
            self.blog.debug(self.blogname, f'BatchServer call start sqldict   : {sqldict}')

            # メインモデルをコールする
            #result = self.batchserver_mainmodel.call(sqldict)
            self.batchserver_mainmodel.call(sqldict)

            #return result

        except Exception as e:
            self.blog.error(self.blogname, f'BatchServer abnormal message : {e}')

        finally:
            self.blog.debug(self.blogname, f'BatchServer end\n')


class BatchClient():
    """
    バッチ用モデル内でインスタンスされる

    呼び出し先：BatchServer
    実引数：sqldict
    戻り値：result（OK）
            バッチサーバーに接続できないときは ConnectionError を送出する（2026-11-10 Issue #92）
    """

    def __init__(self):
        hconf          = HaluConf()
        self.ipaddress = hconf.batchserver_address
        self.port      = hconf.batchserver_port


    def call(self, sqldict):
        # 2026-11-10 Issue #92 notify は接続に失敗しても例外にならず、バッチサーバー停止中でも "OK" を返していたため、通知の前に接続を確認する
        if not check_batchserver_connection(self.ipaddress, self.port):
            raise ConnectionError(f'バッチサーバーに接続できません : {self.ipaddress}:{self.port}')

        client       = msgpackrpc.Client(msgpackrpc.Address(self.ipaddress, self.port), unpack_encoding='utf-8')

        # RPC サーバへリクエストデータを送信（レスポンスデータ 不要）
        client.notify('call', sqldict)
        return "OK"
