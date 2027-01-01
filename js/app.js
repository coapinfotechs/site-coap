/* COAP Infotech – site público.
   Os dados dos notebooks vêm do Supabase (configurado em js/config.js).
   Sem configuração, o site mostra os 3 notebooks de exemplo abaixo. */
var C=window.COAP||{};
var WHATSAPP=C.WHATSAPP||"5535998428761";
var seed=[{"id": "n1", "name": "Notebook Lenovo V14 G3 | Ryzen 5 5625U | 8GB", "brand": "Lenovo", "cpu": "Ryzen 5 5625U", "ram": "8GB", "ssd": "256GB SSD", "screen": "14\"", "gpu": "Integrada", "state": "Ótimo", "price": 2490, "desc": "Bateria com autonomia média de 3h\nWindows 11 Pro ativado\nOffice ativado\nAcompanha carregador", "notes": "", "photos": ["img/notebook1-1.jpg", "img/notebook1-2.jpg", "img/notebook1-3.jpg"], "sold": false, "createdAt": 3}, {"id": "n2", "name": "Notebook Dell Latitude E5470 | i5", "brand": "Dell", "cpu": "Intel i5-6200U 6ª geração", "ram": "8GB", "ssd": "128GB SSD", "screen": "14\"", "gpu": "Integrada", "state": "Ótimo", "price": 1640, "desc": "Bateria com autonomia média de 4h\nWindows 10 Pro ativado\nOffice ativado\nAcompanha carregador", "notes": "", "photos": ["img/notebook2-1.jpg", "img/notebook2-2.jpg", "img/notebook2-3.jpg"], "sold": false, "createdAt": 2}, {"id": "n3", "name": "Notebook Dell Latitude E5470 | i5 6ª Geração", "brand": "Dell", "cpu": "Intel i5-6200U 6ª geração", "ram": "8GB", "ssd": "256GB SSD", "screen": "14\"", "gpu": "Integrada", "state": "Ótimo", "price": 1740, "desc": "Bateria com autonomia média de 4h\nWindows 10 Pro ativado\nOffice ativado\nAcompanha carregador", "notes": "", "photos": ["img/notebook3-1.jpg", "img/notebook3-2.jpg", "img/notebook3-3.jpg"], "sold": false, "createdAt": 1}];
var LINKS=Object.assign({google:"",shopee:"",kabum:"",fb:"",ml:"",olx:""},C.LINKS||{});
var KEYS=["google","shopee","kabum","fb","ml","olx"];
var sb=null,items=null;
function pu(x){x=String(x);if(/^(https?:|img\/)/.test(x))return x;if(!sb)return x;return sb.storage.from("notebooks").getPublicUrl(x).data.publicUrl}
var MK=[["shopee","Shopee","S","#ee4d2d",true,"img/logos/shopee.png"],["kabum","KaBuM!","K","#f26a21",true,"img/logos/kabum.svg"],["fb","Facebook Marketplace","f","#1877f2",true,"img/logos/facebook.png"],["ml","Mercado Livre","ML","#b89b00",false,"img/logos/mercadolivre.png"],["olx","OLX","O","#6e0ad6",false,"img/logos/olx.png"]];
function okUrl(v){return typeof v==="string"&&/^https?:\/\//i.test(v)}
function applyLinks(){
  document.querySelectorAll(".glink").forEach(function(a){if(okUrl(LINKS.google)){a.href=LINKS.google;a.target="_blank";a.rel="noopener"}});
  var box=document.getElementById("mk");box.textContent="";
  MK.forEach(function(m){var has=okUrl(LINKS[m[0]]);if(!has&&!m[4])return;
    var c=el("div","mkc"),lg=el("div","lg",m[5]?null:m[2]);if(m[5]){lg.className="lg img";var im=el("img");im.src=m[5];im.alt=m[1];lg.appendChild(im)}else lg.style.background=m[3];
    c.appendChild(lg);c.appendChild(el("h3",null,m[1]));c.appendChild(el("p",null,has?"Compre com a gente também no canal "+m[1]+".":"Em breve disponível por aqui."));
    var a=el("a","btn"+(has?"":" off"),has?"Ir para a loja":"Em breve");if(has){a.href=LINKS[m[0]];a.target="_blank";a.rel="noopener"}
    c.appendChild(a);box.appendChild(c)})}
function wlogo(a,t){var im=document.createElement("img");im.src="img/logos/whatsapp-branco.png";im.alt="";im.setAttribute("aria-hidden","true");a.appendChild(im);a.appendChild(document.createTextNode(t))}
function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n}
function brl(v){return Number(v).toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}
function wa(m){return "https://wa.me/"+WHATSAPP+"?text="+encodeURIComponent(m)}
function spec(l,v){var p=el("p");p.appendChild(el("b",null,l+": "));p.appendChild(document.createTextNode(v));return p}
function photoCard(i,ph){
  var p=i.photos||[];
  ph.title="Clique para ver detalhes";
  if(!p.length){ph.textContent="💻";ph.onclick=function(){openDetail(i)};return}
  var tr=el("div","ptrack"),drag=false;
  var loop=p.length>1;
  var mk=function(id,n,clone){var im=document.createElement("img");im.src=pu(id);im.alt=clone?"":i.name+(loop?" – foto "+(n+1):"");if(clone)im.setAttribute("aria-hidden","true");im.loading=(n&&!clone)||clone?"lazy":"eager";im.draggable=false;return im};
  if(loop)tr.appendChild(mk(p[p.length-1],p.length-1,true));
  p.forEach(function(id,n){tr.appendChild(mk(id,n,false))});
  if(loop)tr.appendChild(mk(p[0],0,true));
  ph.appendChild(tr);
  ph.onclick=function(){if(drag){drag=false;return}openDetail(i)};
  if(p.length>1){
    var cnt=el("span","cnt","1/"+p.length),dots=el("div","pdots");
    p.forEach(function(_,n){dots.appendChild(el("i",n?null:"on"))});
    var N=p.length,cur=1,ready=false,jt=0;
    var upd=function(){var w=Math.max(1,tr.clientWidth),t=Math.round(tr.scrollLeft/w);if(ready)cur=t;var n=((t-1)%N+N)%N;cnt.textContent=(n+1)+"/"+p.length;Array.prototype.forEach.call(dots.children,function(d,k){d.className=k===n?"on":""})};
    var fix=function(){var w=tr.clientWidth;if(!w||!ready)return;var t=Math.round(tr.scrollLeft/w);if(t<=0)tr.scrollLeft=N*w;else if(t>=N+1)tr.scrollLeft=w};
    tr.addEventListener("scroll",function(){upd();clearTimeout(jt);jt=setTimeout(fix,120)},{passive:true});
    var place=function(){var w=tr.clientWidth;if(!w)return;tr.scrollLeft=cur*w;ready=true};
    if(window.ResizeObserver)new ResizeObserver(place).observe(tr);else setTimeout(place,0);
    var go=function(d){return function(e){e.stopPropagation();tr.scrollBy({left:d*tr.clientWidth,behavior:"smooth"})}};
    var L=el("button","parr l","‹"),R=el("button","parr r","›");L.type=R.type="button";L.setAttribute("aria-label","Foto anterior");R.setAttribute("aria-label","Próxima foto");L.onclick=go(-1);R.onclick=go(1);
    ph.appendChild(L);ph.appendChild(R);ph.appendChild(dots);ph.appendChild(cnt);
    var sx=0,sl=0,down=false;
    tr.addEventListener("mousedown",function(e){down=true;drag=false;sx=e.clientX;sl=tr.scrollLeft;tr.classList.add("grab")});
    window.addEventListener("mousemove",function(e){if(!down)return;var dx=e.clientX-sx;if(Math.abs(dx)>5)drag=true;if(drag)tr.scrollLeft=sl-dx});
    window.addEventListener("mouseup",function(){if(!down)return;down=false;tr.classList.remove("grab");if(drag){var n=Math.round(tr.scrollLeft/Math.max(1,tr.clientWidth));tr.scrollTo({left:n*tr.clientWidth,behavior:"smooth"});setTimeout(function(){drag=false},50)}})}}
