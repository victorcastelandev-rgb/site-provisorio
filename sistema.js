// SISTEMA DE DEMONSTRAÇÃO E CONTA DO DESCONTROLE
// Os dados são inventados e ficam só nesta página: nada é gravado nem enviado.
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var cria = function (tag, classe, texto) { var e = document.createElement(tag); if (classe) e.className = classe; if (texto !== undefined) e.textContent = texto; return e; };
  var botao = function (classe, texto, f) { var b = cria("button", classe, texto); b.type = "button"; b.addEventListener("click", f); return b; };
  var reais = function (c) { return "R$ " + (c / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var soma = function (l, f) { return l.reduce(function (t, x) { return t + f(x); }, 0); };

  /* ---------- Dados de exemplo (valores em centavos) ---------- */
  var produtos = [
    { nome: "Água", valor: 400, tem: 11, min: 4, cheio: 12 },
    { nome: "Café", valor: 500, tem: 5, min: 4, cheio: 12 },
    { nome: "Refrigerante", valor: 700, tem: 9, min: 4, cheio: 12 },
    { nome: "Chocolate", valor: 600, tem: 7, min: 3, cheio: 12 },
    { nome: "Salgadinho", valor: 900, tem: 8, min: 3, cheio: 12 },
    { nome: "Gelo", valor: 1200, tem: 6, min: 3, cheio: 12 }
  ];
  var vendas = [
    { hora: "08:12", itens: [[1, 2]], forma: "Dinheiro" },
    { hora: "08:40", itens: [[0, 1], [3, 1]], forma: "Pix" },
    { hora: "09:05", itens: [[2, 2], [4, 1]], forma: "Cartão" }
  ];
  var clientes = [{ nome: "Ana", deve: 3800 }, { nome: "Oficina do Beto", deve: 12500 }, { nome: "Carla", deve: 0 }];
  var formas = ["Dinheiro", "Pix", "Cartão", "A prazo"], carrinho = {}, forma = "Dinheiro", troco = 10000, recebidos = 0, contado = "", aviso = null, atual = "pdv";
  var total = function (v) { return soma(v.itens, function (i) { return produtos[i[0]].valor * i[1]; }); };
  var naForma = function (f) { return soma(vendas.filter(function (v) { return v.forma === f; }), total); };
  var acabando = function () { return produtos.filter(function (p) { return p.tem <= p.min; }); };

  /* ---------- Módulos ---------- */
  var modulos = {
    pdv: { nome: "PDV", titulo: "PDV: a tela do caixa",
      para: "PDV quer dizer ponto de venda. É aqui que quem está no balcão registra o que o cliente levou e como pagou. O resto do sistema trabalha a partir desta tela.", tela: function (t) {
      var duas = cria("div", "duas"), grade = cria("div", "produtos"), cupom = cria("div", "cupom");
      produtos.forEach(function (p, i) {
        var b = botao("", "", function () { carrinho[i] = (carrinho[i] || 0) + 1; aviso = null; desenhar(".produtos button:nth-child(" + (i + 1) + ")"); });
        b.append(cria("b", "", p.nome), cria("span", "", reais(p.valor)));
        b.disabled = p.tem - (carrinho[i] || 0) <= 0; if (b.disabled) b.lastChild.textContent = "Acabou";
        grade.appendChild(b);
      });
      var itens = Object.keys(carrinho).map(function (k) { return [+k, carrinho[k]]; }), v = { itens: itens };
      cupom.appendChild(cria("h4", "", "Venda atual"));
      if (!itens.length) cupom.appendChild(cria("p", "vazio", aviso ? "Pronto para a próxima venda." : "Toque nos produtos para começar uma venda."));
      itens.forEach(function (i) {
        var l = cria("p", "linha"); l.append(cria("span", "", i[1] + " x " + produtos[i[0]].nome), cria("b", "", reais(produtos[i[0]].valor * i[1])));
        var x = botao("tirar", "Tirar", function () { if (--carrinho[i[0]] < 1) delete carrinho[i[0]]; desenhar(".produtos button"); }); x.setAttribute("aria-label", "Tirar um " + produtos[i[0]].nome);
        l.appendChild(x); cupom.appendChild(l);
      });
      var fs = cria("div", "formas"); fs.setAttribute("role", "group"); fs.setAttribute("aria-label", "Forma de pagamento");
      formas.forEach(function (f, n) { var b = botao("", f, function () { forma = f; desenhar(".formas button:nth-child(" + (n + 1) + ")"); }); b.setAttribute("aria-pressed", f === forma); fs.appendChild(b); });
      var tot = cria("p", "total"); tot.append(cria("span", "", "Total"), cria("b", "", reais(total(v))));
      var fim = botao("finalizar", "Finalizar venda", function () { vender(v); }); fim.disabled = !itens.length;
      cupom.append(fs, tot, fim); duas.append(grade, cupom); t.appendChild(duas);
    } },
    vendas: { nome: "Vendas", titulo: "Vendas: o dia, uma por uma",
      para: "Toda venda feita no PDV aparece aqui com hora, itens e forma de pagamento. Quando alguém pergunta o que aconteceu, a resposta está escrita.", tela: function (t) {
      tabela(t, ["Hora", "Itens", "Pagamento", "Total"], vendas.slice().reverse().map(function (v) {
        return { nova: v.nova, c: [v.hora, v.itens.map(function (i) { return i[1] + " " + produtos[i[0]].nome; }).join(", "), v.forma, reais(total(v))] };
      }));
    } },
    estoque: { nome: "Estoque", titulo: "Estoque: baixa sozinho a cada venda",
      para: "Vendeu no PDV, saiu daqui. Quando um produto chega no mínimo, o sistema mostra que é hora de repor, antes de o cliente ouvir que acabou.", tela: function (t) {
      produtos.forEach(function (p, i) {
        var l = cria("div", "item" + (p.tem <= p.min ? " baixo" : "")), q = cria("span", "quadradinhos");
        for (var n = 0; n < p.cheio; n++) q.appendChild(cria("i", n < p.tem ? "tem" : ""));
        l.append(cria("b", "", p.nome), q, cria("span", "", p.tem + (p.tem <= p.min ? " un. Repor" : " un.")));
        var b = botao("", "Dar entrada", function () { p.tem = p.cheio; desenhar(".item:nth-child(" + (i + 1) + ")"); }); b.disabled = p.tem >= p.cheio; b.setAttribute("aria-label", "Dar entrada em " + p.nome);
        l.appendChild(b); t.appendChild(l);
      });
    } },
    clientes: { nome: "Clientes", titulo: "Clientes: quem compra e quem deve",
      para: "O fiado sai do caderno. Cada compra a prazo entra na conta do cliente, e você vê quanto falta receber de cada um. Aqui, a venda a prazo vai para a conta da Ana.", tela: function (t) {
      clientes.forEach(function (c, i) {
        var l = cria("div", "item pessoa"); l.append(cria("b", "", c.nome), cria("span", "", c.deve ? "Deve " + reais(c.deve) : "Em dia"));
        var b = botao("", "Receber", function () { recebidos += c.deve; c.deve = 0; desenhar(".item:nth-child(" + (i + 1) + ")"); }); b.disabled = !c.deve; b.setAttribute("aria-label", "Receber de " + c.nome);
        l.appendChild(b); t.appendChild(l);
      });
      totalzao(t, "Total a receber", soma(clientes, function (c) { return c.deve; }));
    } },
    caixa: { nome: "Caixa", titulo: "Caixa: o fechamento do turno",
      para: "No fim do turno, o sistema já sabe quanto dinheiro deveria estar na gaveta. Você conta, digita, e a diferença aparece na hora. Digite um valor para testar.", tela: function (t) {
      var esperado = troco + naForma("Dinheiro") + recebidos;
      [["Troco inicial", troco], ["Vendas em dinheiro", naForma("Dinheiro")], ["Recebido de clientes", recebidos]].forEach(function (x) { var l = cria("p", "linha"); l.append(cria("span", "", x[0]), cria("b", "", reais(x[1]))); t.appendChild(l); });
      totalzao(t, "Esperado na gaveta", esperado);
      var r = cria("label", "contar", "Quanto você contou?"), e = cria("input"), d = cria("p", "diferenca"); e.type = "text"; e.inputMode = "decimal"; e.id = "contado"; e.value = contado; e.placeholder = (esperado / 100 - 12).toFixed(2).replace(".", ","); e.autocomplete = "off"; d.setAttribute("aria-live", "polite");
      var ver = function () {
        contado = e.value; var s = contado.replace(/[^\d.,]/g, ""); if (s.indexOf(",") >= 0) s = s.replace(/\./g, "").replace(",", ".");
        var n = s ? Math.round(parseFloat(s) * 100) : NaN; d.className = "diferenca";
        if (isNaN(n)) { d.textContent = "A diferença aparece aqui."; return; }
        var dif = n - esperado; d.classList.add(dif ? "ruim" : "bom");
        d.textContent = !dif ? "Caixa certo. Pode fechar o turno." : (dif < 0 ? "Faltam " : "Sobram ") + reais(Math.abs(dif)) + ". O sistema guarda a diferença junto com o turno.";
      };
      e.addEventListener("input", ver); r.appendChild(e); t.append(r, d); ver();
    } },
    painel: { nome: "Painel", titulo: "Painel: a resposta para o dono",
      para: "Quanto vendi hoje? O que mais sai? O que está acabando? O painel junta tudo o que o PDV registrou e responde sem você precisar somar nada.", tela: function (t) {
      var dia = soma(vendas, total), cont = produtos.map(function (p, i) { return [p.nome, soma(vendas, function (v) { return soma(v.itens, function (x) { return x[0] === i ? x[1] : 0; }); })]; }).sort(function (a, b) { return b[1] - a[1]; });
      var g = cria("div", "numeros");
      [["Vendido hoje", reais(dia)], ["Vendas", vendas.length], ["Média por venda", reais(dia / vendas.length)], ["Mais vendido", cont[0][0]]].forEach(function (x) { var c = cria("p"); c.append(cria("span", "", x[0]), cria("b", "", x[1])); g.appendChild(c); });
      t.appendChild(g); t.appendChild(cria("h4", "", "Como os clientes pagaram"));
      formas.forEach(function (f) { var v = naForma(f), l = cria("p", "barra"), b = cria("i"); b.style.width = Math.max(1, v / dia * 100) + "%"; var tr = cria("span", "trilha"); tr.appendChild(b); l.append(cria("span", "", f), tr, cria("b", "", reais(v))); t.appendChild(l); });
      var a = acabando(); t.appendChild(cria("p", "alerta" + (a.length ? " ruim" : ""), a.length ? "Hora de repor: " + a.map(function (p) { return p.nome; }).join(", ") + "." : "Nenhum produto acabando."));
    } }
  };
  function tabela(t, cab, linhas) {
    var tb = cria("table"), h = cria("tr"); cab.forEach(function (c) { var th = cria("th", "", c); th.scope = "col"; h.appendChild(th); }); var hd = cria("thead"), bd = cria("tbody"); hd.appendChild(h);
    linhas.forEach(function (l) { var r = cria("tr", l.nova ? "nova" : ""); l.c.forEach(function (c) { r.appendChild(cria("td", "", c)); }); bd.appendChild(r); });
    tb.append(hd, bd); t.appendChild(tb);
  }
  function totalzao(t, nome, v) { var p = cria("p", "total"); p.append(cria("span", "", nome), cria("b", "", reais(v))); t.appendChild(p); }

  function vender(v) {
    var d = new Date(), baixou = soma(v.itens, function (i) { return i[1]; });
    vendas.forEach(function (x) { x.nova = false; });
    vendas.push({ hora: ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2), itens: v.itens, forma: forma, nova: true });
    v.itens.forEach(function (i) { produtos[i[0]].tem -= i[1]; });
    if (forma === "A prazo") clientes[0].deve += total(v);
    carrinho = {}; aviso = { baixou: baixou, forma: forma };
    desenhar(".aviso-venda button");
  }

  /* ---------- Janela do sistema ---------- */
  var menu = $("#sis-menu"), tela = $("#sis-tela"), botoes = {};
  Object.keys(modulos).forEach(function (m) {
    var b = botoes[m] = botao("", "", function () { abrir(m); }); b.append(cria("i"), cria("span", "", modulos[m].nome)); menu.appendChild(b);
  });
  function abrir(m) {
    atual = m; desenhar();
    if (menu.scrollWidth > menu.clientWidth) menu.scrollLeft = botoes[m].offsetLeft - 16;
  }
  function desenhar(foco) {
    var m = modulos[atual]; tela.textContent = "";
    for (var k in botoes) { botoes[k].setAttribute("aria-pressed", k === atual); botoes[k].classList.toggle("tem-aviso", k === "estoque" && acabando().length > 0); }
    $("#sis-titulo").textContent = m.titulo; $("#sis-para").textContent = m.para;
    if (atual === "pdv" && aviso) {
      var a = cria("div", "aviso-venda"); a.setAttribute("role", "status");
      a.appendChild(cria("p", "", "Venda registrada. Sem você anotar nada, o estoque baixou " + aviso.baixou + (aviso.baixou > 1 ? " itens" : " item") + ", " + (aviso.forma === "A prazo" ? "a conta da Ana aumentou" : aviso.forma === "Dinheiro" ? "o caixa somou o dinheiro" : "o pagamento foi anotado") + " e o painel atualizou. Confira:"));
      ["estoque", aviso.forma === "A prazo" ? "clientes" : aviso.forma === "Dinheiro" ? "caixa" : "vendas", "painel"].forEach(function (x) { a.appendChild(botao("", "Ver " + modulos[x].nome.toLowerCase(), function () { abrir(x); })); });
      tela.appendChild(a);
    }
    m.tela(tela);
    if (foco) { var f = $(foco, tela); if (f && f.tagName !== "BUTTON") f = $("button", f); if (f && !f.disabled) f.focus({ preventScroll: true }); }
  }
  desenhar();

  /* ---------- Conta do descontrole ---------- */
  var falta = $("#falta"), dias = $("#dias");
  function conta() {
    var f = +falta.value, d = +dias.value, ano = f * d * 52, inteiro = function (n) { return "R$ " + Math.round(n).toLocaleString("pt-BR"); };
    $("#falta-valor").textContent = inteiro(f); $("#dias-valor").textContent = d + " dias";
    $("#conta-mes").textContent = inteiro(ano / 12); $("#conta-ano").textContent = inteiro(ano);
    var q = $("#conta-pixels"), n = Math.min(120, Math.max(1, Math.round(ano / 624)));
    while (q.children.length < 120) q.appendChild(cria("i"));
    for (var i = 0; i < 120; i++) q.children[i].className = i < n ? "foi" : "";
  }
  falta.addEventListener("input", conta); dias.addEventListener("input", conta); conta();
})();
