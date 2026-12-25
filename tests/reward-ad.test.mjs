// node --test 'tests/*.test.mjs' : the rewarded ad must pay out through the real iPhone bridge, where addListener returns a plain handle.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const src=fs.readFileSync(new URL('../native.js',import.meta.url),'utf8');
function phone({promise=false,watch=true,fill=true,present=true}={}){const L={},req=[];const fire=e=>(L[e]||[]).slice().forEach(f=>f({}));
 const AdMob={initialize:async()=>{},prepareRewardVideoAd:async o=>{req.push(o);if(!fill)throw new Error('Loading failed');},
  addListener:(e,cb)=>{(L[e]=L[e]||[]).push(cb);const h={remove:async()=>{L[e]=L[e].filter(x=>x!==cb);}};return promise?Promise.resolve(h):h;},
  showRewardVideoAd:()=>new Promise(res=>{if(!present)return setTimeout(()=>fire('onRewardedVideoAdFailedToShow'),2);if(watch)setTimeout(()=>{fire('onRewardedVideoAdReward');res({});},5);setTimeout(()=>fire('onRewardedVideoAdDismissed'),20);})};
 const any=new Proxy({},{get:()=>async()=>({products:[],notifications:[],display:'denied'})});
 const w={Capacitor:{isNativePlatform:()=>true,Plugins:{AdMob,GameCenter:any,LocalNotifications:any,PettyStore:any}},S:{},save(){},document:{addEventListener(){}},clearTimeout,setTimeout:(f,t)=>{const h=setTimeout(f,t);if(t>1000)h.unref();return h;}};
 w.window=w;vm.createContext(w);vm.runInContext(src,w);return{w,req,open:()=>Object.values(L).flat().length};}
for(const promise of[false,true])test('watched ad pays, promise handles: '+promise,async()=>{const p=phone({promise}),t=Date.now();assert.equal(await p.w.dsRewardAd(),true);assert.ok(Date.now()-t>=15,'waits for the close');assert.equal(p.open(),0);assert.equal(p.req[0].isTesting,true);});
test('closing early pays nothing',async()=>assert.equal(await phone({watch:false}).w.dsRewardAd(),false));
test('no ad pays nothing',async()=>assert.equal(await phone({fill:false}).w.dsRewardAd(),false));
test('ad that cannot open pays nothing',async()=>assert.equal(await phone({present:false}).w.dsRewardAd(),false));
test('can be watched again',async()=>{const p=phone();await p.w.dsRewardAd();assert.equal(await p.w.dsRewardAd(),true);assert.equal(p.open(),0);});
