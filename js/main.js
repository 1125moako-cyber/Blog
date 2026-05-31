/* ============================================================
   main.js — サイトの共通動作
   ・ライト / ダークテーマの切替（設定は記憶されます）
   ・スマホ用メニューの開閉
   ・フッターの年号を自動更新
   ・ブログ記事の一覧表示・タグ絞り込み（posts.js のデータを使用）
   ・スクロールでふわっと表示するアニメーション
   ============================================================ */
(function () {
  "use strict";

  /* ---------- テーマ（ライト / ダーク） ---------- */
  const root = document.documentElement;
  const saved = localStorage.getItem("theme");
  if (saved === "dark" || saved === "light") {
    root.setAttribute("data-theme", saved);
  } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    root.setAttribute("data-theme", "dark");
  }
  const themeToggle = document.getElementById("themeToggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("theme", next);
    });
  }

  /* ---------- スマホ用メニュー ---------- */
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      const open = navLinks.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    navLinks.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        navLinks.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- 年号 ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- 記事カードの組み立て ---------- */
  function formatDate(iso) {
    const d = new Date(iso + "T00:00:00");
    if (isNaN(d)) return iso;
    return d.getFullYear() + "年" + (d.getMonth() + 1) + "月" + d.getDate() + "日";
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function postCard(post) {
    const tags = (post.tags || [])
      .map(function (t) { return '<span class="tag">' + escapeHtml(t) + "</span>"; })
      .join("");
    return (
      '<article class="post-card">' +
        '<p class="meta">' + formatDate(post.date) + "</p>" +
        '<h3><a href="' + post.url + '">' + escapeHtml(post.title) + "</a></h3>" +
        "<p>" + escapeHtml(post.summary) + "</p>" +
        '<div class="tags">' + tags + "</div>" +
        '<p class="readmore"><a href="' + post.url + '">続きを読む →</a></p>' +
      "</article>"
    );
  }

  const sorted = (typeof POSTS !== "undefined" ? POSTS.slice() : []).sort(function (a, b) {
    return b.date.localeCompare(a.date);
  });

  /* ---------- トップページ：最新の記事（最大3件） ---------- */
  const latest = document.getElementById("latestPosts");
  if (latest) {
    latest.innerHTML = sorted.slice(0, 3).map(postCard).join("") ||
      '<p class="empty-state">記事はまだありません。</p>';
  }

  /* ---------- ブログ一覧ページ：全記事＋タグ絞り込み ---------- */
  const list = document.getElementById("postList");
  const filterBar = document.getElementById("filterBar");
  const emptyState = document.getElementById("emptyState");
  if (list) {
    const allTags = [];
    sorted.forEach(function (p) {
      (p.tags || []).forEach(function (t) {
        if (allTags.indexOf(t) === -1) allTags.push(t);
      });
    });

    function render(filter) {
      const items = filter === "all"
        ? sorted
        : sorted.filter(function (p) { return (p.tags || []).indexOf(filter) !== -1; });
      list.innerHTML = items.map(postCard).join("");
      if (emptyState) emptyState.hidden = items.length !== 0;
    }

    if (filterBar) {
      const buttons = ['<button class="filter-btn is-active" data-tag="all">すべて</button>']
        .concat(allTags.map(function (t) {
          return '<button class="filter-btn" data-tag="' + escapeHtml(t) + '">' + escapeHtml(t) + "</button>";
        }));
      filterBar.innerHTML = buttons.join("");
      filterBar.addEventListener("click", function (e) {
        const btn = e.target.closest(".filter-btn");
        if (!btn) return;
        filterBar.querySelectorAll(".filter-btn").forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
        });
        render(btn.getAttribute("data-tag"));
      });
    }
    render("all");
  }

  /* ---------- スクロールで表示するアニメーション ---------- */
  const reveals = document.querySelectorAll(".reveal");
  if (reveals.length && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }
})();
