/* Granite Belt 3D: Tactile Bambu Lab X2D filament swatches, AU climate material picker,
   pure-SVG size-in-hand cue (<1 KB), Quote Bag slide-over drawer with 1/2/4/6/10 quantity stepper,
   Free Stanthorpe pickup & Australia Post satchel guide, "Ready to order" switch, photo-to-3D form.
   Only designs whose maker allows selling can get in: Gift only designs are refused when added and checked again before sending. */
(function(){
  "use strict";
  var KEY="gb3d-bag",MODE="gb3d-sellonly",MAX=12;
  var SETUP=15; // same $15 set-up as the Plastics and prices page
  var QTY_PRESETS=[1,2,4,6,10];
  var SIZES=[
    ["small","Small","three-quarter size",.75,90],
    ["std","Standard","as designed",1,120],
    ["large","Large","a quarter bigger",1.25,150],
    ["max","As big as fits","up to 25.5 cm",0,255]
  ];
  var MATS=[
    ["pla","Indoor PLA+","Matte & Silk · vases, decor & gifts","To 55\u00b0C","PLA"],
    ["asa","Outdoor QLD Sun PETG-ASA","UV-stable · ute, 4WD, camp & garden","To 95\u00b0C","ASA (outdoors)"],
    ["tpu","Tough Flex TPU","Rubbery · grips, bumpers, seals & guards","To 80\u00b0C","TPU (rubbery)"]
  ];
  // Tactile Bambu Lab X2D quality-filament swatch cards (strictly zero purple/pink)
  var COLS=[
    {name:"Matte Charcoal",finish:"Matte PLA+/ASA",hex:"#262B2F",cls:"is-matte"},
    {name:"Arctic Ivory",finish:"Matte PLA+/PETG",hex:"#EFECE3",cls:"is-matte"},
    {name:"Terracotta",finish:"Matte Clay",hex:"#B65438",cls:"is-matte"},
    {name:"Eucalyptus",finish:"Matte Olive",hex:"#36634D",cls:"is-matte"},
    {name:"Marine Blue",finish:"Satin PETG/PLA+",hex:"#245C78",cls:"is-satin"},
    {name:"Industrial Grey",finish:"Matte Workshop",hex:"#7E868B",cls:"is-matte"},
    {name:"Scarlet Red",finish:"Satin Finish",hex:"#B22B23",cls:"is-satin"},
    {name:"Wattle Gold",finish:"Warm Satin",hex:"#DDA82E",cls:"is-satin"},
    {name:"Bambu Silk Gold",finish:"Metallic Silk",hex:"#C99B3B",cls:"is-silk"}
  ];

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

  /* ---- pure-SVG Size Guide Example (<1 KB; never invents per-design measurements) ---- */
  function scaleSvg(mm,ref,measuredMm){
    var hasReal=typeof measuredMm==="number"&&measuredMm>0;
    var showMm=hasReal?measuredMm:(mm||120);
    var refMm=ref==="mug"?95:25;
    var maxMm=Math.max(showMm,refMm,120);
    var pxPerMm=74/maxMm;
    var pH=Math.max(16,Math.round(showMm*pxPerMm));
    var pW=Math.min(72,Math.max(26,Math.round(pH*0.58)));
    var rH=Math.max(12,Math.round(refMm*pxPerMm));
    var baseY=90;
    var pY=baseY-pH;
    var rY=baseY-rH;
    var refShape=ref==="mug"
      ?'<rect x="34" y="'+rY+'" width="'+Math.round(rH*0.76)+'" height="'+rH+'" rx="4" fill="#E5DDCF" stroke="#14434E" stroke-width="2"/><path d="M'+(34+Math.round(rH*0.76))+' '+(rY+Math.round(rH*0.24))+'h8a7 7 0 0 1 0 '+Math.round(rH*0.52)+'h-8" fill="none" stroke="#14434E" stroke-width="2"/><text x="'+(34+Math.round(rH*0.38))+'" y="105" text-anchor="middle" font-size="9.5" font-weight="700" fill="#14434E">Mug 95mm</text>'
      :'<circle cx="52" cy="'+(baseY-Math.max(8,rH/2))+'" r="'+Math.max(8,rH/2)+'" fill="#E0A43A" stroke="#8E3B2F" stroke-width="1.8"/><text x="52" y="'+(baseY-Math.max(8,rH/2)+3)+'" text-anchor="middle" font-size="8" font-weight="800" fill="#16232A">$1</text><text x="52" y="105" text-anchor="middle" font-size="9.5" font-weight="700" fill="#14434E">AU $1 (25mm)</text>';
    var refLabel=ref==="mug"?"95 mm coffee mug":"25 mm Australian $1 coin";
    var cm=(showMm/10).toFixed(1).replace(/\.0$/,"");
    var barLabel=hasReal?(cm+" cm"):("Example "+cm+" cm");
    var ariaLabel=hasReal
      ?("Measured size guide comparing "+cm+" cm beside a "+refLabel)
      :("Size guide example showing how "+cm+" cm compares beside a "+refLabel);
    var txt=hasReal
      ?("<b>Measured height: "+cm+" cm ("+Math.round(showMm)+" mm)</b>Shown beside a "+refLabel+". Exact dimensions confirmed on your quote.")
      :("<b>Size guide example — see how "+cm+" cm compares to a coin or mug</b>(exact print size confirmed on your quote).");
    return {
      svg:'<svg class="gq-scale-svg" viewBox="0 0 210 112" role="img" aria-label="'+ariaLabel+'">'
        +'<line x1="12" y1="'+baseY+'" x2="198" y2="'+baseY+'" stroke="#b9c2bf" stroke-width="1.5"/>'
        +refShape
        +'<rect x="118" y="'+pY+'" width="'+pW+'" height="'+pH+'" rx="6" fill="#1D5A67"/>'
        +'<rect x="122" y="'+(pY+4)+'" width="'+Math.max(8,pW-8)+'" height="'+Math.max(6,pH-8)+'" rx="3" fill="none" stroke="#F3C79B" stroke-dasharray="3 2" stroke-width="1.2"/>'
        +'<text x="'+(118+pW/2)+'" y="105" text-anchor="middle" font-size="9.5" font-weight="800" fill="#9E4229">'+barLabel+'</text>'
        +'</svg>',
      txt:txt
    };
  }
  window.gbScaleSvg=scaleSvg;

  /* ---- honest Stanthorpe pickup, Australia Post satchel guide & shared-plate batch note ---- */
  function econNote(b){
    var totalQty=b.reduce(function(a,x){return a+(+x.qty||1)},0);
    var batchCounts={};
    var matCounts={};
    b.forEach(function(x){
      var m=x.mat||"pla";
      var c=x.col||"studio-match";
      var q=+x.qty||1;
      batchCounts[m+"|"+c]=(batchCounts[m+"|"+c]||0)+q;
      matCounts[m]=(matCounts[m]||0)+q;
    });
    var sameColourBatch=Object.keys(batchCounts).some(function(k){return batchCounts[k]>=2});
    var sameMatBatch=Object.keys(matCounts).some(function(k){return matCounts[k]>=2});
    var batchHtml=sameColourBatch
      ?'<div class="gq-econ-batch">Same-colour prints ('+totalQty+' prints) may share a plate setup &amp; one tracked parcel — exact batch discount confirmed on your fixed quote.</div>'
      :sameMatBatch
        ?'<div class="gq-econ-batch">Combined parcel ('+totalQty+' prints): multiple prints may ship together in one tracked Australia Post satchel. Match filament colours to request a shared plate setup on your quote.</div>'
        :'<div class="gq-econ-batch is-tip">Shared-plate tip: ordering 2+ prints in the same colour &amp; plastic may share a plate setup &amp; one tracked parcel — confirmed on your fixed quote.</div>';

    return '<div class="gq-econ">'
      +'<div class="gq-econ-grid">'
      +'<div class="gq-econ-card"><strong>Free local Stanthorpe pickup</strong><span>Stanthorpe QLD 4380 studio pickup at $0 postage (by appointment).</span></div>'
      +'<div class="gq-econ-card"><strong>Australia Post tracked satchel</strong><span>Small / Medium / Large tracked satchels nationwide — multiple prints ship in 1 parcel.</span></div>'
      +'</div>'
      +batchHtml
      +'</div>';
  }

  /* ---- size, scale, AU climate material and tactile filament swatch picker ---- */
  var cur=null;
  function pick(it){
    cur={it:it,size:"std",col:"",mat:"pla",ref:"coin"};
    var d=dlg("gq-pick","Choose a size, AU climate plastic and Bambu filament swatch");
    d.innerHTML='<button type="button" class="gq-x" data-gqx aria-label="Close">\u00d7</button>'
      +'<div class="gq-top"><i class="gq-im" style="'+esc(it.style)+'"></i><div><h3>'+esc(it.name)+'</h3><p>'+(it.maker?"Design by "+esc(it.maker):"")+'</p></div></div>'
      +'<p class="gq-l" id="gq-sl"><span>1. Size</span><small>Resized options labelled Estimate</small></p><div class="gq-s" role="group" aria-labelledby="gq-sl">'+SIZES.filter(function(s){return!(it.big&&s[0]==="large")}).map(function(s){return'<button type="button" data-gqs="'+s[0]+'"><b>'+s[1]+'</b><span>'+s[2]+'</span></button>'}).join("")+'</div>'
      +'<div class="gq-scale" aria-live="polite"><div class="gq-scale-hd"><span class="gq-scale-lbl">Size guide example</span><div class="gq-scale-tg" role="group" aria-label="Scale reference"><button type="button" data-gqref="coin" aria-pressed="true">25 mm AU $1 coin</button><button type="button" data-gqref="mug" aria-pressed="false">95 mm coffee mug</button></div></div><div class="gq-scale-body"><div data-gqsvg></div><p class="gq-scale-txt" data-gqstxt></p></div></div>'
      +'<p class="gq-n">If the part has to fit something existing, keep Standard.</p>'
      +'<p class="gq-l" id="gq-ml"><span>2. AU Climate Material</span><small>Quality filament options</small></p><div class="gq-m" role="group" aria-labelledby="gq-ml">'+MATS.map(function(m){return'<button type="button" data-gqm="'+m[0]+'"><div class="gq-m-top"><b>'+esc(m[1])+'</b><em class="gq-m-tag">'+esc(m[3])+'</em></div><span>'+esc(m[2])+'</span></button>'}).join("")+'</div>'
      +'<p class="gq-l" id="gq-cl"><span>3. Filament Swatch: <b data-gqcn>Studio suggested</b></span><small>Tap to preview</small></p><div class="gq-c" role="group" aria-labelledby="gq-cl">'+COLS.map(function(c){return'<button type="button" data-gqc="'+esc(c.name)+'" aria-label="'+esc(c.name)+' ('+esc(c.finish)+')"><span class="gq-swchip '+c.cls+'" style="background-color:'+c.hex+'"></span><span class="gq-swmeta"><strong>'+esc(c.name)+'</strong><em>'+esc(c.finish)+'</em></span></button>'}).join("")+'</div>'
      +'<p class="gq-bambu-note"><b>Bambu Lab X2D standard:</b> Printed with quality filament — zero cheap brittle plastic. Exact fixed AUD price confirmed in 1 working day.</p>'
      +'<div class="gq-f"><p class="gq-p" aria-live="polite"></p><div class="gq-a"><button type="button" class="gq-b2" data-gqone>Order just this</button><button type="button" class="gq-b1" data-gqadd>Add to quote bag</button></div></div><p class="gq-n">Free local Stanthorpe pickup (QLD 4380) or tracked Australia Post satchel.</p>';
    paint();d.showModal()}

  function paint(){
    var d=$("#gq-pick");if(!d||!cur)return;
    d.querySelectorAll("[data-gqs]").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.gqs===cur.size)});
    d.querySelectorAll("[data-gqm]").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.gqm===cur.mat)});
    d.querySelectorAll("[data-gqc]").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.gqc===cur.col)});
    d.querySelectorAll("[data-gqref]").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.gqref===cur.ref)});
    $("[data-gqcn]",d).textContent=cur.col||"Studio suggested";
    var mm=sizeRow(cur.size)[4];
    var sc=scaleSvg(mm,cur.ref);
    var sv=$("[data-gqsvg]",d),st=$("[data-gqstxt]",d);
    if(sv)sv.innerHTML=sc.svg;
    if(st)st.innerHTML=sc.txt;
    var p=price(cur.it.base,cur.size);
    var estTag=cur.size!=="std"?' <span class="gq-est-pill">Estimate</span>':"";
    $(".gq-p",d).innerHTML=p?"<small>about</small> $"+p.toLocaleString("en-AU")+estTag:'<span class="gq-est-pill">Estimate</span> <small>priced in your quote</small>'}

  var line=function(x,i){return(i!=null?i+1+". ":"")+x.name+(/^\d+$|^tv|^cu/.test(x.id)?" (#"+x.id+")":"")+", "+sizeName(x.size)+", "+matName(x.mat)+", "+(x.col||"colour: studio suggested")+", "+money(price(x.base,x.size))+(x.qty>1?" each, x"+x.qty:"")};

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
    if(a.gqd!=null){
      var g=bag(),idx=+a.gqi;if(!g[idx])return;
      g[idx].qty=Math.min(99,(+g[idx].qty||1)+ +a.gqd);
      if(g[idx].qty<1)g.splice(idx,1);
      put(KEY,g);pill();draw();return}
    if(a.gqq!=null){
      var g2=bag(),idx2=+a.gqi;if(!g2[idx2])return;
      g2[idx2].qty=Math.max(1,Math.min(99,+a.gqq||1));
      put(KEY,g2);pill();draw();return}
    if("gqclear"in a){put(KEY,[]);pill();draw();return}
  });
  function entry(){var i=cur.it;return{id:i.id,src:i.src,name:String(i.name).slice(0,90),style:i.style,base:i.base,size:cur.size,mat:cur.mat,col:cur.col,qty:1}}

  /* ---- the Quote Bag drawer ---- */
  function list(b){
    return b.map(function(x,i){
      var p=price(x.base,x.size),qty=+x.qty||1;
      var presets=QTY_PRESETS.map(function(q){
        return '<button type="button" data-gqq="'+q+'" data-gqi="'+i+'" aria-pressed="'+(qty===q?"true":"false")+'" aria-label="Set quantity to '+q+'">'+q+'</button>';
      }).join("");
      return '<li>'
        +'<i class="gq-im" style="'+esc(x.style)+'"></i>'
        +'<div class="gq-li-info">'
        +'<b>'+esc(x.name)+'</b>'
        +'<span>'+sizeName(x.size)+' \u00b7 '+esc(matName(x.mat))+' \u00b7 '+esc(x.col||"Studio suggested")+'</span>'
        +'<span class="gq-li-price">'+(p?"About $"+(p*qty).toLocaleString("en-AU")+(x.size!=="std"?" (Estimate)":""):"Estimate priced in your quote")+'</span>'
        +'</div>'
        +'<div class="gq-qty-wrap">'
        +'<div class="gq-q"><button type="button" data-gqd="-1" data-gqi="'+i+'" aria-label="'+(qty>1?"One less ":"Remove ")+esc(x.name)+'">\u2212</button><em>'+qty+'</em><button type="button" data-gqd="1" data-gqi="'+i+'" aria-label="One more '+esc(x.name)+'">+</button></div>'
        +'<div class="gq-qstep" role="group" aria-label="Batch quantity presets"><span class="gq-qstep-lbl">Batch:</span>'+presets+'</div>'
        +'</div>'
        +'</li>';
    }).join("")}

  function total(b){
    var t=0,u=0,cnt=0;
    b.forEach(function(x){var q=+x.qty||1;cnt+=q;var p=price(x.base,x.size);p?t+=p*q:u++});
    return "<b>"+(t?"About $"+t.toLocaleString("en-AU"):"Priced in your quote")+"</b>"
      +(t&&u?"<span>"+cnt+" prints \u00b7 plus "+u+" priced in your quote</span>":"<span>"+cnt+(cnt===1?" print":" prints")+" \u00b7 Estimate before postage (or Free Stanthorpe pickup)</span>")}

  function draw(){
    var b=bag(),d=$("#gq-bag"),cnt=bagCount();
    if(d){
      d.innerHTML='<div class="gq-bag-hd"><div><h3>Your Quote Bag</h3><p>'+(cnt?cnt+(cnt===1?" Ready to Order print":" Ready to Order prints")+" \u00b7 Stanthorpe QLD 4380":"Free Stanthorpe pickup & tracked Australia Post")+'</p></div><button type="button" class="gq-x" data-gqx aria-label="Close">\u00d7</button></div>'
        +'<div class="gq-bag-body">'
        +(b.length?'<ul class="gq-li">'+list(b)+'</ul>':'<p class="gq-n">Nothing in your quote bag yet. Pick any <b>Ready to Order</b> print and choose <b>Add to quote bag</b>. (Gift only designs stay excluded.)</p>')
        +econNote(b)
        +'</div>'
        +(b.length?'<div class="gq-bag-ft"><div class="gq-f"><p class="gq-t">'+total(b)+'</p><div class="gq-a"><button type="button" class="gq-b2" data-gqx>Keep looking</button><a class="gq-b1" href="quote.html?bag=1">Ask for one quote</a></div></div></div>':'<div class="gq-bag-ft"><div class="gq-f"><div class="gq-a" style="width:100%"><button type="button" class="gq-b1" style="width:100%" data-gqx>Browse Ready to Order prints</button></div></div></div>');
    }
    if(page==="quote")quoteBag()}
  function openBag(){var d=dlg("gq-bag","Your quote bag");draw();if(!d.open)d.showModal()}

  /* ---- quote page ---- */
  function quoteBag(){
    var f=$("#qf"),b=bag(),x=$("#gq-qb");if(!f)return;
    if(!b.length){if(x){x.remove();if(f.part.dataset.gq){f.part.value="";delete f.part.dataset.gq}}return}
    if(!x){x=document.createElement("div");x.id="gq-qb";x.className="wide";f.insertBefore(x,f.firstChild)}
    x.innerHTML='<p class="gq-l"><span>Your Quote Bag</span><small>Batch stepper synced</small></p><ul class="gq-li">'+list(b)+'</ul>'+econNote(b)+'<div class="gq-t"><div>'+total(b)+'</div><button type="button" class="gq-cl" data-gqclear>Empty bag</button></div>';
    var fromBag=new URLSearchParams(location.search).get("bag");
    if(fromBag){try{sessionStorage.removeItem("gb3d-order")}catch(e){}}
    var curVal=String(f.part.value||"");
    var stlMarker="STL instant guide quote:";
    var stlIdx=curVal.indexOf(stlMarker);
    var preservedStl=stlIdx>=0?curVal.slice(stlIdx).trim():"";
    if(!curVal||f.part.dataset.gq||fromBag||curVal.indexOf("Quote bag:")===0){
      var bagTxt="Quote bag:\n"+b.map(line).join("\n");
      f.part.value=preservedStl?(bagTxt+"\n\n"+preservedStl):bagTxt;
      f.part.dataset.gq=1;
      f.part.rows=Math.min(18,Math.max(4,f.part.value.split("\n").length+1));
    }
    f.how.value="Print one from the catalogue";
    if(f.mat&&b[0]&&b[0].mat){var optVal=matRow(b[0].mat)[4];if(optVal){f.mat.value=optVal;try{f.mat.dispatchEvent(new Event("change",{bubbles:true}))}catch(e){}f.querySelectorAll("[data-qclim]").forEach(function(btn){btn.setAttribute("aria-pressed",btn.getAttribute("data-qclim")===optVal?"true":"false")})}}}

  /* ---- shop hooks ---- */
  window.gbSell=page==="shop"&&!!get(MODE,false);
  window.gbOpenBag=openBag;
  window.gbBagCount=bagCount;
  window.gbOpenPick=function(it){if(!it)return false;pick(it);return true};

  function item(t){
    var C=window.gbC||[];
    if(t.id==="d-order"||t.dataset.o!=null){
      var i=t.id==="d-order"?window.gbCur:+t.dataset.o,r=C[i];if(!okRow(r))return null;
      return{id:String(r[0]),src:"cat",name:r[1],maker:r[2],base:+r[8],big:!!r[9],style:"background-size:800% 600%;background-image:url(m/cat/s"+Math.floor(i/48)+".webp);background-position:"+(i%48%8/7*100)+"% "+(Math.floor(i%48/8)/5*100)+"%"}}
    var c=t.closest(".v9-card");
    if(c){var svBtn=$("[data-v9sv]",c);if(!svBtn)return null;var id=svBtn.dataset.v9sv,x=(window.gbPicks||[]).find(function(p){return p.id===id});if(!okPick(x)||(window.gbC||[]).some(function(r){return r[17]===1&&norm(r[0])===norm(x.id)}))return null;
      return{id:x.id,src:"pick",name:x.t,maker:x.m,base:+String(x.p||"").replace(/[^0-9.]/g,""),big:x.cat==="huge",style:"background-image:url("+encodeURI(x.i)+")"}}
    return null}

  if(page==="shop"){
    document.addEventListener("click",function(e){
      var t=e.target.closest("[data-o],#d-order,.v9-ord");if(!t)return;
      var dg=$("#d-gift");
      if(t.id==="d-order"&&((dg&&!dg.hidden)||t.hidden||t.disabled||t.style.display==="none")){
        e.preventDefault();e.stopImmediatePropagation();return;
      }
      var it=item(t);if(!it){e.preventDefault();e.stopImmediatePropagation();return;} // Gift only items stay strictly refused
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
