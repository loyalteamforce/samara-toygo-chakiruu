// QR-код: шилтемени басып чыгаруу же сүрөт катары жүктөп алуу (qrcode-generator, MIT)
(function () {
  "use strict";
  function canvas(text, size) {
    var q = window.qrcode(0, "M"); q.addData(String(text)); q.make();
    var n = q.getModuleCount(), quiet = 4, cell = Math.max(2, Math.floor(size / (n + quiet * 2))), px = cell * (n + quiet * 2);
    var c = document.createElement("canvas"); c.width = c.height = px; var g = c.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, px, px); g.fillStyle = "#111";
    for (var r = 0; r < n; r++) for (var k = 0; k < n; k++) if (q.isDark(r, k)) g.fillRect((k + quiet) * cell, (r + quiet) * cell, cell, cell);
    return c;
  }
  function open(link, title) {
    if (!window.qrcode) return;
    var c = canvas(link, 640), url = c.toDataURL("image/png");
    var box = document.createElement("div"); box.className = "qr-modal";
    box.innerHTML = '<div class="qr-box" role="dialog" aria-modal="true"><button type="button" class="qr-x" aria-label="Закрыть">✕</button><h3>' + (title || "QR-код приглашения") + '</h3><img alt="QR" src="' + url + '"><p class="qr-link"></p>' +
      '<div class="qr-btns"><a class="btn btn-sm btn-solid" download="qr-priglashenie.png" href="' + url + '">Скачать PNG</a><button type="button" class="btn btn-sm btn-ghost" data-print="1">Печать</button></div>' +
      '<p class="qr-hint">Вставьте QR в печатное приглашение или афишу: гость наведёт камеру и откроет приглашение.</p></div>';
    box.querySelector(".qr-link").textContent = link;
    document.body.appendChild(box);
    function close() { box.remove(); document.removeEventListener("keydown", esc); }
    function esc(e) { if (e.key === "Escape") close(); }
    document.addEventListener("keydown", esc);
    box.addEventListener("click", function (e) {
      if (e.target === box || e.target.closest(".qr-x")) close();
      if (e.target.closest("[data-print]")) { var w = window.open("", "_blank"); if (w) { w.document.write('<img src="' + url + '" style="width:80vmin;display:block;margin:6vmin auto"><p style="text-align:center;font:14px sans-serif">' + link.replace(/</g, "") + "</p>"); w.document.close(); w.focus(); setTimeout(function () { w.print(); }, 300); } }
    });
  }
  window.QR = { open: open, canvas: canvas };
})();
