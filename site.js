(function () {
  "use strict";
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  /* ---------- Contatos (ver contatos.js) ---------- */
  var c = window.CONTATOS || {};
  var ig = (c.instagram || "").trim().replace(/^@/, "");
  var zap = (c.whatsapp || "").replace(/\D/g, "");
  var mail = (c.email || "").trim(), local = zap.replace(/^55/, "");
  var link = (c.linkedin || "").trim();
  if (!/^https:\/\/([a-z]+\.)?linkedin\.com\//i.test(link)) link = "";
  var OLA = "Olá, vim pela Firmesoft.";
  var dados = {
    linkedin: link && { href: link, texto: "LinkedIn" },
    instagram: ig && { href: "https://www.instagram.com/" + encodeURIComponent(ig) + "/", texto: "@" + ig },
    whatsapp: zap && { href: "https://wa.me/" + zap + "?text=" + encodeURIComponent(OLA), texto: "(" + local.slice(0, 2) + ") " + local.slice(2, -4) + "-" + local.slice(-4) },
    email: mail && { href: "mailto:" + mail, texto: mail }
  };
  $$("[data-contato]").forEach(function (a) {
    var d = dados[a.dataset.contato], valor = a.querySelector("[data-valor]");
    if (a.dataset.contato === "linkedin") { if (!d) return; a.parentNode.hidden = false; }
    if (d) {
      a.href = d.href;
      if (a.dataset.contato !== "email") { a.target = "_blank"; a.rel = "noopener"; }
      if (valor) valor.textContent = d.texto;
    } else {
      a.classList.add("pendente");
      if (valor) valor.textContent = "a definir"; else if (!a.closest(".redes")) a.append(" (a definir)");
    }
  });

  /* ---------- Mensagem do WhatsApp conforme o sistema escolhido ----------
     "frase" completa "gostaria de..."; "partes" são os botões de "O que ele precisa ter?" */
  var SISTEMAS = {
    posto: { nome: "Posto de combustível", frase: "um sistema para posto de combustível", partes: ["Vendas na pista e na loja", "Caixa por turno", "Tanques e previsão", "Frota e venda a prazo", "Troca de óleo", "Contas a pagar e a receber"] },
    academia: { nome: "Academia", frase: "um sistema para academia", partes: ["Alunos e planos", "Mensalidades", "Presença", "Turmas e reservas", "Financeiro"] },
    mercado: { nome: "Supermercado", frase: "um sistema para supermercado", partes: ["Frente de caixa", "Estoque", "Validade", "Reposição", "Venda a prazo", "Financeiro"] },
    pet: { nome: "Pet shop", frase: "um sistema para pet shop", partes: ["Agenda de banho e tosa", "Ficha do animal", "Vendas e caixa", "Estoque", "Financeiro"] },
    sushi: { nome: "Sushi", frase: "um sistema para restaurante de sushi", partes: ["Pedidos do salão", "Pedidos da entrega", "Fila da cozinha", "Insumos", "Caixa"] },
    medida: { nome: "Personalizado", frase: "montar um sistema personalizado", partes: ["Vendas", "Caixa", "Estoque", "Clientes", "Agenda", "Equipe", "Financeiro"] }
  };
  function texto(tipo, partes, ramo) {
    var fim = tipo === "medida" ? (ramo ? " para o meu negócio: " + ramo : " para a minha empresa") : "";
    var lista = partes.map(function (p) { return p.charAt(0).toLowerCase() + p.slice(1); });
    if (lista.length > 1) lista.push(lista.splice(-2).join(" e "));
    return OLA + " Vi o site e gostaria de " + SISTEMAS[tipo].frase + fim + "." + (lista.length ? " Quero que tenha: " + lista.join(", ") + "." : "");
  }
  // data-montou é o resumo que o contador registra; o ramo digitado não vai junto
  function mensagem(a, tipo, partes, ramo) {
    if (zap) a.href = "https://wa.me/" + zap + "?text=" + encodeURIComponent(texto(tipo, partes, ramo));
    a.dataset.montou = SISTEMAS[tipo].nome + (partes.length ? " | " + partes.join(", ") : "");
  }
  $$("[data-sistema]").forEach(function (a) { mensagem(a, a.dataset.sistema, [], ""); });

  var tipos = document.getElementById("tipos"), partes = document.getElementById("partes"), ramo = document.getElementById("ramo");
  function opcao(onde, tipo, nome, valor, rotulo) {
    var l = document.createElement("label"), i = document.createElement("input"), s = document.createElement("span");
    i.type = tipo; i.name = nome; i.value = valor; s.textContent = rotulo; l.append(i, s); onde.append(l);
    return i;
  }
  var mexeu = false;
  function atualizar() {
    var tipo = tipos.querySelector(":checked").value;
    var marcadas = Array.prototype.map.call(partes.querySelectorAll(":checked"), function (i) { return i.value; });
    var r = tipo === "medida" ? ramo.value.trim().replace(/[.\s]+$/, "") : "";
    document.getElementById("mensagem").textContent = texto(tipo, marcadas, r);
    // depois que a pessoa escolhe, os botões gerais do site levam a mesma mensagem
    $$('[data-contato="whatsapp"]:not([data-sistema])').forEach(function (a) { if (mexeu || a.hasAttribute("data-montado")) mensagem(a, tipo, marcadas, r); });
  }
  function escolher(tipo) {
    tipos.querySelector('[value="' + tipo + '"]').checked = true;
    partes.textContent = "";
    SISTEMAS[tipo].partes.forEach(function (p) { opcao(partes, "checkbox", "parte", p, p); });
    document.getElementById("campo-ramo").hidden = tipo !== "medida";
    atualizar();
  }
  Object.keys(SISTEMAS).forEach(function (k) { opcao(tipos, "radio", "tipo", k, SISTEMAS[k].nome); });
  escolher("medida");
  tipos.addEventListener("change", function (e) { mexeu = true; escolher(e.target.value); });
  partes.addEventListener("change", function () { mexeu = true; atualizar(); });
  ramo.addEventListener("input", function () { mexeu = true; atualizar(); });
  document.getElementById("montar").addEventListener("submit", function (e) { e.preventDefault(); });
  $$("[data-tipo]").forEach(function (a) { a.addEventListener("click", function () { mexeu = true; escolher(a.dataset.tipo); }); });

  /* ---------- Menu: abre no celular e marca a parte que está na tela ---------- */
  var menu = document.getElementById("menu"), abre = document.querySelector(".abre-menu");
  var GRUPO = { vendas: "vendas", caixa: "vendas", estoque: "vendas", financeiro: "vendas", posto: "posto", academia: "academia", ramos: "monte", monte: "monte", como: "como", situacao: "como", duvidas: "duvidas" };
  function abrirMenu(sim) { menu.classList.toggle("aberto", sim); abre.setAttribute("aria-expanded", String(sim)); }
  abre.addEventListener("click", function () { abrirMenu(!menu.classList.contains("aberto")); });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) abrirMenu(false); });
  document.addEventListener("click", function (e) { if (!e.target.closest(".topo")) abrirMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menu.classList.contains("aberto")) { abrirMenu(false); abre.focus(); } });
  var flutuante = document.getElementById("flutuante");
  function marcarMenu(id) {
    $$("#menu a[href^='#']").forEach(function (a) {
      if (a.getAttribute("href") === "#" + GRUPO[id]) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
    // O botão flutuante acompanha o ramo, até a pessoa montar o sistema dela
    if (!mexeu && dados.whatsapp) {
      if (id === "posto" || id === "academia") mensagem(flutuante, id, [], "");
      else { flutuante.href = dados.whatsapp.href; delete flutuante.dataset.montou; }
    }
    flutuante.classList.toggle("some", id === "inicio" || id === "contato"); // nessas duas já há um botão à vista
  }

  if ("IntersectionObserver" in window) {
    var olho = new IntersectionObserver(function (lista) {
      lista.forEach(function (x) { if (x.isIntersecting) marcarMenu(x.target.id); });
    }, { rootMargin: "-50% 0px -50% 0px" });
    $$("[data-parte]").forEach(function (p) { olho.observe(p); });
  }

  /* ---------- Rolagem: andamento no topo, tela da abertura e faixa dos ramos ---------- */
  var calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var andamento = document.getElementById("andamento"), palco = document.getElementById("palco"), faixa = document.getElementById("faixa"), marcado = false;
  function rolar() {
    marcado = false;
    var y = window.scrollY, total = document.documentElement.scrollHeight - innerHeight;
    andamento.style.setProperty("--lido", total > 0 ? Math.min(1, y / total) : 0);
    if (calmo) return;
    if (y < innerHeight * 2) palco.style.setProperty("--p", Math.min(1, y / (innerHeight * .55)));
    if (y < innerHeight * 3) faixa.style.transform = "translateX(" + (-y * .45 - 40) + "px)";
  }
  if (calmo) palco.style.setProperty("--p", 1);
  addEventListener("scroll", function () { if (!marcado) { marcado = true; requestAnimationFrame(rolar); } }, { passive: true });
  addEventListener("resize", rolar); rolar();

  /* ---------- Abas dos ramos prontos e telas de cada um ---------- */
  var abas = document.getElementById("abas"), botoesAba = $$("#abas button");
  function abrirRamo(id) {
    botoesAba.forEach(function (b) {
      var sim = b.getAttribute("aria-controls") === id, parte = document.getElementById(b.getAttribute("aria-controls"));
      b.setAttribute("aria-selected", String(sim)); b.tabIndex = sim ? 0 : -1;
      if (sim && parte.hidden) parte.classList.add("troca");
      parte.hidden = !sim;
    });
  }
  botoesAba.forEach(function (b, n) {
    var parte = document.getElementById(b.getAttribute("aria-controls"));
    parte.setAttribute("role", "tabpanel"); parte.removeAttribute("aria-label"); parte.setAttribute("aria-labelledby", b.id);
    b.addEventListener("click", function () { abrirRamo(parte.id); });
    b.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      var outra = botoesAba[(n + 1) % botoesAba.length]; abrirRamo(outra.getAttribute("aria-controls")); outra.focus();
    });
  });
  abas.hidden = false; abrirRamo("posto");
  // Links para Posto e Academia abrem a aba certa antes de rolar até ela
  function irParaRamo() {
    var id = location.hash.slice(1);
    if (id === "posto" || id === "academia") { abrirRamo(id); abas.scrollIntoView(); }
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[href='#posto'], a[href='#academia']");
    if (a) { e.preventDefault(); history.pushState(null, "", a.getAttribute("href")); irParaRamo(); }
  });
  addEventListener("popstate", irParaRamo); irParaRamo();

  /* ---------- Caixa: a pessoa escolhe o turno e vê a conferência ---------- */
  var turnos = document.getElementById("turnos");
  function verTurno(botao) {
    $$("[data-caixa]").forEach(function (d) { d.textContent = "R$\u00a0" + botao.dataset.valor; });
    $$("#turnos button").forEach(function (b) { b.setAttribute("aria-pressed", String(b === botao)); });
  }
  turnos.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) verTurno(b); });
  turnos.hidden = false; verTurno(turnos.querySelector("button"));

  /* ---------- Telas: escolher qual ver e ampliar ---------- */
  var lupa = document.getElementById("lupa"), area = lupa.querySelector(".area");
  // Amplia o mesmo recorte da página, sem mostrar o resto da imagem
  function ampliar(figura) {
    if (!lupa.showModal) return;
    area.textContent = "";
    Array.prototype.forEach.call(figura.children, function (r) {
      var copia = r.cloneNode(true), i = copia.querySelector("img");
      i.loading = "eager"; i.classList.remove("clicavel"); area.append(copia);
    });
    lupa.showModal(); area.scrollLeft = area.scrollTop = 0;
  }
  lupa.addEventListener("click", function (e) { if (e.target === lupa || e.target.closest(".fecha")) lupa.close(); });
  $$(".visor").forEach(function (v) {
    var telas = Array.prototype.slice.call(v.querySelectorAll("figure")), barra = document.createElement("div"), atual = 0;
    barra.className = "escolha";
    var botoes = telas.map(function (f, n) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = f.dataset.nome;
      b.addEventListener("click", function () { mostrar(n); });
      f.addEventListener("click", function () { ampliar(f); });
      f.querySelectorAll("img").forEach(function (i) { i.classList.add("clicavel"); });
      barra.append(b); return b;
    });
    function mostrar(n) {
      if (n !== atual) telas[n].classList.add("troca");
      atual = n;
      telas.forEach(function (f, k) { f.hidden = k !== n; botoes[k].setAttribute("aria-pressed", String(k === n)); });
    }
    var mais = document.createElement("button"); mais.type = "button"; mais.className = "ampliar";
    mais.innerHTML = '<svg class="icone" aria-hidden="true"><use href="#i-ampliar"/></svg>Ampliar tela';
    mais.addEventListener("click", function () { ampliar(telas[atual]); });
    barra.append(mais); v.append(barra); mostrar(0);
  });

  /* ---------- Entrada suave das partes, só para quem aceita movimento ---------- */
  if ("IntersectionObserver" in window && !calmo) {
    var entra = new IntersectionObserver(function (lista) {
      lista.forEach(function (x) { if (x.isIntersecting) { x.target.classList.remove("espera"); entra.unobserve(x.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    $$(".cartoes li, .etapas li, .peca, .situacao > div").forEach(function (e) {
      if (e.getBoundingClientRect().top > innerHeight) { e.classList.add("suave", "espera"); entra.observe(e); }
    });
  }

  /* ---------- O F da logo, montado uma vez quando o contato aparece ---------- */
  var tela = document.getElementById("efe"), ctx = tela.getContext("2d");
  var BRANCO = "#081426", VERDE = "#fff", VERDE2 = "#0b6e3d", LADO = 16, DURA = 1700;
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
  if (calmo || !("IntersectionObserver" in window)) desenhar(1);
  else {
    desenhar(0);
    new IntersectionObserver(function (l, eu) { if (l[0].isIntersecting) { eu.disconnect(); requestAnimationFrame(quadro); } }, { threshold: .35 }).observe(tela);
  }
})();
