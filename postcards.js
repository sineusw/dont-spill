// ===== DON'T SPILL · ROAD TRIP POSTCARDS (collect 9 per city by finishing shifts) =====
(()=>{
const PC=[
 {id:'nash',city:'Nashville',c:[['🎸','Guitar'],['🤠','Cowboy Hat'],['🎶','Honky-Tonk'],['🍔','Diner Burger'],['🥧','Pecan Pie'],['🎤','Open Mic'],['🍗','Hot Chicken'],['🎻','Fiddle'],['🌃','Broadway Lights']]},
 {id:'mia',city:'Miami',c:[['🌴','Palm Trees'],['🦩','Flamingo'],['🐠','Coral Reef'],['🛟','Lifeguard'],['🦐','Shrimp Boat'],['🍹','Mojito Bar'],['🕶️','Shades'],['🏖️','South Beach'],['🌅','Ocean Sunset']]},
 {id:'nola',city:'New Orleans',c:[['🎺','Jazz Horn'],['⚜️','Fleur-de-lis'],['🎭','Mardi Gras'],['🦞','Crawfish Boil'],['🍩','Beignets'],['🍲','Gumbo'],['🚋','Streetcar'],['🐊','Bayou Gator'],['🎷','Sax Solo']]},
 {id:'atx',city:'Austin',c:[['🐂','Longhorn'],['⭐','Lone Star'],['🌵','Cactus'],['🍖','Brisket'],['🤘','Live Music'],['🦇','Bat Bridge'],['🌮','Breakfast Taco'],['🚲','Lake Ride'],['🌶️','Hot Sauce']]},
 {id:'nyc',city:'New York',c:[['🗽','Lady Liberty'],['🚕','Yellow Cab'],['🍎','Big Apple'],['🍕','Dollar Slice'],['🥯','Bagel'],['🌭','Street Dog'],['🏙️','Skyline'],['🎭','Broadway'],['🚇','Subway']]}];
const PRIZE=1000,PRIZE_XP=150,DUP=25,FULL=40,MIN_ORDERS=5,TWO_AT=25,TOTAL=PC.length*9;
const st=()=>{S.pc=S.pc||{got:{},cl:[],dup:0};return S.pc;};
const key=(p,i)=>p.id+':'+i;
const have=p=>p.c.filter((_,i)=>st().got[key(p,i)]).length;
const count=()=>PC.reduce((n,p)=>n+have(p),0);
const ready=()=>PC.some(p=>have(p)>=9&&!st().cl.includes(p.id));
const visited=p=>p.id===(S.city||'nash')||(S.trip&&S.trip[p.id])||(S.done&&S.done[p.id]);
function pickPage(){const cur=PC.find(p=>p.id===(S.city||'nash'))||PC[0];if(have(cur)<9)return cur;return PC.find(p=>visited(p)&&have(p)<9)||null;}
function drop1(){const o=st(),p=pickPage();if(!p){S.coins+=FULL;return {full:1,coins:FULL};}
 const idx=p.c.map((_,i)=>i),miss=idx.filter(i=>!o.got[key(p,i)]),pool=o.dup>=2?miss:idx,i=pool[Math.floor(Math.random()*pool.length)],k=key(p,i),isNew=!o.got[k];
 o.got[k]=(o.got[k]||0)+1;if(isNew)o.dup=0;else{o.dup++;S.coins+=DUP;}return {p,i,isNew,coins:isNew?0:DUP};}
// Called from the end-of-shift screen. Returns HTML pills for the reward area.
window.dsPostcard=r=>{try{if(!r||['vs','duo'].includes(r.mode)||(r.cleared||0)<MIN_ORDERS)return '';
 const n=(r.cleared||0)>=TWO_AT?2:1,got=[];for(let k=0;k<n;k++)got.push(drop1());save();
 return got.map(g=>g.full?`<span class="pill">📮 Every postcard collected · +$${g.coins}</span>`:`<span class="pill pcPill${g.isNew?' nw':''}">${g.p.c[g.i][0]} ${g.isNew?'NEW POSTCARD: '+g.p.c[g.i][1]+'!':g.p.c[g.i][1]+' again · +$'+g.coins} <small>📮 ${g.p.city} ${have(g.p)}/9${have(g.p)>=9&&!st().cl.includes(g.p.id)?' · claim it!':''}</small></span>`).join('');}catch(e){return '';}};
let tab=-1;
function open(){let o=document.getElementById('pcOv');if(!o){o=document.createElement('div');o.id='pcOv';o.className='ov scroll';o.style.zIndex=31;document.body.appendChild(o);}
 const s=st();if(tab<0){const r=PC.findIndex(p=>have(p)>=9&&!s.cl.includes(p.id));tab=r>=0?r:Math.max(0,PC.findIndex(p=>p.id===(S.city||'nash')));}
 const p=PC[tab],h=have(p),full=h>=9,cl=s.cl.includes(p.id);
 o.innerHTML=`<div class="pcBox"><div class="pcTitle">📮 ROAD TRIP POSTCARDS</div><div class="pcSub">Finish a shift with ${MIN_ORDERS}+ orders to get a postcard from the city you're in. ${TWO_AT}+ orders = 2 postcards. Repeats pay $${DUP}.</div>
 <div class="pcTabs">${PC.map((q,i)=>`<button class="pcTab${i===tab?' on':''}" data-t="${i}">${visited(q)?q.c[0][0]:'🔒'}${have(q)>=9?'<i>✓</i>':''}</button>`).join('')}</div>
 <div class="pcHead"><b>${p.city.toUpperCase()}</b><span>${h}/9</span></div>
 <div class="pcGrid">${p.c.map((c,i)=>{const n=s.got[key(p,i)]||0;return `<div class="pcCard${n?' got':''}"><span>${n?c[0]:'❔'}</span><small>${n?c[1]:visited(p)?'???':'Drive here'}</small>${n>1?`<i>×${n}</i>`:''}</div>`;}).join('')}</div>
 ${full&&!cl?`<button id="pcClaim" class="wide">🎁 CLAIM PRIZE · $${PRIZE}</button>`:`<div class="pcNote">${cl?'✓ City prize claimed':`Complete ${p.city}: +$${PRIZE} + ${PRIZE_XP} XP`}</div>`}
 <div class="pcNote">All postcards ${count()}/${TOTAL}</div><button id="pcX" class="ghost wide">CLOSE</button></div>`;
 o.classList.remove('hidden');
 o.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tab=+b.dataset.t;open();});
 o.querySelector('#pcX').onclick=()=>{o.classList.add('hidden');upd();};
 const c=o.querySelector('#pcClaim');if(c)c.onclick=()=>{if(have(p)<9||s.cl.includes(p.id))return;s.cl.push(p.id);S.coins+=PRIZE;S.xp=(S.xp||0)+PRIZE_XP;save();try{buzz&&buzz([30,40,30,40,90]);}catch(e){}if(window.renderMenu)renderMenu();open();};}
