# DESIGN.md

## デザインコンセプト

**Professional Minimalism**

- ウォームホワイトを基調に、深緑をブランドカラーとして使う
- 左揃えと細い罫線で情報を整理する
- カード、影、グラデーション、過度なアニメーションは使わない
- 主役は作品（動画）で、装飾は最小限にする

## イメージカラー：深緑 × ウォームホワイト

### 確定デザイントークン

| トークン | 値 | CSS変数 | 主な用途 |
|---|---|---|---|
| Primary | `#1C4939` | `--color-primary` | ブランドカラー。ボタン、ラベル、Contact の背景 |
| Background | `#FCFBF8` | `--color-background` | ページ全体、Hero |
| Surface | `#FFFFFF` | `--color-surface` | Header、Works、Flow、FAQ、DMテンプレート |
| Section Background | `#EFEEE8` | `--color-section` | Service |
| Secondary Surface | `#F2F4F0` | `--color-secondary-surface` | About、サムネイルの下地 |
| Text | `#232824` | `--color-text` | 本文、見出し |
| Border | `#C7D3CA` | `--color-border` | 罫線、区切り線 |
| Footer | `#153A2D` | `--color-footer` | Footer、深緑ボタンのホバー |

補助トークン（確定トークンから派生させたもの）:

| トークン | 値 | CSS変数 | 用途 |
|---|---|---|---|
| Text Sub | `#555C57` | `--text-sub` | 補足テキスト |
| Text Muted | `#69746D` | `--text-muted` | 名前・肩書きの補足（ローマ字名、ヘッダーの肩書き） |
| On Primary | `#FFFFFF` | `--color-on-primary` | 深緑の上の文字 |
| On Primary Sub | `#D5E2D9` | `--color-on-primary-sub` | 深緑の上の補足文字 |

色の定義は `styles.css` の `:root` だけにまとめています。ほかの場所では16進数の色を直接書かず、変数を参照してください。

## 適用方針

| セクション | 背景 | トークン |
|---|---|---|
| Header | ホワイト | Surface |
| Hero | ウォームホワイト | Background |
| Works | ホワイト | Surface |
| Service | ライトベージュ | Section Background |
| Flow | ホワイト | Surface |
| About Me | ライトグリーングレー | Secondary Surface |
| FAQ | ホワイト | Surface |
| Contact | 深緑 | Primary |
| Footer | ダークグリーン | Footer |

## 実装ルール

- 深緑はブランドカラーとして維持し、ほかのアクセント色は追加しない。
- セクションごとに背景色を変え、スクロールしたときの視覚的なリズムをつくる。
  - 背景色はセクションごとに CSS で固定する（JS で交互に色を付ける方式は廃止）。
  - 罫線は Hero と Works の境目にだけ引く。この2つは背景色が近いため。
- Contact は深緑の背景にする。
  - 文字は白、補足文字は On Primary Sub にする。
  - メイン導線（X の DM）は白い地に深緑の文字で反転させ、もっとも目立たせる。
  - その他の導線は、半透明の白い枠線を付けた透過ボタンにする。
  - DMテンプレートは白い面にのせ、読みやすさを保つ。
  - フォーカスリングは白にする。
- 配色の使用比率は、明るい背景 70%、補助背景 20%、ブランドカラー 10% を目安にする。
- 不必要なグラデーションや装飾は追加しない。
- 余白（margin / padding / gap）は 8 の倍数にそろえる。

## 名前・肩書きの表記

名前は `data.js` の `profile.nameJa`（横堀 智哉）と `profile.name`（TOMOYA YOKOHORI）、肩書きは `profile.role`（Video Editor）で管理します。「FREELANCE」という表記は使いません。

| 場所 | 表記 | スタイル |
|---|---|---|
| Header | TOMOYA YOKOHORI ｜ Video Editor | 肩書きは名前の右に配置します。間に 1px の縦罫線（Border）を入れ、12px・500・Text Muted で表示します。幅 374px 以下では肩書きを省略します |
| Hero（キャッチコピーの上） | VIDEO EDITOR / 横堀 智哉 / TOMOYA YOKOHORI | 左揃えで、キャッチコピーより控えめにします。VIDEO EDITOR は 12px・Primary、日本語名は 25px・600、ローマ字名は 12px・Text Muted です。キャッチコピーとの間は 32px あけます |
| About（メイン見出し） | 横堀 智哉 / TOMOYA YOKOHORI / Video Editor | 日本語名はセクション見出しと同じスタイルです。ローマ字名は 13px・Text Muted、肩書きは既存のスタイルのままです |

