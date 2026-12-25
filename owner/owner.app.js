var Ot=globalThis.__GB3D_STORE||"gb3d-owner-vault",te=new TextEncoder,Ue=new TextDecoder,qt=t=>{let e=new Uint8Array(t),a="";for(let n=0;n<e.length;n+=32768)a+=String.fromCharCode.apply(null,e.subarray(n,n+32768));return btoa(a)},Pt=t=>Uint8Array.from(atob(t),e=>e.charCodeAt(0));async function ee(t,e,a,n){let r=await n.importKey("raw",te.encode(t),"PBKDF2",!1,["deriveKey"]);return n.deriveKey({name:"PBKDF2",hash:"SHA-256",salt:e,iterations:a},r,{name:"AES-GCM",length:256},!1,["encrypt","decrypt"])}async function ae(t,e,a,n){let r=n.getRandomValues(new Uint8Array(16)),s=n.getRandomValues(new Uint8Array(12)),o=await ee(t,r,a,n.subtle),i=await n.subtle.encrypt({name:"AES-GCM",iv:s},o,te.encode(JSON.stringify(e)));return{v:1,rounds:a,salt:qt(r),iv:qt(s),ct:qt(i)}}async function ne(t,e,a){try{let n=await ee(e,Pt(t.salt),t.rounds,a.subtle),r=await a.subtle.decrypt({name:"AES-GCM",iv:Pt(t.iv)},n,Pt(t.ct));return JSON.parse(Ue.decode(r))}catch{return null}}async function Nt(t,e,a,{rounds:n=25e4,cryptoObj:r=globalThis.crypto}={}){if(!e||e.length<6)throw new Error("Passcode must be at least 6 characters");return t.setItem(Ot,JSON.stringify(await ae(e,a,n,r))),!0}async function se(t,e,{cryptoObj:a=globalThis.crypto}={}){let n=t.getItem(Ot);return n?ne(JSON.parse(n),e,a):null}async function oe(t,e,{rounds:a=25e4,cryptoObj:n=globalThis.crypto}={}){return JSON.stringify({gb3dLockedBackup:1,saved:new Date().toISOString(),...await ae(t,e,a,n)})}var re=t=>{try{return JSON.parse(t)?.gb3dLockedBackup===1}catch{return!1}};async function ie(t,e,{cryptoObj:a=globalThis.crypto}={}){return ne(JSON.parse(t),e,a)}var pt=t=>!!t.getItem(Ot);var le=1,Y=["new","quoted","accepted","printing","ready","done","cancelled"];function Fe(){return{version:le,updated:null,plans:[],links:[],images:{},checklists:[],rolls:[],orders:[],queue:[],hunt:{pieces:[],draw:null},notes:""}}function Ht(t){let e;try{e=typeof t=="string"?JSON.parse(t):t}catch{throw new Error("That file can't be read. Choose your owner file (it ends in .json).")}if(!e||typeof e!="object"||Array.isArray(e)||typeof e.version!="number"||!Array.isArray(e.plans)||!Array.isArray(e.checklists))throw new Error("That isn't your owner file. Choose the owner file or a backup you downloaded.");if(e.version>le)throw new Error("This file is from a newer version of the app");let a=Fe();for(let n of Object.keys(a))e[n]===void 0&&(e[n]=a[n]);return e}var K=t=>(t.updated=new Date().toISOString(),t);function ce(t,e,a,n=!0){let r=t.checklists.find(s=>s.id===e)?.items.find(s=>s.id===a);if(!r)throw new Error("No such item");return r.done=!!n,r.doneAt=n?new Date().toISOString():null,K(t)}function W(t){let e=t.items.length,a=t.items.filter(n=>n.done).length;return{done:a,total:e,pct:e?Math.round(100*a/e):0}}function ht(t,e=5){return t.checklists.flatMap(a=>a.items.filter(n=>!n.done).map(n=>({list:a.title,listId:a.id,...n}))).slice(0,e)}var jt=["planned","in stock","used up"];function de(t,e,a){if(!jt.includes(a))throw new Error("Unknown roll status "+a);let n=t.rolls.find(r=>r.id===e);if(!n)throw new Error("No such roll");return n.status=a,K(t)}function We(t,e,a){let n=t.rolls.find(r=>r.id===e);if(!n)throw new Error("No such roll");return n.left=Math.max(0,Math.round(n.left-a)),K(t)}function tt(t,e=200){return t.rolls.filter(a=>a.status==="in stock"&&a.left<e)}function _e(t,e,a){let n=r=>String(r||"").toLowerCase();return t.rolls.filter(r=>r.status==="in stock"&&n(r.material)===n(e)&&(!a||n(r.colour).includes(n(a)))).sort((r,s)=>r.left-s.left)[0]||null}function pe(t,e){if(typeof e=="string"){let n=(e.match(/\bGB-\d{4}-[A-Z2-9]{4}\b/)||[])[0];if(!n)throw new Error("That text has no request number. Paste the whole request from the website, including the number that starts with GB- (for example GB-1211-AB3K).");e={ref:n,text:e}}if(t.orders.some(n=>n.ref===e.ref))throw new Error(`Order ${e.ref} is already in`);if(e.text&&!e.name){let n=r=>((e.text.match(new RegExp("^"+r+": (.*)$","m"))||[])[1]||"").trim();e={...e,name:n("Name"),contact:n("Reply to"),how:n("Start"),mat:n("Plastic")}}let a={ref:e.ref,created:e.created||new Date().toISOString(),status:"new",name:e.name||"",contact:e.contact||"",how:e.how||"",plastic:e.mat||"",details:e.part||e.text||"",fileQuote:e.fileQuote||null,visit:e.visit||null,price:e.fileQuote?.price??null,history:[{at:new Date().toISOString(),status:"new"}]};return t.orders.unshift(a),K(t)}function Bt(t,e,a,n={}){if(!Y.includes(a))throw new Error("Unknown status "+a);let r=t.orders.find(s=>s.ref===e);if(!r)throw new Error("No such order");return Object.assign(r,n,{status:a}),r.history.push({at:new Date().toISOString(),status:a}),K(t)}function ut(t){return t.orders.filter(e=>!["done","cancelled"].includes(e.status))}function he(t,e,{failed:a=!1}={}){let n=t.queue.find(s=>s.id===e);if(!n)throw new Error("No such job");if(n.status==="done")throw new Error("That job is already printed");if(a&&n.status==="failed")throw new Error("That job is already marked failed. Press Printed when the reprint is done.");n.status=a?"failed":"done",n.finished=new Date().toISOString(),a&&(n.fails=(n.fails||0)+1);let r=n.rollId?t.rolls.find(s=>s.id===n.rollId):_e(t,n.plastic,n.colour);return r&&n.grams&&We(t,r.id,n.grams),!a&&n.orderRef&&t.queue.filter(s=>s.orderRef===n.orderRef).every(s=>s.status==="done")&&Bt(t,n.orderRef,"ready"),K(t)}var I=t=>t.queue.filter(e=>e.status==="waiting"||e.status==="failed");function Ge(t){return Math.round(I(t).reduce((e,a)=>e+(a.hours||0),0)*10)/10}function ue(t,e){if(!String(e).trim())return{ok:!1,why:"Paste the finder's comment first."};let a=String(e).toLowerCase(),n=+((a.match(/limited\s*0?(\d{1,2})\s*\/\s*10/)||[])[1]||0),r=(a.match(/[a-z]+-[a-z]+/g)||[]).find(o=>t.hunt.pieces.some(i=>i.word===o)),s=t.hunt.pieces.find(o=>o.word===r);return s?n&&n!==s.num?{ok:!1,why:`Claim word belongs to Limited ${String(s.num).padStart(2,"0")}, not ${n}`}:s.foundBy?{ok:!1,why:`Limited ${String(s.num).padStart(2,"0")} was already claimed by ${s.foundBy}`}:{ok:!0,piece:s.num}:{ok:!1,why:"Claim word not recognised"}}function fe(t,e,a){let n=t.hunt.pieces.find(r=>r.num===e);return n.foundBy=a,n.claimedAt=new Date().toISOString(),K(t)}function et(t){return{openOrders:ut(t).length,newOrders:t.orders.filter(e=>e.status==="new").length,queueJobs:I(t).length,queueHours:Ge(t),lowRolls:tt(t).map(e=>`${e.material} ${e.colour}`),rollsInStock:t.rolls.filter(e=>e.status==="in stock").length,checklists:t.checklists.map(e=>({title:e.title,...W(e)})),next:ht(t,5),hunt:{found:t.hunt.pieces.filter(e=>e.foundBy).length,total:t.hunt.pieces.length,draw:t.hunt.draw}}}var A=t=>String(t??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),Dt=t=>A(t).replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>").replace(/`(.+?)`/g,"<code>$1</code>"),ge=t=>/^(https:\/\/|data:image\/(png|jpeg|webp);base64,)/.test(String(t||""))?t:"";function Je(t,e={}){switch(t.type){case"text":return`<p data-block="text">${Dt(t.md)}</p>`;case"list":return`<ul data-block="list">${t.items.map(a=>`<li>${Dt(a)}</li>`).join("")}</ul>`;case"table":return`<div data-block="table"><table><thead><tr>${t.head.map(a=>`<th scope="col">${A(a)}</th>`).join("")}</tr></thead><tbody>${t.rows.map(a=>`<tr>${a.map(n=>`<td>${Dt(n)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;case"stat":return`<dl data-block="stat">${t.rows.map(a=>`<div><dt>${A(a.label)}</dt><dd>${A(a.value)}</dd></div>`).join("")}</dl>`;case"image":{let a=ge(e[t.src]||t.src);return a?`<figure data-block="image"><img src="${A(a)}" alt="${A(t.alt)}" loading="lazy"><figcaption>${A(t.alt)}</figcaption></figure>`:""}case"items":return`<ul data-block="items">${t.rows.map(a=>{let n=ge(a.link);return`<li><span data-f="name">${n?`<a href="${A(n)}" target="_blank" rel="noopener">${A(a.name)}</a>`:A(a.name)}</span>${a.qty?`<span data-f="qty">x${A(a.qty)}</span>`:""}${a.price?`<span data-f="price">${A(a.price)}</span>`:""}${a.shop?`<span data-f="shop">${A(a.shop)}</span>`:""}${a.note?`<small data-f="note">${A(a.note)}</small>`:""}</li>`}).join("")}</ul>`;case"posts":return`<div data-block="posts">${t.rows.map((a,n)=>`<article><header><h4>${A(a.title)}</h4>${a.when?`<small>${A(a.when)}</small>`:""}<button type="button" data-copy>Copy</button></header><p data-post-text>${A(a.text).replace(/\n/g,"<br>")}</p></article>`).join("")}</div>`;default:return""}}async function $e(t,e=window){let a=t.closest("article")?.querySelector("[data-post-text]");if(!a)return!1;let n=a.innerText??a.textContent;try{await e.navigator.clipboard.writeText(n)}catch{let r=e.document.createRange();r.selectNodeContents(a);let s=e.getSelection();s.removeAllRanges(),s.addRange(r),e.document.execCommand?.("copy")}return t.dataset.copied="1",t.textContent="Copied",setTimeout(()=>{t.textContent="Copy",delete t.dataset.copied},1500),!0}var Ke={posts:1,items:8,list:8,table:7},Ve=34,ze=t=>t.type==="text"?2+String(t.md).length/45:t.type==="image"?8:t.type==="stat"?4:t.type==="posts"?t.rows.reduce((e,a)=>e+4+a.text.length/22,0):t.type==="table"?3+t.rows.reduce((e,a)=>e+1.5+JSON.stringify(a).length/35,0):2+(t.rows||t.items||[]).reduce((e,a)=>e+1+JSON.stringify(a).length/70,0);function _(t){let e=[];for(let a of t.sections||[]){let n=[];for(let i of a.blocks){let c=i.type==="list"?"items":"rows",$=i[c],f=Ke[i.type];if(f&&Array.isArray($)&&$.length>f&&i.type!=="posts")for(let u=0;u<$.length;u+=f)n.push({...i,[c]:$.slice(u,u+f)});else n.push(i)}for(let i=n.length-1;i>=0;i--){let c=n[i];c.type==="posts"&&c.rows.length>1&&n.splice(i,1,...c.rows.map($=>({...c,rows:[$]})))}let r=[],s=[],o=0;for(let i of n){let c=ze(i);s.length&&o+c>Ve&&(r.push(s),s=[],o=0),s.push(i),o+=c}s.length&&r.push(s),r.forEach((i,c)=>e.push({title:a.heading,part:c+1,of:r.length,blocks:i}))}return e}var at=t=>`?page=${t}`;function It(t){return t?.length?`<h1>Plans</h1><ul data-plan-list>${t.map(e=>`<li><a href="${at("plan/"+A(e.id)+"/1")}" data-nav><strong>${A(e.title)}</strong></a>${e.status?`<span data-plan-status>${A(e.status)}</span>`:""}<p data-plan-summary>${A(e.summary)}</p></li>`).join("")}</ul>`:"<p>No plans yet.</p>"}function be(t,e,a={}){let n=_(t),r=Math.min(Math.max(1,+e||1),n.length)-1,s=n[r],o=`plan/${A(t.id)}/`,i=f=>f.of>1?`${A(f.title)} (${f.part} of ${f.of})`:A(f.title),c=`<nav data-plan-menu aria-label="${A(t.title)} pages"><ol>${n.map((f,u)=>`<li><a href="${at(o+(u+1))}" data-nav${u===r?' aria-current="page"':""}>${i(f)}</a></li>`).join("")}</ol></nav>`,$=`<nav data-plan-pager>${r>0?`<a href="${at(o+r)}" data-nav rel="prev">Back: ${i(n[r-1])}</a>`:"<span></span>"}${r<n.length-1?`<a href="${at(o+(r+2))}" data-nav rel="next">Next: ${i(n[r+1])}</a>`:""}</nav>`;return`<article data-plan="${A(t.id)}" data-plan-page="${r+1}"><header><p data-plan-crumb><a href="${at("plans")}" data-nav>Plans</a> / ${A(t.title)}</p>${r===0?`<h1>${A(t.title)}</h1><p data-plan-summary>${A(t.summary)}</p>`:`<h1>${A(t.title)}</h1>`}</header>${c}<section><h2>${i(s)}</h2>${s.blocks.map(f=>Je(f,a)).join("")}</section>${$}</article>`}var ft=[["today","Today"],["todo","To do"],["plans","Plans"],["orders","Orders"],["queue","Print queue"],["plastic","Plastic"],["hunt","Treasure hunt"],["backup","Backup"]],E=t=>String(t??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),R=(t,e,a="")=>`<a href="?page=${E(t)}" data-nav${a}>${e}</a>`,ye=(t,e,a)=>`<select ${t}>${a.map(n=>`<option value="${E(n)}"${n===e?" selected":""}>${E(n[0].toUpperCase()+n.slice(1))}</option>`).join("")}</select>`,ve=t=>/^https:\/\//.test(String(t||""))?t:"";function Qe(t,e){let[a,n,r]=String(e||"today").split("/"),s=et(t);switch(a){case"plans":return It(t.plans);case"plan":{let o=t.plans.find(i=>i.id===n);return o?be(o,r,t.images):It(t.plans)}case"todo":return`<h1>To do</h1><div data-ov="lists">${t.checklists.map(o=>{let i=W(o);return`<section data-list="${E(o.id)}"><h2>${E(o.title)} <small>${i.done} of ${i.total} done</small></h2><ul>${o.items.map(c=>`<li><label><input type="checkbox" data-tick="${E(o.id)}|${E(c.id)}"${c.done?" checked":""}> ${E(c.text)}</label>${c.section?` <small>${E(c.section)}</small>`:""}</li>`).join("")}</ul></section>`}).join("")}</div>`;case"orders":{let o=t.orders;return`<h1>Orders</h1>${o.length?`<table data-orders><thead><tr><th scope="col">Ref</th><th scope="col">Name</th><th scope="col">Plastic</th><th scope="col">Status</th></tr></thead><tbody>${o.map(i=>`<tr><td>${E(i.ref)}</td><td>${E(i.name)}${i.contact?`<br><small>${E(i.contact)}</small>`:""}</td><td>${E(i.plastic)}</td><td>${ye(`data-order="${E(i.ref)}" aria-label="Status of ${E(i.ref)}"`,i.status,Y)}</td></tr><tr data-order-detail="${E(i.ref)}"><td colspan="4"><details><summary>Request details${i.how?`: ${E(i.how)}`:""}</summary>${i.contact?`<p>Reply to: ${E(i.contact)}</p>`:""}<pre>${E(i.details)}</pre></details></td></tr>`).join("")}</tbody></table><p data-ov="page-msg" role="status"></p>`:"<p>No orders yet. When a request comes in from the website, paste it into the box.</p>"}<section><h2>Add a request from the website</h2><label>Paste the request<textarea data-ov="ticket-in" rows="6"></textarea></label><button type="button" data-ov="ticket-add">Add order</button><p data-ov="ticket-msg" role="status"></p></section>`}case"queue":{let o=I(t),i=10,c=Math.max(1,Math.ceil(o.length/i)),$=Math.min(c,Math.max(1,+n||1)),f=c>1?`<nav data-pager aria-label="Queue pages">${[...Array(c).keys()].map(u=>R(`queue/${u+1}`,`Page ${u+1}`,u+1===$?' aria-current="page"':"")).join(" ")}</nav>`:"";return`<h1>Print queue <small>${o.length} jobs, about ${s.queueHours} hours</small></h1><table data-queue><thead><tr><th scope="col">Design</th><th scope="col">Plastic</th><th scope="col">Grams</th><th scope="col">Hours</th><th scope="col">Finished?</th></tr></thead><tbody>${o.slice(($-1)*i,$*i).map(u=>{let g=ve(u.link);return`<tr data-job-status="${E(u.status)}"><td>${g?`<a href="${E(g)}" target="_blank" rel="noopener">${E(u.name)}</a>`:E(u.name)}${u.by?` <small>by ${E(u.by)}</small>`:""}</td><td>${E(u.plastic)} ${E(u.colour)}</td><td>${E(u.grams)}</td><td>${E(u.hours)}</td><td>${u.status==="failed"?`<span data-job-failed>Reprint</span> <button type="button" data-job="${E(u.id)}" data-job-act="done">Reprint done</button>`:`<button type="button" data-job="${E(u.id)}" data-job-act="done">Printed</button> <button type="button" data-job="${E(u.id)}" data-job-act="failed">Failed</button>`}</td></tr>`}).join("")}</tbody></table>${f}<p data-ov="page-msg" role="status"></p>`}case"plastic":return`<h1>Plastic <small>${s.rollsInStock} in stock, ${t.rolls.length} on the list</small></h1>${t.notes?`<p>${E(t.notes)}</p>`:""}<table data-rolls><thead><tr><th scope="col">Plastic</th><th scope="col">Colour</th><th scope="col">Left</th><th scope="col">Status</th></tr></thead><tbody>${t.rolls.map(o=>`<tr><td>${E(o.material)}</td><td>${E(o.colour)}</td><td>${E(o.left)} g</td><td>${ye(`data-roll="${E(o.id)}" aria-label="Status of ${E(o.material)} ${E(o.colour)}"`,o.status,jt)}</td></tr>`).join("")}</tbody></table><p data-ov="page-msg" role="status"></p>`;case"hunt":return`<h1>Treasure hunt <small>${s.hunt.found} of ${s.hunt.total} found</small></h1><section><h2>Check a finder's comment</h2><label>Paste their comment<textarea data-ov="claim-in" rows="3"></textarea></label><p data-ov="claim-out" role="status"></p></section><table data-pieces><thead><tr><th scope="col">Piece</th><th scope="col">Day</th><th scope="col">Spot</th><th scope="col">Claim word</th><th scope="col">Found by</th></tr></thead><tbody>${t.hunt.pieces.map(o=>`<tr><td>${String(o.num).padStart(2,"0")}/10</td><td>${E(o.day)}</td><td>${E(o.spot)}</td><td>${E(o.word)}</td><td>${o.foundBy?E(o.foundBy):`<input data-found-by="${o.num}" aria-label="Who found piece ${o.num}" placeholder="Their name"> <button type="button" data-found="${o.num}">Mark found</button>`}</td></tr>`).join("")}</tbody></table><p data-ov="page-msg" role="status"></p><p>${R("plan/hunt/1","Open the full hunt plan")}</p>`;case"backup":return`<h1>Backup</h1><p>Your business data is kept only on this device, locked with your passcode. Download a backup now and then, and keep it somewhere safe. The backup file is locked with the same passcode, so it opens only with it.</p><button type="button" data-ov="export">Download a backup</button><h2>Links</h2><ul data-ov="links">${(t.links||[]).map(o=>{let i=ve(o.url);return i?`<li><a href="${E(i)}" target="_blank" rel="noopener">${E(o.title)}</a></li>`:""}).join("")}</ul>`;default:return`<h1>Today</h1><div data-ov="summary" data-open-orders="${s.openOrders}" data-new-orders="${s.newOrders}" data-queue-jobs="${s.queueJobs}" data-queue-hours="${s.queueHours}" data-rolls="${s.rollsInStock}" data-found="${s.hunt.found}" data-pieces="${s.hunt.total}"><dl>
<div>${R("orders",`<dt>Open orders</dt><dd>${s.openOrders}</dd>`)}</div><div>${R("queue",`<dt>Jobs to print</dt><dd>${s.queueJobs}</dd>`)}</div><div>${R("plastic",`<dt>Rolls in stock</dt><dd>${s.rollsInStock}</dd>`)}</div><div>${R("hunt",`<dt>Hunt pieces found</dt><dd>${s.hunt.found} of ${s.hunt.total}</dd>`)}</div></dl></div>
<section><h2>Next steps</h2><ol data-ov="next">${s.next.map(o=>`<li data-list="${E(o.listId)}" data-item="${E(o.id)}">${E(o.text)} <small>${E(o.list)}</small></li>`).join("")}</ol><p>${R("todo","See every step")}</p></section>
<section><h2>Plans</h2><ul>${t.plans.map(o=>`<li>${R(`plan/${o.id}/1`,E(o.title))}${o.status?` <small>${E(o.status)}</small>`:""}</li>`).join("")}</ul></section>`}}function we(t=document,{storage:e=localStorage,win:a=window}={}){let n=l=>t.querySelector(`[data-ov="${l}"]`),r=null,s=null,o=null,i=()=>new URLSearchParams(a.location.search).get("page")||"today",c=async()=>{await Nt(e,r,s),t.dispatchEvent(new CustomEvent("ov:change",{detail:et(s)})),$()};function $(){if(!s)return;let l=i(),h=l.split("/")[0],p=h==="plan"?"plans":h,k=n("nav");k&&(k.innerHTML=`<ul>${ft.map(([x,M])=>`<li>${R(x,E(M),x===p?' aria-current="page"':"")}</li>`).join("")}</ul>`);let y=n("page");y&&(y.innerHTML=Qe(s,l),y.dataset.page=p);let m=y?.querySelector("h1")?.textContent;m&&a.document&&(a.document.title=`${m.trim()} | Granite Belt 3D owner`)}let f=(l,h=!0)=>{o=null,h&&a.history.pushState({},"",`?page=${l}`),$(),a.scrollTo?.(0,0),t.dispatchEvent(new CustomEvent("ov:page",{detail:l}))};a.addEventListener("popstate",()=>f(i(),!1)),t.addEventListener("click",l=>{let h=l.target.closest?.("a[data-nav]");if(h&&s&&!l.metaKey&&!l.ctrlKey&&!l.shiftKey&&l.button===0){l.preventDefault(),f(new URL(h.href,a.location.href).searchParams.get("page")||"today");return}let p=l.target.closest?.("button[data-copy]");if(p){$e(p,a);return}let k=l.target.closest?.("[data-ov]")?.dataset.ov;if(k==="ticket-add"){o=null;let x=n("ticket-msg");try{pe(s,n("ticket-in").value),c()}catch(M){x&&(x.textContent=M.message)}}if(k==="export"){oe(r,{...s,updated:new Date().toISOString()}).then(x=>{let M=a.document.createElement("a");M.href=URL.createObjectURL(new Blob([x],{type:"application/json"})),M.download=`gb3d-owner-backup-${new Date().toISOString().slice(0,10)}.json`,M.click()});return}if(l.target.closest?.("button[data-undo]")&&s&&o){let x=o;o=null;for(let M of Object.keys(s))delete s[M];Object.assign(s,JSON.parse(x.before)),c().then(()=>u(x.back));return}let y=l.target.closest?.("button[data-job]");if(y&&s){let x=y.dataset.jobAct==="failed",M=s.queue.find(P=>P.id===y.dataset.job);d(()=>he(s,y.dataset.job,{failed:x}),x?`Marked failed: ${M?.name||"job"}. It stays in the queue to print again.`:`Marked printed: ${M?.name||"job"}.`,x?`Undone. ${M?.name||"The job"} is no longer marked failed.`:`Undone. ${M?.name||"The job"} is back in the queue to print.`);return}let m=l.target.closest?.("button[data-found]");if(m&&s){let x=+m.dataset.found,M=t.querySelector(`[data-found-by="${x}"]`)?.value.trim();if(!M){u("Type who found it first.");return}d(()=>fe(s,x,M),`Piece ${String(x).padStart(2,"0")} marked found by ${M}.`,`Undone. Piece ${String(x).padStart(2,"0")} is back to not found.`)}});let u=l=>{let h=n("page-msg");h&&(h.textContent=l)},g=l=>{let h=n("page-msg");if(!h)return;h.textContent=l+" ";let p=a.document.createElement("button");p.type="button",p.dataset.undo="",p.textContent="Undo",h.append(p)},d=(l,h,p="Undone. Put back how it was.")=>{let k=JSON.stringify(s);try{l()}catch(y){u(y.message);return}o=h?{before:k,back:p}:null,c().then(()=>{h&&g(h)})};return t.addEventListener("input",l=>{if(l.target.dataset?.ov!=="claim-in"||!s)return;let h=ue(s,l.target.value),p=n("claim-out");p&&(p.dataset.ok=h.ok?"1":"0",p.textContent=h.ok?`Valid: Limited ${String(h.piece).padStart(2,"0")}/10`:h.why)}),t.addEventListener("change",l=>{if(!s)return;let h=l.target.dataset||{};if(h.tick){o=null;let[p,k]=h.tick.split("|");ce(s,p,k,l.target.checked),c()}else if(h.order){let p=s.orders.find(k=>k.ref===h.order)?.status;d(()=>Bt(s,h.order,l.target.value,h.price?{price:+h.price}:{}),h.price?`Quote of $${h.price} saved for ${h.order}. Nothing was sent: tell the customer yourself.`:`Order ${h.order} is now ${l.target.value}.`,`Undone. Order ${h.order} is back to ${p}.`)}else if(h.roll){let p=s.rolls.find(m=>m.id===h.roll),k=p?`${p.material} ${p.colour}`.trim():"The roll",y=p?.status;d(()=>de(s,h.roll,l.target.value),`${k} is now ${l.target.value}.`,`Undone. ${k} is back to ${y}.`)}}),n("lock")?.addEventListener("submit",async l=>{l.preventDefault();let h=l.target,p=n("lock-msg"),k=h.pass.value;if(pt(e)){let y=await se(e,k);if(!y){p&&(p.textContent="That passcode is not right.");return}r=k,s=Ht(y)}else{let y=h.seed?.files?.[0];if(!y){p&&(p.textContent="Choose your private owner file to start.");return}if(k.length<6){p&&(p.textContent="Use at least 6 characters.");return}try{let m=await y.text();if(re(m)){let M=await ie(m,k);if(!M){p&&(p.textContent="That passcode does not open this backup. Use the passcode you had when you saved it.");return}m=M}let x=Ht(m);await Nt(e,k,x),r=k,s=x}catch(m){p&&(p.textContent=m.message);return}}h.pass.value="",n("app")?.removeAttribute("hidden"),h.setAttribute("hidden",""),$()}),{get data(){return s},save:c,render:$,go:f}}
/* Unchanged code from the original owner.app.js (needs-you list, search, lock screen, drawer, undo, design options). */
var Rt={home:'<path d="M4 11.5 12 4l8 7.5"/><path d="M6 10v9.5h12V10"/><path d="M10 19.5v-5h4v5"/>',check:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="m8.5 12.2 2.6 2.6 4.6-5.4"/>',book:'<path d="M5 5.5A1.5 1.5 0 0 1 6.5 4H19v14H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19"/><path d="M9 8.5h6M9 12h4"/>',inbox:'<path d="M4 13.5 6.5 5h11L20 13.5V19H4z"/><path d="M4 13.5h4.5l1 2.5h5l1-2.5H20"/>',layers:'<path d="m12 4 8 4.2-8 4.2-8-4.2z"/><path d="m4 12.4 8 4.2 8-4.2"/><path d="m4 16.2 8 4.2 8-4.2"/>',spool:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.5"/><path d="M12 3.5v6M12 14.5v6M3.5 12h6M14.5 12h6"/>',pin:'<path d="M12 21s6.5-5.6 6.5-10.5a6.5 6.5 0 0 0-13 0C5.500 15.400 12 21 12 21z"/><circle cx="12" cy="10.500" r="2.300"/>',download:'<path d="M12 4v11"/><path d="m7.500 11 4.500 4.500 4.500-4.500"/><path d="M5 19.500h14"/>',more:'<circle cx="6" cy="12" r="1.400"/><circle cx="12" cy="12" r="1.400"/><circle cx="18" cy="12" r="1.400"/>',lock:'<rect x="5" y="10.500" width="14" height="9.500" rx="2.500"/><path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500"/>',file:'<path d="M7 3.500h7l4 4V20.500H7z"/><path d="M14 3.500v4h4"/><path d="M10 13h5M10 16.500h5"/>',arrow:'<path d="M5 12h14"/><path d="m13.500 6.500 5.500 5.500-5.500 5.500"/>',device:'<rect x="7" y="3.500" width="10" height="17" rx="2.500"/><path d="M11 17.500h2"/>',shield:'<path d="M12 3.500 19 6v6c0 4.200-3 7.300-7 8.500-4-1.200-7-4.300-7-8.500V6z"/><path d="m9 12 2.200 2.200L15 10"/>',backup:'<path d="M5 15.500V19h14v-3.500"/><path d="M12 15V4.500"/><path d="m8 8.500 4-4 4 4"/>',ext:'<path d="M13.500 5H19v5.500"/><path d="M19 5 11 13"/><path d="M17 14v5H5V7h5"/>',printer:'<rect x="4" y="4" width="16" height="16" rx="2.500"/><path d="M4 9h16"/><path d="M9 13h6v3.500H9z"/><path d="M12 9v4"/>',cart:'<path d="M4 5h2.500l2 10h9l2-7H7.500"/><circle cx="9.500" cy="18.500" r="1.300"/><circle cx="16.500" cy="18.500" r="1.300"/>',tag:'<path d="M4 4.500h7.500L20 13l-7 7-8.500-8.500z"/><circle cx="8.500" cy="9" r="1.300"/>',ruler:'<path d="m4 16 12-12 4 4L8 20z"/><path d="m8.500 11.500 2 2M11.500 8.500l2 2M14.500 5.500l2 2"/>',wrench:'<path d="M14.500 4a4.500 4.500 0 0 0-4.200 6.200L4 16.500 7.500 20l6.300-6.300A4.500 4.500 0 0 0 20 9.500l-3 3-3-3 3-3A4.500 4.500 0 0 0 14.500 4z"/>',map:'<path d="m4 6.500 5-2 6 2 5-2V17.500l-5 2-6-2-5 2z"/><path d="M9 4.500v13M15 6.500v13"/>',copy:'<rect x="8.500" y="8.500" width="11" height="11" rx="2"/><path d="M15.500 8.500V6.500a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/>',chev:'<path d="m9.500 6 6 6-6 6"/>',chevl:'<path d="m14.500 6-6 6 6 6"/>',chevd:'<path d="m6 9.500 6 6 6-6"/>',paste:'<rect x="5.500" y="5" width="13" height="15.500" rx="2"/><path d="M9 5V3.500h6V5"/><path d="M9 11h6M9 14.500h4"/>',sliders:'<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17" r="2"/>',tick:'<path d="m5 12.500 4.500 4.500L19 7"/>',search:'<circle cx="11" cy="11" r="6"/><path d="m15.500 15.500 4.500 4.500"/>'};
var q=t=>`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${Rt[t]||Rt.book}</svg>`;
var b=(t,e=document)=>e.querySelector(t);
var T=(t,e=document)=>[...e.querySelectorAll(t)];
var v=t=>String(t??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]);
var S=t=>{let e=document.createElement("template");return e.innerHTML=t.trim(),e.content.firstElementChild};
var ke={today:"home",todo:"check",plans:"book",orders:"inbox",queue:"layers",plastic:"spool",hunt:"pin",backup:"download"};
var Ye={printer:"printer",tag:"tag",ruler:"ruler",map:"map",cart:"cart",wrench:"wrench"};
var xe=Object.fromEntries(ft);
var Ze={black:"#2B2E31",charcoal:"#3F4449",grey:"#8A9096",gray:"#8A9096",white:"#F4F1EA",ivory:"#EFE6CF",orange:"#D9692A"};
var Ne=t=>Ze[String(t||"").toLowerCase().trim()]||"#8A9096";
var Xe={"petg-cf":"strong, stiff (carbon fibre)","paht-cf":"nylon, stiff (carbon fibre)","tpu 95a hf":"rubbery, bends","pla tough+":"everyday, extra tough",petg:"strong, heat and water","petg basic":"strong, heat and water",asa:"outdoor plastic","asa-cf":"outdoor (carbon fibre)","pla-cf":"everyday, stiff (carbon fibre)","pla basic":"everyday plastic","pla matte":"everyday, no shine"};
var Se=t=>Xe[String(t||"").toLowerCase().trim()]||"";
var ta=864e5;
var Le=t=>{let e=new Date(t);return e.setHours(0,0,0,0),e.getTime()};
function G(t){let e=t.hunt.pieces.filter(n=>n.foundBy&&n.claimedAt).sort((n,r)=>String(n.claimedAt).localeCompare(String(r.claimedAt)))[0],a=Math.max(1,...t.hunt.pieces.map(n=>+n.day||1));return e?{n:Math.max(1,Math.round((Le(Date.now())-Le(e.claimedAt))/ta)+(+e.day||1)),tot:a}:{n:0,tot:a}}
var O=(t,e,a)=>t===1?e:a||e+"s";
var Lt=t=>String(t||"").replace(/^./,e=>e.toUpperCase());
var V=t=>t>=1e3?(t/1e3).toFixed(1)+" kg":Math.round(t)+" g";
var Jt=we(document);
var aa=!pt(localStorage);
var Z=b("[data-ov=lock]");
var L=b("[data-ov=page]");
var Kt=b("#side");
var Vt=b(".scrim");
var St=b("[data-drawer]");
var it=b("#q");
var rt=b("[data-sres]");
var Et=b("[data-film]");
if(Et&&!matchMedia("(prefers-reduced-motion: reduce)").matches){let t=innerWidth*(devicePixelRatio||1);Et.src=innerWidth<900?"m/v_bambu_1280.mp4":t>=2300?"m/v_bambu_3840.mp4":"m/v_bambu_1920.mp4",Et.play?.().catch(()=>{})}
aa&&(document.body.dataset.first="1",T("[data-first-text]").forEach(t=>{t.textContent=t.dataset.firstText}));
Z.seed?.addEventListener("change",()=>{let t=Z.seed.files[0];b("[data-file-name]").textContent=t?t.name:"Choose the file",Z.classList.toggle("has-file",!!t)});
Z.addEventListener("submit",()=>{Z.classList.add("busy"),setTimeout(()=>Z.classList.remove("busy"),2500)});
function Q(){Kt.classList.remove("open"),St.classList.remove("open"),Vt.classList.remove("open"),b("[data-menu]").setAttribute("aria-expanded","false"),b("button[data-more]")?.setAttribute("aria-expanded","false")}
function na(){Q(),Kt.classList.add("open"),Vt.classList.add("open"),b("[data-menu]").setAttribute("aria-expanded","true"),b("button[data-more]")?.setAttribute("aria-expanded","true")}
function sa(t){Q(),St.innerHTML=t,St.classList.add("open"),Vt.classList.add("open"),b("button",St)?.focus()}
document.addEventListener("click",t=>{if(t.target.closest("[data-lock-now]")){location.href=location.pathname;return}if(t.target.closest("[data-menu],button[data-more]")){Kt.classList.contains("open")?Q():na();return}if(t.target.closest("[data-bell]")){let n=zt(Jt.data);sa(`<div class="dtop"><h2>Needs attention</h2><button class="bt" type="button" data-close-all>Close</button></div>${n.length?`<div class="list">${n.map(r=>He(...r)).join("")}</div>`:`<p class="allclear">${q("tick")}All clear. Nothing needs you right now.</p>`}`);return}(t.target.closest("[data-close-all]")||t.target.closest("aside a[data-nav], .drawer a[data-nav]"))&&Q(),t.target.closest(".search")||lt();let e=t.target.closest(".fold-b");if(e){e.previousElementSibling.classList.remove("fold"),e.remove();return}let a=t.target.closest("[data-pm-toggle]");if(a){let n=a.closest(".pm");n.classList.toggle("open"),a.setAttribute("aria-expanded",n.classList.contains("open"))}});
document.addEventListener("keydown",t=>{t.key==="Escape"&&(Q(),lt())});
document.addEventListener("click",t=>{let e=t.target.closest("[data-plan-list] > li");e&&!t.target.closest("a")&&b("a",e)?.click()});
var Ae=0;
function Tt(t,e){let a=b("[data-toast]");if(!t){a.hidden=!0;return}if(a.textContent=t,e){let n=S('<button type="button" class="toast-undo">Undo</button>');n.addEventListener("click",()=>e.click()),a.append(n)}a.hidden=!1,clearTimeout(Ae),Ae=setTimeout(()=>{a.hidden=!0},e?9e3:5e3)}
var Ce=t=>{let e=b("button[data-undo]",t),a=[...t.childNodes].filter(n=>n!==e).map(n=>n.textContent).join("").trim();Tt(a,e)};
document.addEventListener("click",t=>{t.target.closest("[data-ov=export]")&&setTimeout(()=>Tt("Backup downloaded. Keep the file somewhere safe."),500)});
var Wt=null;
var qe="";
document.addEventListener("click",t=>{if(!t.target.closest?.("[data-ov=ticket-add]"))return;let e=()=>T("table[data-orders] tbody tr:not([data-order-detail])").length,a=e();setTimeout(()=>{e()>a&&Tt("Order added. It also shows on Today.")},150)},!0);
function zt(t){if(!t)return[];let e=[];t.orders.filter(s=>s.status==="new").forEach(s=>e.push(["bad",`New order from ${s.name||"a customer"}`,`Waiting for a quote (${s.ref.replace(/-/g,"\u2011")})`,"orders"])),t.orders.filter(s=>s.status==="ready").forEach(s=>e.push(["ok",`${s.name?s.name+"'s order":"An order"} is ready`,`Hand it over or post it (${s.ref.replace(/-/g,"\u2011")})`,"orders"])),t.queue.filter(s=>s.status==="failed").forEach(s=>e.push(["bad",s.name,"The print failed. It is back in the queue to print again","queue"])),tt(t).forEach(s=>e.push(["warn",`${s.material} ${s.colour} is running low`,`${s.left} g left on the roll`,"plastic"]));let a=I(t),n=t.rolls.filter(s=>s.status==="in stock");a.length&&!n.length&&e.push(["warn","No plastic in stock yet",`${a.length} ${O(a.length,"job")} waiting. Set a roll to In stock when it arrives`,"plastic"]);let r=t.orders.filter(s=>s.status==="accepted").length;return r&&e.push(["info",`${r} accepted ${O(r,"order")} to print`,"Move them to Printing when the job starts","orders"]),e}
var oa=[["Today",["today","todo"]],["Work",["orders","queue","plastic"]],["Business",["plans","hunt"]],["This device",["backup"]]];
function ra(t){return{todo:t.checklists.reduce((e,a)=>e+a.items.filter(n=>!n.done).length,0),orders:ut(t).length,queue:I(t).length,plastic:tt(t).length}}
function lt(){rt.hidden=!0}
function la(t,e){if(e=e.trim().toLowerCase(),e.length<2)return[];let a=(...o)=>o.some(i=>String(i||"").toLowerCase().includes(e)),n=[],r=(o,i)=>{i.length&&n.push([o,i.slice(0,5),i.length])};r("Pages",ft.filter(([,o])=>a(o)).map(([o,i])=>["",i,"Open the page",o])),r("Orders",t.orders.filter(o=>a(o.ref,o.name,o.plastic,o.status)).map(o=>[o.status==="new"?"bad":"",`${o.ref} ${o.name||""}`,`${Lt(o.status)}, ${o.plastic||"plastic not set"}`,"orders"]));let s=I(t);return r("Print jobs",t.queue.filter(o=>a(o.name,o.plastic,o.colour)).map(o=>{let i=s.indexOf(o);return[o.status==="failed"?"bad":o.status==="done"?"ok":"",o.name,`${o.plastic} ${o.colour}, ${o.status==="done"?"printed":o.status}`,i>=0?`queue/${Math.floor(i/10)+1}`:"queue"]})),r("Plastic",t.rolls.filter(o=>a(o.material,o.colour,o.status)).map(o=>[o.status==="in stock"?"ok":"",`${o.material} ${o.colour}`,`${Lt(o.status)}, ${o.left} g left`,"plastic"])),r("To-do steps",t.checklists.flatMap(o=>o.items.filter(i=>a(i.text,i.section)).map(i=>[i.done?"ok":"",i.text,`${o.title}${i.done?", done":""}`,"todo"]))),r("Plans",t.plans.flatMap(o=>{let i=a(o.title,o.summary)?[["",o.title,o.status||"Plan",`plan/${o.id}/1`]]:[];return _(o).forEach((c,$)=>{a(c.title)&&i.push(["",c.title+(c.of>1?` (${c.part} of ${c.of})`:""),o.title,`plan/${o.id}/${$+1}`])}),i})),r("Treasure hunt",t.hunt.pieces.filter(o=>a(`piece ${o.num}`,o.spot,o.foundBy)).map(o=>[o.foundBy?"ok":"",`Piece ${String(o.num).padStart(2,"0")}`,o.foundBy?`Found by ${o.foundBy}`:`Day ${o.day}, not found yet`,"hunt"])),n}
function je(){let t=Jt.data;if(!t)return;let e=it.value,a=la(t,e);if(e.trim().length<2){lt();return}rt.innerHTML=a.length?a.map(([n,r,s])=>`<h3>${n}${s>r.length?` (first ${r.length} of ${s})`:""}</h3><div class="list">${r.map(o=>He(...o)).join("")}</div>`).join(""):`<p class="none">Nothing matches "${v(e.trim())}".</p>`,rt.hidden=!1}
it.addEventListener("input",je);
it.addEventListener("focus",je);
it.addEventListener("keydown",t=>{t.key==="Enter"&&(t.preventDefault(),b("a",rt)?.click())});
rt.addEventListener("click",t=>{t.target.closest("a[data-nav]")&&(lt(),it.value="")});
function da(t){let e=[];return t.orders.forEach(a=>(a.history||[]).forEach(n=>e.push([n.at,n.status==="new"?"bad":n.status==="ready"||n.status==="done"?"ok":"",n.status==="new"?`${a.name||"A customer"}: order came in (${a.ref})`:`${a.name||"A customer"}: order now ${n.status} (${a.ref})`,"orders"]))),t.queue.forEach(a=>{a.finished&&e.push([a.finished,a.status==="failed"?"bad":"ok",`${a.status==="failed"?"Print failed":"Printed"}: ${a.name}`,"queue"])}),t.hunt.pieces.forEach(a=>{a.foundBy&&a.claimedAt&&e.push([a.claimedAt,"ok",`Piece ${String(a.num).padStart(2,"0")} found by ${a.foundBy}`,"hunt"])}),e.sort((a,n)=>String(n[0]).localeCompare(String(a[0])))}
var pa=t=>{let e=new Date(t),a=Math.round((Date.now()-e)/6e4);return isNaN(e)?"":a<1?"just now":a<60?`${a} min ago`:a<1440?`${Math.round(a/60)} h ago`:e.toLocaleDateString("en-AU",{day:"numeric",month:"short"})};
var wt="gb3d-owner-look";
var De=["set","corner","side"];
var ot=b("#design-options");
var X=document.documentElement;
var Oe=()=>Object.fromEntries(De.filter(t=>X.dataset[t]).map(t=>[t,X.dataset[t]]));
var _t=()=>T("[data-opt]",ot).forEach(t=>T("button",t).forEach(e=>e.setAttribute("aria-pressed",(X.dataset[t.dataset.opt]||"")===e.dataset.v)));
var kt=t=>{b("[data-opt-msg]",ot).textContent=t};
document.addEventListener("click",t=>{if(t.target.closest("[data-opt-open]")){Q(),_t(),kt(""),ot.showModal();return}if(t.target.closest("[data-opt-close]")||t.target===ot){ot.close();return}let e=t.target.closest("[data-opt] button");if(e){let a=e.parentElement.dataset.opt;e.dataset.v?X.dataset[a]=e.dataset.v:delete X.dataset[a],sessionStorage.setItem(wt,JSON.stringify(Oe())),_t(),kt("Trying this look. Press Save as main look to keep it.");return}if(t.target.closest("[data-opt-save]")){localStorage.setItem(wt,JSON.stringify(Oe())),sessionStorage.removeItem(wt),kt("Saved. This is now the main look on this device.");return}t.target.closest("[data-opt-reset]")&&(De.forEach(a=>delete X.dataset[a]),sessionStorage.setItem(wt,"{}"),_t(),kt("This is the original look. Press Save as main look to keep it."))});
var Gt=new MutationObserver(ma);
Gt.observe(L,{childList:!0});
{let t=document.getElementById("q");if(t&&t.dataset.phShort){let e=()=>{t.placeholder=innerWidth<900?t.dataset.phShort:"Search orders, jobs, plastic, plans, steps"};e(),addEventListener("resize",e)}}
document.addEventListener("click",t=>{let e=t.target.closest("[data-fc-job]");if(!e)return;let a=document.querySelector(`button[data-job="${CSS.escape(e.dataset.fcJob)}"][data-job-act=done]`);a&&a.click()});
/* Page templates of the owner console. Everything here only draws; every action still runs in logic.js. */

/* Plastic swatches: the real filament colour, plus a plain light or dark pattern per plastic type. Red is kept for warnings. */
var PATTERNS = {
    tpu: "repeating-linear-gradient(45deg,var(--pc) 0 2px,transparent 2px 6px)",
    asa: "radial-gradient(circle,var(--pc) 1.2px,transparent 1.7px) 0 0/6px 6px",
    petg: "repeating-linear-gradient(0deg,var(--pc) 0 1.5px,transparent 1.5px 5px)",
    "pla-cf": "repeating-linear-gradient(90deg,var(--pc) 0 1.5px,transparent 1.5px 5px)",
    "paht-cf": "repeating-linear-gradient(45deg,var(--pc) 0 1px,transparent 1px 5px),repeating-linear-gradient(-45deg,var(--pc) 0 1px,transparent 1px 5px)",
    "asa-cf": "repeating-linear-gradient(-45deg,var(--pc) 0 2px,transparent 2px 6px)",
  },
  LIGHT = ["white", "ivory", "orange", "grey", "gray"],
  inkOf = (item) => {
    let type = String(item.plastic || item.material || "").toLowerCase().trim(),
      key = Object.keys(PATTERNS).find((k) => type === k || type.startsWith(k + " ")),
      light = LIGHT.includes(String(item.colour || "grey").toLowerCase().trim());
    return `--c:${Ne(item.colour)};--pc:${light ? "rgba(20,30,36,.34)" : "rgba(255,255,255,.62)"};--t:${light ? "#14110D" : "#fff"};${key ? `--p:${PATTERNS[key]};` : ""}`;
  },
  sw = (item) => `<span class="sw" style="${inkOf(item)}"></span>`,
  plasticOf = (item) => [item.plastic, item.colour].filter(Boolean).join(" "),
  words = (name) => (Se(name) ? `<small class="pw">${v(Se(name))}</small>` : ""),
  abnNote = (text) =>
    /\bABN\b/.test(text) ? '<small class="gl">ABN is your Australian business number. ASIC is where a business name is registered.</small>' : "",
  /* small shared pieces */
  chip = (text, kind) => `<span class="st ${kind || ""}">${v(text)}</span>`,
  bar = (pct, kind) => `<div class="pb" role="img" aria-label="${pct} percent"><i class="${kind || ""}" style="width:${Math.min(100, pct)}%"></i></div>`,
  steps = (done, total) =>
    `<div class="sg" role="img" aria-label="${done} of ${total}">${Array.from({ length: total }, (_x, n) => `<i${n < done ? ' class="on"' : ""}></i>`).join("")}</div>`,
  hd = (title, hint, n) => `<div class="ch"><h2>${v(title)}</h2>${n ? `<span class="n">${v(n)}</span>` : ""}${hint ? `<span class="hint">${hint}</span>` : ""}</div>`,
  card = (title, hint, body, cls) => `<section class="cd ${cls || ""}">${hd(title, hint ? v(hint) : "")}${body}</section>`,
  more = (page, text) => `<a class="more" href="?page=${v(page)}" data-nav>${v(text)}${q("chev")}</a>`,
  head = (title, line, right, crumb) =>
    `<header class="ph"><div class="ph-t">${crumb || ""}<h1>${v(title)}</h1>${line ? `<p>${v(line)}</p>` : ""}</div>${right || ""}</header>`,
  allClear = (text) => `<p class="allclear">${q("tick")}${text}</p>`,
  hoursOf = (h) => (h < 1 ? `${Math.max(1, Math.round(h * 60))} min` : `${Math.round(h * 10) / 10} h`),
  isPrinting = (t, job) => !!(job.orderRef && t.orders.some((o) => o.ref === job.orderRef && o.status === "printing")),
  /* order numbers always sit in their own quiet place, never in the middle of a sentence */
  REF = /\s*\(?(?:order )?\b(GB[-\u2011][A-Z0-9]+(?:[-\u2011][A-Z0-9]+)+)\b\)?/,
  splitRef = (text) => {
    let m = String(text || "").match(REF);
    return m ? [String(text).replace(REF, "").trim(), m[1]] : [String(text || ""), ""];
  },
  refTag = (ref) => (ref ? `<span class="rf">order ref <span>${v(ref)}</span></span>` : ""),
  /* one strip of key numbers */
  keys = (cells) =>
    `<div class="ks" style="--n:${cells.length}">${cells
      .map(([label, value, line, page, cls]) => {
        let inner = `<span class="k-l">${v(label)}</span><b class="k-v">${v(value)}</b><span class="k-s">${line}</span>`;
        return page ? `<a class="k ${cls || ""}" href="?page=${page}" data-nav>${inner}</a>` : `<div class="k ${cls || ""}">${inner}</div>`;
      })
      .join("")}</div>`,
  /* rows used by search and by the bell drawer */
  He = (kind, title, line, page) =>
    `<a class="li" href="?page=${v(page)}" data-nav><span class="dot ${kind}"></span><div><b>${v(title)}</b><span class="sm">${v(line)}</span></div><span class="go">${q("chev")}</span></a>`,
  feed = (t, title, max, only, empty, hint, cls) => {
    let all = da(t).filter((i) => !only || i[3] === only);
    return `<section class="cd fdc ${cls || ""}">${hd(title, hint || (all.length ? "newest first" : ""))}${
      all.length
        ? `<ul class="feed">${all
            .slice(0, max)
            .map((i) => {
              let [text, ref] = splitRef(i[2]);
              return `<li><span class="dot ${i[1] === "bad" && !/fail/i.test(text) ? "" : i[1]}"></span><a href="?page=${i[3]}" data-nav>${v(text)}</a>${refTag(ref)}<time>${v(pa(i[0]))}</time></li>`;
            })
            .join("")}</ul>`
        : `<p class="mut">${empty || "Nothing yet. Orders, printed jobs and found pieces will show here."}</p>`
    }</section>`;
  };

/* The print queue timeline: one block per job on a ruler that is marked off in hours */
function timeline(t, jobs, big) {
  let hours = jobs.reduce((n, j) => n + (+j.hours || 0), 0);
  return `<div class="tl-bar${big ? " big" : ""}" role="img" aria-label="${jobs.length} jobs over about ${Math.round(hours)} hours">${jobs
    .map(
      (j, n) =>
        `<span class="tl-s${n === 0 ? " on" : ""}" style="flex-grow:${Math.max(+j.hours || 0, 0.15)};${inkOf(j)}" title="${v(splitRef(j.name)[0])}, ${+j.hours || 0} h"><span class="tl-n" aria-hidden="true" data-n="${v(splitRef(j.name)[0])}" data-h="${+j.hours || 0} h"></span></span>`,
    )
    .join(
      "",
    )}</div><div class="tl-ru" style="--h:${Math.max(1, hours).toFixed(2)}" aria-hidden="true"></div><div class="tl-ax"><span>Now</span><span>+${Math.round(hours / 2)} h from now</span><span>+${Math.round(hours)} h, all done</span></div>`;
}
/* a block shows its name and hours only where they fit whole; the rest have them in the key, the list and on hover */
function fitLabels() {
  T(".tl-n", L).forEach((el) => {
    let room = el.parentElement.clientWidth - 18,
      name = `<b>${v(el.dataset.n)}</b>`,
      time = `<small>${v(el.dataset.h)}</small>`;
    for (let text of [name + time, time, ""]) {
      el.innerHTML = text;
      if (el.offsetWidth <= room) break;
    }
  });
}
addEventListener("resize", () => {
  try {
    fitLabels();
  } catch {}
});

/* menu, phone tabs and the bell */
function ia(t, page) {
  let n = ra(t),
    say = {
      todo: ["to do", "steps still to do"],
      orders: ["open", "open orders"],
      queue: ["jobs", "jobs waiting to print"],
      plastic: ["low", "rolls running low"],
    },
    count = (p) => (n[p] ? `<span class="ct" title="${n[p]} ${say[p][1]}" aria-label="${n[p]} ${say[p][1]}">${n[p]}<span class="cl"> ${say[p][0]}</span></span>` : "");
  b("#cnav").innerHTML = oa
    .map(
      ([group, pages]) =>
        `<div class="grp">${group}</div>` +
        pages.map((p) => `<a class="nv" href="?page=${p}" data-nav${p === page ? ' aria-current="page"' : ""}>${q(ke[p])}<span class="nv-t">${v(xe[p])}</span>${count(p)}</a>`).join(""),
    )
    .join("");
  let tabs = ["today", "orders", "queue", "todo"];
  b("[data-tabs]").innerHTML =
    tabs
      .map(
        (p) =>
          `<a href="?page=${p}" data-nav${p === page ? ' aria-current="page"' : ""}>${q(ke[p])}<span>${v(p === "queue" ? "Queue" : xe[p])}</span>${p === "orders" && n.orders ? `<span class="ct" aria-label="${n.orders} open orders">${n.orders}</span>` : ""}</a>`,
      )
      .join("") + `<button type="button" data-more aria-expanded="false" aria-controls="side"${tabs.includes(page) ? "" : ' class="on"'}>${q("more")}<span>More</span></button>`;
  let waiting = zt(t).length,
    badge = b("[data-bell-n]");
  ((badge.textContent = waiting), (badge.hidden = !waiting), b("[data-bell]").setAttribute("aria-label", waiting ? `Needs attention, ${waiting}` : "Needs attention, all clear"));
}

var Views = {
  today(t) {
    let sum = et(t),
      jobs = I(t),
      failed = jobs.filter((j) => j.status === "failed").length,
      printing = jobs.filter((j) => isPrinting(t, j)).length,
      waiting = jobs.length - printing,
      need = zt(t),
      hour = new Date().getHours(),
      stock = t.rolls.filter((r) => r.status === "in stock"),
      grams = stock.reduce((n, r) => n + (+r.left || 0), 0),
      act = {
        orders: ["Open the order", "inbox"],
        queue: ["See the queue", "layers"],
        plastic: ["See the plastic", "spool"],
        hunt: ["Open the hunt", "pin"],
        todo: ["Open the list", "check"],
      },
      day = G(t),
      needRow = ([kind, title, line, page], n) => {
        let label = kind === "ok" ? "Hand it over" : /quote/i.test(line) ? "Write the quote" : (act[page] || ["Open"])[0],
          [text, ref] = splitRef(line);
        return `<li class="nd ${kind}"><span class="nd-i">${q(kind === "ok" ? "tick" : (act[page] || ["", "inbox"])[1])}</span><div class="nd-t"><b>${v(title)}</b><span>${v(text)}</span></div>${refTag(ref)}<a class="btn${n ? "" : " pr"}" href="?page=${v(page)}" data-nav>${v(label)}</a></li>`;
      },
      next = ht(t, 4),
      ready = (title, done, total, page, word) =>
        `<a class="rd" href="?page=${page}" data-nav><b>${v(title)}</b><span>${done} of ${total} ${word}</span>${steps(done, total)}</a>`,
      fromOrders = t.queue.filter((j) => j.orderRef).length,
      byType = {};
    (stock.length ? stock : t.rolls.filter((r) => r.status !== "used up")).forEach((r) => {
      byType[r.material] = (byType[r.material] || 0) + (+r.left || 0);
    });
    let types = Object.entries(byType)
        .filter((x) => x[1] > 0)
        .sort((x, y) => y[1] - x[1]),
      most = types.length ? types[0][1] : 1;
    return (
      head(
        hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening",
        `${need.length ? `${need.length} ${O(need.length, "thing needs", "things need")} you` : "Nothing needs you right now"}, ${printing ? `${printing} printing now and ${waiting} waiting` : `${jobs.length} ${O(jobs.length, "job")} waiting to print`}.`,
        `<p class="ph-d">${v(new Date().toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long" }))}</p>`,
      ) +
      keys([
        [
          "Open orders",
          sum.openOrders,
          v(
            Y.filter((s) => !["done", "cancelled"].includes(s))
              .map((s) => [s, t.orders.filter((o) => o.status === s).length])
              .filter((s) => s[1])
              .map(([s, n]) => `${n} ${s}`)
              .join(", ") || "none right now",
          ),
          "orders",
        ],
        ["Printer time", `${Math.round(sum.queueHours)} h`, `${jobs.length} ${O(jobs.length, "job")}${failed ? `, <em class="hot">${failed} failed</em>` : ""}`, "queue"],
        ["Plastic on hand", stock.length ? V(grams) : "0 kg", stock.length ? `across ${stock.length} ${O(stock.length, "roll")}` : "no rolls in stock yet", "plastic"],
        [
          "Hunt finds",
          `${sum.hunt.found}/${sum.hunt.total}`,
          `${sum.hunt.total - sum.hunt.found} not found yet${day.n ? `, Day ${Math.min(day.n, day.tot)} of ${day.tot}` : ""}`,
          "hunt",
        ],
      ]) +
      `<div class="cols a"><section class="cd need">${hd("Needs you today", need.length ? `${need.length} ${O(need.length, "thing")}` : "all clear")}${need.length ? `<ul>${need.map(needRow).join("")}</ul>` : allClear("All clear. Nothing needs you right now.")}</section>` +
      (next.length
        ? `<section class="cd nx">${hd("Next steps", '<a href="?page=todo" data-nav>See every step</a>')}<ol class="nl">${next.map((s, n) => `<li><span class="hx">${n + 1}</span><div><b>${v(s.text)}</b><small>${v(s.list)}</small>${abnNote(s.text)}</div></li>`).join("")}</ol></section>`
        : `<section class="cd nx">${hd("Next steps", "")}${allClear("Every step is done.")}</section>`) +
      "</div>" +
      `<section class="cd tl">${hd("On the printer", jobs.length ? `<span>${printing ? `${printing} printing, ` : ""}${waiting} waiting, ${Math.round(sum.queueHours)} h</span><a href="?page=queue" data-nav>Open the print queue</a>` : "")}${
        jobs.length
          ? timeline(t, jobs.slice(0, 40)) +
            `<ul class="tl-5">${jobs
              .slice(0, 5)
              .map((j) => {
                let [name, ref] = splitRef(j.name);
                return `<li>${sw(j)}<div><b>${v(name)}</b>${refTag(ref)}${isPrinting(t, j) ? chip("Printing now", "ok") : j.status === "failed" ? chip("Failed, printing again", "bad") : ""}</div><em>${v(j.hours)} h</em></li>`;
              })
              .join("")}</ul>`
          : allClear("Nothing waiting to print.")
      }</section>` +
      `<h2 class="sub">More on Today</h2><div class="cols b">` +
      feed(t, "Latest activity", 13, null, "", '<a href="?page=orders" data-nav>Order history</a><span>newest first</span>', "wide") +
      `<div class="stk"><section class="cd">${hd("Getting ready", '<a href="?page=todo" data-nav>Your to do lists</a>')}${t.checklists
        .map((l) => {
          let w = W(l);
          return ready(l.title, w.done, w.total, "todo", "done");
        })
        .join("")}${ready(
        fromOrders ? `Print jobs: ${t.queue.length - fromOrders} first prints and ${fromOrders} ${O(fromOrders, "order")}` : "Print jobs",
        t.queue.filter((j) => j.status === "done").length,
        t.queue.length,
        "queue",
        "printed",
      )}</section><section class="cd grow">${hd("Plastic by type", `<a href="?page=plastic" data-nav>What is on the shelf</a><span>${stock.length ? "in stock" : "on the list"}</span>`)}${
        types.length
          ? `<ul class="ty">${types.map(([name, g]) => `<li><span>${v(name)}</span><i><u style="width:${Math.max(2, Math.round((100 * g) / most))}%"></u></i><b>${V(g)}</b></li>`).join("")}</ul><p class="note">CF means carbon fibre mixed in, so it is stiffer. PAHT is nylon, ASA is for outdoors, TPU bends like rubber. <a href="?page=plastic" data-nav>More</a></p>`
          : '<p class="mut">No rolls on the list yet.</p>'
      }</section></div></div>`
    );
  },

  todo(t) {
    let done = t.checklists.reduce((n, l) => n + W(l).done, 0),
      total = t.checklists.reduce((n, l) => n + W(l).total, 0),
      finished = t.checklists.filter((l) => W(l).pct === 100).length,
      next = ht(t, 4),
      pct = total ? Math.round((100 * done) / total) : 0,
      list = (l) => {
        let w = W(l),
          group = null;
        return `<section class="cd ck" data-list="${v(l.id)}">${hd(l.title, chip(`${w.done} of ${w.total} done`, w.pct === 100 ? "ok" : "info"))}${steps(w.done, w.total)}<ul>${l.items
          .map((i) => {
            let row = i.section && i.section !== group ? `<li class="grp">${v((group = i.section))}</li>` : "";
            return `${row}<li${i.done ? ' class="done"' : ""}><label><input type="checkbox" data-tick="${v(l.id)}|${v(i.id)}"${i.done ? " checked" : ""}><span>${v(i.text)}</span></label></li>`;
          })
          .join("")}</ul></section>`;
      },
      glossary = `<section class="cd wd">${hd("Words on this page", "")}<dl><div><dt>AMS HT</dt><dd>The Bambu Lab dryer and feeder. It keeps plastic dry and feeds it to the printer.</dd></div><div><dt>QR code</dt><dd>The square barcode on the base of each pebble. A phone camera scans it to open the claim page.</dd></div><div><dt>ASIC</dt><dd>The Australian Securities and Investments Commission, where a business name is registered.</dd></div></dl></section>`,
      [first, ...rest] = t.checklists;
    return (
      head("To do", `${done} of ${total} steps done`) +
      `<section class="cd rg"><div class="rg-n"><p><b>${pct}%</b><span>${done} of ${total} steps</span></p>${steps(done, total)}<small>${finished} of ${t.checklists.length} lists finished</small></div><div class="rg-t">${hd(next.length ? "Your next steps" : "Everything is done", next.length ? "Tick each step off in its list below." : "")}${
        next.length
          ? `<ol class="nl row">${next.map((s, n) => `<li><span class="hx">${n + 1}</span><div><b>${v(s.text)}</b><small>${v(s.list)}</small>${abnNote(s.text)}</div></li>`).join("")}</ol>`
          : ""
      }</div></section>` +
      `<div class="cols h" data-ov="lists"><div class="stk">${first ? list(first) : ""}</div><div class="stk">${rest.map(list).join("")}${glossary}</div></div>`
    );
  },

  orders(t) {
    let stages = Y.filter((s) => s !== "cancelled"),
      nice = (s) => E(s[0].toUpperCase() + s.slice(1)),
      row = (o) => {
        let priced = o.price != null && o.price !== "" && !isNaN(+o.price),
          sent = String(o.how || "").trim().toLowerCase(),
          reply = /^text|sms|phone/i.test(String(o.contact || "").trim()) ? "Replies by " + o.contact.trim() : o.contact,
          id = "rq-" + v(o.ref);
        return (
          `<tr><td class="o-n"><b>${v(o.name)}</b>${reply ? `<small>${v(reply)}</small>` : ""}</td>` +
          `<td class="o-r"><button type="button" class="lk" data-req="${id}" aria-expanded="false" aria-controls="${id}">Open their request${sent ? ` <small>(they sent ${v(sent)})</small>` : ""}</button></td>` +
          `<td class="o-f"><span class="rf"><span class="on-ph">order ref </span><span>${v(o.ref)}</span></span></td>` +
          `<td class="o-p"><span>${v(o.plastic)}</span>${o.plastic ? words(o.plastic) : ""}</td>` +
          `<td class="r o-q">${priced ? `<span class="on-ph">Quote </span><b>$${(+o.price).toLocaleString("en-AU", { maximumFractionDigits: 2 })}</b>` : `<span class="hot"><span class="on-ph">Quote: </span>not sent yet</span>`}</td>` +
          `<td class="o-s"><select data-order="${v(o.ref)}" data-v="${v(o.status)}" aria-label="Status of ${v(o.ref)}">${Y.map((s) => `<option value="${s}"${s === o.status ? " selected" : ""}>${nice(s)}</option>`).join("")}</select></td>` +
          `<td class="o-a">${o.status === "ready" ? '<button type="button" class="btn" data-hand>Hand it over</button>' : priced ? "" : `<button type="button" class="btn" data-quote-send="${v(o.ref)}">Send a quote</button>`}</td></tr>` +
          `<tr data-order-detail="${v(o.ref)}" id="${id}" hidden><td colspan="7">${o.contact ? `<p>Reply to: ${v(o.contact)}</p>` : ""}<pre>${v(o.details)}</pre></td></tr>`
        );
      };
    return (
      head("Orders", t.orders.length ? `${t.orders.length} ${O(t.orders.length, "order")}, ${ut(t).length} open` : "None yet") +
      `<div class="ks sb" style="--n:6" aria-label="Orders by stage">${stages
        .map((s) => {
          let list = t.orders.filter((o) => o.status === s),
            one = list[0];
          return `<a class="k${list.length ? (s === "new" ? " hot" : "") : " nil"}" href="?page=orders" data-nav><span class="k-l">${nice(s)}</span><b class="k-v">${list.length}</b><span class="k-s">${one ? v(one.name || "") + refTag(one.ref) : "None right now"}${list.length > 1 ? `<em>and ${list.length - 1} more</em>` : ""}</span></a>`;
        })
        .join("")}</div>` +
      `<section class="cd">${hd("Your orders", t.orders.length ? "Change a status with its picker" : "")}${
        t.orders.length
          ? `<table class="t ot" data-orders><thead><tr><th scope="col">Name</th><th scope="col">Request</th><th scope="col">Ref</th><th scope="col">Plastic</th><th scope="col" class="r">Quote</th><th scope="col">Status</th><th scope="col"><span class="vhid">Next action</span></th></tr></thead><tbody>${t.orders.map(row).join("")}</tbody></table>`
          : `<div class="empty">${q("inbox")}<p>When a request comes in from the website, paste it into the box and it shows up here.</p></div>`
      }<p data-ov="page-msg" role="status"></p></section>` +
      `<div class="cols e"><section class="cd add">${hd("Add a request from the website", "")}<p class="mut">Every request from the website carries a reference like <code>GB-1301-KX7P</code>. Paste the whole request and it becomes an order here.</p><label class="lb">Paste the request<textarea data-ov="ticket-in" rows="4"></textarea></label><button type="button" class="btn pr" data-ov="ticket-add">Add order</button><p data-ov="ticket-msg" role="status"></p></section>` +
      `<section class="cd">${hd("How an order gets here", "")}<ol class="nl"><li><span class="hx">1</span><div><b>A customer asks</b><small>They build a request on the website's Get a quote page.</small></div></li><li><span class="hx">2</span><div><b>They send it to you</b><small>The request carries a reference like ${refTag("GB-1301-KX7P")}.</small></div></li><li><span class="hx">3</span><div><b>You paste it here</b><small>It joins your orders and shows on Today.</small></div></li></ol></section></div>` +
      feed(t, "Order history", 12, "orders", "Nothing yet. Each new order and status change will show here.", "", "two")
    );
  },

  queue(t, page) {
    let jobs = I(t),
      printed = t.queue.filter((j) => j.status === "done").length,
      per = 10,
      pages = Math.max(1, Math.ceil(jobs.length / per)),
      at_ = Math.min(pages, Math.max(1, +page.split("/")[1] || 1)),
      shown = jobs.slice((at_ - 1) * per, at_ * per),
      top = "";
    if (!jobs.length) top = card("The printer", `${printed} printed so far`, allClear("Nothing is waiting to print."), "tl");
    else {
      let line = jobs.slice(0, 40),
        hours = line.reduce((n, j) => n + (+j.hours || 0), 0),
        kinds = new Map(),
        left = (j, n) => {
          let h = +j.hours || 0;
          return n || !isPrinting(t, j) || !j.startedAt ? h : Math.max(0.1, h - (Date.now() - Date.parse(j.startedAt)) / 36e5);
        },
        from = 0;
      line.forEach((j) => {
        let k = plasticOf(j),
          g = kinds.get(k) || { j, n: 0, h: 0 };
        (g.n++, (g.h += +j.hours || 0), kinds.set(k, g));
      });
      top =
        `<section class="cd tl star"><div class="ch"><h2>The printer's next ${Math.round(hours)} hours</h2><span class="hint l">${line.length} ${O(line.length, "job")} in print order, one block each, coloured by plastic</span><button type="button" class="btn pr" data-fc-job="${v(jobs[0].id)}">${q("tick")}Mark the next one printed</button></div>${timeline(t, line, true)}` +
        `<div class="tl-k"><b>Colour key</b><ul>${[...kinds].map(([k, g]) => `<li>${sw(g.j)}<span><b>${v(k)}</b><small>${g.n} ${O(g.n, "job")}, about ${hoursOf(g.h)}</small></span></li>`).join("")}<li><i class="now"></i><span><b>Printing now</b></span></li></ul></div>` +
        `<ol class="tl-4">${line
          .slice(0, 4)
          .map((j, n) => {
            let h = left(j, n),
              [name, ref] = splitRef(j.name),
              when = n ? "In " + hoursOf(from) : j.status === "failed" ? "Print again now" : isPrinting(t, j) ? "Printing now" : "Next";
            from += h;
            return `<li${n ? "" : ' class="on"'}><time>${when}</time><b>${v(name)}</b>${refTag(ref)}<small>${sw(j)}<span>${v(plasticOf(j))}, ${+j.grams || 0} g, ${!n && isPrinting(t, j) && h < (+j.hours || 0) ? `about ${hoursOf(h)} left` : hoursOf(+j.hours || 0)}</span></small></li>`;
          })
          .join("")}</ol></section>`;
    }
    /* one heading per plastic. If the print order jumps back and forth between plastics, each row names its own plastic instead. */
    let runs = [];
    shown.forEach((j) => {
      let k = plasticOf(j),
        last = runs[runs.length - 1];
      last && last.k === k ? last.jobs.push(j) : runs.push({ k, jobs: [j] });
    });
    let grouped = new Set(runs.map((r) => r.k)).size === runs.length;
    if (!grouped) runs = runs.flatMap((r) => r.jobs.map((j, n) => ({ k: r.k, jobs: [j], sum: n ? null : r.jobs })));
    let row = (j, n, run) => {
        let link = ve(j.link),
          [name, ref] = splitRef(j.name),
          sum = grouped ? run.jobs : run.sum,
          h = (sum || []).reduce((s, x) => s + (+x.hours || 0), 0);
        return (
          `<tr data-job-status="${v(j.status)}">` +
          (n
            ? ""
            : `<th scope="rowgroup" rowspan="${run.jobs.length}" style="${inkOf(j)}">${sw(j)}<span><b>${v(run.k)}</b>${sum ? `<small>${sum.length} ${O(sum.length, "job")} here, about ${Math.round(h * 10) / 10} h</small>` : ""}</span></th>`) +
          `<td class="q-n"><b>${link ? `<a href="${v(link)}" target="_blank" rel="noopener">${v(name)}</a>` : v(name)}</b>${link && j.by ? `<small>by ${v(j.by)}</small>` : ""}${refTag(ref)}${j.status === "failed" ? `<span class="st bad" data-job-failed>Reprint</span>` : ""}</td>` +
          `<td class="r q-g">${v(j.grams)} g</td><td class="r q-h">${v(j.hours)} h</td>` +
          `<td class="q-a">${j.status === "failed" ? `<button type="button" class="btn go" data-job="${v(j.id)}" data-job-act="done">${q("tick")}Reprint done</button>` : `<button type="button" class="btn go" data-job="${v(j.id)}" data-job-act="done">${q("tick")}Printed</button> <button type="button" class="btn ql" data-job="${v(j.id)}" data-job-act="failed">Failed</button>`}</td></tr>`
        );
      },
      half = Math.round(jobs.slice(0, 40).reduce((n, j) => n + (+j.hours || 0), 0) / 2);
    return (
      head("Print queue", "Waiting to print") +
      top +
      `<section class="cd qu">${hd("The queue", "Press Printed when a job comes off the plate")}${
        jobs.length
          ? `<table class="t qt${grouped ? "" : " each"}" data-queue><thead><tr><th scope="col">Plastic</th><th scope="col">Design</th><th scope="col" class="r">Grams</th><th scope="col" class="r">Hours</th><th scope="col" class="q-a">Finished?</th></tr></thead>${runs.map((r) => `<tbody>${r.jobs.map((j, n) => row(j, n, r)).join("")}</tbody>`).join("")}</table>`
          : allClear("Nothing waiting to print.")
      }${pages > 1 ? `<nav class="pg" data-pager aria-label="Queue pages">${[...Array(pages).keys()].map((n) => R(`queue/${n + 1}`, `Page ${n + 1}`, n + 1 === at_ ? ' aria-current="page"' : "")).join(" ")}</nav>` : ""}<p data-ov="page-msg" role="status"></p></section>` +
      `<section class="cd nt">${jobs.length ? `<p><b>Reading the timeline</b>Each block is one job. The wider the block, the longer the print. "+${half} h" means about ${half} hours from now, the halfway point of the whole queue.</p>` : ""}<p><b>Plastic names:</b> PLA is the everyday plastic, PETG takes heat and water, CF means carbon fibre mixed in. <a href="?page=plastic" data-nav>More on the Plastic page</a></p></section>`
    );
  },

  plastic(t) {
    let sum = et(t),
      nth = (r) => {
        let same = t.rolls.filter((x) => x.material === r.material && x.colour === r.colour);
        return same.length > 1 ? ` <small class="rn">#${same.indexOf(r) + 1}</small>` : "";
      },
      stock = t.rolls.filter((r) => r.status === "in stock"),
      grams = stock.reduce((n, r) => n + (+r.left || 0), 0),
      low = tt(t).length,
      buy = t.rolls.filter((r) => r.status === "planned" || (r.status === "in stock" && (+r.left || 0) < 200)),
      full = (r) => Math.max(0, Math.min(100, Math.round((100 * (+r.left || 0)) / (+r.grams || 1e3)))),
      lc = (x) => String(x || "").toLowerCase().trim(),
      want = {};
    I(t).forEach((j) => {
      let k = (j.plastic || "Any plastic") + "|" + (j.colour || "");
      ((want[k] = want[k] || { m: j.plastic || "Any plastic", c: j.colour || "", g: 0, n: 0 }), (want[k].g += +j.grams || 0), want[k].n++);
    });
    let needs = Object.values(want)
      .sort((x, y) => y.g - x.g)
      .map((w) => {
        let have = t.rolls
            .filter((r) => r.status === "in stock" && lc(r.material) === lc(w.m) && (!w.c || lc(r.colour) === lc(w.c)))
            .reduce((n, r) => n + (+r.left || 0), 0),
          short = w.g - have;
        return `<li>${sw({ plastic: w.m, colour: w.c })}<div><b>${v(w.m)} <span>${v(w.c)}</span></b>${words(w.m)}<small>${w.n} ${O(w.n, "job")} ${w.n === 1 ? "needs" : "need"} ${V(w.g)}, ${V(have)} in stock</small></div>${have <= 0 ? chip("Not in stock", "bad") : short > 0 ? chip(`Short ${V(short)}`, "warn") : chip("Enough", "ok")}</li>`;
      });
    return (
      head("Plastic", `${sum.rollsInStock} in stock, ${t.rolls.length} on the list`) +
      keys([
        ["On the shelf", `${stock.length} ${O(stock.length, "roll")}`, "in stock"],
        ["Weight", V(grams), "in all"],
        ["Low", low, low ? '<em class="hot">running low</em>' : "running low", "", low ? "hot" : ""],
        ["To buy", buy.length, "still to buy"],
      ]) +
      `<section class="cd shelf">${hd("Plastic on the shelf", "fullest first")}${
        stock.length
          ? `<ul class="sk">${stock
              .slice()
              .sort((x, y) => (+y.left || 0) - (+x.left || 0))
              .map((r) => {
                let lo = (+r.left || 0) < 200;
                return `<li class="${lo ? "lo" : ""}"><div class="sk-t">${sw(r)}<span><b>${v(r.material)}</b> ${v(r.colour)}${nth(r)}${words(r.material)}</span></div><i><u style="width:${Math.max(2, full(r))}%"></u></i><em>${V(+r.left || 0)}${lo ? " left, buy more" : " left"}</em>${lo ? '<a class="btn" href="?page=plan/shopping/1" data-nav>Add to shopping list</a>' : ""}</li>`;
              })
              .join("")}</ul>`
          : '<p class="mut">No rolls in stock yet.</p>'
      }${t.rolls.some((r) => nth(r)) ? '<p class="note"><b>#1 #2 #3</b> after a name means three rolls of the same plastic and colour.</p>' : ""}</section>` +
      `<div class="cols p"><section class="cd">${hd("Every roll", "Set a roll to In stock when it arrives")}${t.notes ? `<p class="mut">${v(t.notes)}</p>` : ""}<table class="t rt" data-rolls><thead><tr><th scope="col">Plastic</th><th scope="col">Colour</th><th scope="col">Left</th><th scope="col">Status</th></tr></thead><tbody>${t.rolls
        .map(
          (r) =>
            `<tr><td class="p-n">${sw(r)}<span><b>${v(r.material)}</b><span class="on-ph"> ${v(r.colour)}</span>${nth(r)}${words(r.material)}</span></td><td class="p-c">${v(r.colour)}</td><td class="p-l">${r.status === "in stock" ? `${bar(full(r), full(r) < 20 ? "lo" : "")}<span>${v(r.left)} g</span>` : `<span class="mut">${v(r.grams || 1e3)} g roll</span>`}</td><td class="p-s"><select data-roll="${v(r.id)}" data-v="${v(r.status)}" aria-label="Status of ${v(r.material)} ${v(r.colour)}">${jt.map((s) => `<option value="${s}"${s === r.status ? " selected" : ""}>${E(s[0].toUpperCase() + s.slice(1))}</option>`).join("")}</select></td></tr>`,
        )
        .join("")}</tbody></table><p data-ov="page-msg" role="status"></p></section>` +
      `<div class="stk sd"><section class="cd">${hd("What the print queue needs", needs.length ? "by plastic and colour" : "")}${needs.length ? `<ul class="nds">${needs.join("")}</ul>` : allClear("The queue is empty.")}</section>` +
      (buy.length
        ? `<section class="cd">${hd("Still to buy", `${buy.length} ${O(buy.length, "roll")} on the list`)}<ul class="buy">${buy.map((r) => `<li>${sw(r)}<span><b>${v(r.material)}</b> ${v(r.colour)}${nth(r)}</span><small>${r.status === "in stock" ? `<em class="hot">${v(r.left)} g left, buy more</em>` : `${v(r.grams || 1e3)} g roll`}</small></li>`).join("")}</ul>${more("plan/shopping/1", "Open the shopping list")}</section>`
        : "") +
      `<section class="cd">${hd("What the names mean:", "")}<p class="mut">PLA is the everyday plastic (Tough+ is tougher, Matte has no shine). PETG is stronger and handles heat and water. ASA is for outdoors. TPU bends like rubber (95A is how soft it is, HF means it prints faster). PAHT is nylon. CF means carbon fibre mixed in, so it is stiffer.</p></section></div></div>`
    );
  },

  plans(t) {
    let kind = (p) => (/^(under way|running)/i.test(p.status || "") ? "go" : /^ready/i.test(p.status || "") ? "rdy" : "wt"),
      n = { go: 0, rdy: 0, wt: 0 },
      day = G(t);
    t.plans.forEach((p) => n[kind(p)]++);
    let screens = t.plans.reduce((s, p) => s + _(p).length, 0),
      printed = t.queue.filter((j) => j.status === "done").length,
      found = t.hunt.pieces.filter((p) => p.foundBy).length,
      col = (k, title) =>
        n[k]
          ? `<div class="bd ${k}"><h3><b>${n[k]}</b>${title}</h3><ul>${t.plans
              .filter((p) => kind(p) === k)
              .map((p) => `<li><a href="?page=plan/${v(p.id)}/1" data-nav>${v(p.title.split(":")[0])}</a></li>`)
              .join("")}</ul></div>`
          : "",
      tone = { go: "info", rdy: "ok", wt: "" };
    if (!t.plans.length) return head("Plans", "") + card("Plans", "", "<p>No plans yet.</p>");
    return (
      head("Plans", `${t.plans.length} plans, ready to open`) +
      `<section class="cd bdc" aria-label="Plan progress"><div class="bd-r"><div class="bd big"><p><b>${n.go + n.rdy}</b> of ${t.plans.length} plans moving</p><small>${screens} pages of plans, ${printed} ${O(printed, "print")} done so far, ${found} of ${t.hunt.pieces.length} hunt pieces found (hunt Day ${Math.min(day.n, day.tot) || 1} of ${day.tot})</small></div>${col("go", "Under way")}${col("rdy", "Ready to print")}${col("wt", "Waiting")}</div></section>` +
      `<ul class="pls" data-plan-list>${t.plans
        .map((p) => {
          let count = _(p).length,
            first = [...new Set(_(p).map((s) => s.title.split(":")[0].replace(/\s*\(\d+ of \d+\)$/, "")))].slice(0, 3);
          return `<li><div class="pl-h"><span class="pl-i">${q(Ye[p.icon] || "book")}</span><a href="?page=plan/${v(p.id)}/1" data-nav>${v(p.title)}</a></div>${p.status ? `<span class="st ${tone[kind(p)]}" data-plan-status>${v(p.status)}</span>` : ""}<p data-plan-summary>${v(p.summary)}</p><ul class="pl-in" aria-label="First pages">${first.map((s) => `<li>${v(s)}</li>`).join("")}</ul><span class="pl-n">${count} ${O(count, "page")}${q("chev")}</span></li>`;
        })
        .join("")}</ul><p class="note out">A "page" is one screen of a plan: a short step-by-step section you open and read, like a page in a booklet.</p>`
    );
  },

  hunt(t) {
    let all = t.hunt.pieces,
      found = all.filter((p) => p.foundBy).length,
      days = [...new Set(all.map((p) => p.day))].sort((x, y) => x - y),
      today = G(t).n,
      latest = Math.max(0, ...all.filter((p) => p.foundBy).map((p) => +p.day)),
      two = (n) => String(n).padStart(2, "0");
    return (
      head("Treasure hunt", `${found} of ${all.length} pieces found`) +
      `<section class="cd">${hd("The 10 pebbles", `${all.length - found} not found yet`)}<ol class="ten" aria-label="${found} of ${all.length} found">${all.map((p) => `<li${p.foundBy ? ' class="on"' : ""}><span class="hx">${two(p.num)}</span><small>${p.foundBy ? "Found" : "Day " + v(p.day)}</small></li>`).join("")}</ol></section>` +
      `<div class="cols p"><div class="stk"><section class="cd">${hd("Every piece", "Type the finder's name, then Mark found")}<table class="t ht" data-pieces><thead><tr><th scope="col">Piece</th><th scope="col">Day</th><th scope="col">Spot</th><th scope="col">Claim word</th><th scope="col">Found by</th></tr></thead><tbody>${all
        .map(
          (p) =>
            `<tr${p.foundBy ? ' class="found"' : ""}><td class="h-n"><b>${two(p.num)}/10</b></td><td class="h-d"><span class="on-ph">Day </span>${v(p.day)}</td><td class="h-s">${v(p.spot)}</td><td class="h-w"><span class="on-ph">Claim word </span>${v(p.word)}</td><td class="h-f">${p.foundBy ? chip(`Found by ${p.foundBy}`, "ok") : `<div><input data-found-by="${p.num}" aria-label="Name of the person who found piece ${p.num}" placeholder="Name"> <button type="button" class="btn" data-found="${p.num}">Mark found</button></div>`}</td></tr>`,
        )
        .join("")}</tbody></table><p data-ov="page-msg" role="status"></p>${more("plan/hunt/1", "Open the full hunt plan")}</section>` +
      feed(t, "Finds so far", 10, "hunt", "No pieces found yet. Each find will show here with the finder and the time.") +
      `</div><div class="stk sd"><section class="cd add">${hd("Check a finder's comment", "")}<p class="mut">Finders comment the claim word from the base of their pebble. A right word means they win a free print.</p><label class="lb">Paste their comment<textarea data-ov="claim-in" rows="3"></textarea></label><button type="button" class="btn pr" data-check>${q("tick")}Check it</button><p class="ck-o" data-ov="claim-out" role="status">The answer shows here: whether the claim word is right, and which piece it is.</p></section>` +
      `<section class="cd">${hd("Pieces by day", "found so far")}${days
        .map((d) => {
          let list = all.filter((p) => p.day === d),
            got = list.filter((p) => p.foundBy).length;
          return `<div class="rd${d == today ? " tdy" : ""}"><b>Day ${v(d)}${d == today ? ` ${chip("Today", "info")}` : ""}</b><span>${got} of ${list.length} found</span>${steps(got, list.length)}</div>`;
        })
        .join("")}${today ? `<p class="note">Today is Day ${today}${today > days.length ? ", after the last hunt day" : ""}. The latest find was on Day ${latest}.</p>` : ""}</section></div></div>`
    );
  },

  backup(t) {
    let stepCount = t.checklists.reduce((n, l) => n + l.items.length, 0),
      habit = (icon, title, line) => `<li><span class="hx">${q(icon)}</span><div><b>${title}</b><small>${line}</small></div></li>`,
      stepRow = (n, title, line) => `<li><span class="hx">${n}</span><div><b>${title}</b><small>${line}</small></div></li>`;
    return (
      head("Backup", "Keep a copy somewhere safe") +
      `<div class="cols h"><section class="cd save">${hd("Download a backup", "")}<p>Your business data is kept only on this device, locked with your passcode. Download a backup now and then, and keep it somewhere safe. The backup file is locked with the same passcode, so it opens only with it.</p><button type="button" class="btn pr" data-ov="export">${q("download")}Download a backup</button><p class="note">The backup holds ${t.plans.length} ${O(t.plans.length, "plan")}, ${stepCount} to-do steps, ${t.rolls.length} plastic rolls, ${t.orders.length} ${O(t.orders.length, "order")}, ${t.queue.length} print jobs and ${t.hunt.pieces.length} hunt pieces.</p></section>` +
      `<section class="cd">${hd("Links", "")}<ul class="lks" data-ov="links">${(t.links || [])
        .map((l) => {
          let url = ve(l.url);
          return url ? `<li><a href="${v(url)}" target="_blank" rel="noopener">${v(l.title)}${q("ext")}</a></li>` : "";
        })
        .join("")}</ul></section>` +
      `<section class="cd">${hd("Use it on a second device", "")}<ol class="nl">${stepRow(1, "Download a backup here", "The file is locked with your passcode.")}${stepRow(2, "Send the file to yourself", "Email it or copy it to the other device.")}${stepRow(3, "Choose it on the other device", "Open the owner console there, pick the file and type the same passcode.")}</ol><p class="note">Each device keeps its own copy, so a change on one does not show on the other.</p></section>` +
      `<section class="cd">${hd("Good habits", "")}<ul class="nl">${habit("download", "Download a backup after a busy day", "Orders, printed jobs and ticks are only on this device.")}${habit("shield", "Keep the file somewhere safe", "It opens only with your passcode.")}${habit("lock", "Remember the passcode", "There is no passcode reset.")}</ul></section></div>` +
      feed(t, "Latest changes a backup would hold", 10, null, "", "", "wide")
    );
  },
};

