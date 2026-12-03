# 動画編集ポートフォリオサイト

ビルド不要の静的サイトです（HTML / CSS / JavaScript のみ）。

```
index.html   … ページの骨組み（タイトル・OGPはここ）
data.js      … ★ 掲載内容はすべてここ（作品・料金・SNSリンクなど）
styles.css   … デザイン（色は先頭の :root で変更）
main.js      … 動作（基本触らなくてOK）
assets/      … 画像・動画を置く場所（必要に応じて作成）
```

## 1. 内容を自分のものにする

`data.js` を開いて上から順に書き換えます。

| 項目 | 内容 |
|---|---|
| `profile` | 名前・キャッチコピー・実績数字・使用ソフト |
| `contact` | X / Instagram / LINE / メール / フォーム。使わないものは `""` |
| `contact.primary` | メインの導線（ボタンが赤くなる・料金プランのボタン先） |
| `works` | 作品。`youtubeId` を入れるとサムネと再生が自動で入ります |
| `services` / `voices` / `flow` / `faq` | 料金・お客様の声・流れ・FAQ |
| `dmTemplate` | 「コピーする」ボタンでコピーされる依頼テンプレ |

**YouTube動画IDの調べ方**
- `https://www.youtube.com/watch?v=AbCdEf12345` → `AbCdEf12345`
- `https://youtube.com/shorts/AbCdEf12345` → `AbCdEf12345`

縦型（ショート/リール）は `aspect: "9:16"` にすると縦型フレームで表示されます。
TikTokなど埋め込めないものは `url` に投稿URLを入れると「外部サイトで見る」リンクになります。
YouTubeは「限定公開」でも埋め込み再生できます。

`index.html` の `<title>` と `description` / `og:*` も自分の名前に変更してください。

## 2. 手元で確認する

YouTubeの埋め込みは `file://` で直接開くと再生できないことがあるため、簡易サーバーで確認してください。

```bash
cd このフォルダ
python3 -m http.server 8000
# → ブラウザで http://localhost:8000
```

## 3. 公開する（無料）

- **Netlify Drop**：https://app.netlify.com/drop にフォルダごとドラッグ＆ドロップ
- **GitHub Pages**：リポジトリにpush → Settings → Pages で公開
- **Vercel / Cloudflare Pages**：リポジトリを連携するだけ

公開後のURLを X / Instagram のプロフィール欄に貼ると、DMへの導線が完成します。
