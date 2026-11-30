# global-product-support-faq

製造業A社が国内外のサポート拠点で利用している製品FAQサイトです。

- 多言語: 日本語 / English / 中文
- 拠点別表示: 日本・北米・欧州・中国・東南アジア
- 製品カテゴリを大分類→小分類の2階層で分類(Panasonic のFAQ分類を参考)。大分類ごとにグループ表示
- 種別(設置・操作・保守・エラー・保証)・拠点での絞り込み、キーワード検索
- 拠点を選ぶと、その拠点の問い合わせ窓口(電話・メール・受付時間・タイムゾーン・現在の受付状況)を表示
- 静的サイト(HTML / CSS / JavaScript のみ。ビルド不要)

## 構成

```
index.html        画面
css/style.css     スタイル
js/app.js         表示・絞り込みロジック
data/faq.json     FAQデータ(拠点・カテゴリ・FAQ本文)
data/contacts.json 拠点別の問い合わせ窓口(現在は仮データ)
tests/            データ整合性テスト(node --test)
```

## ローカル確認

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

http://127.0.0.1:8000/ を開きます。

## FAQの追加

`data/faq.json` の `items` に追加します。

| キー | 内容 |
|------|------|
| `id` | 一意のID(例: `faq-009`) |
| `productCategory` | `productCategories` の id(大分類。一覧のグループ見出しになる) |
| `productSubcategory` | 大分類の `children` の id(小分類。省略可) |
| `topic` | `topics` の id(問い合わせ種別) |
| `regions` | 表示対象拠点の id 配列。全拠点は `["all"]` |
| `products` | 対象製品の型式配列(なければ `[]`) |
| `updated` | 更新日(YYYY-MM-DD) |
| `i18n` | `ja` / `en` / `zh` ごとの `q`(質問)と `a`(回答) |

## 窓口情報の差し替え手順

`data/contacts.json` は**仮データ**です(メールは `example.com`、電話は `555-01xx` 形式)。実データへ次の手順で差し替えます。

1. `data/contacts.json` の `contacts` 内、該当拠点の項目を実際の値に書き換える。
2. 拠点を追加・削除する場合は、先に `data/faq.json` の `regions` を変更し、`region` を同じ id にそろえる(`faq.json` に無い id の項目は画面に表示されない)。
3. `node --test` を実行する。実データへ切り替えたら、`tests/contacts.test.mjs` の「仮データであること」のテストを実データ用に更新または削除する。
4. ブラウザで拠点・言語を切り替えて表示を確認する。

| キー | 内容 |
|------|------|
| `region` | `faq.json` の `regions[].id`(`jp` / `na` / `eu` / `cn` / `sea`)。1拠点につき1件 |
| `phone` | 国際表記(例: `+1-555-0100`)。`tel:` リンクになる |
| `email` | メールアドレス。`mailto:` リンクになる |
| `timezone` | IANA タイムゾーン名(例: `America/New_York`)。そのまま表示し、受付中判定にも使う |
| `schedule` | 受付中判定用。`days` は曜日(0=日〜6=土)、`open` / `close` は現地時刻 `HH:MM` |
| `hours` | 画面表示用の受付時間文字列。`ja` / `en` / `zh` を必ず記載 |

- 窓口は拠点が「すべて」のときは表示されません。
- `contacts.json` を読み込めない場合も、FAQ は通常どおり表示されます(窓口のみ非表示)。
- `schedule` と `hours` は別項目です。受付時間を変更するときは両方を更新してください。
