(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var anima = document.documentElement.classList.contains("anima");
  var limita = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var trecho = function (p, a, b) { return limita((p - a) / (b - a)); };
  var suave = function (t) { return t * t * (3 - 2 * t); };
  var num = function (v) { return v.toLocaleString("pt-BR"); };
  var cria = function (tag, classe, texto) { var e = document.createElement(tag); if (classe) e.className = classe; if (texto) e.textContent = texto; return e; };

  /* ---------- Ligar e parar o movimento ---------- */
  var chave = $("#chave");
  chave.innerHTML = anima ? '<i></i><i></i>' : 'Ligar o movimento';
  if (anima) { chave.setAttribute("aria-label", "Parar o movimento"); chave.title = "Parar o movimento"; }
  chave.addEventListener("click", function () {
    try { localStorage.setItem("pausado", anima ? "1" : "0"); } catch (e) {}
    location.reload();
  });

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
    if (d) {
      a.href = d.href;
      if (a.dataset.contato !== "email") { a.target = "_blank"; a.rel = "noopener"; }
      if (valor) valor.textContent = d.texto;
    } else {
      a.classList.add("pendente");
      if (valor) valor.textContent = "a definir"; else a.append(" (a definir)");
    }
  });

  /* ---------- Desenhos em pixels ----------
     Cada desenho é uma lista de quadradinhos numa grade de 32 por 32.
     cor() e sobe() podem mudar com o andamento p (0 a 1) da rolagem. */
  var BRANCO = [255, 255, 255], VERDE = [53, 224, 138], VERDE2 = [23, 150, 90], AZUL = [36, 66, 107], AZUL2 = [20, 42, 74], AMBAR = [255, 194, 75], POEIRA = [24, 48, 84];
  function bloco(lista, x, y, w, h, cor, extra) {
    for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) {
      var q = { x: x + i, y: y + j, cor: cor };
      if (extra) for (var k in extra) q[k] = extra[k];
      lista.push(q);
    }
  }

  // O F da logo
  var logo = [];
  bloco(logo, 0, 0, 8, 31, BRANCO);
  [[0, 12, [[21, 6, VERDE], [28, 3, VERDE]]], [5, 6, [[15, 9, VERDE], [25, 3, VERDE2]]], [12, 8, [[17, 6, VERDE], [24, 3, VERDE]]], [17, 4, [[13, 6, VERDE]]]].forEach(function (l) {
    bloco(logo, 8, l[0], l[1], 4, BRANCO);
    l[2].forEach(function (b, n) { bloco(logo, b[0], l[0], b[1], 4, b[2], { vai: function (p, t) { return anima ? (1 + Math.sin(t / 700 + l[0] * .5 - n * .6)) * (.35 + p * 2.2) * (n + 1) * .5 : 0; } }); });
  });

  // Bomba: o visor conta os litros e o nível baixa
  var FONTE = { 0: "111101101101111", 1: "010110010010111", 2: "111001111100111", 3: "111001111001111", 4: "101101111001001", 5: "111100111001111", 6: "111100111101111", 7: "111001001001001", 8: "111101111101111", 9: "111101111001111" };
  var posto = [], VENDA = 2400;
  var vendido = function (p) { return Math.round(trecho(p, .05, .8) * VENDA / 10) * 10; };
  bloco(posto, 1, 30, 21, 2, VERDE2);
  bloco(posto, 2, 0, 19, 2, BRANCO); bloco(posto, 2, 2, 1, 28, BRANCO); bloco(posto, 20, 2, 1, 28, BRANCO);
  bloco(posto, 3, 10, 17, 1, BRANCO);
  for (var y = 0; y < 5; y++) for (var x = 0; x < 15; x++) (function (x, y) {
    posto.push({ x: 4 + x, y: 4 + y - .5, cor: function (p) {
      var t = String(vendido(p)); while (t.length < 4) t = "0" + t;
      var d = Math.floor(x / 4), col = x % 4;
      return col < 3 && FONTE[t[d]][y * 3 + col] === "1" ? AMBAR : AZUL2;
    } });
  })(x, y);
  for (y = 0; y < 17; y++) for (x = 0; x < 15; x++) (function (x, y) {
    posto.push({ x: 4 + x, y: 12 + y, cor: function (p, t) {
      var nivel = 1 + trecho(p, .05, .8) * 9 + (anima ? Math.sin(x * .7 + t / 350) * .6 : 0);
      return y < nivel ? AZUL2 : y < nivel + 1 ? VERDE : VERDE2;
    } });
  })(x, y);
  var mangueira = [];
  bloco(mangueira, 21, 14, 3, 1); bloco(mangueira, 24, 14, 1, 12); bloco(mangueira, 25, 26, 3, 1);
  for (y = 25; y >= 9; y--) mangueira.push({ x: 28, y: y });
  mangueira.forEach(function (q, n) {
    q.cor = function (p, t) { return p > .05 && p < .8 && (((n - vendido(p) / 26 - (anima ? t / 160 : 0)) % 8) + 8) % 8 < 3 ? VERDE : BRANCO; };
    posto.push(q);
  });
  bloco(posto, 27, 4, 3, 5, AMBAR); bloco(posto, 24, 4, 3, 2, AMBAR);

  // Alunos: doze pessoas, três somem aos poucos
  var academia = [], some = { 2: 9, 5: 14, 8: 11 };
  var diaDe = function (p) { return 1 + Math.floor(trecho(p, .05, .75) * 29); };
  for (var n = 0; n < 12; n++) (function (n) {
    var ax = (n % 4) * 8 + .5, ay = Math.floor(n / 4) * 11, sai = some[n] || 99;
    var some2 = function (p) { return anima && sai < 99 ? trecho(p, .05 + (sai - 1) / 29 * .7, .05 + (sai + 6) / 29 * .7) * (1 - trecho(p, .76, .9)) : 0; };
    var extra = {
      vai: function (p, t, q) { return some2(p) * q.r1 * 11; },
      sobe: function (p, t, q) { return some2(p) * q.r2 * 9 + (anima && diaDe(p) < sai ? Math.max(0, Math.sin(t / 260 + n * 1.7 + p * 14)) * .8 : 0); }
    };
    var cor = function (p) {
      var dia = diaDe(p);
      if (dia < sai) return n % 3 ? VERDE : BRANCO;
      return p > .78 ? AMBAR : dia - sai < 4 ? VERDE2 : AZUL;
    };
    bloco(academia, ax + 2, ay, 3, 3, cor, extra);
    bloco(academia, ax + 1, ay + 3.5, 5, 3, cor, extra);
    bloco(academia, ax + 1, ay + 6.5, 2, 3, cor, extra); bloco(academia, ax + 4, ay + 6.5, 2, 3, cor, extra);
  })(n);

  // Carrinho: os produtos caem dentro dele
  var mercado = [];
  bloco(mercado, 0, 7, 4, 2, VERDE); bloco(mercado, 4, 8, 1, 3, BRANCO);
  for (y = 0; y < 13; y++) { bloco(mercado, 5 + Math.floor(y / 4), 10 + y, 1, 1, BRANCO); bloco(mercado, 31 - Math.floor(y / 4), 10 + y, 1, 1, BRANCO); }
  bloco(mercado, 8, 22, 21, 1, BRANCO); bloco(mercado, 9, 25, 19, 1, BRANCO); bloco(mercado, 8, 23, 1, 2, BRANCO);
  bloco(mercado, 10, 27, 4, 4, VERDE); bloco(mercado, 23, 27, 4, 4, VERDE);
  var produtos = [["Leite", 9, 15, 5, 7, BRANCO, AZUL], ["Arroz", 15, 13, 6, 9, VERDE, BRANCO], ["Café", 22, 16, 5, 6, AMBAR, AZUL2], ["Sabão", 9, 10, 5, 4, VERDE2, BRANCO], ["Feijão", 22, 11, 6, 4, VERDE, VERDE2]];
  produtos.forEach(function (q, i) {
    var a = .06 + i * .14;
    for (var j = 0; j < q[4]; j++) for (var k = 0; k < q[3]; k++) {
      var rotulo = j >= 2 && j < 4 && q[4] > 3;
      mercado.push({ x: q[1] + k, y: q[2] + j, cor: rotulo ? q[6] : q[5], sobe: function (p) { var f = 1 - trecho(p, a, a + .13); return f * f * 34; } });
    }
  });

  // Outros ramos: cada desenho é uma regra que diz a cor de cada quadradinho
  function pintar(regra) {
    var l = [];
    for (var y = 0; y < 32; y++) for (var x = 0; x < 32; x++) { var c = regra(x, y); if (c) l.push({ x: x, y: y, cor: c }); }
    return l;
  }
  var oval = function (x, y, cx, cy, rx, ry) { var a = (x - cx) / rx, b = (y - cy) / ry; return a * a + b * b <= 1; };
  var SALMAO = [255, 128, 92];
  var ramos = {
    pet: { nome: "Pet shop", pecas: ["Agenda", "Clientes", "Estoque"], fala: "Agenda de banho e tosa, ficha de cada bichinho com o nome do dono, e a ração que está acabando na prateleira.",
      d: pintar(function (x, y) { return oval(x, y, 15.5, 22, 9, 7.6) ? VERDE : oval(x, y, 3.5, 13.5, 3.4, 4.8) || oval(x, y, 27.5, 13.5, 3.4, 4.8) || oval(x, y, 10.5, 5.5, 3.6, 5.2) || oval(x, y, 20.5, 5.5, 3.6, 5.2) ? BRANCO : null; }) },
    sushi: { nome: "Sushi", pecas: ["PDV e caixa", "Entregas", "Estoque"], fala: "PDV do salão e pedidos de entrega na mesma fila, o custo de cada combinado e o peixe controlado pela validade.",
      d: pintar(function (x, y) { var r = Math.sqrt((x - 15.5) * (x - 15.5) + (y - 15.5) * (y - 15.5)); return r > 13.6 ? null : r > 11.2 ? VERDE2 : r > 5.4 ? BRANCO : x > 16 && y < 16 ? VERDE : SALMAO; }) },
    outro: { nome: "Outro ramo", pecas: ["PDV e caixa", "Clientes", "Agenda"], fala: "Oficina, salão, clínica, loja, restaurante. Se tem rotina, dá para virar sistema. Conte a sua, e o sistema é desenhado em volta dela.", d: [] }
  };
  [[8, 1, 16, 4], [5, 4, 5, 6], [22, 4, 5, 10], [17, 13, 7, 4], [13, 16, 5, 6]].forEach(function (q) {
    for (var j = 0; j < q[3]; j++) for (var i = 0; i < q[2]; i++) {
      var x = q[0] + i, y = q[1] + j;
      if (!ramos.outro.d.some(function (o) { return o.x === x && o.y === y; })) ramos.outro.d.push({ x: x, y: y, cor: BRANCO });
    }
  });
  bloco(ramos.outro.d, 13, 25, 5, 5, VERDE);

  mercado.forEach(function (q) { q.vai = function (p) { return anima ? (p - .6) * 7 : 0; }; });

  var cenas = {
    logo: { d: logo, texto: function () { return anima ? "Toque no F e veja o que acontece" : ""; } },
    posto: { d: posto, texto: function (p) { return p > .84 ? "Caixa: esperado 189,35, contado 177,35. Faltam 12,00." : "Vendido: " + num(vendido(p)) + " L. Tanque: " + num(8900 - vendido(p)) + " L. (exemplo)"; } },
    academia: { d: academia, texto: function (p) { return p > .78 ? "3 alunos sumiram. Ainda dá tempo de chamar." : "Dia " + diaDe(p) + " do mês (exemplo)"; } },
    mercado: { d: mercado, texto: function (p) {
      if (p > .8) return "Café: restam 4 no estoque. Hora de repor. (exemplo)";
      var i = Math.floor((p - .12) / .14); return i < 0 ? "Carrinho vazio" : "Saiu do estoque: " + produtos[Math.min(4, i)][0].toLowerCase();
    } }
  };

  Object.keys(ramos).forEach(function (r) { cenas[r] = { d: ramos[r].d, texto: function () { return ramos[r].nome; } }; });

  /* ---------- Os pixels ----------
     Tudo aqui é função da rolagem: "quadros" diz em que ponto da página um
     desenho vira o próximo, e cada pixel anda um pouco a cada passo do dedo. */
  var tela = $("#pixels"), ctx = tela.getContext("2d"), leitura = $("#leitura"), historia = $("#historia");
  var N = 0, k, i, L = 0, A = 0, VH = 0, LG = 0, cel = false, dpr = 1, lado = 10, ox = 0, oy = 0, pts = [], alvos = {}, rato = { x: -999, y: -999 };
  for (k in cenas) N = Math.max(N, cenas[k].d.length);
  N += 70; // sobram alguns para a poeira do fundo
  var semente = 7, sorte = function () { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };
  for (i = 0; i < N; i++) pts.push({ a: sorte(), b: sorte(), c: sorte(), dx: 0, dy: 0, vx: 0, vy: 0, cr: 24, cg: 48, cb: 84 });
  // Cada pixel ganha um lugar em cada desenho, perto de onde já estava
  for (k in cenas) {
    var fila = cenas[k].d.map(function (q) { q.r1 = sorte() - .5; q.r2 = sorte() - .5; return { q: q, o: q.y + q.x * .25 + sorte() * 10 }; }).sort(function (a, b) { return a.o - b.o; });
    alvos[k] = pts.map(function () { return null; });
    fila.forEach(function (f, j) { alvos[k][Math.floor(j * N / fila.length)] = f.q; });
  }

  function medirTela() {
    var l = tela.clientWidth, a = tela.clientHeight, d = Math.min(2, window.devicePixelRatio || 1);
    if (l !== L || a !== A || d !== dpr) { L = l; A = a; dpr = d; tela.width = Math.round(L * dpr); tela.height = Math.round(A * dpr); }
    lado = Math.max(4, Math.floor(cel ? Math.min(L * .8, A - 66) / 32 : Math.min(L * .4, A * .72) / 32));
    ox = Math.round((cel ? L * .5 : L * .74) - lado * 16); oy = Math.round(cel ? 16 : (A - lado * 32) / 2 - A * .03);
  }

  // Onde o pixel o fica no desenho q (ou solto no fundo, se q for vazio)
  function lugar(o, q, p, t, s) {
    if (q) {
      s.x = ox + (q.x + (q.vai ? q.vai(p, t, q) : 0)) * lado;
      s.y = oy + (q.y - (q.sobe ? q.sobe(p, t, q) : 0)) * lado;
      s.s = lado - Math.max(1, lado * .1); s.c = typeof q.cor === "function" ? q.cor(p, t) : q.cor;
    } else {
      s.x = cel ? o.a * L : L * (.46 + o.a * .54); s.y = o.b * A; s.s = lado * (.35 + o.c * .5); s.c = POEIRA;
      if (anima) { s.x += Math.sin(t / 2600 + o.c * 9) * 10; s.y += Math.cos(t / 3100 + o.a * 9) * 14; }
    }
    return s;
  }
  var S1 = {}, S2 = {};
  function desenhar(e, t, dt, vel) {
    var de = e.antes ? alvos[e.antes] : null, para = alvos[e.nome], volta = 1 - Math.pow(.86, dt / 16), atrito = Math.pow(.9, dt / 16), tom = anima ? 1 - Math.pow(.78, dt / 16) : 1, raio = lado * 5;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, L, A);
    for (var camada = 0; camada < 2; camada++) for (var j = 0; j < N; j++) {
      var o = pts[j], q0 = de ? de[j] : null, q1 = para[j];
      if ((q0 && e.m < 1 || q1 ? 1 : 0) !== camada) continue; // poeira atrás, desenho na frente
      var b = lugar(o, q1, e.p, t, S2), x = b.x, y = b.y, s = b.s, r = b.c[0], g = b.c[1], z = b.c[2];
      if (e.m < 1) {
        var a = lugar(o, q0, e.pAntes, t, S1), f = suave(limita(e.m * 1.6 - o.a * .6)), roda = o.b * 6.28 + f * 4, longe = Math.sin(f * Math.PI) * lado * (2 + o.c * 7);
        x = a.x + (x - a.x) * f + Math.cos(roda) * longe; y = a.y + (y - a.y) * f + Math.sin(roda) * longe; s = a.s + (s - a.s) * f;
        r = a.c[0] + (r - a.c[0]) * f; g = a.c[1] + (g - a.c[1]) * f; z = a.c[2] + (z - a.c[2]) * f;
      }
      if (anima) {
        // os pixels se esticam com a velocidade da rolagem e fogem do mouse
        var ax = 0, ay = -vel * (.1 + o.c * .8), dx = x - rato.x, dy = y - rato.y, d = Math.sqrt(dx * dx + dy * dy);
        if (camada && d < raio) { var h = (1 - d / raio) * lado * 2.6 / (d || 1); ax += dx * h; ay += dy * h; }
        o.dx += (ax - o.dx) * volta + o.vx * dt / 16; o.dy += (ay - o.dy) * volta + o.vy * dt / 16; o.vx *= atrito; o.vy *= atrito;
        x += o.dx; y += o.dy;
      }
      o.x = x; o.y = y; o.cr += (r - o.cr) * tom; o.cg += (g - o.cg) * tom; o.cb += (z - o.cb) * tom;
      ctx.fillStyle = "rgb(" + (o.cr | 0) + "," + (o.cg | 0) + "," + (o.cb | 0) + ")";
      ctx.fillRect(x, y, s, s);
    }
  }
  function estourar(cx, cy) {
    pts.forEach(function (o) {
      var dx = o.x - cx, dy = o.y - cy, d = Math.sqrt(dx * dx + dy * dy) || 1, f = lado * (2.2 + Math.random() * 4) * Math.max(.25, 1 - d / (lado * 40));
      o.vx += dx / d * f; o.vy += dy / d * f;
    });
  }
  function noCanvas(e) { var b = tela.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; }
  if (anima) {
    window.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") rato = noCanvas(e); });
    historia.addEventListener("click", function (e) {
      if (e.target.closest("a, button, .fala > *")) return;
      var m = noCanvas(e); if (m.x > ox - lado * 3 && m.x < ox + lado * 35 && m.y > oy - lado * 3 && m.y < oy + lado * 35) estourar(m.x, m.y);
    });
  }

  /* ---------- Outros ramos ---------- */
  var ramoVisto = null, botaoRamo = {};
  function mostrarRamo(r) {
    if (r === ramoVisto) return;
    ramoVisto = r; $("#ramo-texto").textContent = ramos[r].fala;
    $("#ramo-botao").textContent = r === "outro" ? "Montar para o meu negócio" : "Montar para " + ramos[r].nome.toLowerCase();
    for (var k in botaoRamo) botaoRamo[k].setAttribute("aria-pressed", k === r);
  }
  Object.keys(ramos).forEach(function (r) {
    var b = botaoRamo[r] = cria("button", "", ramos[r].nome); b.type = "button"; $("#lista-ramos").appendChild(b);
    // tocar num ramo leva a página até o ponto em que ele aparece montado
    b.addEventListener("click", function () { window.scrollTo(0, quadros.filter(function (q) { return q.nome === r; })[0].m1 + 6); });
  });
  mostrarRamo("pet");
  $("#ramo-botao").addEventListener("click", function () {
    var r = ramos[ramoVisto]; escolhidas = r.pecas.slice(); montar();
    ramo.value = ramoVisto === "outro" ? "" : r.nome; $("#obra-nome").textContent = ramo.value || "Seu negócio";
  });

  /* ---------- Medidas da página ---------- */
  var passos = $$(".passo"), quadros = [], vindos = [], palavras = [], telasSec = $(".telas"), trilhoTelas = $("#trilho-telas"), faixa = {}, altoTopo = 0, altoDoc = 0;
  function topoDe(e) { var y = 0; while (e) { y += e.offsetTop; e = e.offsetParent; } return y; }

  if (anima) {
    // Separa os textos em palavras, para acenderem junto com a leitura
    passos.forEach(function (s, n) {
      if (!n) return;
      var grupo = { passo: n, partes: [] };
      $$(".fala > p:not(#ramo-texto), .fala li", s).forEach(function (el) {
        var ws = el.textContent.trim().split(/\s+/); el.textContent = "";
        grupo.partes.push({ el: el, on: 0, ws: ws.map(function (w, j) { var x = cria("span", "w", w); if (j) el.append(" "); el.append(x); return x; }) });
      });
      palavras.push(grupo);
    });
    vindos = $$(".sobe, .dores > h2, .dores > .guia, .lista-dores button, .monte-texto > *, .efe, .porque li, .duvidas details, .contato h2, .contato li, .borda").map(function (e) { e.classList.add("vem"); return { e: e, v: -1 }; });
  }
  function medir() {
    var vh = window.innerHeight, lg = window.innerWidth;
    // no celular a barra do navegador some e volta: isso não pode mexer no desenho
    if (lg !== LG || Math.abs(vh - VH) > 130) { VH = vh; LG = lg; }
    cel = LG <= 860; altoTopo = $(".topo").offsetHeight; altoDoc = document.documentElement.scrollHeight; medirTela();
    quadros = [];
    passos.forEach(function (s, n) {
      var y = topoDe(s), h = s.offsetHeight, m0 = y - VH * (cel ? .95 : .85), m1 = y - VH * (cel ? .5 : .08);
      if (!n) { m0 = -2; m1 = -1; }
      var p0 = Math.max(0, m1), p1 = Math.max(p0 + VH * .3, y + h - VH * (cel ? 1 : 1.05)), R = p1 - p0;
      s.p0 = p0; s.p1 = p1; s.m1 = m1; s.m0 = m0;
      if (s.dataset.cena !== "ramos") { quadros.push({ nome: s.dataset.cena, m0: m0, m1: m1, p0: p0, p1: p1 }); return; }
      quadros.push({ nome: "pet", m0: m0, m1: m1, p0: p0, p1: p0 + R * .25 });
      quadros.push({ nome: "sushi", m0: p0 + R * .28, m1: p0 + R * .5, p0: p0 + R * .5, p1: p0 + R * .6 });
      quadros.push({ nome: "outro", m0: p0 + R * .7, m1: p0 + R * .92, p0: p0 + R * .92, p1: p1 });
    });
    vindos.forEach(function (o) { o.y0 = topoDe(o.e) - VH * .98; o.y1 = Math.min(o.y0 + VH * .3, altoDoc - VH - 4); if (o.y1 <= o.y0) o.y0 = o.y1 - 160; });
    palavras.forEach(function (g) { g.partes.forEach(function (q) { q.y = topoDe(q.el); q.h = q.el.offsetHeight; }); });
    faixa = { y0: topoDe(telasSec) - altoTopo, y1: topoDe(telasSec) + $(".telas-rola").offsetHeight - VH, sobra: Math.max(0, trilhoTelas.scrollWidth - trilhoTelas.parentNode.clientWidth) };
  }

  /* ---------- Rolagem ---------- */
  var ys = window.scrollY, vel = 0, tAnt = 0, t0 = null, textoAnt = null, barra = $("#barra"), chegada = 0;
  function estado(y) {
    var n = 0; quadros.forEach(function (q, j) { if (y >= q.m0) n = j; });
    var q = quadros[n], a = quadros[n - 1];
    return { nome: q.nome, m: trecho(y, q.m0, q.m1), p: trecho(y, q.p0, q.p1), antes: a && a.nome, pAntes: a ? trecho(y, a.p0, a.p1) : 0 };
  }
  function escrever(e) {
    var nome = e.m < .5 && e.antes ? e.antes : e.nome, x = cenas[nome].texto(nome === e.nome ? e.p : e.pAntes);
    if (x !== textoAnt) { leitura.textContent = x; textoAnt = x; }
    if (ramos[nome]) mostrarRamo(nome);
  }
  function acender(y) {
    palavras.forEach(function (g) {
      var s = passos[g.passo], total = 0, feito = 0;
      if (y < s.m0 - VH || y > s.p1 + VH) return;
      g.partes.forEach(function (q) { total += q.ws.length; });
      // no computador o texto fica parado e a leitura avança; no celular vale a posição da linha
      var ate = trecho(y, s.m1 - VH * .25, s.p0 + (s.p1 - s.p0) * .7) * total;
      g.partes.forEach(function (q) {
        var on = Math.round(cel ? trecho(y, q.y - VH * .97, q.y + q.h - VH * .72) * q.ws.length : limita((ate - feito) / q.ws.length) * q.ws.length);
        feito += q.ws.length;
        if (on === q.on) return;
        q.ws.forEach(function (w, j) { if ((j < on) !== (j < q.on)) w.classList.toggle("on", j < on); });
        q.el.classList.toggle("lido", on > 0); q.on = on;
      });
    });
  }
  function rolarTelas(y) {
    var p = trecho(y, faixa.y0 + VH * .05, faixa.y1 - VH * .05);
    trilhoTelas.style.transform = "translate3d(" + (-faixa.sobra * p).toFixed(1) + "px,0,0)";
    marcarAba(Math.round(p * (telas.length - 1)));
  }
  function quadro(t) {
    var dt = Math.min(50, t - tAnt || 16), y = window.scrollY, ant = ys; tAnt = t; if (t0 === null) t0 = t;
    ys += (y - ys) * (1 - Math.pow(.68, dt / 16)); if (Math.abs(y - ys) < .3) ys = y;
    var v = Math.max(-46, Math.min(46, (ys - ant) / dt * 16)); vel += (v - vel) * .3;
    chegada = trecho(t - t0, 150, 1700);
    if (ys < topoDe(historia) + historia.offsetHeight) {
      var e = estado(ys);
      if (e.nome === "logo") e.m = chegada; // o F se monta sozinho quando a página abre
      desenhar(e, t, dt, vel); escrever(e);
    }
    acender(ys);
    vindos.forEach(function (o) { var n = Math.round(suave(trecho(ys, o.y0, o.y1)) * 500) / 500; if (n !== o.v) { o.v = n; o.e.style.setProperty("--e", n); } });
    if (ys > faixa.y0 - VH && ys < faixa.y1 + VH) rolarTelas(ys);
    barra.style.transform = "translateX(" + (trecho(ys, 0, altoDoc - VH) * 100 - 100).toFixed(2) + "%)";
    requestAnimationFrame(quadro);
  }
  function parado() {
    var e = estado(window.scrollY); if (e.m < .5 && e.antes) e.nome = e.antes;
    if (e.nome === textoAnt) return;
    desenhar({ nome: e.nome, m: 1, p: 1 }, 0, 16, 0); leitura.textContent = cenas[e.nome].texto(1); textoAnt = e.nome;
    if (ramos[e.nome]) mostrarRamo(e.nome);
  }

  /* ---------- Monte o seu ---------- */
  var opcoes = [["PDV e caixa", 11, 3], ["Estoque", 6, 2], ["Clientes", 8, 3], ["Agenda", 4, 2], ["Entregas", 9, 3], ["Equipe", 5, 4], ["Contas", 7, 2], ["Relatórios", 4, 3]];
  var escolhidas = ["PDV e caixa", "Estoque", "Clientes"], botoes = {}, efe = $("#efe"), resumo = $("#resumo"), ramo = $("#ramo");
  function emTexto() { return escolhidas.join(", ").toLowerCase().replace("pdv", "PDV"); }
  function por(nome, sim) {
    var i = escolhidas.indexOf(nome);
    if (sim && i < 0) escolhidas.push(nome); else if (!sim && i >= 0) escolhidas.splice(i, 1);
    montar(sim ? nome : null);
  }
  function montar(nova) {
    efe.textContent = "";
    escolhidas.forEach(function (nome) {
      var o = opcoes.filter(function (q) { return q[0] === nome; })[0], f = cria("div", "fila" + (nome === nova ? " nova" : ""));
      var a = cria("span"), b = cria("span", "nome", nome), d = cria("span"), g = cria("span", "fim");
      a.style.width = o[1] * 2 + "%"; d.style.width = o[2] * 4 + "%"; g.style.width = 14 - o[2] * 2 + "%";
      f.append(a, b, d, g); efe.appendChild(f);
    });
    opcoes.forEach(function (o) { botoes[o[0]].setAttribute("aria-pressed", escolhidas.indexOf(o[0]) >= 0); });
    resumo.textContent = escolhidas.length ? "Seu sistema controla: " + emTexto() + "." : "Escolha pelo menos um módulo para começar.";
  }
  opcoes.forEach(function (o) {
    var b = botoes[o[0]] = cria("button", "", o[0]); b.type = "button";
    b.addEventListener("click", function () { por(o[0], escolhidas.indexOf(o[0]) < 0); });
    $("#pecas").appendChild(b);
  });
  montar();
  ramo.addEventListener("input", function () { $("#obra-nome").textContent = ramo.value.trim() || "Seu negócio"; });
  $("#pedido").addEventListener("submit", function (e) {
    e.preventDefault();
    if (!escolhidas.length) { $("#pecas button").focus(); return; }
    if (!zap) { resumo.textContent = "O WhatsApp ainda não foi definido."; return; }
    var n = ramo.value.trim();
    window.open(linkZap("Olá! Vim pelo site da Firmesoft." + (n ? " Meu negócio: " + n + "." : "") + " Quero montar um sistema que controle: " + emTexto() + "." + (window.VISITA ? VISITA.final : "")), "_blank", "noopener");
    if (window.VISITA) VISITA.montou(n, emTexto());
  });

  /* ---------- O que acontece aí ---------- */
  var dores = [
    ["O caixa não bate e ninguém sabe explicar", ["PDV e caixa", "Equipe"]],
    ["O produto acaba e quem avisa é o cliente", ["Estoque"]],
    ["O cliente some e só percebo tarde", ["Clientes"]],
    ["Tem conta esquecida e cobrança atrasada", ["Contas"]],
    ["A informação está no caderno, na planilha e na cabeça de alguém", ["Clientes", "Relatórios"]],
    ["Marcam horário por cima de horário", ["Agenda"]]
  ], marcadas = [], resposta = $("#resposta");
  dores.forEach(function (d) {
    var b = cria("button"), ic = cria("i"); b.type = "button"; b.setAttribute("aria-pressed", "false");
    for (var j = 0; j < 9; j++) ic.appendChild(cria("b"));
    b.append(ic, cria("span", "", d[0])); $("#lista-dores").appendChild(b);
    b.addEventListener("click", function () {
      var i = marcadas.indexOf(d); if (i < 0) marcadas.push(d); else marcadas.splice(i, 1);
      b.setAttribute("aria-pressed", i < 0);
      var pecas = [];
      marcadas.forEach(function (m) { m[1].forEach(function (x) { if (pecas.indexOf(x) < 0) pecas.push(x); }); });
      escolhidas = pecas.length ? pecas : ["PDV e caixa", "Estoque", "Clientes"]; montar();
      resposta.textContent = "";
      if (!pecas.length) return;
      var a = cria("a", "", "Ver o seu sistema montado"); a.href = "#monte";
      resposta.append((marcadas.length > 2 ? "Dá para resolver isso tudo num lugar só. " : "Isso tem conserto. ") + (pecas.length > 1 ? "Os módulos certos são " : "O módulo certo é ") + pecas.join(", ").replace(/, ([^,]*)$/, " e $1") + ". ", a);
    });
  });

  /* ---------- Telas de verdade ---------- */
  var telas = [
    ["Painel do dono", "painel", 1057, 414, "O faturamento do dia, separado por setor, sem precisar perguntar para ninguém."],
    ["Fila de vendas", "abastecimentos", 560, 346, "Cada abastecimento espera a venda com litros, horário e valor."],
    ["Pagamento", "pagamento", 560, 444, "O cliente paga metade no cartão e metade no Pix, e o caixa registra os dois."],
    ["Fechamento", "caixa-diferenca", 560, 184, "Esperado, contado e a diferença do turno, na mesma tela."],
    ["Estoque da loja", "estoque", 1057, 588, "O que tem, quanto tem e o que está na hora de repor."]
  ];
  telas.forEach(function (t, i) {
    var b = cria("button", "", t[0]), f = cria("figure"), im = cria("img"); b.type = "button";
    im.src = "imagens/" + t[1] + ".png"; im.width = t[2]; im.height = t[3]; im.alt = "Tela do sistema de posto: " + t[0].toLowerCase();
    f.append(im, cria("figcaption", "", t[4])); trilhoTelas.appendChild(f); $("#abas").appendChild(b);
    b.addEventListener("click", function () {
      if (anima) window.scrollTo(0, faixa.y0 + VH * .05 + (faixa.y1 - faixa.y0 - VH * .1) * i / (telas.length - 1));
      else { trilhoTelas.parentNode.scrollLeft = f.offsetLeft - trilhoTelas.offsetLeft; marcarAba(i); }
    });
  });
  var abaAnt = -1;
  function marcarAba(i) {
    if (i === abaAnt) return; abaAnt = i;
    $$("#abas button").forEach(function (b, n) { b.setAttribute("aria-pressed", i === n); });
    $$("figure", trilhoTelas).forEach(function (f, n) { f.classList.toggle("vez", i === n); });
  }
  marcarAba(0);

  /* ---------- Borda de pixels antes do contato ---------- */
  var quad = "";
  for (i = 0; i < 80; i++) { var h = 1 + Math.floor(sorte() * sorte() * 3.4); quad += '<rect x="' + i * 24 + '" y="' + (72 - h * 24) + '" width="24.5" height="' + h * 24 + '" style="--d:' + sorte().toFixed(2) + '"/>'; }
  $("#borda").innerHTML = '<svg viewBox="0 0 1920 72" preserveAspectRatio="xMinYMax slice" fill="#35e08a">' + quad + "</svg>";

  /* ---------- Começar ---------- */
  medir();
  if (anima) requestAnimationFrame(quadro);
  else { parado(); window.addEventListener("scroll", parado, { passive: true }); }
  var refazer = function () { medir(); if (!anima) { textoAnt = null; parado(); } };
  window.addEventListener("resize", refazer); window.addEventListener("load", refazer);
  if (window.ResizeObserver) new ResizeObserver(refazer).observe(document.body);
})();
