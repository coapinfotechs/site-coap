/* Aviso de cookies + Pixel da Meta + Google Analytics.
   Os scripts só são carregados se META_PIXEL_ID / GA_ID estiverem preenchidos em js/config.js
   E o visitante tiver clicado em "Aceitar". Sem nenhum ID, nada é carregado e o aviso não aparece. */
(function () {
  var ID = String((window.COAP && window.COAP.META_PIXEL_ID) || "").replace(/\D/g, "");
  var GA = String((window.COAP && window.COAP.GA_ID) || "").replace(/[^A-Za-z0-9-]/g, "");
  var KEY = "coap_cookies";
  var loaded = false;
  var gaLoaded = false;

  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function loadPixel() {
    if (loaded || !ID) return;
    loaded = true;
    /* código padrão do Pixel da Meta */
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", ID);
    window.fbq("track", "PageView");
    /* evento: clique em qualquer botão/link de WhatsApp */
    document.addEventListener("click", function (ev) {
      var a = ev.target.closest && ev.target.closest("[data-wa], a[href*='wa.me'], a[href*='whatsapp.com']");
      if (a && window.fbq) window.fbq("track", "Contact");
    }, true);
  }

  function loadGA() {
    if (gaLoaded || !GA) return;
    gaLoaded = true;
    var sc = document.createElement("script");
    sc.async = true; sc.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA);
    document.head.appendChild(sc);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", GA, { anonymize_ip: true });
    /* evento: clique em qualquer botão/link de WhatsApp */
    document.addEventListener("click", function (ev) {
      var a = ev.target.closest && ev.target.closest("[data-wa], a[href*='wa.me'], a[href*='whatsapp.com']");
      if (a && window.gtag) window.gtag("event", "whatsapp_click", { link_url: a.href || "" });
    }, true);
  }

  function loadAll() { loadPixel(); loadGA(); }

  function closeBar() { var b = document.getElementById("ckbar"); if (b) b.remove(); }

  function showBar() {
    if (document.getElementById("ckbar")) return;
    var bar = document.createElement("div");
    bar.id = "ckbar";
    bar.setAttribute("role", "dialog");
    bar.setAttribute("aria-label", "Aviso de cookies");
    var p = document.createElement("p");
    p.appendChild(document.createTextNode("Usamos cookies para medir a audiência e melhorar nossos anúncios. Você pode aceitar ou recusar. Saiba mais na "));
    var l = document.createElement("a"); l.href = "privacidade.html"; l.textContent = "Política de Privacidade"; p.appendChild(l);
    p.appendChild(document.createTextNode("."));
    var row = document.createElement("div"); row.className = "ckbtn";
    var no = document.createElement("button"); no.type = "button"; no.className = "ckno"; no.textContent = "Recusar";
    var ok = document.createElement("button"); ok.type = "button"; ok.className = "ckok"; ok.textContent = "Aceitar";
    no.onclick = function () { set("no"); closeBar(); };
    ok.onclick = function () { set("yes"); closeBar(); loadAll(); };
    row.appendChild(no); row.appendChild(ok);
    bar.appendChild(p); bar.appendChild(row);
    document.body.appendChild(bar);
  }

  /* só faz algo se houver Pixel ou Analytics configurado */
  if (!ID && !GA) return;

  var st = get();
  if (st === "yes") loadAll();
  else if (st !== "no") showBar();

  /* link "Gerenciar cookies" no rodapé */
  document.addEventListener("click", function (ev) {
    var a = ev.target.closest && ev.target.closest("[data-cookies]");
    if (a) { ev.preventDefault(); showBar(); }
  });
  var m = document.querySelectorAll("[data-cookies]");
  for (var i = 0; i < m.length; i++) m[i].style.display = "";
})();
