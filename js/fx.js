// Эффекттер: учкундар, түшкөн гүл жалбырактары, аттардагы жалтыроо (жеңил CSS анимация)
(function () {
  "use strict";
  var HEX = /^#[0-9a-f]{6}$/i;
  var PET = { rose: ["#f4a8bb", "#e07f98", "#f9d0d9"], gold: ["#f2cf7a", "#e0b866", "#c9a24d"], white: ["#ffffff", "#f7f1e3", "#e9e2d2"], blue: ["#a9c4ec", "#7ea3d6", "#d6e4f7"] };
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function mount(root, fx) {
    if (!fx || typeof fx !== "object") return;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var dens = Math.max(0.4, Math.min(2, (+fx.n || 100) / 100));
    var hero = root.querySelector(".hero");
    if (fx.sh && hero) hero.classList.add("fx-shimmer");
    if (reduce) return;
    var layer = document.createElement("div"); layer.className = "fx-layer"; layer.setAttribute("aria-hidden", "true");
    var i;
    var html = "";
    if (fx.sp) {
      var col = HEX.test(fx.sc || "") ? fx.sc : "";
      for (i = 0; i < Math.round(26 * dens); i++) html += '<i class="fx-sp" style="left:' + rnd(2, 98).toFixed(1) + "%;top:" + rnd(2, 98).toFixed(1) + "%;--s:" + rnd(5, 13).toFixed(1) + "px;--d:" + rnd(1.6, 4).toFixed(2) + "s;--dl:" + rnd(0, 4).toFixed(2) + "s" + (col ? ";--c:" + col : "") + '"></i>';
    }
    var P = PET[fx.pt];
    if (P) {
      for (i = 0; i < Math.round(16 * dens); i++) html += '<i class="fx-pt" style="left:' + rnd(0, 100).toFixed(1) + "%;--w:" + rnd(9, 18).toFixed(1) + "px;--d:" + rnd(9, 18).toFixed(1) + "s;--dl:-" + rnd(0, 16).toFixed(1) + "s;--dr:" + rnd(-60, 60).toFixed(0) + "px;--c:" + P[i % 3] + ';"></i>';
    }
    if (!html) return;
    layer.innerHTML = html; document.body.appendChild(layer);
  }
  window.Fx = { mount: mount };
})();