/* One plan, one page at a time. The words come from be() in logic.js; this puts them in the new frame. */
function planView(t, id, page) {
  let plan = t.plans.find((p) => p.id === id);
  if (!plan) return !1;
  L.innerHTML = be(plan, page, t.images);
  let parts = _(plan),
    at_ = Math.min(Math.max(1, +page || 1), parts.length),
    art = b("article[data-plan]", L),
    menu = b("[data-plan-menu]", art),
    body = b("section", art),
    pager = b("[data-plan-pager]", art);
  b("header", art).replaceWith(
    S(
      head(
        plan.title,
        "",
        `<div class="ph-r">${plan.status ? chip(plan.status, "") : ""}<span>Page ${at_} of ${parts.length}</span></div>`,
        `<p class="cr"><a href="?page=plans" data-nav>Plans</a> / ${v(plan.title)}</p>`,
      ),
    ),
  );
  at_ === 1 && plan.summary && body.prepend(S(`<p class="ld">${v(plan.summary)}</p>`));
  let box = S(
    `<div class="cd pm"><p class="pm-k">In this plan</p>${steps(at_, parts.length)}<button type="button" data-pm-toggle aria-expanded="false"><span><small>Page ${at_} of ${parts.length}</small><b>${v(b("[aria-current]", menu)?.textContent || "")}</b></span>${q("chevd")}</button></div>`,
  );
  (menu.replaceWith(box), box.append(menu), body.classList.add("cd"));
  T("[data-block=items] a", art).forEach((a) => a.append(S(q("ext"))));
  T("button[data-copy]", art).forEach((a) => (a.classList.add("btn"), a.prepend(S(q("copy")))));
  T("[data-post-text]", art).forEach((post) => {
    let lines = post.innerHTML.split(/<br\s*\/?>/i);
    lines.length >= 5 &&
      (post.innerHTML = lines
        .map((l) => {
          if (!l.trim()) return "<br>";
          let m = l.match(/^(\s*\d{1,2}[.)]\s+)(.*)$/);
          return m ? `<span class="ln num"><i>${m[1]}</i>${m[2]}</span>` : `<span class="ln">${l}</span>`;
        })
        .join(""));
    post.textContent.length > 420 && (post.classList.add("fold"), post.after(S('<button type="button" class="btn fold-b">Show the whole post</button>')));
  });
  T("a", pager).forEach((a) => {
    let [small, ...rest] = a.textContent.split(": "),
      full = rest.join(": "),
      part = (full.match(/\(\d+ of \d+\)$/) || [""])[0],
      short = full
        .replace(/\s*\([^)]*\)/g, "")
        .split(/[:,]/)[0]
        .trim();
    ((a.title = full), (a.innerHTML = `<span><small>${v(small)}</small><b>${v(part ? `${short} ${part}` : short)}</b></span>`));
    a.insertAdjacentHTML(a.rel === "prev" ? "afterbegin" : "beforeend", q(a.rel === "prev" ? "chevl" : "chev"));
  });
  return !0;
}