function tiles(i){var g=el("div","tiles");
  [["⚙️","Processador",i.cpu],["🧩","Memória",i.ram],["💾","Armazenamento",i.ssd],["🖥️","Tela",i.screen],["🎮","Placa de vídeo",i.gpu]].forEach(function(r){
    if(!r[2])return;var d=el("div","tile");d.appendChild(el("i",null,r[0]));var t=el("div");t.appendChild(el("small",null,r[1]));t.appendChild(el("b",null,String(r[2]).trim()));d.appendChild(t);g.appendChild(d)});return g}
function hl(i){return String(i.desc||"").split(/\n+/).map(function(x){return x.trim()}).filter(Boolean)}
function hlist(arr,big){var u=el("ul","hl"+(big?" big":""));arr.forEach(function(t){u.appendChild(el("li",null,t))});return u}

/* ===== Filtros combinados (marca, processador, memória, armazenamento, tela, placa de vídeo, preço) ===== */
var F={},FSIG="";
function kindOf(i){var k=String(i.category||"").trim();if(/comput|desktop|^pc/i.test(k))return"Computador";if(/note/i.test(k))return"Notebook";
  return /^(pc|computador|desktop|mini ?pc|all.?in.?one)\b|optiplex|gabinete/i.test(String(i.name||"").replace(/^[^\p{L}\p{N}]+/u,""))?"Computador":"Notebook"}
