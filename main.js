(() => {
  "use strict";

  const S = window.SITE;
  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (v = "") =>
    String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- 連絡先の定義 ---------- */
  const ICONS = {
    x: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
    line: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3C6.5 3 2 6.6 2 11c0 3.9 3.5 7.2 8.3 7.9.3.1.8.2.9.5.1.3.1.7 0 1l-.1.9c0 .3-.2 1 .9.5s5.9-3.5 8-5.9C21.4 14.3 22 12.7 22 11c0-4.4-4.5-8-10-8z"/></svg>',
    email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    form: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/></svg>'
  };
  const CHANNELS = {
    x:         { label: "X（Twitter）でDM", sub: "いちばん返信が早いです", href: (v) => v },
    instagram: { label: "InstagramでDM", sub: "作品の雰囲気もチェックできます", href: (v) => v },
    line:      { label: "LINEで相談", sub: "友だち追加してメッセージ", href: (v) => v },
    email:     { label: "メールで相談", sub: "", href: (v) => `mailto:${v}?subject=${encodeURIComponent("動画編集のご相談")}&body=${encodeURIComponent(S.dmTemplate || "")}` },
    form:      { label: "フォームで相談", sub: "必要事項を入力するだけ", href: (v) => v }
  };
  const activeChannels = Object.keys(CHANNELS).filter((k) => S.contact[k]);
  const primaryKey = activeChannels.includes(S.contact.primary) ? S.contact.primary : activeChannels[0];
  const primaryHref = primaryKey ? CHANNELS[primaryKey].href(S.contact[primaryKey]) : "#contact";
  const isExternal = (href) => /^https?:/.test(href);

  /* ---------- プロフィール文言の差し込み ---------- */
  document.querySelectorAll("[data-bind]").forEach((el) => {
    el.textContent = S.profile[el.dataset.bind] || "";
  });
  // キャッチコピーは1行ずつ順に表示するため、行ごとに分けて描画する
  $(".hero__title").innerHTML = (S.profile.catchCopy || "")
    .split("\n")
    .map((line, i) => `<span class="hero__line"><span style="--i:${i}">${esc(line)}</span></span>`)
    .join("");
  $("#year").textContent = new Date().getFullYear();

  $("#stats").innerHTML = (S.profile.stats || [])
    .map((s) => `<li><strong>${esc(s.value)}</strong><span>${esc(s.label)}</span></li>`)
    .join("");

  $("#tools").innerHTML = (S.profile.tools || []).map((t) => `<li>${esc(t)}</li>`).join("");

  const avatar = $("#avatar");
  if (S.profile.avatar) {
    avatar.innerHTML = `<img src="${esc(S.profile.avatar)}" alt="${esc(S.profile.name)}" loading="lazy" />`;
  } else {
    avatar.textContent = (S.profile.name || "?").trim().charAt(0).toUpperCase();
  }

  /* ---------- 作品 ---------- */
  const works = (S.works || [])
    .map((w, i) => ({ ...w, _i: i }))
    .sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || a._i - b._i);

  // hi = true のときは高解像度サムネイル（大きく表示する場所用）
  const thumbUrl = (w, hi = false) =>
    w.thumbnail || (w.youtubeId ? `https://i.ytimg.com/vi/${encodeURIComponent(w.youtubeId)}/${hi ? "maxresdefault" : "hqdefault"}.jpg` : "");
  // 高解像度サムネイルが無い動画（YouTubeは120px幅の代替画像を返す）は通常画質に切り替える
  const useHiResFallback = (root) => {
    root.querySelectorAll("img[data-fallback]").forEach((img) => {
      const check = () => { if (img.naturalWidth && img.naturalWidth <= 120) img.src = img.dataset.fallback; };
      img.complete ? check() : img.addEventListener("load", check, { once: true });
      img.addEventListener("error", () => { img.src = img.dataset.fallback; }, { once: true });
    });
  };

  const thumbInner = (w, hi = false) => {
    const url = thumbUrl(w, hi);
    const hue = (w._i * 47 + 220) % 360;
    const img = url
      ? `<img src="${esc(url)}"${hi && url !== thumbUrl(w) ? ` data-fallback="${esc(thumbUrl(w))}"` : ""} alt="" loading="lazy" />`
      : `<div class="placeholder" style="--h:${hue}"><div><span>SAMPLE</span>${esc(S.categories[w.category] || "")}</div></div>`;
    if (w.aspect === "9:16") {
      // 背景にぼかし + 中央に縦型フレーム
      return `${url ? img : ""}<div class="vertical-frame">${img}</div>`;
    }
    return img;
  };

  const workCard = (w) => `
    <button class="work reveal" data-index="${w._i}" data-aspect="${esc(w.aspect || "16:9")}" aria-label="${esc(w.title)}の詳細を開く">
      <div class="work__thumb">
        ${thumbInner(w)}
        <span class="work__play" aria-hidden="true"></span>
      </div>
      <div class="work__meta">
        <span class="work__cat">${w.featured ? "★ PICK UP ・ " : ""}${esc(S.categories[w.category] || w.category || "")}</span>
        <h3 class="work__title">${esc(w.title)}</h3>
        <p class="work__client">${esc(w.client || "")}</p>
        ${w.result ? `<span class="work__result">${esc(w.result)}</span>` : ""}
      </div>
    </button>`;

  const grid = $("#worksGrid");
  const filters = $("#filters");
  let currentFilter = "all";

  const renderFilters = () => {
    const used = Object.keys(S.categories).filter((k) => works.some((w) => w.category === k));
    const tabs = [["all", "すべて", works.length], ...used.map((k) => [k, S.categories[k], works.filter((w) => w.category === k).length])];
    filters.innerHTML = tabs
      .map(([k, label, n]) => `<button class="filter" role="tab" data-filter="${esc(k)}" aria-selected="${k === currentFilter}">${esc(label)}<small>${n}</small></button>`)
      .join("");
  };

  const renderWorks = () => {
    const list = currentFilter === "all" ? works : works.filter((w) => w.category === currentFilter);
    grid.innerHTML = list.map(workCard).join("");
    useHiResFallback(grid);
    grid.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-in"));
  };

  filters.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-filter]");
    if (!btn) return;
    currentFilter = btn.dataset.filter;
    filters.querySelectorAll(".filter").forEach((b) => b.setAttribute("aria-selected", String(b === btn)));
    renderWorks();
  });

  grid.addEventListener("click", (e) => {
    const card = e.target.closest(".work");
    if (card) openWork(S.works[Number(card.dataset.index)]);
  });

  renderFilters();
  renderWorks();

  /* ---------- ヒーローの代表作品カルーセル（横長のYouTube作品のみ / featured が先頭） ---------- */
  const heroVisual = $("#heroVisual");
  const heroWorks = works.filter((w) => w.aspect !== "9:16" && thumbUrl(w));
  if (heroWorks.length) {
    const n = heroWorks.length;
    const multi = n > 1;
    const pad = (i) => String(i).padStart(2, "0");
    const catText = (w) => `${w.featured ? "★ PICK UP ・ " : ""}${S.categories[w.category] || w.category || ""}`;
    const icon = {
      prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
      next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
      pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5v14M15 5v14"/></svg>',
      play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="fill" d="M8 5l11 7-11 7z"/></svg>'
    };

    heroVisual.innerHTML = `
      <div class="carousel__viewport">
        ${heroWorks.map((w, i) => `
          <button class="hero__media carousel__slide${i === 0 ? " is-active" : ""}" data-slide="${i}" data-index="${w._i}"
            aria-label="${esc(w.title)}の動画を再生（${i + 1} / ${n}）"${i === 0 ? "" : ' tabindex="-1" aria-hidden="true"'}>
            <img src="${esc(thumbUrl(w, true))}" data-fallback="${esc(thumbUrl(w))}" alt="" />
            <span class="work__play" aria-hidden="true"></span>
          </button>`).join("")}
      </div>
      <div class="carousel__captions" aria-live="off">
        ${heroWorks.map((w, i) => `
          <figcaption class="hero__caption carousel__caption${i === 0 ? " is-active" : ""}"${i === 0 ? "" : ' aria-hidden="true"'}>
            <span class="work__cat">${esc(catText(w))}</span>
            <span class="hero__caption-title">${esc(w.title)}</span>
            <span class="work__client">${esc(w.client || "")}</span>
          </figcaption>`).join("")}
      </div>
      ${multi ? `
      <div class="carousel__controls">
        <div class="carousel__dots">
          ${heroWorks.map((w, i) => `<button class="carousel__dot" data-go="${i}" aria-label="${i + 1}作品目（${esc(w.title)}）を表示"${i === 0 ? ' aria-current="true"' : ""}></button>`).join("")}
        </div>
        <span class="carousel__count" aria-hidden="true"><span class="carousel__current">01</span> / ${pad(n)}</span>
        <div class="carousel__buttons">
          <button class="carousel__btn" data-toggle aria-label="自動切り替えを停止">${icon.pause}</button>
          <button class="carousel__btn" data-prev aria-label="前の作品">${icon.prev}</button>
          <button class="carousel__btn" data-next aria-label="次の作品">${icon.next}</button>
        </div>
      </div>` : ""}`;
    heroVisual.hidden = false;
    useHiResFallback(heroVisual);

    if (multi) {
      heroVisual.setAttribute("role", "region");
      heroVisual.setAttribute("aria-roledescription", "カルーセル");
      heroVisual.setAttribute("aria-label", "代表作品");
    }

    heroVisual.addEventListener("click", (e) => {
      const slide = e.target.closest(".carousel__slide");
      if (slide) openWork(S.works[Number(slide.dataset.index)]);
    });

    if (multi) {
      const INTERVAL = 6000;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
      const slides = [...heroVisual.querySelectorAll(".carousel__slide")];
      const captions = [...heroVisual.querySelectorAll(".carousel__caption")];
      const dots = [...heroVisual.querySelectorAll(".carousel__dot")];
      const captionsBox = $(".carousel__captions", heroVisual);
      const current = $(".carousel__current", heroVisual);
      const toggleBtn = $("[data-toggle]", heroVisual);
      const modalEl = document.getElementById("modal");
      let index = 0;
      let timer = null;
      // 停止理由：ユーザーの停止操作 / ホバー / キーボードフォーカス / 動画再生中（モーダル表示中）
      let userPaused = reduceMotion.matches;   // 動きを減らす設定では自動切り替えを最初から止める
      let hovering = false;
      let focusing = false;

      const show = (next, manual = false) => {
        index = (next + n) % n;
        slides.forEach((el, i) => {
          const on = i === index;
          el.classList.toggle("is-active", on);
          on ? (el.removeAttribute("tabindex"), el.removeAttribute("aria-hidden")) : (el.setAttribute("tabindex", "-1"), el.setAttribute("aria-hidden", "true"));
        });
        captions.forEach((el, i) => {
          el.classList.toggle("is-active", i === index);
          i === index ? el.removeAttribute("aria-hidden") : el.setAttribute("aria-hidden", "true");
        });
        dots.forEach((el, i) => (i === index ? el.setAttribute("aria-current", "true") : el.removeAttribute("aria-current")));
        current.textContent = pad(index + 1);
        captionsBox.setAttribute("aria-live", manual ? "polite" : "off");   // 手動操作のときだけ読み上げる
        if (manual) restart();
      };

      const shouldRun = () => !userPaused && !hovering && !focusing && modalEl.hidden && !document.hidden;
      const stop = () => { clearInterval(timer); timer = null; };
      const restart = () => { stop(); if (shouldRun()) timer = setInterval(() => show(index + 1), INTERVAL); };
      const update = () => (shouldRun() ? !timer && restart() : stop());

      const setUserPaused = (v) => {
        userPaused = v;
        toggleBtn.innerHTML = v ? icon.play : icon.pause;
        toggleBtn.setAttribute("aria-label", v ? "自動切り替えを再開" : "自動切り替えを停止");
        toggleBtn.classList.toggle("is-paused", v);
        update();
      };

      heroVisual.addEventListener("click", (e) => {
        if (e.target.closest("[data-prev]")) show(index - 1, true);
        else if (e.target.closest("[data-next]")) show(index + 1, true);
        else if (e.target.closest("[data-toggle]")) setUserPaused(!userPaused);
        else if (e.target.closest("[data-go]")) show(Number(e.target.closest("[data-go]").dataset.go), true);
      });

      // キーボード：カルーセル内にフォーカスがあるとき ← → で切り替え
      heroVisual.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft") { e.preventDefault(); show(index - 1, true); }
        if (e.key === "ArrowRight") { e.preventDefault(); show(index + 1, true); }
      });

      // ホバー・キーボードフォーカス中は停止
      heroVisual.addEventListener("mouseenter", () => { hovering = true; update(); });
      heroVisual.addEventListener("mouseleave", () => { hovering = false; update(); });
      heroVisual.addEventListener("focusin", (e) => { focusing = e.target.matches(":focus-visible"); update(); });
      heroVisual.addEventListener("focusout", (e) => { if (!heroVisual.contains(e.relatedTarget)) { focusing = false; update(); } });

      // スワイプ（スマホ）
      const viewport = $(".carousel__viewport", heroVisual);
      let sx = 0, sy = 0, swiped = false;
      viewport.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; swiped = false; }, { passive: true });
      viewport.addEventListener("touchend", (e) => {
        const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { swiped = true; show(index + (dx < 0 ? 1 : -1), true); }
      }, { passive: true });
      viewport.addEventListener("click", (e) => { if (swiped) { e.stopImmediatePropagation(); swiped = false; } }, true);

      // 動画再生中（モーダル表示中）・タブ非表示中は停止
      new MutationObserver(update).observe(modalEl, { attributes: true, attributeFilter: ["hidden"] });
      document.addEventListener("visibilitychange", update);
      reduceMotion.addEventListener?.("change", (e) => setUserPaused(e.matches));

      setUserPaused(userPaused);
    }
  }

  /* ---------- モーダル ---------- */
  const modal = $("#modal");
  const panel = $(".modal__panel", modal);
  const player = $("#modalPlayer");
  const body = $("#modalBody");
  let lastFocus = null;

  const playerHtml = (src) => {
    if (src.youtubeId) {
      const id = encodeURIComponent(src.youtubeId);
      return `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1" title="動画プレーヤー" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
    }
    if (src.videoSrc) {
      return `<video src="${esc(src.videoSrc)}" controls autoplay playsinline></video>`;
    }
    if (src.url) {
      return `<div class="modal__empty"><div>この作品は外部サイトでご覧いただけます<br /><br /><a href="${esc(src.url)}" target="_blank" rel="noopener">動画を見る ↗</a></div></div>`;
    }
    return `<div class="modal__empty">動画は準備中です</div>`;
  };

  const openModal = (vertical) => {
    lastFocus = document.activeElement;
    panel.classList.toggle("is-vertical", !!vertical);
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    $(".modal__close", modal).focus();
  };

  const closeModal = () => {
    modal.hidden = true;
    player.innerHTML = ""; // 再生を止める
    body.innerHTML = "";
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  };

  function openWork(w) {
    player.innerHTML = playerHtml(w);
    const spec = [
      ["クライアント", w.client],
      ["担当範囲", w.role],
      ["成果", w.result]
    ].filter(([, v]) => v);
    const external = primaryHref !== "#contact" && isExternal(primaryHref);
    body.innerHTML = `
      <span class="work__cat">${esc(S.categories[w.category] || "")}</span>
      <h3 id="modalTitle">${esc(w.title)}</h3>
      ${w.summary ? `<p class="modal__summary">${esc(w.summary)}</p>` : ""}
      ${spec.length ? `<dl class="spec">${spec.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl>` : ""}
      ${w.points && w.points.length ? `<p class="modal__points-title">編集のポイント</p><ul class="modal__points">${w.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}
      <a class="btn btn--primary" href="${esc(primaryHref)}" ${external ? 'target="_blank" rel="noopener"' : ""} data-cta>このような動画を依頼する</a>`;
    openModal(w.aspect === "9:16");
  }

  modal.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) closeModal();
    if (e.target.closest("[data-cta]") && !isExternal(primaryHref)) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (modal.hidden) return;
    if (e.key === "Escape") closeModal();
    if (e.key === "Tab") { // フォーカスをモーダル内に閉じ込める
      const f = modal.querySelectorAll("button, a[href], iframe, video");
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // ショーリール
  const reelBtn = $("#reelBtn");
  if (S.showreel && (S.showreel.youtubeId || S.showreel.videoSrc)) {
    reelBtn.hidden = false;
    reelBtn.addEventListener("click", () => {
      player.innerHTML = playerHtml(S.showreel);
      body.innerHTML = `<h3 id="modalTitle">Showreel</h3>`;
      openModal(false);
    });
  }

  /* ---------- 料金・声・流れ・FAQ ---------- */
  const external = isExternal(primaryHref) ? 'target="_blank" rel="noopener"' : "";
  $("#plans").innerHTML = (S.services || [])
    .map((p) => `
      <article class="plan reveal ${p.recommended ? "plan--rec" : ""}">
        ${p.recommended ? '<span class="plan__tag">人気</span>' : ""}
        <h3 class="plan__name">${esc(p.name)}</h3>
        <p class="plan__desc">${esc(p.desc)}</p>
        <div class="plan__price">${esc(p.price)}<small>${esc(p.unit || "")}</small></div>
        ${p.priceNote ? `<p class="plan__note">${esc(p.priceNote)}</p>` : ""}
        <ul>${(p.items || []).map((i) => `<li>${esc(i)}</li>`).join("")}</ul>
        <a class="btn btn--primary" href="${esc(primaryHref)}" ${external}>このプランで相談</a>
      </article>`)
    .join("");
  $("#serviceNote").textContent = S.serviceNote || "";

  const voiceSection = $("#voice");
  if (S.voices && S.voices.length) {
    $("#voices").innerHTML = S.voices
      .map((v) => `<figure class="voice reveal"><blockquote>${esc(v.text)}</blockquote><figcaption><strong>${esc(v.name)}</strong>${esc(v.meta || "")}</figcaption></figure>`)
      .join("");
  } else {
    voiceSection.hidden = true;
  }

  // 表示中のセクションだけで「01 / Works」の番号を振り直す（背景色は styles.css でセクションごとに指定）
  document.querySelectorAll("main > section.section:not([hidden])").forEach((sec, i) => {
    const label = sec.querySelector(".section__label");
    if (label) label.textContent = label.textContent.replace(/^\d+/, String(i + 1).padStart(2, "0"));
  });

  $("#flowList").innerHTML = (S.flow || [])
    .map((f) => `<li><h3>${esc(f.title)}</h3><p>${esc(f.desc)}</p></li>`)
    .join("");

  $("#faqList").innerHTML = (S.faq || [])
    .map((f) => `<details class="reveal"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`)
    .join("");

  /* ---------- 連絡先 ---------- */
  $("#contactLinks").innerHTML = activeChannels
    .map((k) => {
      const c = CHANNELS[k];
      const href = c.href(S.contact[k]);
      const sub = k === "email" ? S.contact.email : c.sub;
      return `<a class="contact-link ${k === primaryKey ? "contact-link--primary" : ""}" href="${esc(href)}" ${isExternal(href) ? 'target="_blank" rel="noopener"' : ""}>
        ${ICONS[k]}<span><strong>${esc(c.label)}</strong>${sub ? `<small>${esc(sub)}</small>` : ""}</span><span class="arrow">→</span>
      </a>`;
    })
    .join("");

  // ヘッダーのCTAは常にContactセクションへ（どこに連絡するか選べるように）
  $("#dmTemplate").textContent = S.dmTemplate || "";

  /* ---------- DMテンプレのコピー ---------- */
  const toast = $("#toast");
  let toastTimer;
  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-show"), 2200);
  };
  $("#copyBtn").addEventListener("click", async () => {
    const text = S.dmTemplate || "";
    try {
      await navigator.clipboard.writeText(text);
      showToast("コピーしました。DMに貼り付けてください");
    } catch {
      // クリップボードが使えない環境では、テンプレートを選択状態にして手動コピーしてもらう
      const range = document.createRange();
      range.selectNodeContents($("#dmTemplate"));
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      showToast("選択した文章をコピーしてください");
    }
  });

  /* ---------- ヘッダー / メニュー / 追従CTA ---------- */
  const header = $("#header");
  const nav = $("#nav");
  const menuBtn = $("#menuBtn");
  const floating = $("#floatingCta");
  const contact = $("#contact");
  const hero = $(".hero");

  const setMenu = (open) => {
    nav.classList.toggle("is-open", open);
    header.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "メニューを閉じる" : "メニューを開く");
  };
  menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });

  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 20);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ヒーローとContactが見えていない間だけ追従ボタンを出す
  const visible = new Set();
  new IntersectionObserver((entries) => {
    entries.forEach((en) => (en.isIntersecting ? visible.add(en.target) : visible.delete(en.target)));
    floating.classList.toggle("is-visible", visible.size === 0);
  }, { threshold: 0.05 }).observe(hero);
  new IntersectionObserver((entries) => {
    entries.forEach((en) => (en.isIntersecting ? visible.add(en.target) : visible.delete(en.target)));
    floating.classList.toggle("is-visible", visible.size === 0);
  }, { threshold: 0.05 }).observe(contact);

  /* ---------- スクロールで表示 ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".reveal:not(.is-in)").forEach((el) => io.observe(el));
  document.querySelectorAll(".section__head").forEach((el) => { el.classList.add("reveal"); io.observe(el); });

  /* ---------- Flow：線が左→右に伸び、各ドットへの到達と同時に STEP を表示（初回のみ） ---------- */
  const flowList = $("#flowList");
  const flowItems = [...flowList.children];
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (flowItems.length && !reduce && "IntersectionObserver" in window) {
    const LINE_DELAY = 100, LINE_DURATION = 1250, DOT_CENTER = 4.5;   // ドットは 9px の円
    // 実際のドット位置から「線が届く時刻」を計算し、各 STEP の開始時刻にする
    const measure = () => {
      const vertical = getComputedStyle(flowList).gridTemplateColumns.trim().split(/\s+/).length === 1;
      const last = flowItems[flowItems.length - 1];
      // 横並び：線は全幅 / 縦並び：最後の STEP の上端まで（既存の罫線と同じ長さ）
      const len = vertical ? last.offsetTop : flowList.clientWidth;
      flowList.classList.toggle("is-v", vertical);
      flowList.classList.toggle("is-h", !vertical);
      flowList.style.setProperty("--flow-len", `${len}px`);
      flowItems.forEach((li) => {
        const pos = vertical ? li.offsetTop + 4 + DOT_CENTER : li.offsetLeft + DOT_CENTER;
        const t = LINE_DELAY + LINE_DURATION * Math.min(Math.max(pos / len, 0), 1);
        li.style.setProperty("--d", `${Math.round(t)}ms`);
      });
    };
    flowList.classList.add("is-armed");
    measure();
    window.addEventListener("resize", measure);
    const flowIo = new IntersectionObserver((entries) => {
      if (!entries.some((en) => en.isIntersecting)) return;
      measure();
      flowList.classList.add("is-play");
      flowIo.disconnect();
    }, { threshold: 0.3, rootMargin: "0px 0px -8% 0px" });
    flowIo.observe(flowList);
  }
})();
