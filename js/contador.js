/* Contador de visitas da COAP: soma totais por dia no Supabase.
   Não usa cookies, não guarda nada no aparelho e não envia dados pessoais.
   Os números aparecem no painel administrativo. Precisa do supabase/contador.sql. */
(function () {
  var C = window.COAP || {};
  if (!(C.SUPABASE_URL && C.SUPABASE_ANON_KEY && window.fetch)) return;
  if (navigator.webdriver || /bot|crawl|spider|lighthouse|preview/i.test(navigator.userAgent)) return;
  /* não conta quem está logado no painel (o próprio dono) */
  try { for (var i = 0; i < localStorage.length; i++) if (/^sb-.*-auth-token$/.test(localStorage.key(i))) return; } catch (e) {}

  function send(kind, ref) {
    try {
      fetch(C.SUPABASE_URL + "/rest/v1/rpc/contar", {
        method: "POST", keepalive: true,
        headers: { "Content-Type": "application/json", apikey: C.SUPABASE_ANON_KEY },
        body: JSON.stringify({ p_kind: kind, p_ref: ref || "" })
      }).catch(function () {});
    } catch (e) {}
  }
  window.coapContar = send;

  function origin() {
    var u = (location.search.match(/[?&]utm_source=([^&]+)/i) || [])[1] || "", h = "";
    try { h = document.referrer ? new URL(document.referrer).hostname : ""; } catch (e) {}
    if (h === location.hostname) return null;               /* veio de outra página do próprio site */
    var s = (u + " " + h + (/[?&]fbclid=/.test(location.search) ? " facebook" : "")).toLowerCase();
    if (/instagram/.test(s)) return "Instagram";
    if (/facebook|\bfb\b|messenger/.test(s)) return "Facebook";
    if (/whatsapp|wa\.me/.test(s)) return "WhatsApp";
    if (/google/.test(s)) return "Google";
    if (/shopee|mercadoli[vb]re|kabum|olx/.test(s)) return "Marketplaces";
    return s.trim() ? "Outros" : "Direto";
  }

  var nav = (performance.getEntriesByType && performance.getEntriesByType("navigation")[0]) || {};
  var o = origin();
  send("pagina");
  if (o && nav.type !== "reload" && nav.type !== "back_forward") send("visita", o);

  document.addEventListener("click", function (ev) {
    var a = ev.target.closest && ev.target.closest("a[href*='wa.me'], a[href*='whatsapp.com']");
    if (!a) return;
    var t = ""; try { t = decodeURIComponent(a.href); } catch (e) {}
    send("whatsapp", (t.match(/Cód\. ([^)]+)\)/) || [])[1]);
  }, true);
})();