function fKind(i){return kindOf(i)==="Computador"?"Computadores":"Notebooks"}
function fnum(x){var m=String(x||"").match(/\d+(?:[.,]\d+)?/);return m?parseFloat(m[0].replace(",",".")):NaN}
function fBrand(i){return String(i.brand||"").trim()}
function fCpu(i){var c=String(i.cpu||""),m;
  if(/ryzen/i.test(c)){m=c.match(/ryzen\s*(\d)/i);return "AMD Ryzen"+(m?" "+m[1]:"")}
  m=c.match(/(?:^|[^a-z0-9])i([3579])(?![0-9a-z])|core\s*i([3579])/i);if(m)return "Intel Core i"+(m[1]||m[2]);
  if(/celeron/i.test(c))return "Intel Celeron";if(/pentium/i.test(c))return "Intel Pentium";if(/athlon/i.test(c))return "AMD Athlon";
  return c?"Outro":""}
function fRam(i){var n=fnum(i.ram);return isNaN(n)?"":n+" GB"}
function fSsd(i){var s=String(i.ssd||""),n=fnum(s);if(isNaN(n))return"";var gb=/tb/i.test(s)?n*1000:(n<=8&&!/gb/i.test(s)?n*1000:n);
  if(gb<=130)return"Até 128 GB";if(gb<=260)return"256 GB";if(gb<=520)return"512 GB";return"1 TB ou mais"}