/* small actions that belong to the templates */
L.addEventListener("click", (ev) => {
  let req = ev.target.closest("[data-req]");
  if (req) {
    let box = document.getElementById(req.dataset.req);
    ((box.hidden = !box.hidden), req.setAttribute("aria-expanded", String(!box.hidden)));
    return;
  }
  let row = ev.target.closest("tr"),
    pick = row && b("select[data-order]", row);
  if (pick && ev.target.closest("[data-hand]")) {
    ((pick.value = "done"), pick.dispatchEvent(new Event("change", { bubbles: !0 })));
    return;
  }
  if (pick && ev.target.closest("[data-quote-send]")) {
    let cell = ev.target.closest("td"),
      ref = pick.dataset.order;
    cell.innerHTML = `<form class="qp" data-quote-form novalidate><label>Price $<input type="number" min="1" step="0.5" inputmode="decimal" aria-label="Quote price in dollars for ${v(ref)}"></label><button class="btn" type="submit">Save quote</button></form>`;
    (cell.querySelector("input").focus(), cell.scrollIntoView({ block: "center" }));
    return;
  }
  ev.target.closest("[data-check]") && b("[data-ov=claim-in]", L).dispatchEvent(new Event("input", { bubbles: !0 }));
});
L.addEventListener("submit", (ev) => {
  let form = ev.target.closest("[data-quote-form]");
  if (!form) return;
  ev.preventDefault();
  let input = b("input", form),
    price = Math.round(+input.value * 100) / 100,
    pick = b("select[data-order]", form.closest("tr"));
  if (!(price > 0)) {
    (input.focus(), (b("[data-ov=page-msg]", L).textContent = "Type the price first."));
    return;
  }
  pick.dataset.price = price;
  if (pick.value === "new") pick.value = "quoted";
  pick.dispatchEvent(new Event("change", { bubbles: !0 }));
});
/* the bar button goes to the paste box on Orders */
document.addEventListener("click", (ev) => {
  if (!ev.target.closest("[data-add]")) return;
  requestAnimationFrame(() => {
    let box = b("[data-ov=ticket-in]", L);
    box && (box.scrollIntoView({ block: "center" }), box.focus({ preventScroll: !0 }));
  });
});

