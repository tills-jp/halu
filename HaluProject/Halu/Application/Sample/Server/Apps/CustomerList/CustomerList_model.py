# coding: UTF-8
# ***********************************************
# * Framework Name  :  Halu
# * (c) 2025 TILLS & Co.
# ***********************************************

from commons.jsonchunk import getjsonchunkbyid
from PaginationModel import Pagination_model
from commons.sqlescape import escapeSqlLiteral


# 検索条件「連絡先未登録の顧客のみ表示」がオンのときに足す条件。
# 郵便番号・住所・電話番号（画面で入力必須の3項目）のいずれかが NULL または空文字の顧客に絞る。
# 項目の拡充（C-040）より前に登録された顧客は、3項目とも NULL のため該当する。
UNREGISTERED_CONTACT_CONDITION = (
    " AND (COALESCE(郵便番号, '') = ''"
    " OR COALESCE(住所, '') = ''"
    " OR COALESCE(電話番号, '') = '')"
)


class CustomerList_model():
    """
    sql.json から呼び出し("prog": "yes"の場合)

    Attributes
    ----------
    mvclog : obj
        ログ出力用オブジェクト
    mvclogname : str
        ログの出力ファイル名
    database : obj
        DB接続用オブジェクト
    sqldict : dict
        画面からのリクエストデータ(sql.json)
    requestdict : dict
        画面からのリクエストデータ(tran.json)
    """
    def __init__(self, mvclog, mvclogname, database, sqldict, requestdict):
        try:
            self.mvclog = mvclog
            self.mvclogname = mvclogname
            self.mvclog.debug(self.mvclogname, 'CustomerList_model init start')

            self.database = database
            self.sqldict = sqldict
            self.requestdict = requestdict

        except Exception as e:
            self.mvclog.error(self.mvclogname, f'CustomerList_model init exception message : {e}')

        finally:
            self.mvclog.debug(self.mvclogname, 'CustomerList_model init end')

    def getOffsetLineOfCustomerList(self, idName1, idName2):
        """
        カレントページ数とページ当りの行数を使って、オフセット行数を計算する

        Parameters
        ----------
        idName1 : str
            対象とするデータセットID(リクエストデータ)
        idName2 : str
            対象とするデータセットID(SQLデータ)

        Returns
        -------
        result : str
            'OK' 固定
        """
        self.mvclog.debug(self.mvclogname, 'CustomerList_model getOffsetLine start')

        tempObj = Pagination_model(self.requestdict, self.sqldict, self.mvclog, self.mvclogname)
        status = tempObj.getOffsetLine(idName1, idName2)

        self.mvclog.debug(self.mvclogname, 'CustomerList_model getOffsetLine end')
        return status

    def setSql_CustomerList(self, idname1, idname2, genesql_freesql):
        """
        リクエストデータからSQL文の検索条件を作成し、SQL文字列を編集する
        (where 句の'&&'を置換)

        検索条件:
        - 検索顧客名称・検索電話番号・検索住所・検索担当者名: 部分一致（common.md 2.3.1。
          住所・担当者名は Issue #31 の受入確認で追加）
        - 検索連絡先未登録: "1"（チェックボックスがオン）のときだけ、郵便番号・住所・電話番号の
          いずれかが未登録（NULL または空文字）の顧客に絞る。"0"・空はすべてを対象にする

        Parameters
        ----------
        idname1 : str
            処理対象のリクエストデータセットID(tran.json > request)
        idname2 : str
            処理対象のSQLデータセットID(sql.json > sqls)
        genesql_freesql : str
            'genesql' 固定（sql.json）。本画面のSQLは全て genesql のため freesql は非対応

        Returns
        -------
        status : str
            'OK' / 'ERROR'（genesql 以外を指定された場合）
        """
        self.mvclog.debug(self.mvclogname, 'setSql_CustomerList start')

        if genesql_freesql != 'genesql':
            self.mvclog.error(self.mvclogname,
                              f'setSql_CustomerList: 未対応の指定です genesql_freesql={genesql_freesql}')
            return 'ERROR'

        requestdict = getjsonchunkbyid(self.requestdict, 'records', idname1, 'record')
        sqlInfo = getjsonchunkbyid(self.sqldict, 'sqls', idname2)
        rep = ''

        # 文字列リテラルへ埋め込むため、値は必ず escapeSqlLiteral を通す（commons/sqlescape.py の説明を参照）
        w_検索顧客名称 = escapeSqlLiteral(requestdict['検索顧客名称']['value'][0])
        w_検索電話番号 = escapeSqlLiteral(requestdict['検索電話番号']['value'][0])
        w_検索住所 = escapeSqlLiteral(requestdict['検索住所']['value'][0])
        w_検索担当者名 = escapeSqlLiteral(requestdict['検索担当者名']['value'][0])
        # チェックボックスの値は "1"／"0"（appspec の checkboxDetail）。リテラルへは埋め込まず比較にだけ使う
        w_検索連絡先未登録 = requestdict['検索連絡先未登録']['value'][0]

        if w_検索顧客名称 != '':
            rep = rep + f" AND 顧客名称 LIKE '%%{w_検索顧客名称}%%'"

        if w_検索電話番号 != '':
            rep = rep + f" AND 電話番号 LIKE '%%{w_検索電話番号}%%'"

        if w_検索住所 != '':
            rep = rep + f" AND 住所 LIKE '%%{w_検索住所}%%'"

        if w_検索担当者名 != '':
            rep = rep + f" AND 担当者名 LIKE '%%{w_検索担当者名}%%'"

        if w_検索連絡先未登録 == '1':
            rep = rep + UNREGISTERED_CONTACT_CONDITION

        # 検索条件の置き換え && を検索条件に置き換える
        sqlInforep = sqlInfo['sql']['genesql']['where'].replace('&&', rep)
        sqlInfo['sql']['genesql']['where'] = sqlInforep

        self.mvclog.debug(self.mvclogname, 'setSql_CustomerList end')
        return 'OK'
