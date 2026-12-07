-- ***********************************************
-- * Sample の DDL（v2.1.0）
-- * 作成日: 2026-11-26（Issue #113）
-- * 作り方: 公開用バックアップ（バックアップ/sample.backup）を作った作業用 DB から
-- *   pg_dump --schema-only --no-owner --no-privileges で書き出し、テーブルごとに並べ替えた
-- *   （文はそのまま。外部キーは最後にまとめた。CHECK 制約2本だけは、pg_dump の出力を当て直すと
-- *   式の形が変わるため、元の DDL と同じ IN の書き方に戻した）。
-- * ER 図: 同じフォルダの Sample_ER図.a5er（ER 図では証跡項目を割愛している）
-- * 使い方: 空の DB に psql -v ON_ERROR_STOP=1 -f 本ファイル で当てる。
-- *   テーブル・シーケンスは実行したロールの所有になる。
-- *   既存の DB は、公開用バックアップを入れ直して最新にする（差分の DDL は持たない）。
-- * 初期データは含まない（公開用バックアップに入っている）。
-- ***********************************************

SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;

-- -----------------------------------------------
-- テーマ
-- -----------------------------------------------
CREATE TABLE public."テーマ" (
    "テーマコード" character varying NOT NULL,
    "テーマ名称" character varying NOT NULL,
    "使用中フラグ" integer,
    "登録ユーザ" character varying,
    "登録日時" timestamp(6) without time zone,
    "更新ユーザ" character varying,
    "更新日時" timestamp(6) without time zone,
    "削除フラグ" character varying
);

COMMENT ON TABLE public."テーマ" IS 'テーマ';
COMMENT ON COLUMN public."テーマ"."テーマコード" IS 'テーマコード';
COMMENT ON COLUMN public."テーマ"."テーマ名称" IS 'テーマ名称';
COMMENT ON COLUMN public."テーマ"."使用中フラグ" IS '使用中フラグ';
COMMENT ON COLUMN public."テーマ"."登録ユーザ" IS '登録ユーザ';
COMMENT ON COLUMN public."テーマ"."登録日時" IS '登録日時';
COMMENT ON COLUMN public."テーマ"."更新ユーザ" IS '更新ユーザ';
COMMENT ON COLUMN public."テーマ"."更新日時" IS '更新日時';
COMMENT ON COLUMN public."テーマ"."削除フラグ" IS '削除フラグ';
ALTER TABLE ONLY public."テーマ"
    ADD CONSTRAINT "テーマ_pkey" PRIMARY KEY ("テーマコード");

-- -----------------------------------------------
-- ユーザ
-- -----------------------------------------------
CREATE SEQUENCE public."ユーザ_ユーザＩＤ_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

CREATE TABLE public."ユーザ" (
    "ユーザＩＤ" integer DEFAULT nextval('public."ユーザ_ユーザＩＤ_seq"'::regclass) NOT NULL,
    "ユーザコード" character varying NOT NULL,
    "ユーザ名" character varying NOT NULL,
    "メールアドレス" character varying,
    "パスワード" character varying NOT NULL,
    "メニュー名" character varying,
    "テーマコード" character varying,
    "備考" character varying,
    "登録日時" timestamp(6) without time zone,
    "登録ユーザ" character varying,
    "登録画面" character varying,
    "更新日時" timestamp(6) without time zone,
    "更新ユーザ" character varying,
    "更新画面" character varying,
    "削除フラグ" "char" DEFAULT '0'::"char"
);