function ma() {
  let t = Jt.data;
  if (!t) return;
  let e = new URLSearchParams(location.search).get("page") || "today",
    [name, id, page] = e.split("/"),
    a = name;
  Gt.disconnect();
  try {
    if (name === "plan" || (!Views[name] && t.plans.some((p) => p.id === name))) a = planView(t, name === "plan" ? id : name, page || 1) ? "plan" : "plans";
    else if (!Views[name]) a = "today";
    a === "plan" || (L.innerHTML = Views[a](t, e));
  } catch (r) {
    console.error("view", a, r);
  }
  L.dataset.page = a === "plan" ? "plans" : a;
  L.dataset.view = a;
  (ia(t, L.dataset.page), Et?.pause?.(), e !== qe && (Tt(""), (qe = e), lt()), Wt?.disconnect());
  let n = b("[data-ov=page-msg]", L);
  (n && ((Wt = new MutationObserver(() => Ce(n))), Wt.observe(n, { childList: !0, characterData: !0, subtree: !0 }), n.textContent.trim() && Ce(n)),
    (document.body.dataset.open = "1"),
    (document.body.dataset.pg = L.dataset.page),
    Q(),
    Gt.observe(L, { childList: !0 }));
  /* one main coloured button per view: the bar button steps back where the page has its own */
  b("[data-add]").classList.toggle("pr", !b(".btn.pr", L));
  try {
    (fitLabels(), document.fonts?.ready.then(fitLabels));
  } catch {}
}
export{Jt as app};
