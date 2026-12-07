# coding: utf-8

import socket

from halumain.haluconf import HaluConf

# バッチサーバーへの接続確認で待つ秒数
CONNECT_TIMEOUT = 5


def check_batchserver_connection(address=None, port=None, timeout=CONNECT_TIMEOUT):
    """
    バッチサーバーの待ち受けポートへ接続できるかを確認する（2026-11-10 Issue #92）

    バッチ起動の通知（msgpack-RPC の notify）は接続に失敗しても例外にならないため、
    呼び出し側は「バッチサーバーが停止している」ことを検知できない。
    通知する前（BatchClient）と、画面からバッチを起動する前（BatchExecute）に本関数で確認する。

    接続できるかだけを見る。バッチサーバーが別のバッチを実行中でも接続は成立するため True を返す
    （通知は実行中のバッチが終わってから処理される）。

    halurpc/batchserverrpc.py に置くと batchstartup/batchexecute.py からの import が循環するため、
    独立したモジュールにしている。

    Parameters
    ----------
    address : str
        バッチサーバーのアドレス（省略時は haluconf の batchserver_address）
    port : int
        バッチサーバーのポート（省略時は haluconf の batchserver_port）
    timeout : int
        接続を待つ秒数

    Returns
    -------
    result : bool
        True（接続できる） / False（接続できない）
    """
    if address is None or port is None:
        hconf = HaluConf()
        if address is None:
            address = hconf.batchserver_address
        if port is None:
            port = hconf.batchserver_port

    try:
        with socket.create_connection((address, port), timeout=timeout):
            return True
    except OSError:
        return False
