#!/usr/bin/env bash
# Builds the game-portal version (CrazyGames, Newgrounds, etc.) into portal/out and zips it.
# Web build already has no real-money purchases; this adds CrazyGames SDK rewarded ads
# and drops the fake countdown "ad" fallback.
set -euo pipefail
cd "$(dirname "$0")/.."
npm run build >/dev/null
rm -rf portal/out && mkdir -p portal/out
cp www/index.html www/*.js portal/out/
cp -R assets portal/out/assets 2>/dev/null || true
python3 - portal/out <<'PY'
import sys, os
d = sys.argv[1]
p = os.path.join(d, "index.html")
s = open(p, encoding="utf-8").read()
head = ('<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>'
 '<script>window.__DS_PORTAL=true;(function(){var ready=null;'
 'function sdk(){return window.CrazyGames&&window.CrazyGames.SDK;}'
 'function init(){if(!ready){ready=sdk()?sdk().init().catch(function(){}):Promise.resolve();}return ready;}init();'
 'window.dsRewardAd=function(){return init().then(function(){return new Promise(function(res){var S=sdk();if(!S||!S.ad){res(false);return;}var done=false;function fin(v){if(!done){done=true;res(v);}}'
 'try{window.dsMusicOff&&window.dsMusicOff();S.ad.requestAd("rewarded",{adStarted:function(){},adFinished:function(){fin(true);},adError:function(){fin(false);}});}catch(e){fin(false);}'
 'setTimeout(function(){fin(false);},120000);});});};'
 '})();</script>')
s = s.replace("<head>", "<head>" + head, 1)
s = s.replace('<link rel="manifest"', '<link data-x="manifest"')
open(p, "w", encoding="utf-8").write(s)
# Share links: use the portal's invite link instead of the iframe's own URL.
q = os.path.join(d, "shift.js")
t = open(q, encoding="utf-8").read()
old = "try{if(navigator.share)"
assert t.count(old) == 1, "share hook not found"
t = t.replace(old, "try{const _S=window.CrazyGames&&CrazyGames.SDK;if(_S&&_S.game&&_S.game.inviteLink){const _p=r.mode==='ch'?{ch:r.seed,s:r.score,by:n}:{beat:r.score,by:n};try{u=_S.game.inviteLink(_p);}catch(_e){}}}catch(_e){}\n try{if(navigator.share)", 1)
t = t.replace("async function shareScore(r){const n=S.lbName", "async function shareScore(r){let n=S.lbName", 1)
open(q, "w", encoding="utf-8").write(t)
PY
(cd portal/out && rm -f ../../dont-spill-portal.zip && zip -qr ../../dont-spill-portal.zip .)
echo "portal ready: $(du -sh portal/out | cut -f1), zip: $(du -h dont-spill-portal.zip | cut -f1)"
