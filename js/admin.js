/* COAP Infotech – painel administrativo (admin.html). */
var C = window.COAP || {};
var KEYS = ["google", "shopee", "kabum", "fb", "ml", "olx"];
var MAXPHOTOS = 6;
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
  if (r.error) { say("Não foi possível carregar os notebooks.", true); return; }
  items = r.data;
  renderList();
  var l = await sb.from("site_links").select("key,url");
  var vals = {};
  KEYS.forEach(function (k) { vals[k] = (C.LINKS && C.LINKS[k]) || ""; });
  if (!l.error && l.data) l.data.forEach(function (x) { if (KEYS.indexOf(x.key) > -1) vals[x.key] = x.url; });
  KEYS.forEach(function (k) { $("lf").elements[k].value = vals[k] || ""; });
}

function renderList() {
  var ar = $("arows"); ar.textContent = "";
  if (!items.length) ar.appendChild(el("p", "note2", "Nenhum notebook cadastrado ainda."));
  items.forEach(function (i) {
    var r = el("div", "row" + (i.sold ? " sold" : "")), s = el("span", null, (i.code ? "[" + i.code + "] " : "") + i.name + " · " + brl(i.price));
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
      await loadAll(); say("Notebook excluído.");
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
  f.elements.photos.value = "";
  $("save").textContent = "Salvar alterações"; $("cancelEdit").style.display = "block"; $("ftitle").textContent = "Editando notebook";
  thumbs(); say("Editando: " + i.name); f.scrollIntoView({ behavior: "smooth" });
}
function resetForm() {
  editing = null; keep = []; original = []; $("f").reset();
  $("save").textContent = "Adicionar notebook"; $("cancelEdit").style.display = "none"; $("ftitle").textContent = "Cadastrar notebook"; thumbs();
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
    var r = editing ? await sb.from("notebooks").update(data).eq("id", editing.id) : await sb.from("notebooks").insert(data);
    if (r.error) throw r.error;
    if (editing) await removeFiles(original.filter(function (x) { return !isStatic(x) && paths.indexOf(x) < 0; }));
    say(editing ? "Alterações salvas." : "Notebook adicionado ao catálogo.");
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

boot();
