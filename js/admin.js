/* COAP Infotech – painel administrativo (admin.html). */
var C = window.COAP || {};
var KEYS = ["google", "shopee", "kabum", "fb", "ml", "olx"];
var MAXPHOTOS = 6;
var hasCat = true;
var sb = null, items = [], editing = null, keep = [], original = [];

function $(id) { return document.getElementById(id); }
function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
function brl(v) { return Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }); }
function okUrl(v) { return typeof v === "string" && /^https?:\/\//i.test(v); }
function say(t, err) { var m = $("msg"); m.textContent = t || ""; m.style.color = err ? "#9b2c2c" : "var(--green)"; }
function isStatic(x) { return /^(https?:|img\/)/.test(x); }
function pu(x) { return isStatic(x) ? x : sb.storage.from("notebooks").getPublicUrl(x).data.publicUrl; }

function show(which) {
  $("needcfg").style.display = which === "cfg" ? "block" : "none";
  $("loginBox").style.display = which === "login" ? "block" : "none";
  $("app").style.display = which === "app" ? "block" : "none";
  $("logout").style.display = which === "app" ? "inline-block" : "none";
}

async function boot() {
  if (!(C.SUPABASE_URL && C.SUPABASE_ANON_KEY && window.supabase)) { show("cfg"); return; }
  sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY);
  var r = await sb.auth.getSession();
  if (r.data && r.data.session) await enter(r.data.session); else show("login");
}

async function enter(session) {
  var ok = await sb.rpc("is_admin");
  if (ok.error || ok.data !== true) {
    await sb.auth.signOut();
    show("login");
    say("Este e-mail não tem permissão de administrador.", true);
    return;
  }
  $("who").textContent = session.user.email;
  show("app");
  say("");
  await loadAll();
  await loadStats();
}

$("lg").addEventListener("submit", async function (e) {
  e.preventDefault();
  say("Entrando…");
  var r = await sb.auth.signInWithPassword({ email: $("em").value.trim(), password: $("pw").value });
  if (r.error) { say("E-mail ou senha incorretos.", true); return; }
  await enter(r.data.session);
});
$("logout").onclick = async function () { await sb.auth.signOut(); $("pw").value = ""; show("login"); say(""); };

async function loadAll() {
  var r = await sb.from("notebooks").select("*").order("created_at", { ascending: false });
  if (r.error) { say("Não foi possível carregar os produtos.", true); return; }
  items = r.data; hasCat = !items.length || ("category" in items[0]);
  items.forEach(function (i) { i._kind = kindOf(i); });
  renderList();
  var l = await sb.from("site_links").select("key,url");
  var vals = {};
  KEYS.forEach(function (k) { vals[k] = (C.LINKS && C.LINKS[k]) || ""; });
  if (!l.error && l.data) l.data.forEach(function (x) { if (KEYS.indexOf(x.key) > -1) vals[x.key] = x.url; });
  KEYS.forEach(function (k) { $("lf").elements[k].value = vals[k] || ""; });
}

