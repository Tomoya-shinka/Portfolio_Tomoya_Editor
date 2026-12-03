/* =========================================================
   サイトの中身はすべてこのファイルで編集できます。
   - 空文字 "" にした項目は自動的に非表示になります。
   - 作品を追加するときは works 配列に { ... } を1つ足すだけです。
   ========================================================= */

window.SITE = {
  /* ---------- プロフィール ---------- */
  profile: {
    name: "TOMOYA YOKOHORI",                 // 表示名（ローマ字）
    nameJa: "横堀 智哉",                      // 日本語名（Hero・About に表示）
    role: "Video Editor",              // 肩書き
    catchCopy: "最後まで見やすく\n想いを届ける動画を\n編集でつくる",
    lead: "YouTube、Instagram、TikTokの動画編集を担当しております。企画意図を汲み取り、視聴維持率を意識したテンポの良い編集をお届けいたします。",
    avatar: "assets/profile.jpg",                        // 例: "assets/profile.jpg"（空ならイニシャル表示）
    bio: "2005年生まれ、北海道札幌市出身。\n2025年9月から動画編集者としての活動をスタートし、現在はマレーシアを拠点にオンラインで業務を行なっております。\n\nこれまでショート動画の納品200本以上、YouTubeのロング動画もビジネス系・エンタメ系・配信切り抜きなど幅広いジャンルの動画編集を経験してきました。\n\n動画編集において大切にしているのは、クライアント様の意図を的確に汲み取り、視聴者に想いが伝わる映像を制作することです。視聴維持率に貢献するためのテンポの良さや見やすさに細部までこだわり、動画の目的やターゲットに合わせた編集を心がけています。\n\nひとつひとつのご依頼に誠実に向き合い、単なる動画編集者ではなく、クライアント様と共に価値を生み出せるパートナーでありたいと考えています！",   // \n で改行、\n\n で段落
    stats: [
      { value: "200+", label: "累計制作本数" },
      { value: "24h以内",  label: "返信目安" }
    ],
    tools: ["Premiere Pro", "DaVinci Resolve", "Photoshop", "CapCut"]
  },

  /* ---------- 連絡先（DM誘導） ----------
     使わないものは "" にすると非表示になります。
     - X:         "https://x.com/ユーザー名"
     - Instagram: "https://ig.me/m/ユーザー名"（DM画面が直接開きます）
     - LINE:      公式アカウントの友だち追加URL（https://lin.ee/xxxx）
     - email:     メールアドレス
     - form:      Googleフォーム等のURL
  */
  contact: {
    x: "https://x.com/tomoya_shinka",
    instagram: "https://ig.me/m/tomo_editor",
    line: "",
    email: "ykhr778tt.work@gmail.com",
    form: "",
    primary: "x"   // ヘッダー・追従ボタンで使うメイン導線（x / instagram / line / email / form）
  },

  /* ---------- ショーリール（ヒーローの「再生」ボタン） ---------- */
  showreel: {
    youtubeId: "",     // YouTube動画ID（URLの v= の後ろ、または youtu.be/ の後ろ）
    videoSrc: ""       // 自前の動画ファイルを使う場合 例: "assets/reel.mp4"
  },

  /* ---------- 作品カテゴリ（フィルタのタブ） ---------- */
  categories: {
    youtube: "YouTube",
    short: "ショート / リール",
    mv: "MV・Vlog"
  },

  /* ---------- 作品一覧 ----------
     title       : 作品名
     category    : 上の categories のキー
     client      : クライアント名（公開NGなら「美容系YouTuber様」など）
     aspect      : "16:9" または "9:16"（縦型）
     youtubeId   : YouTube動画ID（ショートも同じ）
     videoSrc    : 自前の動画ファイル（youtubeIdより優先度低）
     url         : 埋め込みできない場合の外部リンク（TikTok / Instagram など）
     thumbnail   : サムネ画像（空ならYouTubeのサムネを自動取得）
     role        : 担当範囲
     featured    : true で「★ PICK UP」として先頭とファーストビューに表示
  */
  works: [
    {
      title: "横堀_自己紹介動画",
      category: "youtube",
      client: "自主制作",
      aspect: "16:9",
      youtubeId: "HenVecQ7kTA",
      videoSrc: "",
      url: "",
      thumbnail: "",
      role: "構成 / カット / テロップ / BGM / SE/ エフェクト"
    },
    {
      title: "トーク系 Instagramリール",
      category: "short",
      client: "自主制作",
      aspect: "9:16",
      youtubeId: "7OZQfHj5HGE",
      url: "",
      thumbnail: "",
      role: "構成 / カット / テロップ / BGM / SE / エフェクト"
    },
    {
      title: "ポッドキャスト ダイジェスト",
      category: "youtube",
      client: "GLOBAL MINDSET 様",
      aspect: "16:9",
      youtubeId: "6X8nCpJH-vA",
      thumbnail: "",
      role: "切り抜き / カット / テロップ / BGM / SE / エフェクト",
      featured: true
    }
  ],

  /* ---------- 料金プラン ---------- */
  services: [
    {
      name: "ショート動画",
      price: "¥3,000〜",
      unit: "/ 本",
      desc: "TikTok・リール・YouTubeショート（〜60秒）",
      items: ["カット・テロップ", "BGM・SE", "修正2回まで", "納期 3日〜"]
    },
    {
      name: "YouTube 本編",
      price: "¥15,000〜",
      unit: "/ 本",
      priceNote: "基準料金 ¥1,000〜 / 分",   // 価格の下に表示される補足（不要なら削除）
      desc: "10〜20分程度の本編動画",
      items: ["カット・テロップ", "BGM・SE・図解", "修正2回まで", "納期 5日〜"]
    }
    // recommended: true を付けると「人気」バッジ付きで強調されます
  ],
  serviceNote: "※ 素材の量・尺・内容により変動します。継続依頼は割引あり。まずはお気軽にご相談ください。",

  /* ---------- お客様の声 ---------- */
  // 空のときはセクションごと非表示。追加する場合の書き方：
  // { text: "いただいた感想", name: "〇〇様", meta: "補足（継続3ヶ月 など）" }
  voices: [],

  /* ---------- 制作の流れ ---------- */
  flow: [
    { title: "DMでご相談", desc: "動画の種類・尺・納期・ご予算をお知らせください。" },
    { title: "お見積り", desc: "内容を確認し、24時間以内に料金と納期をご提示します。" },
    { title: "素材共有", desc: "Googleドライブ等で撮影素材・参考動画を共有いただきます。" },
    { title: "編集・初稿", desc: "初稿をお送りし、フィードバックをいただきます。" },
    { title: "修正・納品", desc: "修正を反映し、ご希望の形式で納品します。" }
  ],

  /* ---------- よくある質問 ---------- */
  faq: [
    { q: "急ぎの案件にも対応できますか？", a: "スケジュールに空きがあれば対応が可能です。まずはDMでご確認ください。" },
    { q: "支払い方法は？", a: "銀行振込に対応しています。継続案件は月末締め翌月払いも可能です。" }
  ],

  /* ---------- DMテンプレート（コピーボタンで使われます） ---------- */
  dmTemplate:
`はじめまして。動画編集のご依頼について相談させてください。

■ 動画の種類：（例：YouTube本編 / ショート）
■ 尺・本数：
■ 希望納期：
■ ご予算：
■ 参考動画：
■ その他：`
};
