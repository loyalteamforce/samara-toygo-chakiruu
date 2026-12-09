// Бөлүмдөрдүн фону: ар бир бөлүмгө өз түсү, градиенти же сүрөтү (конструктор + чакыруу үчүн бирдей)
(function () {
  "use strict";
  var HEX = /^#[0-9a-f]{6}$/i;
  var SECS = [["page", "Вся страница (фон за карточками)"], ["all", "Все секции"], ["text", "Приглашение (текст)"], ["calendar", "Календарь"], ["countdown", "Отсчёт до тоя"], ["program", "Программа"], ["venue", "Место проведения"], ["gallery", "Фотографии"], ["rsvp", "Ответы гостей"], ["finale", "Финал"]];
  function lum(h) { var n = parseInt(String(h).slice(1), 16); return (0.2126 * (n >> 16 & 255) + 0.7152 * (n >> 8 & 255) + 0.0722 * (n & 255)) / 255; }
  function okUrl(u) { return !!(window.Scenes && window.Scenes.okUrl(u)); }

  // Бир бөлүмгө колдонуу
  function style(spec) {
    if (!spec || !spec.m) return null;
    var bg = "", dark = false;
    if (spec.m === "color" && HEX.test(spec.c || "")) { bg = spec.c; dark = lum(spec.c) < 0.5; }
    else if (spec.m === "grad" && HEX.test(spec.c || "")) { var c2 = HEX.test(spec.c2 || "") ? spec.c2 : spec.c; bg = "linear-gradient(" + (+spec.a || 180) + "deg," + spec.c + "," + c2 + ")"; dark = (lum(spec.c) + lum(c2)) / 2 < 0.5; }
    else if (spec.m === "photo" && okUrl(spec.img)) { var dim = Math.max(0, Math.min(90, +spec.dim || 0)) / 100; bg = "linear-gradient(rgba(0,0,0," + dim + "),rgba(0,0,0," + dim + ")),url(\"" + spec.img.replace(/"/g, "") + "\") center/cover no-repeat"; dark = dim >= 0.3; }
    else return null;
    var ink = HEX.test(spec.t || "") ? spec.t : (dark ? "#ffffff" : null);
    return { bg: bg, ink: ink, dark: dark };
  }
  function apply(root, sec) {
    if (!sec || typeof sec !== "object") return;
    var pg = style(sec.page);
    if (pg && !document.querySelector(".page-bg")) { var pb = document.createElement("div"); pb.className = "page-bg"; pb.style.background = pg.bg; document.body.insertBefore(pb, document.body.firstChild); document.body.classList.add("has-pagebg"); }
    if (sec.card != null && +sec.card >= 20 && +sec.card < 100) { document.body.style.setProperty("--card-a", String(+sec.card / 100)); document.body.classList.add("glass-cards"); }
    Array.prototype.forEach.call(root.querySelectorAll("[data-sec]"), function (el) {
      var key = el.getAttribute("data-sec"), st = style(sec[key]) || style(sec.all); if (!st) return;
      el.style.background = st.bg; el.style.backgroundColor = /^#/.test(st.bg) ? st.bg : ""; el.classList.add("has-secbg");
      if (st.ink) { el.style.setProperty("--ink", st.ink); el.style.setProperty("--muted", st.ink); el.style.color = st.ink; }
      if (st.dark) { el.style.setProperty("--accent", "#f1dba6"); el.style.setProperty("--accent-ink", "#1a1a1a"); el.style.setProperty("--line", "rgba(255,255,255,.35)"); }
      else if (st.ink) { el.style.setProperty("--accent-ink", "#ffffff"); }
    });
  }

  // Конструктордогу UI
  function mount(el, onChange) {
    var P = window.Photos, state = {}, cur = "page", RID = "sb" + Math.random().toString(36).slice(2, 6);
    el.innerHTML =
      '<label>Какой раздел<select data-s="sec">' + SECS.map(function (s) { return '<option value="' + s[0] + '">' + s[1] + "</option>"; }).join("") + "</select></label>" +
      '<div class="seg sy-seg sb-seg" data-s="mode"><label><input type="radio" name="' + RID + '" value="" checked><span>Без фона</span></label><label><input type="radio" name="' + RID + '" value="color"><span>Цвет</span></label><label><input type="radio" name="' + RID + '" value="grad"><span>Градиент</span></label><label><input type="radio" name="' + RID + '" value="photo"><span>Фото</span></label></div>' +
      '<div class="sb-p" data-p="color grad"><div class="st-colors"><label>Цвет <input type="color" data-s="c" value="#f6efe3"></label><label data-grad>Цвет 2 <input type="color" data-s="c2" value="#e8dcc4"></label><label>Текст <input type="color" data-s="t" value="#3b2a15"></label></div>' +
        '<label class="chk"><input type="checkbox" data-s="tauto" checked> Цвет текста подобрать автоматически</label>' +
        '<label data-grad>Угол градиента <output></output><input type="range" min="0" max="360" step="15" data-s="a" value="180"></label></div>' +
      '<div class="sb-p" data-p="photo"><div class="ee-up"><span class="ee-t">Фото для фона раздела</span><div class="ee-row"><label class="btn btn-sm btn-ghost">Загрузить фото<input type="file" accept="image/*" hidden></label><button type="button" class="btn btn-sm btn-ghost ee-x" hidden>Убрать</button><img class="ee-th" alt="" hidden></div><small class="ee-st"></small></div>' +
        '<label>Затемнение фото <output></output><input type="range" min="0" max="90" step="5" data-s="dim" value="35"></label></div>' +
      '<label>Прозрачность карточек <output></output><input type="range" min="20" max="100" step="5" data-s="card" value="100"></label>' +
      '<p class="hint" data-s="info"></p><button type="button" class="btn btn-sm btn-ghost" data-s="clear">Убрать все фоны разделов</button>';
    var q = function (k) { return el.querySelector('[data-s="' + k + '"]'); };
    function fire() { if (onChange) onChange(); }
    function load() {
      var sp = state[cur] || {};
      Array.prototype.forEach.call(q("mode").querySelectorAll("input"), function (r) { r.checked = r.value === (sp.m || ""); });
      q("c").value = HEX.test(sp.c || "") ? sp.c : "#f6efe3"; q("c2").value = HEX.test(sp.c2 || "") ? sp.c2 : "#e8dcc4"; q("a").value = sp.a != null ? sp.a : 180; q("dim").value = sp.dim != null ? sp.dim : 35;
      q("tauto").checked = !HEX.test(sp.t || ""); q("t").value = HEX.test(sp.t || "") ? sp.t : "#3b2a15";
      var th = el.querySelector(".ee-th"), x = el.querySelector(".ee-x"); th.hidden = !sp.img; x.hidden = !sp.img; if (sp.img) th.src = sp.img;
      vis();
    }
    function vis() {
      var m = (q("mode").querySelector("input:checked") || {}).value || "";
      Array.prototype.forEach.call(el.querySelectorAll(".sb-p"), function (p) { p.hidden = (" " + p.getAttribute("data-p") + " ").indexOf(" " + m + " ") < 0; });
      Array.prototype.forEach.call(el.querySelectorAll("[data-grad]"), function (g) { g.hidden = m !== "grad"; });
      Array.prototype.forEach.call(el.querySelectorAll("output"), function (o) { var inp = o.parentNode.querySelector("input[type=range]"); if (inp) o.textContent = inp.value + (inp.getAttribute("data-s") === "a" ? "°" : "%"); });
      var n = Object.keys(state).filter(function (k) { return state[k] && state[k].m; }); q("info").textContent = n.length ? "Настроено: " + n.map(function (k) { return (SECS.filter(function (s) { return s[0] === k; })[0] || [0, k])[1]; }).join(", ") : "Фоны разделов не заданы.";
    }
    function save() {
      var cv = +q("card").value; if (cv < 100) state.card = cv; else delete state.card;
      var m = (q("mode").querySelector("input:checked") || {}).value || "";
      if (!m) { delete state[cur]; return; }
      var o = { m: m };
      if (m === "color" || m === "grad") { o.c = q("c").value; if (m === "grad") { o.c2 = q("c2").value; o.a = +q("a").value; } if (!q("tauto").checked) o.t = q("t").value; }
      if (m === "photo") { o.dim = +q("dim").value; var im = el.querySelector(".ee-th"); if (!im.hidden && im.src) o.img = (state[cur] && state[cur].img) || im.src; }
      state[cur] = o;
    }
    q("sec").addEventListener("change", function () { cur = q("sec").value; load(); });
    el.addEventListener("input", function (e) { if (e.target.matches('input[type="file"]') || e.target.getAttribute("data-s") === "sec") return; save(); vis(); fire(); });
    el.addEventListener("change", function (e) { if (e.target.matches('input[type="file"]') || e.target.getAttribute("data-s") === "sec") return; save(); vis(); fire(); });
    var fi = el.querySelector('input[type="file"]');
    fi.addEventListener("change", function () {
      var f = fi.files && fi.files[0]; fi.value = ""; if (!f) return; var st = el.querySelector(".ee-st");
      if (!P || !P.enabled()) { st.textContent = "Загрузка не настроена."; return; }
      st.textContent = "Загружаем…";
      P.add(f).then(function (u) { var sp = state[cur] || (state[cur] = { m: "photo" }); sp.m = "photo"; sp.img = u; if (sp.dim == null) sp.dim = +q("dim").value; st.textContent = ""; var th = el.querySelector(".ee-th"); th.src = u; th.hidden = false; el.querySelector(".ee-x").hidden = false; fire(); }).catch(function () { st.textContent = "Не удалось загрузить."; });
    });
    el.querySelector(".ee-x").addEventListener("click", function () { if (state[cur]) delete state[cur].img; load(); fire(); });
    q("clear").addEventListener("click", function () { state = {}; load(); fire(); });
    load();
    return {
      get: function () { var o = {}; Object.keys(state).forEach(function (k) { var s = state[k]; if (k === "card") { if (+s < 100) o.card = +s; return; } if (s && s.m && !(s.m === "photo" && !s.img)) o[k] = s; }); return Object.keys(o).length ? o : null; },
      set: function (sec) { state = {}; if (sec && typeof sec === "object") Object.keys(sec).forEach(function (k) { if (k === "card") { state.card = +sec.card; return; } if (sec[k] && sec[k].m) state[k] = Object.assign({}, sec[k]); }); cur = "page"; q("sec").value = "page"; q("card").value = state.card != null ? state.card : 100; load(); }
    };
  }
  window.SecBg = { mount: mount, apply: apply, SECS: SECS };
})();