COMMENT ON TABLE public."ユーザ" IS 'ユーザ';
COMMENT ON COLUMN public."ユーザ"."ユーザＩＤ" IS 'ユーザＩＤ';
COMMENT ON COLUMN public."ユーザ"."ユーザコード" IS 'ユーザコード';
COMMENT ON COLUMN public."ユーザ"."ユーザ名" IS 'ユーザ名';
COMMENT ON COLUMN public."ユーザ"."メールアドレス" IS 'メールアドレス';
COMMENT ON COLUMN public."ユーザ"."パスワード" IS 'パスワード';
COMMENT ON COLUMN public."ユーザ"."メニュー名" IS 'メニュー名';
COMMENT ON COLUMN public."ユーザ"."テーマコード" IS 'テーマコード';
COMMENT ON COLUMN public."ユーザ"."備考" IS '備考';
COMMENT ON COLUMN public."ユーザ"."登録日時" IS '登録日時';
COMMENT ON COLUMN public."ユーザ"."登録ユーザ" IS '登録ユーザ';
COMMENT ON COLUMN public."ユーザ"."登録画面" IS '登録画面';
COMMENT ON COLUMN public."ユーザ"."更新日時" IS '更新日時';
COMMENT ON COLUMN public."ユーザ"."更新ユーザ" IS '更新ユーザ';
COMMENT ON COLUMN public."ユーザ"."更新画面" IS '更新画面';
COMMENT ON COLUMN public."ユーザ"."削除フラグ" IS '削除フラグ';
ALTER TABLE ONLY public."ユーザ"
    ADD CONSTRAINT "ユーザ_PKC" PRIMARY KEY ("ユーザＩＤ");

-- -----------------------------------------------
-- ログ情報
-- -----------------------------------------------
CREATE TABLE public."ログ情報" (
    "ユーザＩＤ" integer NOT NULL,
    "アクセス日時" timestamp(6) without time zone NOT NULL,
    "画面名" character varying,
    remoteaddr character varying,
    remotehost character varying,
    host character varying,
    hostname character varying,
    port character varying,
    request character varying,
    code character varying,
    browser character varying,
    version character varying,
    lang character varying,
    platform character varying,
    useragent character varying,
    referer character varying,
    domain character varying,
    screen_w character varying,
    screen_h character varying,
    screen_col character varying
);

COMMENT ON TABLE public."ログ情報" IS 'ログ情報';
COMMENT ON COLUMN public."ログ情報"."ユーザＩＤ" IS 'ユーザＩＤ';
COMMENT ON COLUMN public."ログ情報"."アクセス日時" IS 'アクセス日時';
COMMENT ON COLUMN public."ログ情報"."画面名" IS '画面名';
COMMENT ON COLUMN public."ログ情報".remoteaddr IS 'remoteaddr';
COMMENT ON COLUMN public."ログ情報".remotehost IS 'remotehost';
COMMENT ON COLUMN public."ログ情報".host IS 'host';
COMMENT ON COLUMN public."ログ情報".hostname IS 'hostname';
COMMENT ON COLUMN public."ログ情報".port IS 'port';
COMMENT ON COLUMN public."ログ情報".request IS 'request';
COMMENT ON COLUMN public."ログ情報".code IS 'code';
COMMENT ON COLUMN public."ログ情報".browser IS 'browser';
COMMENT ON COLUMN public."ログ情報".version IS 'version';
COMMENT ON COLUMN public."ログ情報".lang IS 'lang';
COMMENT ON COLUMN public."ログ情報".platform IS 'platform';
COMMENT ON COLUMN public."ログ情報".useragent IS 'useragent';
COMMENT ON COLUMN public."ログ情報".referer IS 'referer';
COMMENT ON COLUMN public."ログ情報".domain IS 'domain';
COMMENT ON COLUMN public."ログ情報".screen_w IS 'screen_w';
COMMENT ON COLUMN public."ログ情報".screen_h IS 'screen_h';
COMMENT ON COLUMN public."ログ情報".screen_col IS 'screen_col';
ALTER TABLE ONLY public."ログ情報"
    ADD CONSTRAINT "ログ情報_pkey" PRIMARY KEY ("ユーザＩＤ", "アクセス日時");

-- -----------------------------------------------
-- 顧客
-- -----------------------------------------------
CREATE SEQUENCE public."顧客_顧客ＩＤ_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

