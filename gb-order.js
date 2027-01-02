/* Granite Belt 3D: Tactile Bambu Lab X2D filament swatches, AU climate material picker,
   pure-SVG size-in-hand cue (<1 KB), Quote Bag slide-over drawer with 1/2/4/6/10 quantity stepper,
   Free Stanthorpe pickup & Australia Post satchel guide, "Ready to order" status/switch, honest Photo-to-3D form.
   SINGLE SOURCE OF TRUTH: all plastic rates & pricing read from window.GB_PRICING (gb-config.js).
   Unconfirmed plastics (e.g. TPU) ALWAYS show "Price on request" with NO dollar number and NO order total.
   STRICT ALLOWLIST: Only sellable Group A designs can enter Quote Bag or quote form. */
(function(){
  "use strict";
  var KEY="gb3d-bag",MODE="gb3d-sellonly",MAX=12;
  var P=window.GB_PRICING||{SETUP_AUD:15,MIN_PRICE:6};
  var QTY_PRESETS=[1,2,4,6,10];
  var SIZES=[
    ["small","Small","three-quarter size",.75,90],
    ["std","Standard","as designed",1,120],
    ["large","Large","a quarter bigger",1.25,150],
    ["max","As big as fits","up to 25.5 cm",0,255]
  ];
  var MATS=[
    ["pla","Indoor PLA+","Matte & Silk \u00b7 vases, decor & gifts","To 55\u00b0C","PLA"],
    ["petg","Everyday Tough PETG","Shed, garden & shade parts (non-food)","To 75\u00b0C","PETG"],
    ["asa","Outdoor QLD Sun ASA","UV-stable \u00b7 ute, 4WD, camp & garden","To 95\u00b0C","ASA (outdoors)"],
    ["tpu","Tough Flex TPU","Rubbery \u00b7 grips, bumpers & seals (Price on request)","To 80\u00b0C","TPU (rubbery)"]
  ];
  /* Tactile Bambu Lab X2D filament swatch cards — strictly bound to compatible plastics (zero purple/pink) */
  var COLS=[
    {name:"Matte Charcoal",finish:"Matte PLA+/PETG/ASA",hex:"#262B2F",cls:"is-matte",mats:"pla petg asa tpu"},
    {name:"Arctic Ivory",finish:"Matte PLA+/PETG",hex:"#EFECE3",cls:"is-matte",mats:"pla petg"},
    {name:"Terracotta",finish:"Matte Clay PLA+",hex:"#B65438",cls:"is-matte",mats:"pla"},
    {name:"Eucalyptus",finish:"Matte Olive PLA+/PETG",hex:"#36634D",cls:"is-matte",mats:"pla petg"},
    {name:"Marine Blue",finish:"Satin PETG/PLA+",hex:"#245C78",cls:"is-satin",mats:"pla petg"},
    {name:"Industrial Grey",finish:"Matte Workshop ASA/PETG/PLA+",hex:"#7E868B",cls:"is-matte",mats:"pla petg asa"},
    {name:"Scarlet Red",finish:"Satin PLA+",hex:"#B22B23",cls:"is-satin",mats:"pla"},
    {name:"Wattle Gold",finish:"Warm Satin PLA+",hex:"#DDA82E",cls:"is-satin",mats:"pla"},
    {name:"Bambu Silk Gold",finish:"Metallic Silk PLA",hex:"#C99B3B",cls:"is-silk",mats:"pla"},
    {name:"ASA UV Black",finish:"UV-Stable Outdoor ASA",hex:"#202529",cls:"is-matte",mats:"asa"},
    {name:"ASA Warm Grey",finish:"UV-Stable Outdoor ASA",hex:"#6F767B",cls:"is-matte",mats:"asa"},
    {name:"TPU Matte Black",finish:"Flexible 95A TPU",hex:"#24282C",cls:"is-matte",mats:"tpu"}
  ];

  var POST_ROWS=[["Small","12.05"],["Medium","16.40"],["Large","20.70"],["Extra large","24.95"]];

  var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))},page=document.body.dataset.page||"";
  var esc=function(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
  var get=function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},put=function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
  var bag=function(){var b=get(KEY,[]);return Array.isArray(b)?b.filter(function(x){return x&&x.id&&x.name}):[]};
  function sizeRow(k){return SIZES.find(function(x){return x[0]===k})||SIZES[1]}
  function matRow(k){return MATS.find(function(x){return x[0]===k})||MATS[0]}
  function ownMat(own){return P.ownMatKey?P.ownMatKey(own):"pla"}

  /* Delegates strictly to window.GB_PRICING.calcCatalogue (returns null for unconfirmed plastics or 'max'). */
  function price(base,size,mat,grams,own){
    if(P&&P.calcCatalogue)return P.calcCatalogue(base,size,mat,grams,own);
    return null;
  }
  window.gbPrice=price;
  var linePrice=function(x){return price(x.base,x.nd?"std":x.size,x.mat,x.g,x.own)};
  var isEst=function(x){return(!x.nd&&x.size!=="std")||(x.mat&&x.mat!==ownMat(x.own))};
  var money=function(n){return n&&n>0?"about $"+n.toLocaleString("en-AU"):"Price on request"};
  var sizeName=function(k){return sizeRow(k)[1]};
  var matName=function(k){return matRow(k)[1]};

  /* ---- Strict Group A allowlist verification (fail-closed offline, zero bypasses) ---- */
  var norm=function(i){return String(i||"").replace(/^(?:cur_)?(?:ar_)?/,"").replace(/[^a-z0-9]/gi,"")};
  var okRow=function(r){return!!r&&r[0]!=="gone"&&r[17]!==1&&+r[8]>0};
  var okPick=function(x){return!!x&&x.r==="A"&&!!x.s};
  var allowMap=null,allowReq=null,removedNotice=0;

  function buildAllowMap(rows,picks,pm){
    var ok={},no={};
    (rows||[]).forEach(function(r){
      if(!r||r[0]==="gone")return;
      var k=norm(r[0]);
      if(r[17]===1){no[k]=1;return}
      if(okRow(r))ok[k]={id:String(r[0]),name:(window.gbDisplayTitle?window.gbDisplayTitle(r[1]):r[1]),maker:r[2],lic:r[3],base:+r[8],g:+r[7]||0,own:r[6]||"PLA",nd:r[3]==="CC-BY-ND"};
    });
    (picks||[]).forEach(function(x){
      var k=norm(x.id);
      if(!no[k]&&!ok[k]&&okPick(x)){
        ok[k]={id:String(x.id),name:(window.gbDisplayTitle?window.gbDisplayTitle(x.t):x.t),maker:x.m,lic:x.lic||"",base:+String(x.p||"").replace(/[^0-9.]/g,""),g:+x.wt||0,own:x.own||"PLA",nd:!!x.nd};
      }
    });
    if(pm&&pm.designers){
      pm.designers.forEach(function(d){
        (d.models||[]).forEach(function(m){
          var k=norm("pm_"+m.id);
          ok[k]={id:"pm_"+m.id,name:m.name||m.title,maker:d.name||"Cinderwing3D",lic:"Paid Commercial License (Thangs)",base:0,g:0,own:"PLA",nd:false};
        });
      });
    }
    return ok;
  }

  function loadAllow(){
    if(allowMap)return Promise.resolve(allowMap);
    if(window.gbC&&window.gbC.length&&window.gbPicks&&window.gbPicksFull){
      allowMap=buildAllowMap(window.gbC,window.gbPicks,null);
      return Promise.resolve(allowMap);
    }
    if(allowReq)return allowReq;
    allowReq=Promise.all([
      fetch("data/catalogue.json").then(function(r){if(!r.ok)throw 0;return r.json()}),
      fetch("data/curated_top.json").then(function(r){if(!r.ok)throw 0;return r.json()}),
      fetch("data/premium_models.json").then(function(r){return r.ok?r.json():null}).catch(function(){return null})
    ]).then(function(a){
      allowMap=buildAllowMap(a[0],a[1],a[2]);
      return allowMap;
    }).catch(function(){
      allowReq=null;
      return null;
    });
    return allowReq;
  }

  function recheck(){
    var b=bag();
    if(!b.length)return Promise.resolve({bag:[],removed:0,failClosed:false});
    return loadAllow().then(function(map){
      if(!map)return{bag:[],removed:0,failClosed:true};
      b=bag();
      var clean=[],changed=false;
      b.forEach(function(x){
        var rec=map[norm(x.id)];
        if(!rec)return;
        var fixed=Object.assign({},x,{name:rec.name,base:rec.base,g:rec.g||x.g||0,own:rec.own||x.own||"PLA",nd:!!rec.nd});
        if(rec.nd&&fixed.size!=="std"){fixed.size="std"}
        /* save the corrected details too, or the next + or - would bring the old price back */
        if(["name","base","g","own","nd","size"].some(function(k){return fixed[k]!==x[k]}))changed=true;
        clean.push(fixed);
      });
      var n=b.length-clean.length;
      if(n>0)removedNotice+=n;
      if(n||changed){put(KEY,clean);pill()}
      return{bag:clean,removed:n,failClosed:false};
    });
  }
  window.gbRecheckBag=recheck;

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
    var baseY=90,pY=baseY-pH,rY=baseY-rH;
    var refShape=ref==="mug"
      ?'<rect x="34" y="'+rY+'" width="'+Math.round(rH*0.76)+'" height="'+rH+'" rx="4" fill="#E5DDCF" stroke="#14434E" stroke-width="2"/><path d="M'+(34+Math.round(rH*0.76))+' '+(rY+Math.round(rH*0.24))+'h8a7 7 0 0 1 0 '+Math.round(rH*0.52)+'h-8" fill="none" stroke="#14434E" stroke-width="2"/><text x="'+(34+Math.round(rH*0.38))+'" y="105" text-anchor="middle" font-size="9.5" font-weight="700" fill="#14434E">Mug 95mm</text>'
      :'<circle cx="52" cy="'+(baseY-Math.max(8,rH/2))+'" r="'+Math.max(8,rH/2)+'" fill="#E0A43A" stroke="#8E3B2F" stroke-width="1.8"/><text x="52" y="'+(baseY-Math.max(8,rH/2)+3)+'" text-anchor="middle" font-size="8" font-weight="800" fill="#16232A">$1</text><text x="52" y="105" text-anchor="middle" font-size="9.5" font-weight="700" fill="#14434E">AU $1 (25mm)</text>';
    var refLabel=ref==="mug"?"95 mm coffee mug":"25 mm Australian $1 coin";
    var cm=(showMm/10).toFixed(1).replace(/\.0$/,"");
    var barLabel=hasReal?(cm+" cm"):("Example "+cm+" cm");
    var ariaLabel=hasReal?("Measured size guide comparing "+cm+" cm beside a "+refLabel):("Size guide example showing how "+cm+" cm compares beside a "+refLabel);
    var txt=hasReal?("<b>Measured height: "+cm+" cm ("+Math.round(showMm)+" mm)</b>Shown beside a "+refLabel+". Exact dimensions confirmed on your quote."):("<b>Size guide example \u2014 see how "+cm+" cm compares to a coin or mug</b>(exact print size confirmed on your quote).");
    return {
      svg:'<svg class="gq-scale-svg" viewBox="0 0 210 112" role="img" aria-label="'+ariaLabel+'"><line x1="12" y1="'+baseY+'" x2="198" y2="'+baseY+'" stroke="#b9c2bf" stroke-width="1.5"/>'+refShape+'<rect x="118" y="'+pY+'" width="'+pW+'" height="'+pH+'" rx="6" fill="#1D5A67"/><rect x="122" y="'+(pY+4)+'" width="'+Math.max(8,pW-8)+'" height="'+Math.max(6,pH-8)+'" rx="3" fill="none" stroke="#F3C79B" stroke-dasharray="3 2" stroke-width="1.2"/><text x="'+(118+pW/2)+'" y="105" text-anchor="middle" font-size="9.5" font-weight="800" fill="#9E4229">'+barLabel+'</text></svg>',
      txt:txt
    };
  }
  window.gbScaleSvg=scaleSvg;

  function econNote(b){
    var totalQty=b.reduce(function(a,x){return a+(+x.qty||1)},0);
    var batchCounts={},matCounts={};
    b.forEach(function(x){
      var m=x.mat||"pla",c=x.col||"studio-match",q=+x.qty||1;
      batchCounts[m+"|"+c]=(batchCounts[m+"|"+c]||0)+q;
      matCounts[m]=(matCounts[m]||0)+q;
    });
    var sameColourBatch=Object.keys(batchCounts).some(function(k){return batchCounts[k]>=2});
    var sameMatBatch=Object.keys(matCounts).some(function(k){return matCounts[k]>=2});
    var batchHtml=sameColourBatch
      ?'<div class="gq-econ-batch">Same-colour prints ('+totalQty+' prints) may share a plate setup &amp; one tracked parcel \u2014 exact batch savings confirmed on your quote.</div>'
      :sameMatBatch
        ?'<div class="gq-econ-batch">Combined parcel ('+totalQty+' prints): multiple prints may ship together in one tracked Australia Post satchel ($12.05\u2013$24.95 guide).</div>'
        :'<div class="gq-econ-batch is-tip">Shared-plate tip: ordering 2+ prints in the same colour &amp; plastic may share one plate setup &amp; one tracked parcel \u2014 confirmed in your quote.</div>';
    return '<div class="gq-econ"><div class="gq-econ-grid">'
      +'<div class="gq-econ-card"><strong>Free local Stanthorpe pickup</strong><span>Stanthorpe QLD 4380 studio pickup at $0 postage (by appointment).</span></div>'
      +'<div class="gq-econ-card"><strong>Australia Post tracked satchel</strong><span>Prepaid satchel guide $'+POST_ROWS[0][1]+' to $'+POST_ROWS[3][1]+' nationwide \u2014 several prints share 1 parcel.</span></div>'
      +'</div>'+batchHtml+'</div>';
  }

  /* ---- Size, AU climate material and filament swatch picker (with full licence attribution & ND lock) ---- */
  var cur=null;
  function pick(it){
    var isNd=!!it.nd||it.lic==="CC-BY-ND";
    var initMat=ownMat(it.own);
    if(!MATS.some(function(m){return m[0]===initMat}))initMat="pla";
    cur={it:Object.assign({},it,{nd:isNd}),size:"std",col:"",mat:initMat,ref:"coin"};
    var d=dlg("gq-pick","Choose a size, AU climate plastic and Bambu filament swatch");
    var sizeBtns=(isNd?[SIZES[1]]:SIZES.filter(function(s){return!(it.big&&s[0]==="large")})).map(function(s){
      return '<button type="button" data-gqs="'+s[0]+'"><b>'+s[1]+'</b><span>'+s[2]+'</span></button>';
    }).join("");
    d.innerHTML='<button type="button" class="gq-x" data-gqx aria-label="Close">\u00d7</button>'
      +'<div class="gq-top"><i class="gq-im" style="'+esc(it.style)+'"></i><div><h3>'+esc(it.name)+'</h3><p>'+(it.maker?"Design by "+esc(it.maker):"")+(it.lic?" \u00b7 "+esc(it.lic):"")+'</p></div></div>'
      +'<p class="gq-l" id="gq-sl"><span>1. Size</span><small>'+(isNd?"Standard size only (CC BY-ND)":"Resized options labelled Estimate")+'</small></p><div class="gq-s" role="group" aria-labelledby="gq-sl">'+sizeBtns+'</div>'
      +(isNd?'<p class="gq-n"><b>Standard size only:</b> This design\u2019s CC BY-ND licence allows commercial prints only when printed unmodified.</p>':'')
      +'<div class="gq-scale" aria-live="polite"><div class="gq-scale-hd"><span class="gq-scale-lbl">Size guide example</span><div class="gq-scale-tg" role="group" aria-label="Scale reference"><button type="button" data-gqref="coin" aria-pressed="true">25 mm AU $1 coin</button><button type="button" data-gqref="mug" aria-pressed="false">95 mm coffee mug</button></div></div><div class="gq-scale-body"><div data-gqsvg></div><p class="gq-scale-txt" data-gqstxt></p></div></div>'
      +'<p class="gq-n">If the part has to fit something existing, keep Standard.</p>'
      +'<p class="gq-l" id="gq-ml"><span>2. AU Climate Material</span><small>Quality filament options</small></p><div class="gq-m" role="group" aria-labelledby="gq-ml">'+MATS.map(function(m){return'<button type="button" data-gqm="'+m[0]+'"><div class="gq-m-top"><b>'+esc(m[1])+'</b><em class="gq-m-tag">'+esc(m[3])+'</em></div><span>'+esc(m[2])+'</span></button>'}).join("")+'</div>'
      +'<p class="gq-l" id="gq-cl"><span>3. Filament Swatch: <b data-gqcn>Studio suggested</b></span><small>Matched to chosen plastic</small></p><div class="gq-c" role="group" aria-labelledby="gq-cl">'+COLS.map(function(c){return'<button type="button" data-gqc="'+esc(c.name)+'" data-mats="'+c.mats+'" aria-label="'+esc(c.name)+' ('+esc(c.finish)+')"><span class="gq-swchip '+c.cls+'" style="background-color:'+c.hex+'"></span><span class="gq-swmeta"><strong>'+esc(c.name)+'</strong><em>'+esc(c.finish)+'</em></span></button>'}).join("")+'</div>'
      +'<p class="gq-bambu-note"><b>Bambu Lab X2D standard:</b> Printed with quality filament in Stanthorpe QLD. Decorative/everyday print (not for food contact, children under 3, or climbing/safety loads). Exact AUD price, payment, ABN and turnaround confirmed in your quote before printing.</p>'
      +'<p class="gq-lic" data-gqlic></p>'
      +'<div class="gq-f"><p class="gq-p" aria-live="polite"></p><div class="gq-a"><button type="button" class="gq-b2" data-gqone>Order just this</button><button type="button" class="gq-b1" data-gqadd>Add to quote bag</button></div></div><p class="gq-n">Free local Stanthorpe pickup (QLD 4380) or tracked Australia Post satchel ($12.05\u2013$24.95 guide).</p>';
    paint();d.showModal();
  }

  function paint(){
    var d=$("#gq-pick");if(!d||!cur)return;
    d.querySelectorAll("[data-gqc]").forEach(function(b){
      var ok=String(b.dataset.mats||"pla").split(" ").indexOf(cur.mat)>-1;
      b.hidden=!ok;
      if(!ok&&cur.col===b.dataset.gqc)cur.col="";
    });
    d.querySelectorAll("[data-gqs]").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.gqs===cur.size)});
    d.querySelectorAll("[data-gqm]").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.gqm===cur.mat)});
    d.querySelectorAll("[data-gqc]").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.gqc===cur.col)});
    d.querySelectorAll("[data-gqref]").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.gqref===cur.ref)});
    $("[data-gqcn]",d).textContent=cur.col||"Studio suggested";
    var mm=sizeRow(cur.size)[4],sc=scaleSvg(mm,cur.ref);
    var sv=$("[data-gqsvg]",d),st=$("[data-gqstxt]",d);
    if(sv)sv.innerHTML=sc.svg;if(st)st.innerHTML=sc.txt;
    var e=entry(),p=linePrice(e),est=isEst(e);
    var estTag=est?' <span class="gq-est-pill">Estimate</span>':"";
    if(p&&p>0){
      $(".gq-p",d).innerHTML="<small>about</small> $"+p.toLocaleString("en-AU")+estTag;
    }else{
      $(".gq-p",d).innerHTML='<strong>Price on request</strong>';
    }
    var le=$("[data-gqlic]",d);
    if(le&&window.gbLicHtml){
      le.innerHTML=window.gbLicHtml({name:cur.it.name,maker:cur.it.maker,lic:cur.it.lic,url:cur.it.url,resized:cur.size!=="std"&&!cur.it.nd,gift:false});
    }
  }

  var line=function(x,i){
    var lp=linePrice(x);
    return(i!=null?i+1+". ":"")+x.name+(/^\d+$|^tv|^cu|^pm_/.test(x.id)?" (#"+x.id+")":"")+", "+sizeName(x.nd?"std":x.size)+", "+matName(x.mat)+", "+(x.col||"colour: studio suggested")+", "+(lp&&lp>0?money(lp)+(isEst(x)?" (Estimate)":""):"Price on request")+(x.qty>1?" each, x"+x.qty:"");
  };

  document.addEventListener("click",function(e){
    var t=e.target.closest("button,a");if(!t)return;var a=t.dataset;
    if(a.gqs){if(cur&&!cur.it.nd){cur.size=a.gqs;paint()}return}
    if(a.gqm){if(cur){cur.mat=a.gqm;paint()}return}
    if(a.gqref){if(cur){cur.ref=a.gqref;paint()}return}
    if(a.gqc){if(cur){cur.col=cur.col===a.gqc?"":a.gqc;paint()}return}
    if("gqone"in a){var o=entry();put(KEY,[o]);pill();$("#gq-pick").close();location.href="quote.html?bag=1";return}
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
    if("gqcopybag"in a){
      var b3=bag();
      var txt=window.gbCopyList?window.gbCopyList(b3):b3.map(line).join("\n");
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).catch(function(){});
      t.textContent="Full list copied!";
      setTimeout(function(){t.textContent="Copy full list ("+b3.length+" prints)"},2200);
      return;
    }
  });
  function entry(){var i=cur.it;return{id:i.id,cid:i.id,src:i.src,name:String(i.name).slice(0,90),style:i.style,base:i.base,g:i.g||0,own:i.own||"PLA",nd:!!i.nd,size:i.nd?"std":cur.size,mat:cur.mat,col:cur.col,qty:1}}

  /* ---- the Quote Bag drawer (with fail-closed recheck & zero silent truncation) ---- */
  function list(b){
    return b.map(function(x,i){
      var p=linePrice(x),qty=+x.qty||1,est=isEst(x);
      var presets=QTY_PRESETS.map(function(q){
        return '<button type="button" data-gqq="'+q+'" data-gqi="'+i+'" aria-pressed="'+(qty===q?"true":"false")+'" aria-label="Set quantity to '+q+'">'+q+'</button>';
      }).join("");
      return '<li>'
        +'<i class="gq-im" style="'+esc(x.style||"")+'"></i>'
        +'<div class="gq-li-info">'
        +'<b>'+esc(x.name)+'</b>'
        +'<span>'+sizeName(x.nd?"std":x.size)+' \u00b7 '+esc(matName(x.mat))+' \u00b7 '+esc(x.col||"Studio suggested")+'</span>'
        +'<span class="gq-li-price">'+(p&&p>0?"About $"+(p*qty).toLocaleString("en-AU")+(est?" (Estimate)":""):"Price on request")+'</span>'
        +'</div>'
        +'<div class="gq-qty-wrap">'
        +'<div class="gq-q"><button type="button" data-gqd="-1" data-gqi="'+i+'" aria-label="'+(qty>1?"One less ":"Remove ")+esc(x.name)+'">\u2212</button><em>'+qty+'</em><button type="button" data-gqd="1" data-gqi="'+i+'" aria-label="One more '+esc(x.name)+'">+</button></div>'
        +'<div class="gq-qstep" role="group" aria-label="Batch quantity presets"><span class="gq-qstep-lbl">Batch:</span>'+presets+'</div>'
        +'</div>'
        +'</li>';
    }).join("")}

  function total(b){
    var t=0,u=0,cnt=0,hasEst=false;
    b.forEach(function(x){var q=+x.qty||1;cnt+=q;var p=linePrice(x);if(p&&p>0){t+=p*q;if(isEst(x))hasEst=true}else u++});
    if(u>0){
      return "<b>Price on request</b><span>"+cnt+(cnt===1?" print":" prints")+" \u00b7 Confirmed in your quote before printing (no order total for unconfirmed plastics or max-size builds)</span>";
    }
    return "<b>"+(t?"About $"+t.toLocaleString("en-AU")+(hasEst?" (Estimate)":""):"Price on request")+"</b>"
      +"<span>"+cnt+(cnt===1?" print":" prints")+" \u00b7 Estimate before postage (or Free Stanthorpe pickup)</span>";
  }

  var PRIV='<p class="gq-n gq-priv">Your request reaches us through Google Forms. <a href="privacy.html" target="_blank" rel="noopener">See how we handle your details</a> (opens a new tab).</p>';
  function splitBox(fp){
    if(!fp||!fp.split)return"";
    return '<div class="gq-split" role="status" data-split-warn><b>Long list ('+fp.totalItems+' prints): split into '+fp.parts.length+' complete quote links so nothing is cut off</b>'
      +'<p>One Google Form link cannot hold all '+fp.totalItems+' prints without dropping text. Open each part below, or copy the full list to paste into one blank form.</p>'
      +'<div class="gq-split-btns">'+fp.parts.map(function(pt){
        return '<a class="gq-b1" data-gform-part="'+pt.index+'" data-prints="'+pt.from+'-'+pt.to+'" href="'+esc(pt.url)+'" target="_blank" rel="noopener noreferrer">Part '+pt.index+' of '+pt.total+' (prints '+pt.from+'\u2013'+pt.to+')</a>';
      }).join("")+'<button type="button" class="gq-b2" data-gqcopybag>Copy full list ('+fp.totalItems+' prints)</button></div>'+PRIV+'</div>';
  }

  function draw(overrideBag,failClosed){
    var b=overrideBag||bag(),d=$("#gq-bag"),cnt=b.reduce(function(a,x){return a+(+x.qty||1)},0);
    var fp=window.gbFormParts?window.gbFormParts(b,window.gbBagNotes?window.gbBagNotes():""):null;
    var goneHtml=removedNotice>0?'<p class="gq-gone" role="status">No longer available: '+removedNotice+(removedNotice>1?' saved items in your basket are no longer available and were removed.':' saved item in your basket is no longer available and was removed.')+'</p>':"";
    var offHtml=failClosed?'<p class="gq-gone" role="alert">You appear to be offline, so we cannot verify your saved prints right now. Reconnect to check availability and open the quote form.</p>':"";
    if(d){
      d.innerHTML='<div class="gq-bag-hd"><div><h3>Your Quote Bag</h3><p>'+(cnt?cnt+(cnt===1?" Ready to Order print":" Ready to Order prints")+" \u00b7 Stanthorpe QLD 4380":"Free Stanthorpe pickup & tracked Australia Post")+'</p></div><button type="button" class="gq-x" data-gqx aria-label="Close">\u00d7</button></div>'
        +'<div class="gq-bag-body">'
        +offHtml+goneHtml
        +(failClosed?"":(b.length?'<ul class="gq-li">'+list(b)+'</ul>'+splitBox(fp):'<p class="gq-n">Nothing in your quote bag yet. Pick any <b>Ready to Order</b> print and choose <b>Add to quote bag</b>.</p>'))
        +econNote(failClosed?[]:b)
        +'</div>'
        +(failClosed?'<div class="gq-bag-ft"><div class="gq-f"><div class="gq-a" style="width:100%"><button type="button" class="gq-b2" style="width:100%" data-gqx>Close</button></div></div></div>'
          :(b.length?'<div class="gq-bag-ft"><div class="gq-f"><p class="gq-t">'+total(b)+'</p><div class="gq-a"><a class="gq-b2" href="quote.html?bag=1">Review on quote page</a>'+(fp&&!fp.split?'<a class="gq-b1" data-gform href="'+esc(fp.parts[0].url)+'" target="_blank" rel="noopener noreferrer">Open quote form</a>':'<button type="button" class="gq-b1" data-gqcopybag>Copy full list ('+b.length+' prints)</button>')+'</div>'+(fp&&!fp.split?PRIV:'')+'</div></div>'
          :'<div class="gq-bag-ft"><div class="gq-f"><div class="gq-a" style="width:100%"><button type="button" class="gq-b1" style="width:100%" data-gqx>Browse Ready to Order prints</button></div></div></div>'));
    }
    if(page==="quote")quoteBag(b,failClosed);
  }
  function openBag(){
    var d=dlg("gq-bag","Your quote bag");
    if(bag().length&&!allowMap){
      d.innerHTML='<div class="gq-bag-hd"><div><h3>Your Quote Bag</h3><p>Checking saved prints\u2026</p></div><button type="button" class="gq-x" data-gqx aria-label="Close">\u00d7</button></div><div class="gq-bag-body"><p class="gq-n">Verifying your saved prints against the current catalogue\u2026</p></div>';
      if(!d.open)d.showModal();
    }
    recheck().then(function(res){draw(res.bag,res.failClosed);if(!d.open)d.showModal()});
  }

  /* ---- quote page ---- */
  /* What the visitor typed in the quote box, without the bag lines we wrote ourselves. */
  var lastLines=[];
  function typedNotes(t,b){
    t=String(t||"").trim();
    if(t.indexOf("Quote bag:")!==0)return t;
    var known=lastLines.concat((b||[]).map(line)).sort(function(a,c){return c.length-a.length});
    return t.split("\n").slice(1).map(function(l){
      var k=known.find(function(x){return l.indexOf(x)===0});
      if(k!=null)return l.slice(k.length).trim()||null;
      return/^\d+\. .+, .+, .+, (?:about )?(?:\$|Price on request)/.test(l)?null:l;
    }).filter(function(l){return l!=null}).join("\n").trim().replace(/^Notes:\s*/,"");
  }
  window.gbSplitBox=splitBox;
  window.gbBagNotes=function(){var f=$("#qf");return f&&f.part&&f.part.dataset.gq?typedNotes(f.part.value,bag()):""};
  function quoteBag(overrideBag,failClosed){
    var f=$("#qf"),b=overrideBag||bag(),x=$("#gq-qb");if(!f)return;
    var goneEl=$("#q-gone");
    /* Opened for a pre-order, premium, concrete or laser request: the bag stays out of that message, dropdown and form link. */
    if(f.dataset.direct){
      var n=b.reduce(function(a,y){return a+(+y.qty||1)},0);
      if(!n){if(x)x.remove();return}
      if(!x){x=document.createElement("div");x.id="gq-qb";x.className="wide";f.insertBefore(x,f.firstChild)}
      x.innerHTML='<p class="gq-n" style="margin:0"><b>Your Quote Bag is still saved</b> ('+n+(n===1?" print":" prints")+'). It is not part of this request. <a href="quote.html?bag=1">Open my Quote Bag</a></p>';
      return;
    }
    if(failClosed){
      if(x)x.remove();
      if(goneEl){goneEl.hidden=false;goneEl.textContent="You appear to be offline, so we cannot verify your saved prints right now. Reconnect to open the pre-filled quote form, or describe your custom print below."}
      if(window.gbSyncQuoteForm)window.gbSyncQuoteForm(null,true);
      return;
    }
    if(removedNotice>0&&goneEl){
      goneEl.hidden=false;
      goneEl.textContent="No longer available: "+removedNotice+(removedNotice>1?" saved items in your basket are no longer available and were removed.":" saved item in your basket is no longer available and was removed.");
    }
    if(!b.length){
      if(x){x.remove();if(f.part.dataset.gq){f.part.value=typedNotes(f.part.value,b);delete f.part.dataset.gq;lastLines=[]}}
      if(window.gbSyncQuoteForm)window.gbSyncQuoteForm([],false);
      return;
    }
    if(!x){x=document.createElement("div");x.id="gq-qb";x.className="wide";f.insertBefore(x,f.firstChild)}
    var fp=window.gbFormParts?window.gbFormParts(b,window.gbBagNotes?window.gbBagNotes():""):null;
    x.innerHTML='<p class="gq-l"><span>Your Quote Bag</span><small>Batch stepper synced</small></p><ul class="gq-li">'+list(b)+'</ul><div data-gqsplit>'+splitBox(fp)+'</div>'+econNote(b)+'<div class="gq-t"><div>'+total(b)+'</div><button type="button" class="gq-cl" data-gqclear>Empty bag</button></div>';
    var fromBag=new URLSearchParams(location.search).get("bag");
    if(fromBag){try{sessionStorage.removeItem("gb3d-order")}catch(e){}}
    var curVal=String(f.part.value||"");
    if(!curVal||f.part.dataset.gq||fromBag||curVal.indexOf("Quote bag:")===0){
      /* keep what was typed, whether the bag was just opened or a quantity changed; a note left from an older order is dropped */
      var stlAt=curVal.indexOf("STL guide:");
      var notes=f.part.dataset.gq||curVal.indexOf("Quote bag:")===0?typedNotes(curVal,b):(stlAt>=0?curVal.slice(stlAt).trim():"");
      lastLines=b.map(line);
      f.part.value="Quote bag:\n"+lastLines.join("\n")+(notes?"\n\n"+(notes.indexOf("STL guide:")===0?"":"Notes: ")+notes:"");
      f.part.dataset.gq=1;
      f.part.rows=Math.min(18,Math.max(4,f.part.value.split("\n").length+1));
    }
    if(f.how&&!f.how.dataset.chosen)f.how.value="Print one from the catalogue";
    if(f.mat&&b[0]&&b[0].mat){var optVal=matRow(b[0].mat)[4];if(optVal){f.mat.value=optVal;try{f.mat.dispatchEvent(new Event("change",{bubbles:true}))}catch(e){}f.querySelectorAll("[data-qclim]").forEach(function(btn){btn.setAttribute("aria-pressed",btn.getAttribute("data-qclim")===optVal?"true":"false")})}}
    if(window.gbSyncQuoteForm)window.gbSyncQuoteForm(b,false);
  }

  /* ---- shop hooks ---- */
  var shopMode=(window.gbShopMode?window.gbShopMode():"proven");
  window.gbSell=page==="shop"?(shopMode==="proven"?true:get(MODE,true)):false;
  window.gbOpenBag=openBag;
  window.gbBagCount=bagCount;
  window.gbOpenPick=function(it){if(!it)return false;pick(it);return true};

  function item(t){
    var C=window.gbC||[];
    if(t.id==="d-order"||t.dataset.o!=null){
      var i=t.id==="d-order"?window.gbCur:+t.dataset.o,r=C[i];if(!okRow(r))return null;
      var srcUrl=r[14]||("https://www.printables.com/model/"+encodeURIComponent(r[0])+"-"+encodeURIComponent(r[11]||""));
      return{id:String(r[0]),src:"cat",name:r[1],maker:r[2],lic:r[3],url:srcUrl,base:+r[8],g:+r[7]||0,own:r[6]||"PLA",nd:r[3]==="CC-BY-ND",big:!!r[9],style:"background-size:800% 600%;background-image:url(m/cat/c"+Math.floor(i/48)+".webp);background-position:"+(i%48%8/7*100)+"% "+(Math.floor(i%48/8)/5*100)+"%"}}
    var c=t.closest(".v9-card");
    if(c){var svBtn=$("[data-v9sv]",c);if(!svBtn)return null;var id=svBtn.dataset.v9sv,x=(window.gbPicks||[]).find(function(p){return p.id===id});if(!okPick(x)||(window.gbC||[]).some(function(r){return r[17]===1&&norm(r[0])===norm(x.id)}))return null;
      var _cr=(!x.wt&&window.gbC)?window.gbC.find(function(r){return r&&r[0]!=="gone"&&norm(r[0])===norm(x.id)}):null;var _wt=+x.wt||(_cr?+_cr[7]||0:0);var _ow=x.own||(_cr&&_cr[6])||"PLA";return{id:x.id,src:"pick",name:x.t,maker:x.m,lic:x.lic||"",url:x.u||"",base:+String(x.p||"").replace(/[^0-9.]/g,""),g:_wt,own:_ow,nd:!!x.nd,big:x.cat==="huge",style:"background-image:url("+encodeURI(x.i)+");background-size:cover;background-position:center"}}
    return null}

  if(page==="shop"){
    document.addEventListener("click",function(e){
      var t=e.target.closest("[data-o],#d-order,.v9-ord");if(!t)return;
      var dg=$("#d-gift");
      if(t.id==="d-order"&&((dg&&!dg.hidden)||t.hidden||t.disabled||t.style.display==="none")){
        e.preventDefault();e.stopImmediatePropagation();return;
      }
      var it=item(t);if(!it){e.preventDefault();e.stopImmediatePropagation();return;}
      e.preventDefault();e.stopImmediatePropagation();var d=$("#dlg");d&&d.open&&d.close();pick(it)},true);
    var bar=document.createElement("div");bar.id="gq-mode";bar.setAttribute("role","status");bar.setAttribute("aria-label","Catalogue licence mode");
    if(shopMode==="proven"){
      bar.innerHTML='<span class="gq-mode-badge">Ready to Order</span><span class="gq-mode-note">Every design listed here has a recorded commercial licence and is ready to order.</span>';
    }else{
      bar.innerHTML='<button type="button" data-m="0">Everything (with ideas)</button><button type="button" data-m="1">Ready to order</button>';
    }
    var v=$("#view");v&&v.parentNode.insertBefore(bar,v);
    var mark=function(){
      bar.querySelectorAll("button").forEach(function(b){b.setAttribute("aria-pressed",(b.dataset.m==="1")===window.gbSell)});
      try{document.dispatchEvent(new CustomEvent("gb-sell-change",{detail:{sell:window.gbSell,mode:shopMode}}))}catch(e){}};
    window.gbSetSell=function(on){
      window.gbSell=(shopMode==="proven")?true:!!on;
      put(MODE,window.gbSell);mark();window.gbList&&gbList();window.gbWall&&gbWall()};
    mark();
    bar.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;window.gbSetSell(b.dataset.m==="1")});
    window.gbReady=function(){
      var n=(window.gbC||[]).filter(okRow).length;
      var rb=bar.querySelector('[data-m="1"]');
      if(rb)rb.innerHTML='Ready to order <small>'+n.toLocaleString("en-AU")+'</small>';
      if(window.gbC&&window.gbC.length&&window.gbPicks&&window.gbPicksFull){allowMap=buildAllowMap(window.gbC,window.gbPicks,null);recheck()}
    };
    if(bag().length){recheck()}
    window.gbC&&window.gbC.length&&gbReady()}

  if(page==="quote"){
    window.gbRedrawBag=function(){if(bag().length)recheck().then(function(res){quoteBag(res.bag,res.failClosed)})};
    var howEl=$("#qf select[name=how]");
    if(howEl)howEl.addEventListener("change",function(e){if(e.isTrusted)howEl.dataset.chosen="1"});
    if(bag().length){recheck().then(function(res){quoteBag(res.bag,res.failClosed)})}
  }

  /* ---- Honest Photo-to-3D form (custom.html #gq-photo — clear next step, zero fake "sent") ---- */
  var pf=$("#gq-photo");
  if(pf){
    var files=[],inp=pf.photos,box=$(".gq-ph",pf),urls=[];
    if(!pf.querySelector(".gq-file-honest")){
      var fn=document.createElement("p");fn.className="wide gq-file-honest";
      fn.innerHTML="<strong>Before you start \u2014 photos:</strong> This static website cannot upload your photo files directly. Fill in your part details below, then open our pre-filled Google quote form (or use Share on your phone). Once you send the form, we reply with how to send your photos (or arrange a Stanthorpe drop-in).";
      pf.insertBefore(fn,pf.firstChild);
    }
    var subBtn=pf.querySelector('button[type="submit"]');
    if(subBtn)subBtn.textContent="Open quote form with these details";
    inp.addEventListener("change",function(){files=files.concat([].slice.call(inp.files)).filter(function(f){return/^image\//.test(f.type)}).slice(0,4);inp.value="";thumbs()});
    var thumbs=function(){urls.forEach(URL.revokeObjectURL);urls=files.map(function(f){return URL.createObjectURL(f)});box.innerHTML=urls.map(function(u,i){return'<button type="button" data-rm="'+i+'" aria-label="Remove photo '+(i+1)+'"><img src="'+u+'" alt="Your photo '+(i+1)+'"><span>\u00d7</span></button>'}).join("");share.hidden=!canShare()};
    var share=$("[data-share]",pf),canShare=function(){try{return files.length>0&&navigator.canShare&&navigator.canShare({files:files})}catch(e){return false}};
    box.addEventListener("click",function(e){var b=e.target.closest("[data-rm]");if(b){files.splice(+b.dataset.rm,1);thumbs()}});
    var text=function(){return[["What it is",pf.what.value],["Size",pf.size.value],["Where it lives",pf.where.value],["Colour",pf.colour.value],["Photos ready to send on reply",files.length||"none picked"]].filter(function(x){return x[1]}).map(function(x){return x[0]+": "+x[1]}).join("\n")},say=function(html){var s=$("[data-gqsent]",pf);s.hidden=false;s.innerHTML=html};
    pf.addEventListener("submit",function(e){
      e.preventDefault();
      var t=text();
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).catch(function(){});
      var url=window.gbCustomFormUrl?window.gbCustomFormUrl({
        how:"Broken part or Photo-to-3D",
        part:pf.what.value+(files.length?" ("+files.length+" photo(s) ready on device)":""),
        size:pf.size.value,
        mat:pf.where.value,
        col:pf.colour.value,
        qty:1,
        hasFiles:true
      }):(window.GB_CONTACT&&window.GB_CONTACT.formUrl||"quote.html");
      say('Summary copied (nothing sent yet). Next step: <a class="gq-next-link" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">Open pre-filled Google quote form in a new tab</a> \u2014 check your details there and press Submit. (We never put your name or contact info in the link; enter them on Google Forms.)');
    });
    share.addEventListener("click",function(){if(!pf.reportValidity())return;navigator.share({files:files,title:"Photo to 3D request",text:text()}).then(function(){say("Shared from your device.");}).catch(function(){})});
  }

  addEventListener("storage",function(e){if(e.key===KEY){pill();draw()}});
  pill();
})();
