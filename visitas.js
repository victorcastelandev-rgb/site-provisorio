// CONTADOR DE VISITAS
// Registra visitas sem cookie, e o registro não guarda nome nem IP. Cada visita recebe um código de 6 letras,
// que vai no fim da mensagem de WhatsApp para o CRM saber o que a pessoa olhou.
// Para não contar as suas próprias visitas, abra o site uma vez com #nao-contar no fim do endereço.
(function () {
  var URL_BANCO = "https://skzuiudskvknfixhqozb.supabase.co/rest/v1/rpc/registrar_visita";
  var CHAVE = "sb_publishable_DriYweHIricmrRmPQY-bdQ_E-nHQm8C"; // chave pública: só grava, não lê nada

  function guardar(onde, k, v) { try { if (v === undefined) return onde().getItem(k); onde().setItem(k, v); } catch (e) {} return null; }
  var local = function () { return localStorage; }, sessao = function () { return sessionStorage; };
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
  var partes = { sistema: "Demonstração do sistema", conta: "Quanto custa não saber", posto: "Posto", academia: "Academia", mercado: "Supermercado",
    ramos: "Outros ramos", compara: "Comparação", como: "Como trabalhamos", sobre: "Sobre a empresa", dores: "O que acontece no negócio", monte: "Monte o seu", contato: "Contato" };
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

  // Cliques nos contatos. O código entra no fim da mensagem do WhatsApp.
  var final = " (código " + codigo + ")";
  document.querySelectorAll("[data-contato]").forEach(function (a) {
    var tipo = a.dataset.contato;
    if (tipo === "whatsapp" && a.href) a.href += encodeURIComponent(final);
    a.addEventListener("click", function () { if (a.href) passo(tipo); });
  });
  window.VISITA = { final: final, montou: function (negocio, pecas) { passo("montou", (negocio || "Sem nome") + " | " + pecas); } };
})();