CREATE TABLE public."顧客" (
    "顧客ＩＤ" integer NOT NULL,
    "顧客名称" character varying(100) NOT NULL,
    "郵便番号" character varying(8),
    "住所" character varying(200),
    "電話番号" character varying(20),
    "ＦＡＸ番号" character varying(20),
    "部署名" character varying(50),
    "担当者名" character varying(50),
    "メールアドレス" character varying(254),
    "納品先同一フラグ" character varying(1) DEFAULT '1'::character varying NOT NULL,
    "納品先名称" character varying(100),
    "納品先郵便番号" character varying(8),
    "納品先住所" character varying(200),
    "納品先電話番号" character varying(20),
    "納品先部署名" character varying(50),
    "納品先担当者名" character varying(50),
    "備考" character varying,
    "登録日時" timestamp(6) without time zone,
    "登録ユーザ" character varying,
    "登録画面" character varying,
    "更新日時" timestamp(6) without time zone,
    "更新ユーザ" character varying,
    "更新画面" character varying,
    "削除フラグ" character varying(1) DEFAULT '0'::character varying,
    CONSTRAINT "顧客_納品先同一フラグ_CK" CHECK ("納品先同一フラグ" IN ('0', '1'))
);

COMMENT ON TABLE public."顧客" IS '顧客';
COMMENT ON COLUMN public."顧客"."顧客ＩＤ" IS '顧客ＩＤ';
COMMENT ON COLUMN public."顧客"."顧客名称" IS '顧客名称';
COMMENT ON COLUMN public."顧客"."郵便番号" IS '郵便番号';
COMMENT ON COLUMN public."顧客"."住所" IS '住所';
COMMENT ON COLUMN public."顧客"."電話番号" IS '電話番号';
COMMENT ON COLUMN public."顧客"."ＦＡＸ番号" IS 'ＦＡＸ番号';
COMMENT ON COLUMN public."顧客"."部署名" IS '部署名';
COMMENT ON COLUMN public."顧客"."担当者名" IS '担当者名';
COMMENT ON COLUMN public."顧客"."メールアドレス" IS 'メールアドレス';
COMMENT ON COLUMN public."顧客"."納品先同一フラグ" IS '納品先同一フラグ';
COMMENT ON COLUMN public."顧客"."納品先名称" IS '納品先名称';
COMMENT ON COLUMN public."顧客"."納品先郵便番号" IS '納品先郵便番号';
COMMENT ON COLUMN public."顧客"."納品先住所" IS '納品先住所';
COMMENT ON COLUMN public."顧客"."納品先電話番号" IS '納品先電話番号';
COMMENT ON COLUMN public."顧客"."納品先部署名" IS '納品先部署名';
COMMENT ON COLUMN public."顧客"."納品先担当者名" IS '納品先担当者名';
COMMENT ON COLUMN public."顧客"."備考" IS '備考';
COMMENT ON COLUMN public."顧客"."登録日時" IS '登録日時';
COMMENT ON COLUMN public."顧客"."登録ユーザ" IS '登録ユーザ';
COMMENT ON COLUMN public."顧客"."登録画面" IS '登録画面';
COMMENT ON COLUMN public."顧客"."更新日時" IS '更新日時';
COMMENT ON COLUMN public."顧客"."更新ユーザ" IS '更新ユーザ';
COMMENT ON COLUMN public."顧客"."更新画面" IS '更新画面';
COMMENT ON COLUMN public."顧客"."削除フラグ" IS '削除フラグ';
ALTER SEQUENCE public."顧客_顧客ＩＤ_seq" OWNED BY public."顧客"."顧客ＩＤ";

ALTER TABLE ONLY public."顧客" ALTER COLUMN "顧客ＩＤ" SET DEFAULT nextval('public."顧客_顧客ＩＤ_seq"'::regclass);

ALTER TABLE ONLY public."顧客"
    ADD CONSTRAINT "顧客_PKC" PRIMARY KEY ("顧客ＩＤ");

-- -----------------------------------------------
-- 商品
-- -----------------------------------------------
CREATE SEQUENCE public."商品_商品ＩＤ_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

CREATE TABLE public."商品" (
    "商品ＩＤ" integer NOT NULL,
    "商品名称" character varying(100) NOT NULL,
    "標準単価" integer NOT NULL,
    "備考" character varying,
    "登録日時" timestamp(6) without time zone,
    "登録ユーザ" character varying,
    "登録画面" character varying,
    "更新日時" timestamp(6) without time zone,
    "更新ユーザ" character varying,
    "更新画面" character varying,
    "削除フラグ" character varying(1) DEFAULT '0'::character varying,
    "商品コード" character varying(20) NOT NULL
);