function fScr(i){var n=fnum(i.screen);return isNaN(n)?"":(Math.round(n*10)/10)+'"'}
function fGpu(i){var g=String(i.gpu||"").trim();return g&&!/integrad/i.test(g)&&/nvidia|geforce|gtx|rtx|\bmx ?\d|quadro|radeon (rx|pro)|\brx ?\d|\barc\b|dedicad/i.test(g)?"Dedicada":"Integrada"}
var PRICES=["Até R$ 1.500","R$ 1.500 a R$ 2.000","R$ 2.000 a R$ 2.500","R$ 2.500 a R$ 3.500","Acima de R$ 3.500"];
function fPrice(i){var p=Number(i.price);return p<1500?PRICES[0]:p<2000?PRICES[1]:p<2500?PRICES[2]:p<3500?PRICES[3]:PRICES[4]}
var SSDORD=["Até 128 GB","256 GB","512 GB","1 TB ou mais"];
var FD=[["kind","Tipo",fKind,["Notebooks","Computadores"]],["brand","Marca",fBrand,null],["cpu","Processador",fCpu,null],["ram","Memória",fRam,"num"],["ssd","Armazenamento",fSsd,SSDORD],["screen","Tela",fScr,"num"],["gpu","Placa de vídeo",fGpu,["Dedicada","Integrada"]],["price","Preço",fPrice,PRICES]];
function matchF(i,skip){for(var k=0;k<FD.length;k++){var d=FD[k];if(d[0]===skip)continue;if(F[d[0]]&&d[2](i)!==F[d[0]])return false}return true}
function activeF(){return FD.filter(function(d){return F[d[0]]}).length}
function syncFilters(){
  var box=document.getElementById("filters");if(!box||!items)return;
  var avail=items.filter(function(i){return !i.sold}),sig=avail.map(function(i){return i.id+"|"+i.price+"|"+kindOf(i)+"|"+i.brand+"|"+i.cpu+"|"+i.ram+"|"+i.ssd+"|"+i.screen+"|"+i.gpu}).join(";");
  if(sig===FSIG)return;FSIG=sig;box.textContent="";
  FD.forEach(function(d){
    var cnt={};avail.forEach(function(i){var v=d[2](i);if(v)cnt[v]=(cnt[v]||0)+1});
    var vals=Object.keys(cnt);if(vals.length<2){if(F[d[0]])F[d[0]]="";return}
    if(Array.isArray(d[3]))vals.sort(function(a,b){return d[3].indexOf(a)-d[3].indexOf(b)});
    else if(d[3]==="num")vals.sort(function(a,b){return parseFloat(a)-parseFloat(b)});
    else vals.sort(function(a,b){return a.localeCompare(b,"pt-BR")});
    if(F[d[0]]&&!cnt[F[d[0]]])F[d[0]]="";
    var l=el("label",null),t=el("span",null,d[1]),s=document.createElement("select");s.setAttribute("aria-label",d[1]);
    var o=document.createElement("option");o.value="";o.textContent="Todos";s.appendChild(o);
    vals.forEach(function(v){var op=document.createElement("option");op.value=v;op.textContent=v+" ("+cnt[v]+")";s.appendChild(op)});
    d.sel=s;s.value=F[d[0]]||"";s.onchange=function(){F[d[0]]=s.value;render()};
    l.appendChild(t);l.appendChild(s);box.appendChild(l)});
  var c=el("button","btn gray fclear","Limpar filtros");c.type="button";c.id="fclear";c.onclick=function(){F={};FSIG="";syncFilters();render()};box.appendChild(c);
  var fb=document.getElementById("fbox");if(fb&&!fb.dataset.init){fb.dataset.init="1";fb.open=true}
}
function updCounts(){
  var avail=items?items.filter(function(i){return !i.sold}):[];
  FD.forEach(function(d){if(!d.sel)return;
    for(var k=0;k<d.sel.options.length;k++){var op=d.sel.options[k];if(!op.value)continue;
      var c=avail.filter(function(i){return matchF(i,d[0])&&d[2](i)===op.value}).length;
      op.textContent=op.value+" ("+c+")";op.disabled=!c&&d.sel.value!==op.value}})}
function updFilterUi(){updCounts();var n=activeF(),c=document.getElementById("fcount"),b=document.getElementById("fclear");if(c)c.textContent=n?" · "+n+" ativo"+(n>1?"s":""):"";if(b)b.style.display=n?"":"none"}
function priceEl(i){var d=el("div","price"),p=Number(i.price);d.appendChild(el("span","pv",brl(p)));
  if(p>0){var n=el("span","inst");n.appendChild(document.createTextNode("ou 10x de "));n.appendChild(el("b",null,brl(Math.round(p*10)/100)));n.appendChild(document.createTextNode(" sem juros"));d.appendChild(n)}
  return d}