/* ===== Desempenho do site (supabase/contador.sql) ===== */
function dayKey(back) {   /* data de Brasília, "back" dias atrás */
  return new Date(Date.now() - back * 864e5).toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
}
async function loadStats() {
  var m = $("stMsg"), cards = $("stCards"), ch = $("stChart"), ls = $("stLists");
  [cards, ch, ls].forEach(function (x) { x.textContent = ""; });
  var r = await sb.from("site_stats").select("day,kind,ref,n").gte("day", dayKey(29)).limit(5000);
  if (r.error) { m.textContent = "O contador ainda não foi ativado. Rode o arquivo supabase/contador.sql no Supabase."; return; }
  var rows = r.data;
  function sum(kind, from) { return rows.reduce(function (t, x) { return t + (x.kind === kind && x.day >= from ? x.n : 0); }, 0); }
  function top(kinds, from) {
    var o = {};
    rows.forEach(function (x) { if (x.ref && kinds.indexOf(x.kind) > -1 && x.day >= from) o[x.ref] = (o[x.ref] || 0) + x.n; });
    return Object.keys(o).map(function (k) { return [k, o[k]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 6);
  }
  m.textContent = rows.length ? "Sem contar os seus próprios acessos logado neste painel." : "Contador ativado. Os números aparecem a partir da próxima visita.";
  [["visita", "Visitas"], ["pagina", "Páginas abertas"], ["detalhe", "Produtos abertos"], ["whatsapp", "Cliques no WhatsApp"]].forEach(function (k) {
    var c = el("div", "stc");
    c.appendChild(el("span", null, k[1] + " em 7 dias")); c.appendChild(el("b", null, sum(k[0], dayKey(6)).toLocaleString("pt-BR")));
    c.appendChild(el("span", null, "Hoje: " + sum(k[0], dayKey(0)) + " · 30 dias: " + sum(k[0], dayKey(29)).toLocaleString("pt-BR")));
    cards.appendChild(c);
  });
  var days = [], max = 1;
  for (var d = 13; d >= 0; d--) {
    var key = dayKey(d), v = rows.reduce(function (t, x) { return t + (x.kind === "visita" && x.day === key ? x.n : 0); }, 0);
    days.push([key, v]); max = Math.max(max, v);
  }
  days.forEach(function (x) {
    var b = el("div", "stb"), i = document.createElement("i"); i.style.height = Math.round(x[1] / max * 78) + "px";
    b.title = x[0].split("-").reverse().join("/") + ": " + x[1] + " visitas";
    b.appendChild(el("span", null, String(x[1]))); b.appendChild(i); b.appendChild(el("span", null, x[0].slice(8))); ch.appendChild(b);
  });
  [["De onde vieram (30 dias)", top(["visita"], dayKey(29)), false], ["Produtos mais abertos (30 dias)", top(["detalhe"], dayKey(29)), true], ["Mais chamados no WhatsApp (30 dias)", top(["whatsapp"], dayKey(29)), true]].forEach(function (g) {
    var w = el("div"); w.appendChild(el("h4", null, g[0]));
    if (!g[1].length) w.appendChild(el("p", "note2", "Nada ainda."));
    g[1].forEach(function (x) {
      var it = g[2] && items.filter(function (i) { return i.code === x[0]; })[0];
      var l = el("div", "stl"); l.appendChild(el("span", null, g[2] ? "[" + x[0] + "] " + (it ? it.name : "produto removido") : x[0])); l.appendChild(el("b", null, String(x[1]))); w.appendChild(l);
    });
    ls.appendChild(w);
  });
}

function norm(x) { return String(x == null ? "" : x).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim(); }
function kindOf(i) {
  var k = String(i.category || "").trim();
  if (/comput|desktop|^pc/i.test(k)) return "Computador";
  if (/note/i.test(k)) return "Notebook";
  return /^(pc|computador|desktop|mini ?pc|all.?in.?one)\b|optiplex|gabinete/i.test(String(i.name || "").replace(/^[^\p{L}\p{N}]+/u, "")) ? "Computador" : "Notebook";
}
function fillBrands() {
  var sel = $("qb"), cur = sel.value, seen = {};
  items.forEach(function (i) { var b = String(i.brand || "").trim(); if (b) seen[b] = 1; });
  sel.textContent = "";
  var o = document.createElement("option"); o.value = ""; o.textContent = "Todas as marcas"; sel.appendChild(o);
  Object.keys(seen).sort(function (a, b) { return a.localeCompare(b, "pt-BR"); }).forEach(function (b) {
    var op = document.createElement("option"); op.value = b; op.textContent = b; sel.appendChild(op);
  });
  sel.value = seen[cur] ? cur : "";
}
$("qt").addEventListener("change", function () { renderList(); });
$("qb").addEventListener("change", function () { renderList(); });
$("qs").addEventListener("input", function () { renderList(); });
$("qf").addEventListener("change", function () { renderList(); });

function renderList() {
  var ar = $("arows"); ar.textContent = "";
  fillBrands();
  var tf = $("qt").value, bf = $("qb").value;
  var terms = norm($("qs").value).split(/\s+/).filter(Boolean), sf = $("qf").value;
  var list = items.filter(function (i) {
    if (tf && i._kind !== tf) return false;
    if (bf && String(i.brand || "").trim() !== bf) return false;
    if (sf === "d" && i.sold) return false;
    if (sf === "v" && !i.sold) return false;
    if (!terms.length) return true;
    var hay = norm([i.code, i.name, i.brand, i.cpu, i.ram, i.ssd, i.screen, i.gpu, i.state, i.notes, i.price, String(i.price).replace(".", ","), i.sold ? "vendido" : "", i._kind].join(" "));
    return terms.every(function (t) { return hay.indexOf(t) > -1; });
  });
  $("qc").textContent = items.length ? (list.length === items.length ? items.length + " produtos" : list.length + " de " + items.length + " produtos") : "";
  if (!items.length) ar.appendChild(el("p", "note2", "Nenhum produto cadastrado ainda."));
  else if (!list.length) ar.appendChild(el("p", "note2", "Nenhum produto encontrado para essa pesquisa."));
  list.forEach(function (i) {
    var r = el("div", "row" + (i.sold ? " sold" : "")), s = el("span", null, (i.code ? "[" + i.code + "] " : "") + i.name + " · " + brl(i.price));
    if (i._kind === "Computador") s.insertBefore(el("em", "tag", "computador"), s.firstChild);
    if (i.sold) s.appendChild(el("em", "tag", "vendido"));
    var e = el("button", "btn gray", "Editar"); e.type = "button"; e.onclick = function () { startEdit(i); };
    var t = el("button", "btn gray", i.sold ? "Reativar" : "Marcar vendido"); t.type = "button";
    t.onclick = async function () {
      var u = await sb.from("notebooks").update({ sold: !i.sold }).eq("id", i.id);
      if (u.error) say("Não foi possível alterar.", true); else await loadAll();
    };
    var d = el("button", "btn del", "Excluir"), armed = false; d.type = "button";
    d.onclick = async function () {
      if (!armed) { armed = true; d.textContent = "Confirmar exclusão?"; setTimeout(function () { armed = false; d.textContent = "Excluir"; }, 3000); return; }
      var rm = await sb.from("notebooks").delete().eq("id", i.id);
      if (rm.error) { say("Não foi possível excluir.", true); return; }
      await removeFiles((i.photos || []).filter(function (x) { return !isStatic(x); }));
      if (editing && editing.id === i.id) resetForm();
      await loadAll(); say("Produto excluído.");
    };
    r.appendChild(s); r.appendChild(e); r.appendChild(t); r.appendChild(d); ar.appendChild(r);
  });
}

function thumbs() {
  var t = $("thumbs"); t.textContent = "";
  keep.forEach(function (id, n) {
    var w = el("div", "t"), im = document.createElement("img"); im.src = pu(id); im.alt = "";
    var x = el("button", null, "×"); x.type = "button"; x.onclick = function () { keep.splice(n, 1); thumbs(); };
    w.appendChild(im); w.appendChild(x); t.appendChild(w);
  });
}

function startEdit(i) {
  editing = i; keep = (i.photos || []).slice(); original = keep.slice();
  var f = $("f");
  [["code", "code"], ["name", "name"], ["cpu", "cpu"], ["ram", "ram"], ["ssd", "ssd"], ["state", "state"], ["price", "price"], ["notes", "notes"], ["desc", "description"], ["brand", "brand"], ["screen", "screen"], ["gpu", "gpu"]]
    .forEach(function (k) { f.elements[k[0]].value = i[k[1]] == null ? "" : i[k[1]]; });
  f.elements.category.value = i._kind || kindOf(i);
  f.elements.photos.value = "";
  $("save").textContent = "Salvar alterações"; $("cancelEdit").style.display = "block"; $("ftitle").textContent = "Editando produto";
  thumbs(); say("Editando: " + i.name); f.scrollIntoView({ behavior: "smooth" });
}
function resetForm() {
  editing = null; keep = []; original = []; $("f").reset();
  $("save").textContent = "Adicionar produto"; $("cancelEdit").style.display = "none"; $("ftitle").textContent = "Cadastrar produto"; thumbs();
}
$("cancelEdit").onclick = function () { resetForm(); say("Edição cancelada."); };

function shrink(file) {
  return new Promise(function (ok, no) {
    var im = new Image(), u = URL.createObjectURL(file);
    im.onload = function () {
      var k = Math.min(1, 1200 / Math.max(im.width, im.height)), cv = document.createElement("canvas");
      cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
      cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height); URL.revokeObjectURL(u);
      cv.toBlob(function (b) { b ? ok(b) : no(new Error("imagem")); }, "image/jpeg", 0.82);
    };
    im.onerror = function () { no(new Error("Imagem inválida")); };
    im.src = u;
  });
}
function uid() { return (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2); }
async function removeFiles(paths) { if (paths.length) { try { await sb.storage.from("notebooks").remove(paths); } catch (e) {} } }

$("f").addEventListener("submit", async function (e) {
  e.preventDefault();
  var form = e.target, fd = new FormData(form), btn = $("save");
  var files = Array.prototype.slice.call(form.elements.photos.files, 0, Math.max(0, MAXPHOTOS - keep.length));
  var paths = keep.slice(), uploaded = [];
  btn.disabled = true; say("Salvando…");
  try {
    for (var n = 0; n < files.length; n++) {
      say("Enviando foto " + (n + 1) + " de " + files.length + "…");
      var blob = await shrink(files[n]), path = uid() + ".jpg";
      var up = await sb.storage.from("notebooks").upload(path, blob, { contentType: "image/jpeg", upsert: false });
      if (up.error) throw up.error;
      paths.push(path); uploaded.push(path);
    }
    var data = {
      code: (fd.get("code") || "").trim(), name: fd.get("name"), brand: fd.get("brand") || "", cpu: fd.get("cpu"), ram: fd.get("ram"), ssd: fd.get("ssd"),
      screen: fd.get("screen") || "", gpu: fd.get("gpu") || "", state: fd.get("state"), price: parseFloat(fd.get("price")),
      notes: fd.get("notes") || "", description: fd.get("desc") || "", photos: paths
    };
    if (hasCat) data.category = fd.get("category") || "Notebook";
    var r = editing ? await sb.from("notebooks").update(data).eq("id", editing.id) : await sb.from("notebooks").insert(data);
    if (r.error) throw r.error;
    if (editing) await removeFiles(original.filter(function (x) { return !isStatic(x) && paths.indexOf(x) < 0; }));
    say((editing ? "Alterações salvas." : "Produto adicionado ao catálogo.") + (!hasCat && fd.get("category") === "Computador" ? " Obs.: para gravar o tipo, rode o arquivo supabase/tipo-produto.sql no Supabase (o site reconhece pelo nome \"PC...\" enquanto isso)." : ""));
    resetForm(); await loadAll();
  } catch (err) {
    await removeFiles(uploaded);
    say("Não foi possível salvar: " + ((err && err.message) || "erro desconhecido"), true);
  }
  btn.disabled = false;
});

$("lf").addEventListener("submit", async function (e) {
  e.preventDefault();
  var fd = new FormData(e.target), rows = [], bad = false;
  KEYS.forEach(function (k) { var v = (fd.get(k) || "").trim(); if (v && !okUrl(v)) bad = true; rows.push({ key: k, url: v }); });
  if (bad) { say("Os links precisam começar com https://", true); return; }
  var r = await sb.from("site_links").upsert(rows, { onConflict: "key" });
  if (r.error) say("Não foi possível salvar os links.", true); else say("Links salvos.");
});

/* ===== Preencher os campos a partir da descrição colada ===== */
(function(){
  var BRANDS=["Dell","HP","Lenovo","Acer","Asus","Samsung","Positivo","Apple","MSI","Avell","Vaio","LG","Sony","Toshiba","Compaq","CCE","Multilaser","Itautec","Gateway","Alienware","Razer","Huawei","Xiaomi","Chuwi","Bangho"];
  function clean(l){return l.replace(/^[^\p{L}\p{N}]+/u,"").trim()}
  function q(s){return s.replace(/[”“″]/g,'"').replace(/[’‘]/g,"'")}
  function parse(text){
    var out={},raw=String(text||"").replace(/\r/g,""),lines=raw.split("\n").map(function(l){return q(l).trim()}).filter(Boolean),m;
    if(!lines.length)return out;
    var first=clean(lines[0]);if(first)out.name=first;
    if(out.name){for(var b=0;b<BRANDS.length;b++){if(new RegExp("\\b"+BRANDS[b]+"\\b","i").test(out.name)){out.brand=BRANDS[b];break}}}
    m=raw.match(/\bc[oó]d(?:igo|\.)?\s*[:\-#]?\s*([A-Za-z0-9][A-Za-z0-9\-]*)/i);if(m)out.code=m[1];
    for(var i=0;i<lines.length;i++){var c=clean(lines[i]);
      if(!out.cpu&&c.length<70&&/(intel|core\s*i\d|ryzen|athlon|celeron|pentium|\bi[3579]-)/i.test(c)&&!/placa|geforce|graphics|uhd|iris|wi-?fi|webcam|windows|office/i.test(c)&&i>0)out.cpu=c.replace(/^processador\s*:?\s*/i,"");
      if(!out.gpu&&i>0&&/(nvidia|geforce|gtx|rtx|\bmx ?\d{3}|quadro|radeon\s*(rx|pro)|\brx ?\d{3,4}|\barc\b)/i.test(c)&&c.length<70)out.gpu=c.replace(/^placa de v[ií]deo\s*:?\s*/i,"")}
    m=raw.match(/(\d+)\s*GB\s*(?:de\s*)?(?:mem[óo]ria\s*)?RAM/i)||raw.match(/(?:RAM|mem[óo]ria)\s*:?\s*(\d+)\s*GB/i);
    if(!m&&out.name)m=out.name.match(/\|\s*(\d+)\s*GB\s*(?:\||$)/);
    if(m)out.ram=m[1]+"GB";
    m=raw.match(/(\d+)\s*(GB|TB)\s*(?:de\s*)?(?:SSD|NVMe)/i)||raw.match(/SSD\s*(?:NVMe\s*)?:?\s*(\d+)\s*(GB|TB)/i);
    if(m)out.ssd=m[1]+m[2].toUpperCase()+" SSD";
    else{m=raw.match(/(\d+)\s*(GB|TB)\s*(?:de\s*)?(?:HD|HDD)\b/i)||raw.match(/\b(?:HD|HDD)\s*:?\s*(\d+)\s*(GB|TB)/i);if(m)out.ssd=m[1]+m[2].toUpperCase()+" HD"}
    m=raw.match(/tela\s*(?:de\s*)?:?\s*(\d{2}(?:[.,]\d)?)/i)||raw.match(/(\d{2}(?:[.,]\d)?)\s*(?:"|polegadas|pol\b)/i);
    if(m)out.screen=m[1].replace(",",".")+'"';
    var pl=lines.filter(function(l){return /💰/.test(l)})[0]||lines.filter(function(l){return /R\$/.test(l)})[0];
    if(pl){m=pl.match(/R\$\s*([\d.]+(?:,\d{1,2})?)/);if(m){var v=m[1];v=v.indexOf(",")>-1?v.replace(/\./g,"").replace(",","."):(/^\d{1,3}(\.\d{3})+$/.test(v)?v.replace(/\./g,""):v);var n=parseFloat(v);if(n>0)out.price=n}}
    return out}
  var btn=document.getElementById("autofill");if(!btn)return;
  btn.onclick=function(){
    var f=document.getElementById("f"),msg=document.getElementById("afmsg"),t=f.elements.desc.value;
    if(!t.trim()){msg.textContent="Cole primeiro a descrição do anúncio no campo acima.";msg.style.color="#9b2c2c";return}
    var r=parse(t),labels={code:"Código",name:"Modelo",brand:"Marca",cpu:"Processador",ram:"Memória",ssd:"Armazenamento",screen:"Tela",gpu:"Placa de vídeo",price:"Preço"},ok=[],miss=[];
    if(!r.gpu)r.gpu="Integrada";
    f.elements.category.value=/^(pc|computador|desktop|mini ?pc|all.?in.?one)\b|optiplex|gabinete/i.test(String(r.name||"").replace(/^[^\p{L}\p{N}]+/u,""))?"Computador":"Notebook";
    if(f.elements.category.value==="Computador"&&!r.screen)delete labels.screen;
    Object.keys(labels).forEach(function(k){var v=r[k];if(v!=null&&v!==""){f.elements[k].value=v;ok.push(labels[k])}else miss.push(labels[k])});
    msg.style.color="var(--green)";
    msg.textContent="Preenchido: "+ok.join(", ")+"."+(miss.length?" Não encontrei: "+miss.join(", ")+" — preencha na mão.":"")+" Confira os campos antes de salvar.";
  };
})();

boot();