COMMENT ON TABLE public."商品" IS '商品';
COMMENT ON COLUMN public."商品"."商品ＩＤ" IS '商品ＩＤ';
COMMENT ON COLUMN public."商品"."商品名称" IS '商品名称';
COMMENT ON COLUMN public."商品"."標準単価" IS '標準単価';
COMMENT ON COLUMN public."商品"."備考" IS '備考';
COMMENT ON COLUMN public."商品"."登録日時" IS '登録日時';
COMMENT ON COLUMN public."商品"."登録ユーザ" IS '登録ユーザ';
COMMENT ON COLUMN public."商品"."登録画面" IS '登録画面';
COMMENT ON COLUMN public."商品"."更新日時" IS '更新日時';
COMMENT ON COLUMN public."商品"."更新ユーザ" IS '更新ユーザ';
COMMENT ON COLUMN public."商品"."更新画面" IS '更新画面';
COMMENT ON COLUMN public."商品"."削除フラグ" IS '削除フラグ';
COMMENT ON COLUMN public."商品"."商品コード" IS '商品コード';
ALTER SEQUENCE public."商品_商品ＩＤ_seq" OWNED BY public."商品"."商品ＩＤ";

ALTER TABLE ONLY public."商品" ALTER COLUMN "商品ＩＤ" SET DEFAULT nextval('public."商品_商品ＩＤ_seq"'::regclass);

ALTER TABLE ONLY public."商品"
    ADD CONSTRAINT "商品_PKC" PRIMARY KEY ("商品ＩＤ");

CREATE UNIQUE INDEX "商品_商品コード_有効_UX" ON public."商品" USING btree ("商品コード") WHERE (("削除フラグ")::text = '0'::text);

-- -----------------------------------------------
-- 受注ヘッダ
-- -----------------------------------------------
CREATE SEQUENCE public."受注番号_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

CREATE TABLE public."受注ヘッダ" (
    "受注番号" character varying(10) NOT NULL,
    "顧客ＩＤ" integer NOT NULL,
    "受注日" date,
    "受注金額合計" integer,
    "外部受注番号" character varying,
    "登録日時" timestamp(6) without time zone,
    "登録ユーザ" character varying,
    "登録画面" character varying,
    "更新日時" timestamp(6) without time zone,
    "更新ユーザ" character varying,
    "更新画面" character varying,
    "受注ステータス" character varying(1) DEFAULT '1'::character varying NOT NULL,
    CONSTRAINT "受注ヘッダ_受注ステータス_CK" CHECK ("受注ステータス" IN ('1', '2', '9'))
);

COMMENT ON TABLE public."受注ヘッダ" IS '受注ヘッダ';
COMMENT ON COLUMN public."受注ヘッダ"."受注番号" IS '受注番号';
COMMENT ON COLUMN public."受注ヘッダ"."顧客ＩＤ" IS '顧客ＩＤ';
COMMENT ON COLUMN public."受注ヘッダ"."受注日" IS '受注日';
COMMENT ON COLUMN public."受注ヘッダ"."受注金額合計" IS '受注金額合計';
COMMENT ON COLUMN public."受注ヘッダ"."外部受注番号" IS '外部受注番号';
COMMENT ON COLUMN public."受注ヘッダ"."登録日時" IS '登録日時';
COMMENT ON COLUMN public."受注ヘッダ"."登録ユーザ" IS '登録ユーザ';
COMMENT ON COLUMN public."受注ヘッダ"."登録画面" IS '登録画面';
COMMENT ON COLUMN public."受注ヘッダ"."更新日時" IS '更新日時';
COMMENT ON COLUMN public."受注ヘッダ"."更新ユーザ" IS '更新ユーザ';
COMMENT ON COLUMN public."受注ヘッダ"."更新画面" IS '更新画面';
COMMENT ON COLUMN public."受注ヘッダ"."受注ステータス" IS '受注ステータス';
ALTER TABLE ONLY public."受注ヘッダ"
    ADD CONSTRAINT "受注ヘッダ_PKC" PRIMARY KEY ("受注番号");

