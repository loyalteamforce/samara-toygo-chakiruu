// Заказ системасы (Supabase RPC). Таблицаларга түз жетүү жок — баары коопсуз функциялар аркылуу.
(function () {
  "use strict";
  var S = (window.SITE && window.SITE.storage) || {};
  var SECRET_KEY = "samara-admin-secret";

  function rpc(fn, body) {
    return fetch(S.url + "/rest/v1/rpc/" + fn, {
      method: "POST",
      headers: { apikey: S.key, Authorization: "Bearer " + S.key, "Content-Type": "application/json" },
      body: JSON.stringify(body || {})
    }).then(function (r) {
      return r.json().catch(function () { return null; }).then(function (j) {
        if (!r.ok) { var e = new Error((j && j.message) || ("http " + r.status)); e.status = r.status; throw e; }
        return j;
      });
    });
  }
  function secret() { try { return localStorage.getItem(SECRET_KEY) || ""; } catch (e) { return ""; } }
  function clean(code) { return String(code || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 40); }

  var MON = { ky: ["январь","февраль","март","апрель","май","июнь","июль","август","сентябрь","октябрь","ноябрь","декабрь"], ru: ["января","февраля","марта","апреля","мая","июня","июля","августа","сентября","октября","ноября","декабря"] };
  var WDAY = { ky: ["Жекшемби","Дүйшөмбү","Шейшемби","Шаршемби","Бейшемби","Жума","Ишемби"], ru: ["воскресенье","понедельник","вторник","среда","четверг","пятница","суббота"] };
  function waText(d, link) {
    var l = d.lang === "ru" ? "ru" : "ky", m = String(d.date).match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/), when = "";
    if (m) {
      var wi = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).getUTCDay();
      var wk = l === "ky" ? ["Жекшемби","Дүйшөмбү","Шейшемби","Шаршемби","Бейшемби","Жума","Ишемби"][wi] : WDAY.ru[wi];
      when = wk + ", " + (+m[3]) + (l === "ky" ? "-" : " ") + MON[l][+m[2] - 1] + ", " + m[1] + (l === "ky" ? ", саат " : ", в ") + m[4] + ":" + m[5];
    }
    var v = d.venue || {}, place = [v.name, v.address].filter(Boolean).join(", ");
    var head = (d.names || []).join(" & ") + (d.heading ? " — " + d.heading : "");
    return (l === "ky" ? "Урматтуу туугандар жана достор!\n\n" : "Уважаемые родные и друзья!\n\n") + head + "\n" +
      (when ? "📅 " + when + "\n" : "") + (place ? "📍 " + place + "\n" : "") +
      (l === "ky" ? "\nСиздерди күтөбүз!\n\nЧакыруу: " : "\nЖдём вас!\n\nПриглашение: ") + link;
  }

  var TR = { а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "j", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sh", ы: "y", э: "e", ю: "yu", я: "ya", ө: "o", ү: "u", ң: "n" };
  function slug(x, max) { return String(x || "").toLowerCase().split("").map(function (c) { return TR[c] != null ? TR[c] : c; }).join("").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, max || 30); }
  // Конокторду: таза шилтеме үчүн {slug: аты} картасы
  function guestMap(text) {
    var m = {}, i = 0;
    String(text || "").split("\n").map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 300).forEach(function (n) {
      var k = slug(n) || "g" + (++i), base = k, c = 2; while (m[k] && m[k] !== n) k = base + "-" + (c++); m[k] = n.slice(0, 60);
    });
    return m;
  }

  window.Orders = {
    slug: slug, guestMap: guestMap,
    waText: waText,
    enabled: function () { return !!(S.url && S.key); },
    clean: clean,
    prices: function () { return rpc("samara_prices"); },
    create: function (product, data, name, phone) { return rpc("samara_create_order", { p_product: product, p_data: data, p_name: name, p_phone: phone }); },
    get: function (code) { return rpc("samara_get_invitation", { p_code: clean(code) }); },
    // кардардын жеке кабинети (ачкыч менен)
    keyFor: function (code) { try { return (JSON.parse(localStorage.getItem("samara-keys") || "{}"))[code] || ""; } catch (e) { return ""; } },
    saveKey: function (code, key) { try { var m = JSON.parse(localStorage.getItem("samara-keys") || "{}"); m[code] = key; localStorage.setItem("samara-keys", JSON.stringify(m)); } catch (e) {} },
    customerGet: function (code, key) { return rpc("samara_customer_get", { p_code: clean(code), p_key: String(key || "") }); },
    customerUpdate: function (code, key, data) { return rpc("samara_customer_update", { p_code: clean(code), p_key: String(key || ""), p_data: data }); },
    // абонемент / жеке кабинет (телефон + сыр сөз)
    acctToken: function () { try { return localStorage.getItem("samara-acct") || ""; } catch (e) { return ""; } },
    acctSetToken: function (t) { try { if (t) localStorage.setItem("samara-acct", t); else localStorage.removeItem("samara-acct"); } catch (e) {} },
    acctRegister: function (phone, pass, name) { return rpc("samara_acct_register", { p_phone: phone, p_password: pass, p_name: name || "" }); },
    acctLogin: function (phone, pass) { return rpc("samara_acct_login", { p_phone: phone, p_password: pass }); },
    acctMe: function () { return rpc("samara_acct_me", { p_token: window.Orders.acctToken() }); },
    acctProfile: function (name, wa, ig) { return rpc("samara_acct_profile", { p_token: window.Orders.acctToken(), p_name: name, p_whatsapp: wa, p_instagram: ig }); },
    acctLogout: function () { var t = window.Orders.acctToken(); window.Orders.acctSetToken(""); return t ? rpc("samara_acct_logout", { p_token: t }).catch(function () {}) : Promise.resolve(); },
    acctChangePassword: function (o, n) { return rpc("samara_acct_change_password", { p_token: window.Orders.acctToken(), p_old: o, p_new: n }); },
    acctInviteGet: function (code) { return rpc("samara_acct_invite_get", { p_token: window.Orders.acctToken(), p_code: clean(code) }); },
    acctInviteSave: function (code, data) { return rpc("samara_acct_invite_save", { p_token: window.Orders.acctToken(), p_code: code ? clean(code) : null, p_data: data }); },
    adminAcctList: function () { return rpc("samara_admin_acct_list", { p_secret: secret() }); },
    adminAcctExtend: function (id, days) { return rpc("samara_admin_acct_extend", { p_secret: secret(), p_id: id, p_days: days }); },
    adminAcctSetPassword: function (id, pw) { return rpc("samara_admin_acct_set_password", { p_secret: secret(), p_id: id, p_new: pw }); },
    // администратор
    secret: secret,
    saveSecret: function (v) { try { localStorage.setItem(SECRET_KEY, v); } catch (e) {} },
    forgetSecret: function () { try { localStorage.removeItem(SECRET_KEY); } catch (e) {} },
    adminCheck: function (v) { return rpc("samara_admin_check", { p_secret: v }); },
    list: function () { return rpc("samara_admin_list", { p_secret: secret() }); },
    setStatus: function (code, status) { return rpc("samara_admin_set_status", { p_secret: secret(), p_code: code, p_status: status }); },
    songsList: function () { return rpc("samara_songs_list"); },
    templatesAll: function () { return rpc("samara_admin_templates_all", { p_secret: secret() }); },
    templateSave: function (id, name, config) { return rpc("samara_admin_template_save", { p_secret: secret(), p_id: id, p_name: name, p_config: config }); },
    templatePublish: function (id, pub) { return rpc("samara_admin_template_set_published", { p_secret: secret(), p_id: id, p_pub: pub }); },
    templateDelete: function (id) { return rpc("samara_admin_template_delete", { p_secret: secret(), p_id: id }); },
    songAdd: function (title, artist, lang, cat, url) { return rpc("samara_admin_song_add", { p_secret: secret(), p_title: title, p_artist: artist, p_lang: lang, p_category: cat, p_url: url }); },
    songDelete: function (id) { return rpc("samara_admin_song_delete", { p_secret: secret(), p_id: id }); },
    publish: function (slug, data) { return rpc("samara_admin_publish", { p_secret: secret(), p_slug: slug, p_data: data }); },
    update: function (code, data) { return rpc("samara_admin_update", { p_secret: secret(), p_code: code, p_data: data }); },
    setPrices: function (p) { return rpc("samara_admin_set_prices", { p_secret: secret(), p_prices: p }); }
  };
})();
