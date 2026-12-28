/* Granite Belt 3D: size & colour picker, pure-SVG size-in-hand cue, AU climate material picker, quote bag, "Ready to order" switch, photo-to-3D form.
   Only designs whose maker allows selling can get in: Gift only designs are refused when added and checked again before sending. */
(function(){
  "use strict";
  var KEY="gb3d-bag",MODE="gb3d-sellonly",MAX=12;
  var SETUP=15; // same $15 set-up as the Plastics and prices page
  var SIZES=[
    ["small","Small","three-quarter size",.75,90],
    ["std","Standard","as designed",1,120],
    ["large","Large","a quarter bigger",1.25,150],
    ["max","As big as fits","up to 256 mm",0,256]
  ];
  var MATS=[
    ["pla","Indoor PLA+ Matte/Silk","Vases, decor, lamps & gifts (to 55\u00b0C)","PLA"],
    ["asa","Outdoor QLD Sun PETG-ASA","Ute, 4WD, caravan, garden & UV sun (to 95\u00b0C)","ASA (outdoors)"],
    ["tpu","Tough Flex TPU","Rubbery bumpers, grips, seals & guards","TPU (rubbery)"]
  ];
  var COLS=[["Black","#1d1f21"],["White","#f6f5f1"],["Grey","#868b8f"],["Red","#b3261e"],["Blue","#2563a8"],["Green","#2f6b46"],["Yellow","#eab72c"],["Terracotta","#b5623f"],["Silk gold","#c39a3b"]];
  var $=function(s,r){return(r||document).querySelector(s)},page=document.body.dataset.page||"";
  var esc=function(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
  var get=function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},put=function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
  var bag=function(){var b=get(KEY,[]);return Array.isArray(b)?b.filter(function(x){return x&&x.id&&x.name}):[]};
  function sizeRow(k){return SIZES.find(function(x){return x[0]===k})||SIZES[1]}
  function matRow(k){return MATS.find(function(x){return x[0]===k})||MATS[0]}
  function price(base,size){if(!(base>0))return 0;var s=sizeRow(size)[3];if(!s)return 0;var set=Math.min(SETUP,base);return Math.max(1,Math.round(set+(base-set)*Math.pow(s,2.5)))}
  var money=function(n){return n>0?"about $"+n.toLocaleString("en-AU"):"priced in your quote"};
  var sizeName=function(k){return sizeRow(k)[1]};
  var matName=function(k){return matRow(k)[1]};

  /* ---- what may be sold ---- */
  var norm=function(i){return String(i).replace(/^ar_/,"").replace(/[^a-z0-9]/gi,"")};
  var okRow=function(r){return!!r&&r[0]!=="gone"&&r[17]!==1&&+r[8]>0},okPick=function(x){return!!x&&!!x.s};
  function prune(rows,picks){
    var ok={},no={};(rows||[]).forEach(function(r){var k=norm(r[0]);ok[k]=okRow(r);if(r[17]===1)no[k]=1});
    (picks||[]).forEach(function(x){var k=norm(x.id);if(!no[k]&&!ok[k])ok[k]=okPick(x)});
    var b=bag(),k=b.filter(function(x){return x.src==="show"||ok[norm(x.id)]===true});
    if(k.length!==b.length){put(KEY,k);pill()}
    return b.length-k.length}

  /* ---- floating bag button & event sync ---- */
  function bagCount(){return bag().reduce(function(a,x){return a+(+x.qty||1)},0)}
  function pill(){
    var n=bagCount(),p=$("#gq-pill");
    if(!p){p=document.createElement("button");p.type="button";p.id="gq-pill";p.addEventListener("click",openBag);document.body.appendChild(p)}
    p.hidden=!n||page!=="shop";p.innerHTML='Quote bag <b>'+n+'</b>';p.setAttribute("aria-label","Open quote bag, "+n+(n===1?" print":" prints"));
    document.body.classList.toggle("gq-has",!p.hidden);
    try{document.dispatchEvent(new CustomEvent("gb-bag-change",{detail:{count:n,lines:bag().length}}))}catch(e){}}
  function dlg(id,label){var d=$("#"+id);if(!d){d=document.createElement("dialog");d.id=id;d.className="gq";d.setAttribute("aria-label",label);document.body.appendChild(d);d.addEventListener("click",function(e){if(e.target===d||e.target.closest("[data-gqx]"))d.close()})}return d}

  /* ---- pure-SVG Size-in-Hand Scale Cue (<1 KB) ---- */
  function scaleSvg(mm,ref){
    var refMm=ref==="mug"?95:25;
    var maxMm=Math.max(mm,refMm,120);
    var pxPerMm=76/maxMm;
    var pH=Math.max(16,Math.round(mm*pxPerMm));
    var pW=Math.min(72,Math.max(26,Math.round(pH*0.58)));
    var rH=Math.max(10,Math.round(refMm*pxPerMm));
    var baseY=92;
    var pY=baseY-pH;
    var rY=baseY-rH;
    var refShape=ref==="mug"
      ?'<rect x="34" y="'+rY+'" width="'+Math.round(rH*0.78)+'" height="'+rH+'" rx="4" fill="#E5DDCF" stroke="#215870" stroke-width="2"/><path d="M'+(34+Math.round(rH*0.78))+' '+(rY+Math.round(rH*0.24))+'h8a7 7 0 0 1 0 '+Math.round(rH*0.52)+'h-8" fill="none" stroke="#215870" stroke-width="2"/><text x="'+(34+Math.round(rH*0.39))+'" y="106" text-anchor="middle" font-size="9.5" font-weight="700" fill="#215870">Mug 95mm</text>'
      :'<circle cx="52" cy="'+(baseY-Math.max(8,rH/2))+'" r="'+Math.max(8,rH/2)+'" fill="#E0A43A" stroke="#8E3B2F" stroke-width="1.8"/><text x="52" y="'+(baseY-Math.max(8,rH/2)+3.2)+'" text-anchor="middle" font-size="8" font-weight="800" fill="#16232A">$1</text><text x="52" y="106" text-anchor="middle" font-size="9.5" font-weight="700" fill="#215870">AU $1 (25mm)</text>';
    var ratio=(mm/refMm).toFixed(1).replace(/\.0$/,"");
    var refLabel=ref==="mug"?"standard coffee mug (95 mm)":"Australian $1 coin (25 mm)";
    return {
      svg:'<svg class="gq-scale-svg" viewBox="0 0 210 112" role="img" aria-label="Scale guide comparing about '+mm+' mm print height beside a '+refLabel+'">'
        +'<line x1="12" y1="'+baseY+'" x2="198" y2="'+baseY+'" stroke="#b9c2bf" stroke-width="1.5"/>'
        +refShape
        +'<rect x="118" y="'+pY+'" width="'+pW+'" height="'+pH+'" rx="6" fill="#215870" opacity=".92"/>'
        +'<rect x="122" y="'+(pY+4)+'" width="'+Math.max(8,pW-8)+'" height="'+Math.max(6,pH-8)+'" rx="3" fill="none" stroke="#F2C3A4" stroke-dasharray="3 2" stroke-width="1.2"/>'
        +'<text x="'+(118+pW/2)+'" y="106" text-anchor="middle" font-size="9.5" font-weight="800" fill="#8E3B2F">Print ~'+mm+'mm</text>'
        +'</svg>',
      txt:'<b>Approx. '+mm+' mm tall ('+ratio+'\u00d7 '+refLabel+')</b>Guide visual — fits inside our 256 mm Bambu Lab X2D build plate. Exact dimensions confirmed on your quote.'
    };
  }

  /* ---- honest shared-plate / combined satchel economics note ---- */
  function econNote(b){
    var totalQty=b.reduce(function(a,x){return a+(+x.qty||1)},0);
    var matCounts={};
    b.forEach(function(x){var k=x.mat||"pla";matCounts[k]=(matCounts[k]||0)+(+x.qty||1)});
    var sharedBatch=Object.keys(matCounts).some(function(k){return matCounts[k]>=2});
    var tag=sharedBatch
      ?'Shared-plate &amp; combined-parcel batch noted on your quote'
      :'Tip: add a 2nd print in the same plastic to share one plate run &amp; one parcel';
    return '<div class="gq-econ">'
      +'<b>Free Stanthorpe pickup (QLD 4380) &middot; Combined Australia Post satchel</b>'
      +'<p>Multiple prints in the same plastic share one Bambu Lab X2D plate run and ship together in one tracked satchel (worldwide postage quoted on request). Exact fixed AUD price confirmed in 1 working day.</p>'
      +'<span class="gq-econ-tag">'+tag+(totalQty>1?' ('+totalQty+' prints)':'')+'</span>'
      +'</div>';
  }

  /* ---- size, scale, material and colour picker ---- */
  var cur=null;
  function pick(it){
    cur={it:it,size:"std",col:"",mat:"pla",ref:"coin"};
    var d=dlg("gq-pick","Choose a size, plastic and colour");
    d.innerHTML='<button type="button" class="gq-x" data-gqx aria-label="Close">\u00d7</button>'
      +'<div class="gq-top"><i class="gq-im" style="'+esc(it.style)+'"></i><div><h3>'+esc(it.name)+'</h3><p>'+(it.maker?"Design by "+esc(it.maker):"")+'</p></div></div>'
      +'<p class="gq-l" id="gq-sl">Size</p><div class="gq-s" role="group" aria-labelledby="gq-sl">'+SIZES.filter(function(s){return!(it.big&&s[0]==="large")}).map(function(s){return'<button type="button" data-gqs="'+s[0]+'"><b>'+s[1]+'</b><span>'+s[2]+'</span></button>'}).join("")+'</div>'
      +'<div class="gq-scale" aria-live="polite"><div class="gq-scale-hd"><span class="gq-scale-lbl">Size-in-hand scale cue</span><div class="gq-scale-tg" role="group" aria-label="Scale reference"><button type="button" data-gqref="coin" aria-pressed="true">25 mm AU $1 coin</button><button type="button" data-gqref="mug" aria-pressed="false">95 mm coffee mug</button></div></div><div class="gq-scale-body"><div data-gqsvg></div><p class="gq-scale-txt" data-gqstxt></p></div></div>'
      +'<p class="gq-n">If it has to fit something, keep Standard.</p>'
      +'<p class="gq-l" id="gq-ml">AU climate plastic</p><div class="gq-m" role="group" aria-labelledby="gq-ml">'+MATS.map(function(m){return'<button type="button" data-gqm="'+m[0]+'"><b>'+esc(m[1])+'</b><span>'+esc(m[2])+'</span></button>'}).join("")+'</div>'
      +'<p class="gq-l" id="gq-cl">Colour: <b data-gqcn>as you suggest</b></p><div class="gq-c" role="group" aria-labelledby="gq-cl">'+COLS.map(function(c){return'<button type="button" data-gqc="'+c[0]+'" aria-label="'+c[0]+'" title="'+c[0]+'"><i style="background:'+c[1]+'"></i></button>'}).join("")+'</div>'
      +'<div class="gq-f"><p class="gq-p" aria-live="polite"></p><div class="gq-a"><button type="button" class="gq-b2" data-gqone>Order just this</button><button type="button" class="gq-b1" data-gqadd>Add to quote bag</button></div></div><p class="gq-n">Estimate only (resized prints confirmed before printing). Free Stanthorpe pickup or tracked Australia Post.</p>';
    paint();d.showModal()}
  function paint(){
    var d=$("#gq-pick");if(!d||!cur)return;
    d.querySelectorAll("[data-gqs]").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.gqs===cur.size)});
    d.querySelectorAll("[data-gqm]").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.gqm===cur.mat)});
    d.querySelectorAll("[data-gqc]").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.gqc===cur.col)});
    d.querySelectorAll("[data-gqref]").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.gqref===cur.ref)});
    $("[data-gqcn]",d).textContent=cur.col||"as you suggest";
    var mm=sizeRow(cur.size)[4];
    var sc=scaleSvg(mm,cur.ref);
    var sv=$("[data-gqsvg]",d),st=$("[data-gqstxt]",d);
    if(sv)sv.innerHTML=sc.svg;
    if(st)st.innerHTML=sc.txt;
    var p=price(cur.it.base,cur.size);
    var estTag=cur.size!=="std"?" <small>(Estimate)</small>":"";
    $(".gq-p",d).innerHTML=p?"<small>about</small> $"+p.toLocaleString("en-AU")+estTag:"<small>Estimate priced in your quote</small>"}
  var line=function(x,i){return(i!=null?i+1+". ":"")+x.name+(/^\d+$|^tv|^cu/.test(x.id)?" (#"+x.id+")":"")+", "+sizeName(x.size)+", "+matName(x.mat)+", "+(x.col||"colour: you suggest")+", "+money(price(x.base,x.size))+(x.qty>1?" each, x"+x.qty:"")};

  document.addEventListener("click",function(e){
    var t=e.target.closest("button,a");if(!t)return;var a=t.dataset;
    if(a.gqs){cur.size=a.gqs;return paint()}
    if(a.gqm){cur.mat=a.gqm;return paint()}
    if(a.gqref){cur.ref=a.gqref;return paint()}
    if(a.gqc){cur.col=cur.col===a.gqc?"":a.gqc;return paint()}
    if("gqone"in a){var o=entry();try{sessionStorage.setItem("gb3d-order","I'd like: "+line(o))}catch(x){}location.href="quote.html";return}
    if("gqadd"in a){
      var b=bag(),n=entry(),s=b.find(function(x){return x.id===n.id&&x.size===n.size&&x.col===n.col&&(x.mat||"pla")===n.mat});
      if(s)s.qty=Math.min(99,s.qty+1);else if(b.length>=MAX){$(".gq-p").innerHTML="<small>The bag holds "+MAX+" prints. Send this one first.</small>";return}else b.push(n);
      put(KEY,b);pill();$("#gq-pick").close();openBag();return}
    if(a.gqd!=null){var g=bag();g[+a.gqi].qty=Math.min(99,g[+a.gqi].qty+ +a.gqd);if(g[+a.gqi].qty<1)g.splice(+a.gqi,1);put(KEY,g);pill();draw();return}
    if("gqclear"in a){put(KEY,[]);pill();draw();return}
  });
  function entry(){var i=cur.it;return{id:i.id,src:i.src,name:String(i.name).slice(0,90),style:i.style,base:i.base,size:cur.size,mat:cur.mat,col:cur.col,qty:1}}

  /* ---- the bag ---- */
  function list(b){return b.map(function(x,i){var p=price(x.base,x.size);return'<li><i class="gq-im" style="'+esc(x.style)+'"></i><div><b>'+esc(x.name)+'</b><span>'+sizeName(x.size)+' \u00b7 '+esc(matName(x.mat))+' \u00b7 '+esc(x.col||"colour: you suggest")+'</span><span>'+(p?"about $"+(p*x.qty).toLocaleString("en-AU")+(x.size!=="std"?" (Estimate)":""):"priced in your quote")+'</span></div><div class="gq-q"><button type="button" data-gqd="-1" data-gqi="'+i+'" aria-label="'+(x.qty>1?"One less ":"Remove ")+esc(x.name)+'">\u2212</button><em>'+x.qty+'</em><button type="button" data-gqd="1" data-gqi="'+i+'" aria-label="One more '+esc(x.name)+'">+</button></div></li>'}).join("")}
  function total(b){var t=0,u=0;b.forEach(function(x){var p=price(x.base,x.size);p?t+=p*x.qty:u++});return"<b>"+(t?"About $"+t.toLocaleString("en-AU"):"Priced in your quote")+"</b>"+(t&&u?"<span>plus "+u+" priced in your quote</span>":"<span>Estimate, before postage (or Free Stanthorpe pickup)</span>")}
  function draw(){
    var b=bag(),d=$("#gq-bag");
    if(d)d.innerHTML='<button type="button" class="gq-x" data-gqx aria-label="Close">\u00d7</button><h3>Your quote bag</h3>'+(b.length?'<ul class="gq-li">'+list(b)+'</ul>'+econNote(b)+'<div class="gq-f"><p class="gq-t">'+total(b)+'</p><div class="gq-a"><button type="button" class="gq-b2" data-gqx>Keep looking</button><a class="gq-b1" href="quote.html?bag=1">Ask for one quote</a></div></div>':'<p class="gq-n">Nothing in here yet. Pick any Ready to Order print and choose Add to quote bag.</p>'+econNote([]));
    if(page==="quote")quoteBag()}
  function openBag(){var d=dlg("gq-bag","Your quote bag");draw();if(!d.open)d.showModal()}

  /* ---- quote page ---- */
  function quoteBag(){
    var f=$("#qf"),b=bag(),x=$("#gq-qb");if(!f)return;
    if(!b.length){if(x){x.remove();if(f.part.dataset.gq){f.part.value="";delete f.part.dataset.gq}}return}
    if(!x){x=document.createElement("div");x.id="gq-qb";x.className="wide";f.insertBefore(x,f.firstChild)}
    x.innerHTML='<p class="gq-l">Your quote bag</p><ul class="gq-li">'+list(b)+'</ul>'+econNote(b)+'<p class="gq-t">'+total(b)+'<button type="button" class="gq-cl" data-gqclear>Empty the bag</button></p>';
    var fromBag=new URLSearchParams(location.search).get("bag");
    if(fromBag){try{sessionStorage.removeItem("gb3d-order")}catch(e){}}
    if(!f.part.value||f.part.dataset.gq||fromBag){f.part.value="Quote bag:\n"+b.map(line).join("\n");f.part.dataset.gq=1;f.part.rows=Math.min(12,b.length+3)}
    f.how.value="Print one from the catalogue";
    if(f.mat&&b[0]&&b[0].mat){var optVal=matRow(b[0].mat)[3];if(optVal){f.mat.value=optVal;try{f.mat.dispatchEvent(new Event("change",{bubbles:true}))}catch(e){}f.querySelectorAll("[data-qclim]").forEach(function(btn){btn.setAttribute("aria-pressed",btn.getAttribute("data-qclim")===optVal?"true":"false")})}}}

  /* ---- shop hooks ---- */
  window.gbSell=page==="shop"&&!!get(MODE,false);
  window.gbOpenBag=openBag;
  window.gbBagCount=bagCount;
  function item(t){
    var C=window.gbC||[];
    if(t.id==="d-order"||t.dataset.o!=null){
      var i=t.id==="d-order"?window.gbCur:+t.dataset.o,r=C[i];if(!okRow(r))return null;
      return{id:String(r[0]),src:"cat",name:r[1],maker:r[2],base:+r[8],big:!!r[9],style:"background-size:800% 600%;background-image:url(m/cat/s"+Math.floor(i/48)+".webp);background-position:"+(i%48%8/7*100)+"% "+(Math.floor(i%48/8)/5*100)+"%"}}
    var c=t.closest(".v9-card");
    if(c){var id=$("[data-v9sv]",c).dataset.v9sv,x=(window.gbPicks||[]).find(function(p){return p.id===id});if(!okPick(x)||(window.gbC||[]).some(function(r){return r[17]===1&&norm(r[0])===norm(x.id)}))return null;
      return{id:x.id,src:"pick",name:x.t,maker:x.m,base:+String(x.p||"").replace(/[^0-9.]/g,""),big:x.cat==="huge",style:"background-image:url("+encodeURI(x.i)+")"}}
    return null}
  if(page==="shop"){
    document.addEventListener("click",function(e){
      var t=e.target.closest("[data-o],#d-order,.v9-ord");if(!t)return;
      var it=item(t);if(!it)return; // Gift only items stay strictly refused
      e.preventDefault();e.stopImmediatePropagation();var d=$("#dlg");d&&d.open&&d.close();pick(it)},true);
    var bar=document.createElement("div");bar.id="gq-mode";bar.setAttribute("role","group");bar.setAttribute("aria-label","What to show");
    bar.innerHTML='<button type="button" data-m="0">Everything</button><button type="button" data-m="1">Ready to order</button>';
    var v=$("#view");v&&v.parentNode.insertBefore(bar,v);
    var mark=function(){
      bar.querySelectorAll("button").forEach(function(b){b.setAttribute("aria-pressed",(b.dataset.m==="1")===window.gbSell)});
      try{document.dispatchEvent(new CustomEvent("gb-sell-change",{detail:{sell:window.gbSell}}))}catch(e){}};
    window.gbSetSell=function(on){
      window.gbSell=!!on;put(MODE,window.gbSell);mark();window.gbList&&gbList();window.gbWall&&gbWall()};
    mark();
    bar.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;window.gbSetSell(b.dataset.m==="1")});
    window.gbReady=function(){var n=(window.gbC||[]).filter(okRow).length;bar.lastChild.innerHTML='Ready to order <small>'+n.toLocaleString("en-AU")+'</small>';if(window.gbPicks)prune(window.gbC,window.gbPicks)};
    window.gbC&&gbReady()}
  if(page==="quote"&&bag().length){
    if(new URLSearchParams(location.search).get("bag")||!location.search)quoteBag();
    Promise.all(["catalogue","curated_top"].map(function(n){return fetch("data/"+n+".json").then(function(r){return r.json()})})).then(function(a){if(prune(a[0],a[1]))quoteBag()}).catch(function(){})}

  /* ---- photo to 3D form (custom page) ---- */
  var pf=$("#gq-photo");
  if(pf){
    var files=[],inp=pf.photos,box=$(".gq-ph",pf),urls=[];
    inp.addEventListener("change",function(){files=files.concat([].slice.call(inp.files)).filter(function(f){return/^image\//.test(f.type)}).slice(0,4);inp.value="";thumbs()});
    var thumbs=function(){urls.forEach(URL.revokeObjectURL);urls=files.map(function(f){return URL.createObjectURL(f)});box.innerHTML=urls.map(function(u,i){return'<button type="button" data-rm="'+i+'" aria-label="Remove photo '+(i+1)+'"><img src="'+u+'" alt="Your photo '+(i+1)+'"><span>\u00d7</span></button>'}).join("");share.hidden=!canShare()};
    var share=$("[data-share]",pf),canShare=function(){try{return files.length>0&&navigator.canShare&&navigator.canShare({files:files})}catch(e){return false}};
    box.addEventListener("click",function(e){var b=e.target.closest("[data-rm]");if(b){files.splice(+b.dataset.rm,1);thumbs()}});
    var text=function(){return[["Name",pf.name.value],["Phone or email",pf.contact.value],["What it is",pf.what.value],["Size",pf.size.value],["Where it lives",pf.where.value],["Colour",pf.colour.value],["Photos to attach",files.length||"none picked"]].filter(function(x){return x[1]}).map(function(x){return x[0]+": "+x[1]}).join("\n")},say=function(t){var s=$("[data-gqsent]",pf);s.hidden=false;s.textContent=t};
    pf.addEventListener("submit",function(e){e.preventDefault();var t=text();if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).catch(function(){});try{localStorage.setItem("gb3d-last-photo-quote",t)}catch(x){}say("Photo-to-3D summary copied and saved in this browser preview \u2014 direct online delivery connects on custom domain launch.");});
    share.addEventListener("click",function(){if(!pf.reportValidity())return;navigator.share({files:files,title:"Photo to 3D request",text:text()}).then(function(){say("Shared from your device.");}).catch(function(){})})}

  addEventListener("storage",function(e){if(e.key===KEY){pill();draw()}});
  pill();
})();