function descNode(i){
  var all=String(i.desc||"").split("\n").map(function(x){return x.trim()});
  var first=all.filter(Boolean)[0]||"",skipFirst=/^[^\p{L}\p{N}]/u.test(first)&&first.indexOf("|")>-1;
  var seen=false,ls=all.filter(function(l){if(!l)return true;if(!seen){seen=true;if(skipFirst)return false}
    if(/^[^\p{L}\p{N}]*c[oó]d(igo|\.)?\s*[:\-#]?\s*[A-Za-z0-9\-]+\s*$/iu.test(l))return false;
    if(/💰/.test(l))return false;return true});
  var rich=ls.some(function(l){return l&&/^[^\p{L}\p{N}]/u.test(l)});
  if(!rich){var plain=ls.filter(Boolean);return plain.length?hlist(plain,true):null}
  var box=el("div","drich"),cur=null;
  ls.forEach(function(l){if(!l){cur=null;return}if(!cur){cur=el("p");box.appendChild(cur)}else cur.appendChild(document.createElement("br"));cur.appendChild(document.createTextNode(l))});
  return box.childNodes.length?box:null}

/* ---- paginação ---- */
var PS=12,page=1,lastSig="";
function renderPager(total,pages){
  var pg=document.getElementById("pager");if(!pg)return;pg.textContent="";
  if(pages<=1)return;
  var go=function(n){return function(){page=n;render();var t=document.getElementById("notebooks");if(t)t.scrollIntoView({behavior:"smooth",block:"start"})}};
  var mk=function(t,n,cls,dis,lab){var b=el("button","pg"+(cls?" "+cls:""),t);b.type="button";if(lab)b.setAttribute("aria-label",lab);if(dis)b.disabled=true;else b.onclick=go(n);return b};
  pg.appendChild(mk("‹ Anterior",page-1,"nav",page<=1,"Página anterior"));
  var nums=[],add=function(n){if(nums.indexOf(n)<0&&n>=1&&n<=pages)nums.push(n)};
  add(1);add(2);for(var k=page-1;k<=page+1;k++)add(k);add(pages-1);add(pages);nums.sort(function(a,b){return a-b});
  var prev=0;nums.forEach(function(n){if(prev&&n-prev>1)pg.appendChild(el("span","dots","…"));
    var b=mk(String(n),n,n===page?"on":"",false,"Página "+n);if(n===page)b.setAttribute("aria-current","page");pg.appendChild(b);prev=n});
  pg.appendChild(mk("Próxima ›",page+1,"nav",page>=pages,"Próxima página"));
  var a=(page-1)*PS+1,z=Math.min(total,page*PS);
  pg.appendChild(el("div","pginfo","Mostrando "+a+"–"+z+" de "+total+" produtos"))}
/* ---- SEO: lista de produtos em dados estruturados ---- */
var ldSig="";
function absUrl(u){u=String(u||"");return /^https?:/i.test(u)?u:"https://www.coapinfotech.com.br/"+u.replace(/^\.?\//,"")}
function updLD(){
  if(!items)return;var arr=items.filter(function(i){return !i.sold});
  var sig=arr.map(function(i){return i.id+":"+i.price}).join("|");if(sig===ldSig)return;ldSig=sig;
  var node=document.getElementById("ld-produtos");if(!node){node=document.createElement("script");node.type="application/ld+json";node.id="ld-produtos";document.head.appendChild(node)}
  node.textContent=JSON.stringify({"@context":"https://schema.org","@type":"ItemList","name":"Notebooks e computadores seminovos disponíveis","itemListElement":arr.map(function(i,n){
    var ph=(i.photos||[]).slice(0,3).map(function(id){return absUrl(pu(id))});
    var spec=[i.cpu,i.ram,i.ssd,i.screen&&("tela "+i.screen),i.gpu].filter(Boolean).join(", ");
    var pr={"@type":"Product","name":i.name,"brand":{"@type":"Brand","name":i.brand||"COAP"},"description":((kindOf(i)==="Computador"?"Computador":"Notebook")+" seminovo revisado, com garantia. "+spec).trim(),"itemCondition":"https://schema.org/UsedCondition","category":(kindOf(i)==="Computador"?"Computadores seminovos":"Notebooks seminovos"),
      "offers":{"@type":"Offer","price":Number(i.price).toFixed(2),"priceCurrency":"BRL","availability":"https://schema.org/InStock","url":"https://www.coapinfotech.com.br/#notebooks","seller":{"@type":"Organization","name":"COAP Informática e Automação"}}};
    if(i.code)pr.sku=String(i.code);if(ph.length)pr.image=ph;
    return {"@type":"ListItem","position":n+1,"item":pr}})})}
function render(){
  var q=document.getElementById("q").value.trim().toLowerCase(),list=document.getElementById("list"),cnt=document.getElementById("count");list.textContent="";
  if(items===null){list.appendChild(el("p","empty","Carregando…"));cnt.textContent="";return}
  syncFilters();
  var sv=document.getElementById("sort").value;
  var shown=items.filter(function(i){return !i.sold&&matchF(i)&&(i.name+" "+i.cpu+" "+(i.brand||"")+" "+(i.code||"")).toLowerCase().indexOf(q)>-1});
  if(sv==="asc")shown.sort(function(a,b){return a.price-b.price});else if(sv==="desc")shown.sort(function(a,b){return b.price-a.price});
  updFilterUi();cnt.textContent=(activeF()||q)?shown.length+(shown.length===1?" produto encontrado":" produtos encontrados"):"";
  if(!shown.length)list.appendChild(el("p","empty",items.length?"Nenhum produto encontrado.":"Nenhum produto cadastrado ainda."));
  var sig=q+"|"+sv+"|"+Array.prototype.map.call(document.querySelectorAll("#filters select"),function(x){return x.value}).join(",");
  if(sig!==lastSig){page=1;lastSig=sig}
  var pages=Math.max(1,Math.ceil(shown.length/PS));if(page>pages)page=pages;
  var view=shown.slice((page-1)*PS,page*PS);renderPager(shown.length,pages);updLD();
  view.forEach(function(i){
    var c=el("article","card"),ph=el("div","ph");photoCard(i,ph);ph.appendChild(el("span","badge",i.state));
    var b=el("div","cb");if(i.brand)b.appendChild(el("div","brand",i.brand));if(i.code)b.appendChild(el("div","code","Cód. "+i.code));b.appendChild(el("h3",null,i.name));
    var ch=el("div","chips");
    var scr=String(i.screen||"").trim().replace(/['”″]+$/,"").replace(/,/g,".");if(scr&&/^[\d.]+$/.test(scr))scr+='"';
    var gp=String(i.gpu||"").trim(),ded=gp&&!/integrad/i.test(gp)&&/nvidia|geforce|gtx|rtx|\bmx ?\d|quadro|radeon (rx|pro)|\brx ?\d|\barc\b|dedicad/i.test(gp);
    [i.cpu,i.ram,i.ssd,scr&&("🖥️ "+scr),ded&&("🎮 "+gp)].forEach(function(v){if(v)ch.appendChild(el("span",null,String(v).trim()))});b.appendChild(ch);
    b.style.cursor="pointer";b.title="Clique para ver detalhes";b.onclick=function(){openDetail(i)};
    var f=el("div","cf");f.appendChild(priceEl(i));
    var bt=el("div","btns"),dt=el("button","btn out","Ver detalhes");dt.type="button";dt.onclick=function(){openDetail(i)};
    var a=el("a","btn walogo");wlogo(a,"Chamar no WhatsApp!");a.href=wa("Olá! Tenho interesse no "+i.name+(i.code?" (Cód. "+i.code+")":"")+" ("+brl(i.price)+").");a.target="_blank";a.rel="noopener";
    bt.appendChild(dt);bt.appendChild(a);f.appendChild(bt);
    c.appendChild(ph);c.appendChild(b);c.appendChild(f);list.appendChild(c)});}
var lbS={on:false,p:[],n:0,name:"",zoom:false};
function lbShow(){var im=document.getElementById("lbi"),multi=lbS.p.length>1,t=document.getElementById("lbt");im.src=pu(lbS.p[lbS.n]);im.alt=lbS.name;lbS.zoom=false;im.className="";
  document.getElementById("lbc").textContent=(lbS.n+1)+" / "+lbS.p.length;
  document.getElementById("lbp").style.display=multi?"flex":"none";document.getElementById("lbq").style.display=multi?"flex":"none";
  t.textContent="";if(multi)lbS.p.forEach(function(id,k){var h=document.createElement("img");h.src=pu(id);h.alt="";if(k===lbS.n)h.className="on";h.onclick=function(){lbS.n=k;lbShow()};t.appendChild(h)});
  document.getElementById("lbs").scrollTo(0,0)}
function openLB(p,n,name){if(!p||!p.length)return;lbS.on=true;lbS.p=p;lbS.n=n||0;lbS.name=name||"";document.getElementById("lb").style.display="flex";lbShow();lock()}
function closeLB(){lbS.on=false;document.getElementById("lb").style.display="none";lock()}
function lbGo(d){var l=lbS.p.length;lbS.n=(lbS.n+d+l)%l;lbShow()}
function lbKey(e){if(e.key==="Escape")closeLB();else if(e.key==="ArrowRight"&&lbS.p.length>1)lbGo(1);else if(e.key==="ArrowLeft"&&lbS.p.length>1)lbGo(-1)}
(function(){var lb=document.getElementById("lb"),im=document.getElementById("lbi"),sx=null;
  document.getElementById("lbx").onclick=closeLB;document.getElementById("lbp").onclick=function(){lbGo(-1)};document.getElementById("lbq").onclick=function(){lbGo(1)};
  im.onclick=function(e){e.stopPropagation();lbS.zoom=!lbS.zoom;im.className=lbS.zoom?"z":""};
  document.getElementById("lbs").onclick=function(e){if(e.target===this)closeLB()};
  lb.addEventListener("touchstart",function(e){sx=e.touches[0].clientX},{passive:true});
  lb.addEventListener("touchend",function(e){if(sx===null||lbS.zoom||lbS.p.length<2){sx=null;return}var dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>50)lbGo(dx<0?1:-1)},{passive:true})})();
function lock(){var on=document.getElementById("modal").style.display==="flex"||lbS.on;document.documentElement.classList.toggle("lock",on)}
function closeDetail(){document.getElementById("modal").style.display="none";lock()}
document.getElementById("modal").addEventListener("click",function(e){if(e.target===this)closeDetail()});
document.addEventListener("keydown",function(e){if(lbS.on){lbKey(e);return}if(e.key==="Escape")closeDetail()});
function openDetail(i){
  if(window.coapContar)window.coapContar("detalhe",i.code);
  var m=document.getElementById("modal"),bx=document.getElementById("mbox");bx.textContent="";
  var x=el("button","mx","×");x.type="button";x.setAttribute("aria-label","Fechar");x.onclick=closeDetail;bx.appendChild(x);
  var g=el("div","mgrid"),left=el("div","mleft"),p=i.photos||[],main=el("div","mph"),cur=0;
  if(p.length){var im=document.createElement("img");im.src=pu(p[0]);im.alt=i.name;main.appendChild(im);main.style.cursor="zoom-in";main.title="Clique para ampliar";main.onclick=function(){openLB(p,cur,i.name)};left.appendChild(main);
    if(p.length>1){var th=el("div","mth");p.forEach(function(id,n){var t=document.createElement("img");t.src=pu(id);t.alt="";t.onclick=function(){cur=n;im.src=pu(id)};th.appendChild(t)});left.appendChild(th)}}
  else{main.textContent="💻";left.appendChild(main)}
  var body=el("div","mb");if(i.brand)body.appendChild(el("div","brand",i.brand));if(i.code)body.appendChild(el("div","code","Código: "+i.code));body.appendChild(el("h3",null,i.name));body.appendChild(el("span","badge2","Estado: "+i.state));
  body.appendChild(priceEl(i));
  body.appendChild(tiles(i));
  var dn=descNode(i);if(dn){var db=el("div","descbox");db.appendChild(el("h4",null,"Descrição"));db.appendChild(dn);body.appendChild(db)}
  if(i.notes)body.appendChild(spec("Obs.",i.notes));
  var a=el("a","btn wbtn walogo");wlogo(a,"Tenho interesse. Chamar no WhatsApp!");a.href=wa("Olá! Tenho interesse no "+i.name+(i.code?" (Cód. "+i.code+")":"")+" ("+brl(i.price)+").");a.target="_blank";a.rel="noopener";body.appendChild(a);
  g.appendChild(left);g.appendChild(body);bx.appendChild(g);m.style.display="flex";bx.scrollTop=0;lock()}
function norm(x){return {category:x.category||"",id:x.id,code:x.code||"",name:x.name,brand:x.brand,cpu:x.cpu,ram:x.ram,ssd:x.ssd,screen:x.screen,gpu:x.gpu,state:x.state||"Ótimo",price:Number(x.price),notes:x.notes||"",desc:x.description||"",photos:x.photos||[],sold:!!x.sold}}
async function init(){
  if(C.SUPABASE_URL&&C.SUPABASE_ANON_KEY&&window.supabase){sb=window.supabase.createClient(C.SUPABASE_URL,C.SUPABASE_ANON_KEY)}
  if(!sb){items=seed.slice();render();return}
  try{var r=await sb.from("notebooks").select("*").order("created_at",{ascending:false});if(r.error)throw r.error;items=r.data.map(norm)}catch(e){console.warn("COAP: não consegui ler os notebooks do Supabase:",e&&(e.message||e.code||e));items=seed.slice()}
  render();
  try{var l=await sb.from("site_links").select("key,url");if(!l.error&&l.data){l.data.forEach(function(x){if(KEYS.indexOf(x.key)>-1&&typeof x.url==="string")LINKS[x.key]=x.url});applyLinks()}}catch(e){}
}
var REVS=[
["Inovear Adm","3 avaliações","Atendimento Rapido e com clareza."],
["Gabriel Rocha","2 avaliações","Muito bom, excelentes equipamentos"],
["Isaías","1 avaliação","Cara extremamente prestativo e honesto!!"],
["José Ricardo Pegoreti Cazelato","1 avaliação","Ótima empresa, comprei um notebook e trouxeram para mim em Eloi Mendes."],
["Carolina Alves","1 avaliação","Atendimento excelente, vendedor muito atencioso e notebook em bom estado. Super indico 👏"],
["Luiz Costa","2 avaliações","Realizei a compra de um PC mais antigo nesta assistência técnica e tive uma experiência muito positiva. A negociação foi simples, transparente e facilitada desde o início. Excelentes condições de uso, demonstrando cuidado e compromisso. Como técnico, tenho conhecimento na área e posso afirmar que o atendimento e o serviço prestado foram de qualidade."],
["junio luiz de faria","7 avaliações · 2 fotos","Empresa muito séria ,super recomendo ótimos serviços e cumpre tudo o que promete"],
["Guilherme Vieira","1 avaliação","Ótimo atendimento, pedi um notebook para poder trabalhar e o vendedor entregou para mim no mesmo dia, além de sempre ser prestativo no antes e pós venda."],
["Gabriel Stay Hard","1 avaliação","Ótimo, até montou Pc pra mim da forma que eu precisava"],
["Brasil Minas Gerais","1 avaliação","Fui muito bem atendido desde a chegada, equipe atenciosa e prestativa. O ambiente é organizado, limpo e agradável. Os preços são justos. Minha experiência foi excelente."]];
var AVC=["#0e8fa0","#1a5fb4","#8a5a14","#2f7a50","#7b3fa0","#b3412e"];
(function(){var rv=document.getElementById("revs"),more=document.getElementById("rmore"),cards=[];
  REVS.forEach(function(r,n){var c=el("div","rcard"),t=el("div","rtop"),av=el("div","av",r[0].trim().charAt(0).toUpperCase());av.style.background=AVC[n%AVC.length];
    var w=el("div");w.appendChild(el("b",null,r[0]));w.appendChild(el("small",null,r[1]));t.appendChild(av);t.appendChild(w);
    c.appendChild(t);c.appendChild(el("div","stars","★★★★★"));
    var p=el("p",null,r[2]);c.appendChild(p);
    if(r[2].length>150){p.className="clamp";var b=el("button","rlm","Ler mais");b.type="button";b.onclick=function(){var o=p.classList.toggle("clamp");b.textContent=o?"Ler mais":"Ler menos"};c.appendChild(b)}
    c.appendChild(el("div","rg","Avaliação no Google"));if(n>=6)c.classList.add("extra");rv.appendChild(c);cards.push(c)});
  var open=false;more.onclick=function(){open=!open;rv.classList.toggle("all",open);more.textContent=open?"Mostrar menos avaliações":"Mostrar mais avaliações"}})();
document.getElementById("sbtn").addEventListener("click",function(){render();var l=document.getElementById("list");if(l)l.scrollIntoView({behavior:"smooth",block:"start"})});
document.getElementById("q").addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();document.getElementById("sbtn").click()}});
document.getElementById("q").addEventListener("input",render);document.getElementById("sort").addEventListener("change",render);
applyLinks();render();init();
/* botões de WhatsApp: data-wa="mensagem" vira link do wa.me */
document.querySelectorAll("[data-wa]").forEach(function(a){a.href=wa(a.getAttribute("data-wa"));a.target="_blank";a.rel="noopener"});
