// Жеке кабинет: кирүү / катталуу, абонемент, профиль (аты, WhatsApp, Instagram), чакыруулар тизмеси
(function () {
  "use strict";
  var S = window.SITE, Sh = window.Shell, O = window.Orders, esc = Sh.esc;
  var root = document.getElementById("cab"), state = { me: null, tab: "in" };
  var P = S.payment || {};

  function toast(msg) { var x = document.querySelector(".toast"); if (!x) { x = document.createElement("div"); x.className = "toast"; document.body.appendChild(x); } x.textContent = msg; x.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(function () { x.classList.remove("on"); }, 1800); }
  function copy(text) { try { navigator.clipboard.writeText(text); } catch (e) { var ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (e2) {} ta.remove(); } toast("Скопировано ✓"); }
  function fmt(d) { d = new Date(d); function z(n) { return (n < 10 ? "0" : "") + n; } return z(d.getDate()) + "." + z(d.getMonth() + 1) + "." + d.getFullYear(); }
  function errText(e) {
    var m = (e && e.message) || "";
    if (/bad credentials/.test(m)) return "Неверный номер или пароль.";
    if (/locked/.test(m)) return "Слишком много попыток. Подождите 15 минут.";
    if (/exists/.test(m)) return "Этот номер уже зарегистрирован. Войдите.";
    if (/weak/.test(m)) return "Пароль должен быть не короче 6 символов.";
    if (/bad phone/.test(m)) return "Проверьте номер телефона (с кодом страны).";
    if (/bad instagram/.test(m)) return "Instagram: укажите ссылку или @имя.";
    if (/busy/.test(m)) return "Сервер занят, попробуйте через минуту.";
    return "Не удалось. Проверьте интернет и попробуйте ещё раз.";
  }

  function authView(msg) {
    var reg = state.tab === "reg";
    root.innerHTML = '<h1>Личный кабинет</h1><p class="sub">Ваши приглашения, подписка и данные для подписи в конце приглашений.</p>' +
      '<div class="cab-card"><div class="cab-tabs"><button type="button" data-t="in" class="' + (reg ? "" : "on") + '">Вход</button><button type="button" data-t="reg" class="' + (reg ? "on" : "") + '">Регистрация</button></div>' +
      '<form id="authForm" autocomplete="on">' +
        (reg ? '<label>Ваше имя<input id="aName" autocomplete="name" maxlength="60" placeholder="Например: Айгуль"></label>' : "") +
        '<label>Номер телефона (WhatsApp)<input id="aPhone" inputmode="tel" autocomplete="username" placeholder="+996 ..." required></label>' +
        '<label>Пароль' + (reg ? " (минимум 6 символов)" : "") + '<input id="aPass" type="password" autocomplete="' + (reg ? "new-password" : "current-password") + '" required></label>' +
        '<p class="cab-msg err" id="aMsg"' + (msg ? "" : " hidden") + ">" + esc(msg || "") + '</p><button class="btn btn-solid" type="submit">' + (reg ? "Создать кабинет" : "Войти") + "</button></form>" +
      '<p class="hint">' + (reg ? "После регистрации оформите подписку, чтобы создавать приглашения." : "Нет кабинета? Нажмите «Регистрация».") + "</p></div>";
    root.querySelectorAll("[data-t]").forEach(function (b) { b.addEventListener("click", function () { state.tab = b.getAttribute("data-t"); authView(); }); });
    document.getElementById("authForm").addEventListener("submit", function (e) {
      e.preventDefault(); var btn = this.querySelector("button[type=submit]"); btn.disabled = true;
      var phone = document.getElementById("aPhone").value, pass = document.getElementById("aPass").value;
      (reg ? O.acctRegister(phone, pass, document.getElementById("aName").value) : O.acctLogin(phone, pass)).then(function (r) { O.acctSetToken(r.token); load(); })
        .catch(function (er) { btn.disabled = false; var m = document.getElementById("aMsg"); m.hidden = false; m.textContent = errText(er); });
    });
  }

  function payPanel(price) {
    var code = "K" + String(state.me.account.phone).slice(-4);
    var text = "Здравствуйте! Оплатил(а) подписку на 30 дней (" + price + " сом). Телефон кабинета: +" + state.me.account.phone + ". Чек прикладываю.";
    return '<div class="cab-pay" id="payBox" hidden><b>Как оплатить ' + esc(price) + ' сом</b><ol><li>Откройте приложение банка с ELQR и отсканируйте QR или переведите на номер ниже.</li><li>В комментарии укажите: <b>' + esc(code) + '</b></li><li>Пришлите чек в WhatsApp. Мы подтвердим оплату, подписка продлится на 30 дней.</li></ol>' +
      '<img src="' + esc(P.qr || "img/elqr.jpg") + '" alt="ELQR"><p class="cab-out"><b>' + esc(P.name || "") + "</b> · " + esc(P.phone || "") + '</p><div class="cab-btns" style="justify-content:center"><button type="button" class="btn btn-sm btn-ghost" id="copyPhone">Копировать номер</button><a class="btn btn-sm btn-solid" target="_blank" rel="noopener" href="' + esc(Sh.waUrl(text)) + '">Отправить чек</a></div></div>';
  }

  function dash() {
    var me = state.me, a = me.account, price = (me.prices && me.prices.sub) || 1000, active = a.active;
    var left = a.sub_until ? Math.ceil((new Date(a.sub_until) - new Date()) / 86400000) : 0;
    var inv = me.invites || [];
    root.innerHTML = '<h1>Личный кабинет</h1><p class="sub">+' + esc(a.phone) + (a.name ? " · " + esc(a.name) : "") + "</p>" +
      '<div class="cab-card"><div class="cab-sub"><div><span class="ord-chip ' + (active ? "ok" : "wait") + '">' + (active ? "Подписка активна" : (a.sub_until ? "Подписка закончилась" : "Подписка не оформлена")) + "</span>" +
        '<p class="hint" style="margin:8px 0 0">' + (active ? "До " + fmt(a.sub_until) + " (осталось " + left + " дн.). Создавайте и меняйте сколько угодно приглашений." : "Оформите подписку: " + esc(price) + " сом за 30 дней. Созданные приглашения остаются открытыми и после окончания.") + '</p></div>' +
        '<button type="button" class="btn btn-solid" id="btnPay">' + (active ? "Продлить на 30 дней" : "Оформить подписку") + " · " + esc(price) + " сом</button></div>" + payPanel(price) + "</div>" +
      '<div class="cab-card"><h2>Ваша подпись в приглашениях</h2><p class="hint">Эти данные показываются в конце ваших приглашений вместо рекламы сервиса. Заполните один раз.</p>' +
        '<form id="profForm"><label>Имя или название<input id="pName" maxlength="80" value="' + esc(a.name || "") + '" placeholder="Например: Свадебное агентство «Айгуль»"></label>' +
        '<label>WhatsApp<input id="pWa" inputmode="tel" value="' + esc(a.whatsapp || "") + '" placeholder="+996 ..."></label>' +
        '<label>Instagram<input id="pIg" value="' + esc(a.instagram || "") + '" placeholder="@ваше_имя или ссылка"></label>' +
        '<p class="cab-msg" id="pMsg" hidden></p><button class="btn btn-ghost" type="submit">Сохранить данные</button></form></div>' +
      '<div class="cab-card"><h2>Мои приглашения <small style="font:400 14px Montserrat">(' + inv.length + ")</small></h2>" +
        '<a class="btn btn-solid' + (active ? "" : " is-off") + '" href="' + (active ? "create.html?acct=new" : "#") + '" id="newInv">+ Создать приглашение</a>' + (active ? "" : '<p class="hint">Создание доступно при активной подписке.</p>') +
        '<div class="cab-inv">' + (inv.length ? inv.map(function (x) {
          var names = (x.names || []).join(" & ") || "Без названия", link = location.origin + "/i/" + x.code;
          return '<div class="cab-row"><b>' + esc(names) + "</b><small>" + (x.date ? esc(String(x.date).slice(0, 10).split("-").reverse().join(".")) : "") + " · " + esc(link.replace(/^https?:\/\//, "")) + '</small><div class="cab-btns">' +
            '<a class="btn btn-sm btn-solid" target="_blank" rel="noopener" href="/i/' + esc(x.code) + '">Открыть</a>' +
            (active ? '<a class="btn btn-sm btn-ghost" href="create.html?acct=' + esc(x.code) + '">Изменить</a>' : "") +
            '<button type="button" class="btn btn-sm btn-ghost" data-copy="' + esc(link) + '">Ссылка</button><button type="button" class="btn btn-sm btn-ghost" data-qr="' + esc(link) + '">QR</button>' +
            '<a class="btn btn-sm btn-ghost" target="_blank" rel="noopener" href="/v/' + esc(x.code) + '">Видео</a></div></div>';
        }).join("") : '<p class="hint">Пока нет приглашений.</p>') + "</div></div>" +
      '<details class="cab-card"><summary>Сменить пароль</summary><form id="pwForm"><label>Старый пароль<input id="pwOld" type="password" autocomplete="current-password"></label><label>Новый пароль<input id="pwNew" type="password" autocomplete="new-password"></label><p class="cab-msg" id="pwMsg" hidden></p><button class="btn btn-ghost" type="submit">Сменить</button></form></details>' +
      '<p class="cab-out"><button type="button" class="btn btn-sm btn-ghost" id="btnOut">Выйти</button></p>';
    document.getElementById("btnPay").addEventListener("click", function () { var b = document.getElementById("payBox"); b.hidden = !b.hidden; });
    var cp = document.getElementById("copyPhone"); if (cp) cp.addEventListener("click", function () { copy(String(P.phone || "").replace(/[^\d+]/g, "")); });
    root.querySelectorAll("[data-copy]").forEach(function (b) { b.addEventListener("click", function () { copy(b.getAttribute("data-copy")); }); });
    root.querySelectorAll("[data-qr]").forEach(function (b) { b.addEventListener("click", function () { if (window.QR) window.QR.open(b.getAttribute("data-qr")); }); });
    document.getElementById("profForm").addEventListener("submit", function (e) {
      e.preventDefault(); var m = document.getElementById("pMsg"); m.hidden = false; m.className = "cab-msg"; m.textContent = "Сохраняем…";
      O.acctProfile(document.getElementById("pName").value, document.getElementById("pWa").value, document.getElementById("pIg").value).then(function () { m.className = "cab-msg ok"; m.textContent = "Сохранено ✓ Подпись обновилась во всех ваших приглашениях."; })
        .catch(function (er) { m.className = "cab-msg err"; m.textContent = errText(er); });
    });
    document.getElementById("pwForm").addEventListener("submit", function (e) {
      e.preventDefault(); var m = document.getElementById("pwMsg"); m.hidden = false; m.className = "cab-msg"; m.textContent = "…";
      O.acctChangePassword(document.getElementById("pwOld").value, document.getElementById("pwNew").value).then(function () { m.className = "cab-msg ok"; m.textContent = "Пароль изменён ✓"; document.getElementById("pwForm").reset(); }).catch(function (er) { m.className = "cab-msg err"; m.textContent = errText(er); });
    });
    document.getElementById("btnOut").addEventListener("click", function () { O.acctLogout().then(function () { state.me = null; authView(); }); });
  }

  function load() {
    if (!O || !O.enabled()) { root.innerHTML = '<p class="center">Кабинет временно недоступен.</p>'; return; }
    if (!O.acctToken()) { authView(); return; }
    root.innerHTML = '<p class="center muted">Загрузка…</p>';
    O.acctMe().then(function (me) { if (!me) { O.acctSetToken(""); authView(); return; } state.me = me; dash(); }).catch(function () { root.innerHTML = '<p class="center">Не удалось загрузить кабинет. Проверьте интернет.</p><p class="center"><button type="button" class="btn btn-solid" onclick="location.reload()">Повторить</button></p>'; });
  }

  Sh.header(document.getElementById("hdr"), Sh.getLang(), { fallback: "index.html", onLang: function () {} });
  Sh.footer(document.getElementById("siteFooter"), Sh.getLang());
  load();
})();
