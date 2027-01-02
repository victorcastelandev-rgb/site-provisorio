// CONTADOR DE VISITAS
// Registra visitas sem cookie, e o registro não guarda nome nem IP. Cada visita recebe um código de 6 letras,
// usado só no registro: não vai na mensagem de WhatsApp (pedido de 27/12/2026).
// Para não contar as suas próprias visitas, abra o site uma vez com #nao-contar no fim do endereço.
(function () {
  var URL_BANCO = "https://skzuiudskvknfixhqozb.supabase.co/rest/v1/rpc/registrar_visita";
  var CHAVE = "sb_publishable_DriYweHIricmrRmPQY-bdQ_E-nHQm8C"; // chave pública: só grava, não lê nada

  function guardar(onde, k, v) { try { if (v === undefined) return onde().getItem(k); onde().setItem(k, v); } catch (e) {} return null; }
  var local = function () { return localStorage; }, sessao = function () { return sessionStorage; };
  if (!/^(www\.)?firmesoft\.com$/.test(location.hostname)) return; // prévias e testes não entram na conta
  if (location.hash === "#nao-contar") guardar(local, "nao-contar", "1");
  if (guardar(local, "nao-contar") === "1" || navigator.webdriver) return;

  var LETRAS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", codigo = guardar(sessao, "visita"), nova = !codigo;
  if (nova) {
    codigo = Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(6)), function (n) { return LETRAS[n % 32]; }).join("");
    guardar(sessao, "visita", codigo);
  }

  function enviar(dados) {
    dados.p_codigo = codigo;
    return fetch(URL_BANCO, { method: "POST", keepalive: true, headers: { "Content-Type": "application/json", apikey: CHAVE }, body: JSON.stringify(dados) }).catch(function () {});
  }
  function origem() {
    var utm = new URLSearchParams(location.search).get("utm_source"), de = "", ua = navigator.userAgent;
    if (utm) return utm.slice(0, 60);
    try { de = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "") : ""; } catch (e) {}
    if (/instagram/i.test(de) || /Instagram/.test(ua)) return "Instagram";
    if (/whatsapp|wa\.me/i.test(de)) return "WhatsApp";
    if (/google\./i.test(de)) return "Google";
    if (/facebook/i.test(de) || /FBAN|FBAV/.test(ua)) return "Facebook";
    return de && de !== location.hostname ? de.slice(0, 60) : "direto";
  }

  var pronta = nova ? enviar({ p_tipo: "visita", p_origem: origem(), p_site: location.hostname,
    p_dispositivo: matchMedia("(pointer: coarse)").matches ? "celular" : "computador" }) : Promise.resolve();
  function passo(tipo, detalhe) { pronta.then(function () { enviar({ p_tipo: tipo, p_detalhe: detalhe || null }); }); }

  // Partes do site que a pessoa parou para ver (pelo menos 3 segundos na tela)
  var partes = { dia: "O seu dia", vendas: "Vendas", caixa: "Caixa", estoque: "Estoque", financeiro: "Financeiro",
    posto: "Posto", academia: "Academia", ramos: "Outros ramos", monte: "Monte o seu", como: "Como funciona", situacao: "O que já funciona",
    duvidas: "Dúvidas", contato: "Contato" };
  var vistas = (guardar(sessao, "vistas") || "").split(","), relogios = {};
  if ("IntersectionObserver" in window) {
    var olho = new IntersectionObserver(function (lista) {
      lista.forEach(function (x) {
        var id = x.target.id; clearTimeout(relogios[id]);
        if (x.isIntersecting && vistas.indexOf(id) < 0) relogios[id] = setTimeout(function () {
          vistas.push(id); guardar(sessao, "vistas", vistas.join(",")); passo("secao", partes[id]);
        }, 3000);
      });
    }, { rootMargin: "-45% 0px -45% 0px" });
    Object.keys(partes).forEach(function (id) { var e = document.getElementById(id); if (e) olho.observe(e); });
  }

  // Cliques nos contatos. O código da visita não aparece para o cliente.
  document.querySelectorAll("[data-contato]").forEach(function (a) {
    var tipo = a.dataset.contato;
    a.addEventListener("click", function () { if (!a.href) return; if (a.dataset.montou) passo("montou", a.dataset.montou.slice(0, 120)); passo(tipo); });
  });

  // LOJA (/selecao): páginas abertas, categorias, buscas, produtos que apareceram na tela e cliques que saem para as lojas.
  // O carrinho e a compra acontecem fora do site, então o último passo que dá para ver aqui é o clique de saída.
  if (!/^\/selecao(\/|$)/.test(location.pathname)) return;
  var feitos = (guardar(sessao, "loja") || "").split("\n");
  function umaVez(tipo, detalhe) {
    detalhe = (detalhe || "").replace(/\s+/g, " ").trim().slice(0, 100);
    var k = tipo + ":" + detalhe.toLowerCase();
    if (!detalhe || feitos.indexOf(k) >= 0) return;
    feitos.push(k); guardar(sessao, "loja", feitos.join("\n")); passo(tipo, detalhe);
  }
  function texto(e) { return e ? e.textContent : ""; }
  function produto(a) { return (/\/dp\/([A-Z0-9]{10})/.exec(a.href) || [])[1]; }

  var cartoes = document.querySelectorAll("li[data-g]"), nomes = {};
  cartoes.forEach(function (li) { li.querySelectorAll("a[href]").forEach(function (a) { var c = produto(a); if (c) nomes[c] = texto(li.querySelector("h3")); }); });

  umaVez("loja", /\/guias\//.test(location.pathname) ? "Guia: " + texto(document.querySelector("h1")) : "Vitrine");

  function categoria() {
    var g = location.hash.slice(1), a = g && document.querySelector('.dep a[data-f="' + g.replace(/[^a-z]/g, "") + '"]');
    if (a) umaVez("categoria", texto(a));
  }
  categoria(); addEventListener("hashchange", categoria);

  // Busca: conta quando a pessoa para de digitar, toca em Buscar ou usa um dos termos prontos.
  var campo = document.getElementById("q"), espera;
  umaVez("busca", new URLSearchParams(location.search).get("q"));
  if (campo) {
    campo.addEventListener("input", function () { clearTimeout(espera); espera = setTimeout(function () { if (campo.value.trim().length > 2) umaVez("busca", campo.value); }, 2000); });
    if (campo.form) campo.form.addEventListener("submit", function () { clearTimeout(espera); umaVez("busca", campo.value); });
  }

  // Produto visto: mais da metade do cartão na tela por 2 segundos.
  if ("IntersectionObserver" in window) {
    var vitrine = new IntersectionObserver(function (lista) {
      lista.forEach(function (x) {
        var li = x.target; clearTimeout(li.relogio);
        if (x.isIntersecting) li.relogio = setTimeout(function () { vitrine.unobserve(li); umaVez("produto", texto(li.querySelector("h3"))); }, 2000);
      });
    }, { threshold: 0.55 });
    cartoes.forEach(function (li) { vitrine.observe(li); });
  }

  function clique(e) {
    if (e.type === "auxclick" && e.button !== 1) return; // botão do meio também abre o produto
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    if (a.dataset.q) { umaVez("busca", a.dataset.q); return; }
    var destino = /(^|\.)amazon\.com\.br$/.test(a.hostname) ? "Amazon" : /(^|\.)(meli\.la|mercadoli[vb]re\.com(\.br)?)$/.test(a.hostname) ? "Mercado Livre" : /(^|\.)shopee\.com\.br$/.test(a.hostname) ? "Shopee" : "";
    if (!destino) return;
    var li = a.closest("li[data-g]"), nome = (li && texto(li.querySelector("h3"))) || nomes[produto(a)] || texto(a.querySelector("b")) || "Outro link";
    passo("clique", nome.replace(/[|\s]+/g, " ").trim().slice(0, 100) + " | " + destino);
  }
  document.addEventListener("click", clique); document.addEventListener("auxclick", clique);
})();
