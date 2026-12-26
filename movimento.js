// Contatos, telas da abertura e pedido pelo WhatsApp
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Contatos (ver contatos.js) ---------- */
  var c = window.CONTATOS || {};
  var ig = (c.instagram || "").trim().replace(/^@/, "");
  var zap = (c.whatsapp || "").replace(/\D/g, "");
  var mail = (c.email || "").trim(), local = zap.replace(/^55/, "");
  var linkZap = function (msg) { return "https://wa.me/" + zap + "?text=" + encodeURIComponent(msg); };
  var dados = {
    instagram: ig && { href: "https://www.instagram.com/" + encodeURIComponent(ig) + "/", texto: "@" + ig },
    whatsapp: zap && { href: linkZap("Olá! Vim pelo site da Firmesoft."), texto: "(" + local.slice(0, 2) + ") " + local.slice(2, -4) + "-" + local.slice(-4) },
    email: mail && { href: "mailto:" + mail, texto: mail }
  };
  $$("[data-contato]").forEach(function (a) {
    var d = dados[a.dataset.contato], valor = $("[data-valor]", a);
    if (!d) { a.hidden = true; return; }
    a.href = d.href; if (valor) valor.textContent = d.texto;
    if (a.dataset.contato !== "email") { a.target = "_blank"; a.rel = "noopener"; }
  });

  /* ---------- Telas da abertura ---------- */
  var abas = $$("#visor-abas button"), telas = $$("#visor-telas picture");
  abas.forEach(function (b, i) {
    b.addEventListener("click", function () {
      abas.forEach(function (x, n) { x.setAttribute("aria-pressed", n === i); telas[n].hidden = n !== i; });
    });
  });

  /* ---------- Pedido ---------- */
  var ramo = $("#ramo"), resumo = $("#resumo");
  ["PDV e caixa", "Estoque", "Clientes", "Contas a pagar e receber", "Agenda", "Entregas", "Equipe e acessos", "Relatórios"].forEach(function (nome) {
    var l = document.createElement("label"), e = document.createElement("input");
    e.type = "checkbox"; e.value = nome; l.append(e, nome); $("#pecas").appendChild(l);
  });
  $("#pedido").addEventListener("submit", function (e) {
    e.preventDefault();
    var n = ramo.value.trim(), itens = $$("#pecas input:checked").map(function (x) { return x.value; }).join(", ").toLowerCase().replace("pdv", "PDV");
    if (!n && !itens) { resumo.textContent = "Informe o ramo da empresa ou marque pelo menos um item."; ramo.focus(); return; }
    if (!zap) { resumo.textContent = "O WhatsApp ainda não foi definido."; return; }
    resumo.textContent = "";
    window.open(linkZap("Olá! Vim pelo site da Firmesoft." + (n ? " Minha empresa é do ramo: " + n + "." : "") + (itens ? " Quero controlar: " + itens + "." : "") + (window.VISITA ? VISITA.final : "")), "_blank", "noopener");
    if (window.VISITA) VISITA.montou(n, itens || "Sem itens marcados");
  });
})();