CREATE INDEX "受注ヘッダ_外部受注番号_IX" ON public."受注ヘッダ" USING btree ("外部受注番号");

CREATE INDEX "受注ヘッダ_顧客ＩＤ_IX" ON public."受注ヘッダ" USING btree ("顧客ＩＤ");

-- -----------------------------------------------
-- 受注明細
-- -----------------------------------------------
CREATE TABLE public."受注明細" (
    "受注番号" character varying(10) NOT NULL,
    "明細番号" integer NOT NULL,
    "商品名称" character varying(100),
    "納期日" date,
    "受注数量" integer,
    "受注単価" integer,
    "受注金額" integer,
    "備考" character varying,
    "商品ＩＤ" integer NOT NULL,
    "登録日時" timestamp(6) without time zone,
    "登録ユーザ" character varying,
    "登録画面" character varying,
    "更新日時" timestamp(6) without time zone,
    "更新ユーザ" character varying,
    "更新画面" character varying
);

COMMENT ON TABLE public."受注明細" IS '受注明細';
COMMENT ON COLUMN public."受注明細"."受注番号" IS '受注番号';
COMMENT ON COLUMN public."受注明細"."明細番号" IS '明細番号';
COMMENT ON COLUMN public."受注明細"."商品名称" IS '商品名称';
COMMENT ON COLUMN public."受注明細"."納期日" IS '納期日';
COMMENT ON COLUMN public."受注明細"."受注数量" IS '受注数量';
COMMENT ON COLUMN public."受注明細"."受注単価" IS '受注単価';
COMMENT ON COLUMN public."受注明細"."受注金額" IS '受注金額';
COMMENT ON COLUMN public."受注明細"."備考" IS '備考';
COMMENT ON COLUMN public."受注明細"."商品ＩＤ" IS '商品ＩＤ';
COMMENT ON COLUMN public."受注明細"."登録日時" IS '登録日時';
COMMENT ON COLUMN public."受注明細"."登録ユーザ" IS '登録ユーザ';
COMMENT ON COLUMN public."受注明細"."登録画面" IS '登録画面';
COMMENT ON COLUMN public."受注明細"."更新日時" IS '更新日時';
COMMENT ON COLUMN public."受注明細"."更新ユーザ" IS '更新ユーザ';
COMMENT ON COLUMN public."受注明細"."更新画面" IS '更新画面';
ALTER TABLE ONLY public."受注明細"
    ADD CONSTRAINT "受注明細_pkey" PRIMARY KEY ("受注番号", "明細番号");

CREATE INDEX "受注明細_商品ＩＤ_IX" ON public."受注明細" USING btree ("商品ＩＤ");

-- -----------------------------------------------
-- 受注ＣＳＶ
-- -----------------------------------------------
CREATE TABLE public."受注ＣＳＶ" (
    "受注番号" character varying NOT NULL,
    "明細番号" integer NOT NULL,
    "採番受注番号" character varying(10),
    "顧客ＩＤ" integer,
    "受注日" date,
    "受注金額合計" integer,
    "商品コード" character varying(20),
    "納期日" date,
    "受注数量" integer,
    "受注単価" integer,
    "受注金額" integer,
    "備考" character varying
);

COMMENT ON TABLE public."受注ＣＳＶ" IS '受注ＣＳＶ';
COMMENT ON COLUMN public."受注ＣＳＶ"."受注番号" IS '受注番号';
COMMENT ON COLUMN public."受注ＣＳＶ"."明細番号" IS '明細番号';
COMMENT ON COLUMN public."受注ＣＳＶ"."採番受注番号" IS '採番受注番号';
COMMENT ON COLUMN public."受注ＣＳＶ"."顧客ＩＤ" IS '顧客ＩＤ';
COMMENT ON COLUMN public."受注ＣＳＶ"."受注日" IS '受注日';
COMMENT ON COLUMN public."受注ＣＳＶ"."受注金額合計" IS '受注金額合計';
COMMENT ON COLUMN public."受注ＣＳＶ"."商品コード" IS '商品コード';
COMMENT ON COLUMN public."受注ＣＳＶ"."納期日" IS '納期日';
COMMENT ON COLUMN public."受注ＣＳＶ"."受注数量" IS '受注数量';
COMMENT ON COLUMN public."受注ＣＳＶ"."受注単価" IS '受注単価';
COMMENT ON COLUMN public."受注ＣＳＶ"."受注金額" IS '受注金額';
COMMENT ON COLUMN public."受注ＣＳＶ"."備考" IS '備考';
ALTER TABLE ONLY public."受注ＣＳＶ"
    ADD CONSTRAINT "受注ＣＳＶ_PKC" PRIMARY KEY ("受注番号", "明細番号");

