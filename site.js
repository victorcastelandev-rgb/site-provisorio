(function () {
  "use strict";
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  /* ---------- Contatos (ver contatos.js) ---------- */
  var c = window.CONTATOS || {};
  var ig = (c.instagram || "").trim().replace(/^@/, "");
  var zap = (c.whatsapp || "").replace(/\D/g, "");
  var mail = (c.email || "").trim(), local = zap.replace(/^55/, "");
  var dados = {
    instagram: ig && { href: "https://www.instagram.com/" + encodeURIComponent(ig) + "/", texto: "@" + ig },
    whatsapp: zap && { href: "https://wa.me/" + zap + "?text=" + encodeURIComponent("Olá! Vim pelo site da Firmesoft."), texto: "(" + local.slice(0, 2) + ") " + local.slice(2, -4) + "-" + local.slice(-4) },
    email: mail && { href: "mailto:" + mail, texto: mail }
  };
  $$("[data-contato]").forEach(function (a) {
    var d = dados[a.dataset.contato], valor = a.querySelector("[data-valor]");
    if (d) {
      a.href = d.href;
      if (a.dataset.contato !== "email") { a.target = "_blank"; a.rel = "noopener"; }
      if (valor) valor.textContent = d.texto;
    } else {
      a.classList.add("pendente");
      if (valor) valor.textContent = "a definir"; else a.append(" (a definir)");
    }
  });

  /* ---------- Trilho: mostra em qual painel a pessoa está ---------- */
  var trilho = document.getElementById("trilho"), paineis = $$(".painel");
  var barras = paineis.map(function (p) {
    var a = document.createElement("a"), nome = document.createElement("span");
    a.href = "#" + p.id; nome.textContent = p.dataset.nome; a.append(nome); trilho.append(a);
    return a;
  });
  if ("IntersectionObserver" in window) {
    var olho = new IntersectionObserver(function (lista) {
      lista.forEach(function (x) {
        if (!x.isIntersecting) return;
        barras.forEach(function (b, n) { if (paineis[n] === x.target) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
        trilho.classList.toggle("claro", x.target.classList.contains("escuro"));
      });
    }, { rootMargin: "-50% 0px -50% 0px" });
    paineis.forEach(function (p) { olho.observe(p); });
  }

  /* ---------- O F da logo, montado uma vez na abertura ---------- */
  var tela = document.getElementById("efe"), ctx = tela.getContext("2d");
  var BRANCO = "#fff", VERDE = "#35e08a", VERDE2 = "#17965a", LADO = 16, DURA = 1700;
  var semente = 7, sorte = function () { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };
  var pontos = [];
  function bloco(x, y, w, h, cor) {
    for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) {
      // destino na grade, origem espalhada em volta e o giro do caminho
      pontos.push({ x: (x + i) * LADO + 72, y: (y + j) * LADO + 32, cor: cor, dx: sorte() * 640, dy: sorte() * 560, a: sorte(), b: sorte() });
    }
  }
  bloco(0, 0, 8, 31, BRANCO);
  [[0, 12, [[21, 6, VERDE], [28, 3, VERDE]]], [5, 6, [[15, 9, VERDE], [25, 3, VERDE2]]], [12, 8, [[17, 6, VERDE], [24, 3, VERDE]]], [17, 4, [[13, 6, VERDE]]]].forEach(function (l) {
    bloco(8, l[0], l[1], 4, BRANCO);
    l[2].forEach(function (b) { bloco(b[0], l[0], b[1], 4, b[2]); });
  });

  function desenhar(m) {
    ctx.clearRect(0, 0, tela.width, tela.height);
    pontos.forEach(function (p) {
      var f = Math.max(0, Math.min(1, m * 1.6 - p.a * .6)); f = f * f * (3 - 2 * f);
      var roda = p.b * 6.28 + f * 4, longe = Math.sin(f * Math.PI) * LADO * (2 + p.a * 7);
      ctx.globalAlpha = Math.min(1, .15 + f);
      ctx.fillStyle = p.cor;
      ctx.fillRect(p.dx + (p.x - p.dx) * f + Math.cos(roda) * longe, p.dy + (p.y - p.dy) * f + Math.sin(roda) * longe, LADO - 1.6, LADO - 1.6);
    });
  }
  var inicio = null;
  function quadro(t) {
    if (inicio === null) inicio = t;
    var m = Math.min(1, (t - inicio) / DURA);
    desenhar(m);
    if (m < 1) requestAnimationFrame(quadro);
  }
  requestAnimationFrame(quadro);
})();