## Hero カルーセル

Hero の右カラムには代表作品を1作品ずつ表示し、自動で切り替えます。

### 表示

- 対象は `data.js` の `works` のうち、横長（`aspect` が `"9:16"` 以外）でサムネイルがある作品です。ショート動画やリールなどの縦型は対象外です。
- 並び順は `featured: true` の作品が先頭で、これを初期表示にします（現在はポッドキャスト ダイジェスト）。
- 一度に表示するのは1作品です。16:9 の比率を保ちます。
- 作品を切り替えると、カテゴリー（★ PICK UP を含む）・タイトル・クライアント名も一緒に切り替わります。
- 対象が1作品だけのときは操作部を出さず、静止表示にします。

### 動き

- 6秒ごとに自動で切り替え、約 400ms でフェードします。動画そのものは自動再生しません。
- 次の間は自動切り替えを止めます。
  - マウスホバー中
  - キーボードフォーカス中（`:focus-visible` のとき）
  - 動画の再生中（モーダル表示中）
  - タブが非表示のとき
  - 一時停止ボタンが押されたとき
- 手動で切り替えたときは、6秒のタイマーを最初から数え直します。
- `prefers-reduced-motion: reduce` の環境では、自動切り替えを最初から停止し、フェードもなくします。

### 操作

すべての操作部はサムネイルの下に置きます。サムネイルの上には重ねません。

- **インジケーター**：幅 32px・高さ 2px の細い横線。現在の作品が Primary、ほかは Border の色です。押すと、その作品に移動します。
- **ページ番号**：`01 / 02` の形式。現在の番号を Primary で表示します。
- **ボタン**：右寄せで「一時停止／再開」「前へ」「次へ」の順に並べます。40px 角の枠線ボタンで、アイコンは Primary です。
- **キーボード**：カルーセル内にフォーカスがあるとき、← → で切り替えます。
- **スワイプ**：スマホでは左右のスワイプ（40px 以上）で切り替えます。
- **読み上げ**：手動で切り替えたときだけ、キャプションを `aria-live="polite"` で読み上げます。表示中でない作品は、フォーカスできず読み上げにも出ないようにします。

### レイアウトの安定

- サムネイルとキャプションは同じ位置に重ねて配置します。キャプションの枠は、最も長いキャプションの高さに合わせます。
- 作品を切り替えても、Hero の高さや周りのレイアウトは変わりません。

### 実装

- 既存の `works` データと動画モーダル（`openWork`）をそのまま再利用します。
- 新しいライブラリは追加せず、`main.js` と `styles.css` だけで実装しています。

## アクセシビリティ（WCAG 2.2 AA）

コントラスト比の検証結果です。基準は、通常テキストが 4.5:1 以上、大きいテキストと UI 部品が 3:1 以上です。

| 前景 | 背景 | 比率 | 判定 |
|---|---|---|---|
| Text `#232824` | Background / Surface / Section / Secondary | 14.5 / 15.0 / 12.9 / 13.6 | AA |
| Text Sub `#555C57` | Background / Surface / Section / Secondary | 6.6 / 6.9 / 5.9 / 6.2 | AA |
| Primary `#1C4939` | Background / Surface / Section / Secondary | 9.8 / 10.2 / 8.8 / 9.2 | AA |
| White | Primary | 10.2 | AA |
| White | Footer | 12.5 | AA |
| On Primary Sub `#D5E2D9` | Primary / Footer | 7.6 / 9.4 | AA |
| Primary | White（Contact のメインボタン） | 10.2 | AA |
| Text Muted `#69746D` | Surface / Background | 4.9 / 4.7 | AA |
| Text Muted `#69746D` | Secondary（About のローマ字名） | 4.4 | AA 未満（通常テキストの基準 4.5:1 にわずかに届かない） |

Border `#C7D3CA` は装飾的な区切り線にだけ使います。情報を伝える UI の境界には使いません。