-- -----------------------------------------------
-- 受注ＣＳＶエラー
-- -----------------------------------------------
CREATE SEQUENCE public."受注ＣＳＶエラー_受注ＣＳＶエラーＩＤ_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

CREATE TABLE public."受注ＣＳＶエラー" (
    "受注ＣＳＶエラーＩＤ" integer NOT NULL,
    "行番号" integer,
    "受注番号" character varying,
    "明細番号" character varying,
    "項目名" character varying(40) NOT NULL,
    "項目値" character varying,
    "エラー内容" character varying(200) NOT NULL,
    "取込日時" timestamp(6) without time zone
);

COMMENT ON TABLE public."受注ＣＳＶエラー" IS '受注ＣＳＶエラー';
COMMENT ON COLUMN public."受注ＣＳＶエラー"."受注ＣＳＶエラーＩＤ" IS '受注ＣＳＶエラーＩＤ';
COMMENT ON COLUMN public."受注ＣＳＶエラー"."行番号" IS '行番号';
COMMENT ON COLUMN public."受注ＣＳＶエラー"."受注番号" IS '受注番号';
COMMENT ON COLUMN public."受注ＣＳＶエラー"."明細番号" IS '明細番号';
COMMENT ON COLUMN public."受注ＣＳＶエラー"."項目名" IS '項目名';
COMMENT ON COLUMN public."受注ＣＳＶエラー"."項目値" IS '項目値';
COMMENT ON COLUMN public."受注ＣＳＶエラー"."エラー内容" IS 'エラー内容';
COMMENT ON COLUMN public."受注ＣＳＶエラー"."取込日時" IS '取込日時';
ALTER SEQUENCE public."受注ＣＳＶエラー_受注ＣＳＶエラーＩＤ_seq" OWNED BY public."受注ＣＳＶエラー"."受注ＣＳＶエラーＩＤ";

ALTER TABLE ONLY public."受注ＣＳＶエラー" ALTER COLUMN "受注ＣＳＶエラーＩＤ" SET DEFAULT nextval('public."受注ＣＳＶエラー_受注ＣＳＶエラーＩＤ_seq"'::regclass);

ALTER TABLE ONLY public."受注ＣＳＶエラー"
    ADD CONSTRAINT "受注ＣＳＶエラー_PKC" PRIMARY KEY ("受注ＣＳＶエラーＩＤ");

-- -----------------------------------------------
-- バッチ管理
-- -----------------------------------------------
CREATE SEQUENCE public."バッチ管理_バッチ管理ＩＤ_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

CREATE TABLE public."バッチ管理" (
    "バッチ管理ＩＤ" integer NOT NULL,
    "会社名" character varying,
    "部門名" character varying,
    "処理名" character varying NOT NULL,
    "ロードパス名" character varying NOT NULL,
    "処理モード" character varying NOT NULL,
    "分割数" integer NOT NULL,
    "分割終了数" integer NOT NULL,
    "ＮＥＸＴ処理名" character varying,
    "ＮＥＸＴロードパス名" character varying,
    "ユーザ名称" character varying,
    "ＤＢ名" character varying,
    "コミット件数" integer,
    "開始日時" timestamp without time zone,
    "終了日時" timestamp without time zone
);

