// Жасалгалар: кошкор муйуз, медальон, жебе, лавр, бурчтар, гүлдөр — баары SVG (коддон чийилген)
(function () {
  "use strict";
  var S = "fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"";
  var HORN = "M0 -20C14 -34 34 -30 36 -50C37 -62 24 -68 17 -60C23 -62 27 -55 21 -50C15 -45 8 -48 0 -20Z";
  function medal() {
    var g = '<circle r="92" stroke-width="2" opacity=".55"/><circle r="85" stroke-width="1.2"/>', i;
    for (i = 0; i < 8; i++) g += '<g transform="rotate(' + i * 45 + ')"><path d="' + HORN + '" stroke-width="2.2" fill="currentColor" fill-opacity=".14"/></g>';
    g += '<circle r="13" stroke-width="2"/><circle r="4.5" fill="currentColor" stroke="none"/>';
    for (i = 0; i < 24; i++) { var a = i * 15 * Math.PI / 180; g += '<circle cx="' + (Math.cos(a) * 78).toFixed(1) + '" cy="' + (Math.sin(a) * 78).toFixed(1) + '" r="1.8" fill="currentColor" stroke="none"/>'; }
    return '<svg viewBox="-100 -100 200 200" ' + S + ' aria-hidden="true">' + g + "</svg>";
  }
  function horns() {
    var L = "M142 80C112 82 92 62 70 62C48 62 40 80 54 88C64 94 76 85 70 76M142 80C120 70 102 52 88 40C76 30 62 34 62 44";
    return '<svg viewBox="0 0 300 100" ' + S + ' stroke-width="2.6" aria-hidden="true"><path d="' + L + '"/><g transform="translate(300 0) scale(-1 1)"><path d="' + L + '"/></g><path d="M150 92L160 80L150 68L140 80Z" fill="currentColor" fill-opacity=".25"/><circle cx="150" cy="56" r="3.4" fill="currentColor" stroke="none"/></svg>';
  }
  function divider() {
    return '<svg viewBox="0 0 300 40" ' + S + ' stroke-width="2" aria-hidden="true"><path d="M116 22H34M184 22H266" opacity=".8"/><path d="M150 32C150 18 138 10 128 14C118 18 120 32 130 30C136 29 136 22 131 22M150 32C150 18 162 10 172 14C182 18 180 32 170 30C164 29 164 22 169 22"/><circle cx="26" cy="22" r="2.4" fill="currentColor" stroke="none"/><circle cx="274" cy="22" r="2.4" fill="currentColor" stroke="none"/><path d="M150 4L154 10L150 16L146 10Z" fill="currentColor" stroke="none"/></svg>';
  }
  function laurel() {
    var g = "", i;
    for (var side = 0; side < 2; side++) {
      g += '<g transform="' + (side ? "translate(300 0) scale(-1 1)" : "") + '"><path d="M150 112C98 108 54 80 34 30" stroke-width="2.4"/>';
      for (i = 0; i < 9; i++) { var t = i / 8, x = 150 - 116 * t, y = 112 - 82 * Math.pow(t, 1.4) - 4 * t, ang = -75 - t * 62; g += '<ellipse rx="4.2" ry="12" cx="0" cy="-14" transform="translate(' + x.toFixed(1) + " " + y.toFixed(1) + ") rotate(" + (ang + 90).toFixed(0) + ')" fill="currentColor" fill-opacity=".22" stroke-width="1.6"/><ellipse rx="3.6" ry="10" cx="0" cy="14" transform="translate(' + x.toFixed(1) + " " + y.toFixed(1) + ") rotate(" + (ang + 90).toFixed(0) + ')" fill="currentColor" fill-opacity=".22" stroke-width="1.6"/>'; }
      g += "</g>";
    }
    return '<svg viewBox="0 0 300 130" ' + S + ' aria-hidden="true">' + g + "</svg>";
  }
  var CORNER = "M4 96V30C4 14 14 4 30 4H96M14 86V36C14 22 22 14 36 14H86M30 30C30 46 46 52 54 44C62 36 54 24 44 28C38 30 40 38 45 37";
  function corner() { return '<svg viewBox="0 0 100 100" ' + S + ' stroke-width="2.2" aria-hidden="true"><path d="' + CORNER + '"/></svg>'; }

  var KINDS = [["medal", "Медальон (кошкор муйуз)"], ["horns", "Рога"], ["divider", "Разделитель"], ["laurel", "Лавровый венок"], ["corner", "Узорные уголки"],
    ["roses-red", "Красные розы"], ["roses-white", "Белые розы"], ["roses-bordo", "Бордовые розы"], ["roses-blush", "Нежные розы"], ["peony", "Пионы"], ["hydrangea", "Гортензия"]];
  var HEX = /^#[0-9a-f]{6}$/i;
  var ASSETS = {}; (window.DECOR_ASSETS || []).forEach(function (a) { ASSETS[a[0]] = { n: a[1], w: a[2], h: a[3], tint: !!a[4] }; });
  function one(cfg) {
    if (!cfg || !cfg.k) return "";
    var k = String(cfg.k), pos = { top: 1, mid: 1, bottom: 1 }[cfg.p] ? cfg.p : "top", size = Math.max(20, Math.min(400, +cfg.s || 100)), op = Math.max(10, Math.min(100, cfg.o != null ? +cfg.o : 100)), col = HEX.test(cfg.c || "") ? cfg.c : "";
    var dx = Math.max(-100, Math.min(100, +cfg.x || 0)), dy = Math.max(-100, Math.min(100, +cfg.y || 0));
    var style = "--dsz:" + size / 100 + ";--dop:" + op / 100 + ";--dx:" + dx + "%;--dy:" + dy + "svh" + (col ? ";color:" + col : "");
    if (k.indexOf("img:") === 0) {
      var id = k.slice(4), A = ASSETS[id]; if (!A) return "";
      var url = "assets/decor/" + id + ".webp", ratio = A.w + " / " + A.h;
      var inner = A.tint ? '<span class="dimg dmask" style="aspect-ratio:' + ratio + ";-webkit-mask-image:url(" + url + ");mask-image:url(" + url + ')"></span>' : '<img class="dimg" src="' + url + '" alt="" width="' + A.w + '" height="' + A.h + '" loading="eager">';
      return '<div class="decor decor-img decor-' + pos + '" style="' + style + '">' + inner + "</div>";
    }
    if (k === "corner") {
      var c = corner();
      return '<div class="decor decor-corners" style="' + style + '"><span class="dc tl">' + c + '</span><span class="dc tr">' + c + '</span><span class="dc bl">' + c + '</span><span class="dc br">' + c + "</span></div>";
    }
    if (/^(roses|peony|hydrangea)/.test(k)) {
      var f = window.Scenes && window.Scenes.floraSvg ? window.Scenes.floraSvg(k) : ""; if (!f) return "";
      return '<div class="decor decor-flora decor-' + (pos === "bottom" ? "bottom" : "top") + '" style="' + style + '">' + f + "</div>";
    }
    var svg = { medal: medal, horns: horns, divider: divider, laurel: laurel }[k]; if (!svg) return "";
    return '<div class="decor decor-art decor-' + pos + " k-" + k + '" style="' + style + '">' + svg() + "</div>";
  }
  function listOf(cfg) { return (Array.isArray(cfg) ? cfg : (cfg ? [cfg] : [])).slice(0, 3); }
  function where(it) { return it && it.w && it.w !== "hero" ? String(it.w) : "hero"; }
  // Башкы экрандын жасалгалары
  function html(cfg) { return listOf(cfg).filter(function (it) { return where(it) === "hero"; }).map(one).join(""); }
  // Бөлүмдөрдүн жасалгаларын орнотуу
  function mountSections(root, cfg) {
    listOf(cfg).forEach(function (it) {
      var w = where(it); if (w === "hero") return;
      var el = root.querySelector('[data-sec="' + w.replace(/[^a-z]/g, "") + '"]'); if (!el) return;
      el.classList.add("has-decor"); el.insertAdjacentHTML("afterbegin", one(it));
    });
  }
  window.Decor = { kinds: KINDS, assets: ASSETS, html: html, mountSections: mountSections };
})();
