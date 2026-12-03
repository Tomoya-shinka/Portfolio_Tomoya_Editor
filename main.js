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

  const thumbUrl = (w) =>
    w.thumbnail || (w.youtubeId ? `https://i.ytimg.com/vi/${encodeURIComponent(w.youtubeId)}/hqdefault.jpg` : "");

  const thumbInner = (w) => {
    const url = thumbUrl(w);
    const hue = (w._i * 47 + 220) % 360;
    const img = url
      ? `<img src="${esc(url)}" alt="" loading="lazy" />`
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

  // 表示中のセクションだけで「01 / Works」の番号と背景の交互色を振り直す
  document.querySelectorAll("main > section.section:not([hidden])").forEach((sec, i) => {
    const label = sec.querySelector(".section__label");
    if (label) label.textContent = label.textContent.replace(/^\d+/, String(i + 1).padStart(2, "0"));
    if (!sec.classList.contains("contact")) sec.classList.toggle("section--alt", i % 2 === 1);
  });

  $("#flowList").innerHTML = (S.flow || [])
    .map((f) => `<li class="reveal"><h3>${esc(f.title)}</h3><p>${esc(f.desc)}</p></li>`)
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
})();