COMMENT ON TABLE public."バッチ管理" IS 'バッチ管理';
COMMENT ON COLUMN public."バッチ管理"."バッチ管理ＩＤ" IS 'バッチ管理ＩＤ';
COMMENT ON COLUMN public."バッチ管理"."会社名" IS '会社名';
COMMENT ON COLUMN public."バッチ管理"."部門名" IS '部門名';
COMMENT ON COLUMN public."バッチ管理"."処理名" IS '処理名';
COMMENT ON COLUMN public."バッチ管理"."ロードパス名" IS 'ロードパス名';
COMMENT ON COLUMN public."バッチ管理"."処理モード" IS '処理モード';
COMMENT ON COLUMN public."バッチ管理"."分割数" IS '分割数';
COMMENT ON COLUMN public."バッチ管理"."分割終了数" IS '分割終了数';
COMMENT ON COLUMN public."バッチ管理"."ＮＥＸＴ処理名" IS 'ＮＥＸＴ処理名';
COMMENT ON COLUMN public."バッチ管理"."ＮＥＸＴロードパス名" IS 'ＮＥＸＴロードパス名';
COMMENT ON COLUMN public."バッチ管理"."ユーザ名称" IS 'ユーザ名称';
COMMENT ON COLUMN public."バッチ管理"."ＤＢ名" IS 'ＤＢ名';
COMMENT ON COLUMN public."バッチ管理"."コミット件数" IS 'コミット件数';
COMMENT ON COLUMN public."バッチ管理"."開始日時" IS '開始日時';
COMMENT ON COLUMN public."バッチ管理"."終了日時" IS '終了日時';
ALTER SEQUENCE public."バッチ管理_バッチ管理ＩＤ_seq" OWNED BY public."バッチ管理"."バッチ管理ＩＤ";

ALTER TABLE ONLY public."バッチ管理" ALTER COLUMN "バッチ管理ＩＤ" SET DEFAULT nextval('public."バッチ管理_バッチ管理ＩＤ_seq"'::regclass);

ALTER TABLE ONLY public."バッチ管理"
    ADD CONSTRAINT "バッチ管理_PKC" PRIMARY KEY ("バッチ管理ＩＤ");

-- -----------------------------------------------
-- バッチ分割管理
-- -----------------------------------------------
CREATE TABLE public."バッチ分割管理" (
    "バッチ管理ＩＤ" integer NOT NULL,
    "バッチ分割管理ＩＤ" integer NOT NULL,
    "開始日時" timestamp without time zone,
    "終了日時" timestamp without time zone
);

COMMENT ON TABLE public."バッチ分割管理" IS 'バッチ分割管理';
COMMENT ON COLUMN public."バッチ分割管理"."バッチ管理ＩＤ" IS 'バッチ管理ＩＤ';
COMMENT ON COLUMN public."バッチ分割管理"."バッチ分割管理ＩＤ" IS 'バッチ分割管理ＩＤ';
COMMENT ON COLUMN public."バッチ分割管理"."開始日時" IS '開始日時';
COMMENT ON COLUMN public."バッチ分割管理"."終了日時" IS '終了日時';
ALTER TABLE ONLY public."バッチ分割管理"
    ADD CONSTRAINT "バッチ分割管理_PKC" PRIMARY KEY ("バッチ管理ＩＤ", "バッチ分割管理ＩＤ");

-- -----------------------------------------------
-- バッチキー管理
-- -----------------------------------------------
CREATE TABLE public."バッチキー管理" (
    "バッチ管理ＩＤ" integer NOT NULL,
    "ＪＳＯＮデータ" json
);

COMMENT ON TABLE public."バッチキー管理" IS 'バッチキー管理';
COMMENT ON COLUMN public."バッチキー管理"."バッチ管理ＩＤ" IS 'バッチ管理ＩＤ';
COMMENT ON COLUMN public."バッチキー管理"."ＪＳＯＮデータ" IS 'ＪＳＯＮデータ';
ALTER TABLE ONLY public."バッチキー管理"
    ADD CONSTRAINT "バッチキー管理_PKC" PRIMARY KEY ("バッチ管理ＩＤ");

-- -----------------------------------------------
-- バッチパラメータ管理
-- -----------------------------------------------
CREATE TABLE public."バッチパラメータ管理" (
    "バッチ管理ＩＤ" integer NOT NULL,
    "ＪＳＯＮデータ" json
);