window.dsOpenPostcards=()=>{tab=-1;open();};
function upd(){const b=document.getElementById('pcBtn');if(!b)return;b.innerHTML=ready()?'📮 POSTCARDS · PRIZE READY! 🎁':`📮 POSTCARDS · ${count()}/${TOTAL}`;b.classList.toggle('pcHot',ready());}
function mount(){if(document.getElementById('pcBtn'))return upd();const m=document.getElementById('mapBtn');if(!m)return;const b=document.createElement('button');b.id='pcBtn';
 b.style.cssText='width:100%;max-width:340px;margin:10px 0 0;background:#f08a24;box-shadow:0 6px 0 #a85a12';b.onclick=window.dsOpenPostcards;m.after(b);upd();}
const css=document.createElement('style');css.textContent=`.pcBox{width:100%;max-width:360px;display:flex;flex-direction:column;align-items:center;gap:8px}.pcTitle{font-weight:900;font-size:24px;color:#ffd23f;text-align:center}.pcSub,.pcNote{font-size:13px;opacity:.85;text-align:center}
.pcTabs{display:flex;gap:6px}.pcTab{position:relative;width:52px;height:52px;margin:0;padding:0;border-radius:14px;font-size:26px;background:rgba(255,255,255,.12);box-shadow:none}.pcTab.on{background:#f08a24;box-shadow:0 4px 0 #a85a12}.pcTab i{position:absolute;top:-6px;right:-6px;background:#2bb673;color:#fff;border-radius:99px;font-size:11px;font-style:normal;padding:1px 5px}
.pcHead{display:flex;justify-content:space-between;width:100%;font-size:18px}.pcGrid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:100%}.pcCard{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 4px;border-radius:14px;background:rgba(0,0,0,.28);border:2px dashed rgba(255,255,255,.2)}
.pcCard span{font-size:32px;opacity:.45}.pcCard small{font-size:11px;opacity:.75}.pcCard.got{background:linear-gradient(180deg,#fff6e0,#ffd99a);color:#4a2a10;border:2px solid #ffd23f}.pcCard.got span{opacity:1}.pcCard.got small{opacity:1;font-weight:800}.pcCard i{position:absolute;top:3px;right:6px;font-size:11px;font-style:normal;opacity:.7}
.pcPill.nw{background:#ffd23f;color:#3a2410}.pcPill small{opacity:.8}#pcBtn.pcHot{animation:pcWig 1.4s ease-in-out infinite}@keyframes pcWig{0%,100%{transform:rotate(0)}10%{transform:rotate(-2deg)}20%{transform:rotate(2deg)}30%{transform:rotate(0)}}`;document.head.appendChild(css);
setInterval(mount,700);mount();
})();