COMMENT ON TABLE public."バッチパラメータ管理" IS 'バッチパラメータ管理';
COMMENT ON COLUMN public."バッチパラメータ管理"."バッチ管理ＩＤ" IS 'バッチ管理ＩＤ';
COMMENT ON COLUMN public."バッチパラメータ管理"."ＪＳＯＮデータ" IS 'ＪＳＯＮデータ';
ALTER TABLE ONLY public."バッチパラメータ管理"
    ADD CONSTRAINT "バッチパラメータ管理_PKC" PRIMARY KEY ("バッチ管理ＩＤ");

-- -----------------------------------------------
-- バッチ帳票管理
-- -----------------------------------------------
CREATE TABLE public."バッチ帳票管理" (
    "バッチ管理ＩＤ" integer NOT NULL,
    "帳票名" character varying,
    "帳票ファイルパス名" character varying,
    "出力回数" integer,
    "最終出力日時" timestamp without time zone
);

COMMENT ON TABLE public."バッチ帳票管理" IS 'バッチ帳票管理';
COMMENT ON COLUMN public."バッチ帳票管理"."バッチ管理ＩＤ" IS 'バッチ管理ＩＤ';
COMMENT ON COLUMN public."バッチ帳票管理"."帳票名" IS '帳票名';
COMMENT ON COLUMN public."バッチ帳票管理"."帳票ファイルパス名" IS '帳票ファイルパス名';
COMMENT ON COLUMN public."バッチ帳票管理"."出力回数" IS '出力回数';
COMMENT ON COLUMN public."バッチ帳票管理"."最終出力日時" IS '最終出力日時';
ALTER TABLE ONLY public."バッチ帳票管理"
    ADD CONSTRAINT "バッチ帳票管理_PKC" PRIMARY KEY ("バッチ管理ＩＤ");

-- -----------------------------------------------
-- バッチＣＳＶ管理
-- -----------------------------------------------
CREATE TABLE public."バッチＣＳＶ管理" (
    "バッチ管理ＩＤ" integer NOT NULL,
    "ＣＳＶ名" character varying,
    "ＣＳＶファイルパス名" character varying,
    "出力回数" integer,
    "最終出力日時" timestamp without time zone
);

COMMENT ON TABLE public."バッチＣＳＶ管理" IS 'バッチＣＳＶ管理';
COMMENT ON COLUMN public."バッチＣＳＶ管理"."バッチ管理ＩＤ" IS 'バッチ管理ＩＤ';
COMMENT ON COLUMN public."バッチＣＳＶ管理"."ＣＳＶ名" IS 'ＣＳＶ名';
COMMENT ON COLUMN public."バッチＣＳＶ管理"."ＣＳＶファイルパス名" IS 'ＣＳＶファイルパス名';
COMMENT ON COLUMN public."バッチＣＳＶ管理"."出力回数" IS '出力回数';
COMMENT ON COLUMN public."バッチＣＳＶ管理"."最終出力日時" IS '最終出力日時';
ALTER TABLE ONLY public."バッチＣＳＶ管理"
    ADD CONSTRAINT "バッチＣＳＶ管理_PKC" PRIMARY KEY ("バッチ管理ＩＤ");

-- -----------------------------------------------
-- 外部キー
-- -----------------------------------------------
ALTER TABLE ONLY public."受注ヘッダ"
    ADD CONSTRAINT "受注ヘッダ_顧客_FK" FOREIGN KEY ("顧客ＩＤ") REFERENCES public."顧客"("顧客ＩＤ") ON DELETE RESTRICT;

ALTER TABLE ONLY public."受注明細"
    ADD CONSTRAINT "受注明細_受注ヘッダ_FK" FOREIGN KEY ("受注番号") REFERENCES public."受注ヘッダ"("受注番号") ON DELETE CASCADE;

ALTER TABLE ONLY public."受注明細"
    ADD CONSTRAINT "受注明細_商品_FK" FOREIGN KEY ("商品ＩＤ") REFERENCES public."商品"("商品ＩＤ") ON DELETE RESTRICT;
