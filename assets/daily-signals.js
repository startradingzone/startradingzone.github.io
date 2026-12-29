/* Daily stats for signal methods that did not have them:
   ICT/SMC Signals (Gold 15m), Star Method Gold (15m), Star Method BTC (15m).
   Star Signal 6 methods already have this in methods.js — untouched.
   Same rules as each page, replayed on closed 15m candles:
   one trade at a time, SL checked before TP (conservative),
   ICT entry only when price retraces into the FVG zone. */
(function(){
"use strict";
var DEFS={
 'ict-smc-signals':{name:'ICT/SMC Signals',sym:'PAXGUSDT',chart:'Gold (XAUUSD)',tf:'15m (15 minute)'},
 'star-method-gold':{name:'Star Method — Gold',sym:'PAXGUSDT',chart:'Gold (XAUUSD)',tf:'15m (15 minute)'},
 'star-method-btc':{name:'Star Method — BTC',sym:'BTCUSDT',chart:'BTC',tf:'15m (15 minute)'}
};
function pktDay(t){return new Date(t).toLocaleDateString('en-CA',{timeZone:'Asia/Karachi'});}
function ema(v,n){var k=2/(n+1),o=[],e=v[0];for(var i=0;i<v.length;i++){e=i===0?v[0]:v[i]*k+e*(1-k);o.push(i<n-1?null:e);}return o;}
function atrS(c,n){var o=[],trs=[];for(var i=0;i<c.length;i++){var tr=i===0?c[i].h-c[i].l:Math.max(c[i].h-c[i].l,Math.abs(c[i].h-c[i-1].c),Math.abs(c[i].l-c[i-1].c));trs.push(tr);if(i>=n-1){var s=0;for(var j=i-n+1;j<=i;j++)s+=trs[j];o.push(s/n);}else o.push(null);}return o;}
function rsiS(c,n){var o=new Array(c.length).fill(null),g=[],l=[];for(var i=1;i<c.length;i++){var d=c[i].c-c[i-1].c;g.push(Math.max(d,0));l.push(Math.max(-d,0));if(i>=n){var ag=0,al=0;for(var j=i-n;j<i;j++){ag+=g[j];al+=l[j];}ag/=n;al/=n;o[i]=al===0?100:100-100/(1+ag/al);}}return o;}
function prep(c){var cl=c.map(function(x){return x.c;});return{ef:ema(cl,50),es:ema(cl,200),atr:atrS(c,14),rsi:rsiS(c,14)};}
function vwap48(c,i){if(i<47)return null;var sv=0,sp=0;for(var j=i-47;j<=i;j++){var tp=(c[j].h+c[j].l+c[j].c)/3;sp+=tp*c[j].v;sv+=c[j].v;}return sv?sp/sv:c[i].c;}

/* --- signal at closed candle i: {dir,entry,sl,tp,retrace} or null --- */
function sigGold(c,P,i){
 if(i<220||P.ef[i]==null||P.es[i]==null||P.atr[i]==null)return null;
 var up=P.ef[i]>P.es[i],dir=up?1:-1,hr=new Date(c[i].t).getUTCHours();
 if(!(hr>=7&&hr<=16))return null;
 var prior=c.slice(i-40,i);
 var rngHi=Math.max.apply(null,prior.map(function(x){return x.h;}));
 var rngLo=Math.min.apply(null,prior.map(function(x){return x.l;}));
 var volAvg=0;for(var j=i-20;j<i;j++)volAvg+=c[j].v;volAvg/=20;
 if(!(c[i].v>volAvg))return null;
 if(!(up?c[i].c>rngHi:c[i].c<rngLo))return null;
 var dist=1.2*P.atr[i],entry=c[i].c;
 return{dir:dir,entry:entry,sl:dir>0?entry-dist:entry+dist,tp:dir>0?entry+2*dist:entry-2*dist};
}
function sigBTC(c,P,i){
 if(i<220||P.ef[i]==null||P.es[i]==null||P.atr[i]==null)return null;
 var up=P.ef[i]>P.es[i],dir=up?1:-1,vw=vwap48(c,i),rsi=P.rsi[i];
 var near=vw!=null&&Math.abs(c[i].c-vw)<0.5*P.atr[i];
 var rejection=up?(c[i].l<vw&&c[i].c>c[i].o):(c[i].h>vw&&c[i].c<c[i].o);
 var rsiOk=rsi!=null&&(up?(rsi>40&&rsi<65):(rsi>35&&rsi<60));
 if(!(near&&rejection&&rsiOk))return null;
 var dist=1.2*P.atr[i],entry=c[i].c;
 return{dir:dir,entry:entry,sl:dir>0?entry-dist:entry+dist,tp:dir>0?entry+1.5*dist:entry-1.5*dist};
}
function swings(c,end){var H=[],L=[];for(var i=2;i<end-2;i++){
 if(c[i].h>c[i-1].h&&c[i].h>c[i-2].h&&c[i].h>=c[i+1].h&&c[i].h>=c[i+2].h)H.push({i:i,p:c[i].h});
 if(c[i].l<c[i-1].l&&c[i].l<c[i-2].l&&c[i].l<=c[i+1].l&&c[i].l<=c[i+2].l)L.push({i:i,p:c[i].l});}
 return{H:H,L:L};}
function atrAt(c,end,n){var s=0,k=0;for(var i=Math.max(1,end-n);i<end;i++){var tr=Math.max(c[i].h-c[i].l,Math.abs(c[i].h-c[i-1].c),Math.abs(c[i].l-c[i-1].c));s+=tr;k++;}return k?s/k:0;}
function sigICT(c,P,idx){
 var end=idx+1; /* closed candles up to idx */
 if(end<60)return null;
 var price=c[idx].c,sw=swings(c,end),A=atrAt(c,end,14);
 var win=c.slice(Math.max(0,end-60),end);
 var rHi=Math.max.apply(null,win.map(function(x){return x.h;}));
 var rLo=Math.min.apply(null,win.map(function(x){return x.l;}));
 var eq=(rHi+rLo)/2,zone=price<eq?"DISCOUNT":(price>eq?"PREMIUM":"EQUILIBRIUM");
 function side(dir){
  var pool=dir>0?sw.L:sw.H,sweep=null;
  for(var s=pool.length-1;s>=0&&!sweep;s--){var lv=pool[s];
   for(var i=Math.max(lv.i+1,end-16);i<end;i++){
    var hit=dir>0?(c[i].l<lv.p&&c[i].c>lv.p):(c[i].h>lv.p&&c[i].c<lv.p);
    if(hit){sweep={i:i,t:c[i].t,level:lv.p,extreme:dir>0?c[i].l:c[i].h};break;}}}
  var mss=null,fvg=null;
  if(sweep){
   for(var j=sweep.i+1;j<end;j++){
    var seg=c.slice(sweep.i,j);if(!seg.length)continue;
    var ref=dir>0?Math.max.apply(null,seg.map(function(x){return x.h;})):Math.min.apply(null,seg.map(function(x){return x.l;}));
    if(dir>0?c[j].c>ref:c[j].c<ref){mss={i:j,level:ref};break;}}
   for(var k=Math.max(2,sweep.i);k<end;k++){
    if(dir>0&&c[k].l>c[k-2].h)fvg={i:k,lo:c[k-2].h,hi:c[k].l};
    if(dir<0&&c[k].h<c[k-2].l)fvg={i:k,lo:c[k].h,hi:c[k-2].l};}
   if(fvg){for(var m=fvg.i+1;m<end;m++){
     if(dir>0&&c[m].c<fvg.lo)fvg=null;
     if(dir<0&&c[m].c>fvg.hi)fvg=null;if(!fvg)break;}}}
  var zoneOk=dir>0?zone==="DISCOUNT":zone==="PREMIUM";
  var score=(sweep?1:0)+(mss?1:0)+(fvg?1:0)+(zoneOk?1:0);
  var out={dir:dir,sweep:sweep,mss:mss,fvg:fvg,zoneOk:zoneOk,score:score};
  if(sweep&&fvg){var entry=(fvg.lo+fvg.hi)/2,buf=A*0.15;
   out.entry=entry;out.entryLo=fvg.lo;out.entryHi=fvg.hi;
   out.sl=dir>0?sweep.extreme-buf:sweep.extreme+buf;
   var risk=Math.abs(entry-out.sl);
   out.tp=dir>0?entry+2*risk:entry-2*risk;out.risk=risk;}
  return out;}
 var buy=side(1),sell=side(-1);
 var best=buy.score>=sell.score?buy:sell;
 if(!(best.sweep&&best.mss&&best.fvg&&best.zoneOk))return null;
 return{dir:best.dir,entry:best.entry,entryLo:best.entryLo,entryHi:best.entryHi,sl:best.sl,tp:best.tp,retrace:true,sweepT:best.sweep.t};
}
var SIG={'ict-smc-signals':sigICT,'star-method-gold':sigGold,'star-method-btc':sigBTC};

function simulate(id,candles){
 var c=candles.slice(0,-1); /* closed only; last is live candle */
 var P=prep(c),out=[],until=-1,seen={};
 for(var i=60;i<c.length;i++){
  if(i<=until)continue;
  var s=SIG[id](c,P,i);if(!s)continue;
  var key=id+'|'+s.dir+'|'+(s.sweepT||c[i].t)+'|'+Math.round(s.entry*100);
  if(seen[key])continue;seen[key]=1;
  var risk=Math.abs(s.entry-s.sl);if(!risk)continue;
  var entryIdx=-1,entry=s.entry;
  if(s.retrace){
   /* entry sirf jab price FVG zone mein wapas aaye (16 candles ke andar);
      TP pehle hit ho jaye to trade miss — count nahi hoga */
   for(var j=i+1;j<Math.min(c.length,i+17);j++){
    if(s.dir>0?c[j].h>=s.tp:c[j].l<=s.tp){entryIdx=-2;until=j;break;}
    if(c[j].l<=s.entryHi&&c[j].h>=s.entryLo){entryIdx=j;break;}
   }
   if(entryIdx===-1){until=Math.min(c.length-1,i+16);continue;}
   if(entryIdx===-2)continue;
  }else{
   if(i+1>=c.length)continue;
   entryIdx=i+1;entry=c[i+1].o;
   /* SL/TP distance signal wali, entry next open par shift */
   var shift=entry-s.entry;s={dir:s.dir,entry:entry,sl:s.sl+shift,tp:s.tp+shift};
  }
  var res=null,exit=Math.min(c.length-1,entryIdx+96);
  for(var k=entryIdx;k<Math.min(c.length,entryIdx+97);k++){
   if(s.dir===1){if(c[k].l<=s.sl){res=-1;exit=k;break;}if(c[k].h>=s.tp){res=(s.tp-entry)/risk;exit=k;break;}}
   else{if(c[k].h>=s.sl){res=-1;exit=k;break;}if(c[k].l<=s.tp){res=(entry-s.tp)/risk;exit=k;break;}}
  }
  var open=res===null;
  if(open){var last=candles[candles.length-1];res=s.dir*(last.c-entry)/risk;exit=c.length-1;}
  out.push({entryTime:c[entryIdx].t,dir:s.dir,entry:entry,sl:s.sl,tp:s.tp,r:res,open:open,exitTime:c[exit].t});
  until=open?c.length:exit;
 }
 return out;
}
function todayStats(id,candles){
 var today=pktDay(Date.now());
 var t=simulate(id,candles).filter(function(x){return pktDay(x.entryTime)===today;});
 var profit=t.filter(function(x){return !x.open&&x.r>0;}).length;
 var loss=t.filter(function(x){return !x.open&&x.r<=0;}).length;
 var open=t.filter(function(x){return x.open;}).length;
 var net=t.reduce(function(a,x){return a+x.r;},0);
 return{total:t.length,profit:profit,loss:loss,open:open,net:net,list:t};
}
var cache={};
function fetchK(sym){
 if(cache[sym])return cache[sym];
 cache[sym]=fetch('https://data-api.binance.vision/api/v3/klines?symbol='+sym+'&interval=15m&limit=500')
  .then(function(r){if(!r.ok)throw new Error(r.status);return r.json();})
  .then(function(rows){return rows.map(function(x){return{t:x[0],o:+x[1],h:+x[2],l:+x[3],c:+x[4],v:+x[5]};});});
 return cache[sym];
}
function fmt(n){return n>=1000?n.toLocaleString('en-US',{maximumFractionDigits:2}):n.toFixed(2);}
var savedSig={};
function saveDaily(id,s){
 var d=DEFS[id],today=pktDay(Date.now()),closed=s.profit+s.loss;
 var payload={date:today,methodId:id,methodName:d.name,symbol:d.sym,chart:d.chart,timeframe:d.tf,
  total:s.total,profit:s.profit,loss:s.loss,open:s.open,netR:Math.round(s.net*100)/100,
  success:closed?Math.round(s.profit/closed*100):0,
  trades:s.list.map(function(t){return{
   time:new Date(t.entryTime).toLocaleTimeString('en-GB',{timeZone:'Asia/Karachi',hour:'2-digit',minute:'2-digit'}),
   direction:t.dir===1?'BUY':'SELL',chart:d.chart,symbol:d.sym,timeframe:d.tf,entry:t.entry,sl:t.sl,tp:t.tp,
   r:Math.round(t.r*100)/100,open:!!t.open};})};
 var sig=JSON.stringify(payload);
 if(savedSig[id]===sig)return;savedSig[id]=sig;
 import('/assets/auth.js?v=20261229sig2').then(function(m){
   if(m.saveDailyResult)return m.saveDailyResult(payload);
 }).catch(function(){delete savedSig[id];});
}
function statText(s){
 var closed=s.profit+s.loss;
 return 'Aaj: '+s.total+' trades • ✅'+s.profit+' profit • ❌'+s.loss+' loss'+
  (closed?' • Success '+Math.round(s.profit/closed*100)+'%':'')+
  (s.open?' • ⏳'+s.open+' open':'')+' • Net '+(s.net>=0?'+':'')+s.net.toFixed(2)+'R';
}
function renderPage(id,s){
 document.querySelectorAll('[data-daily-page="'+id+'"]').forEach(function(box){
  var closed=s.profit+s.loss;
  var date=new Date().toLocaleDateString('en-GB',{timeZone:'Asia/Karachi',weekday:'long',day:'numeric',month:'long',year:'numeric'});
  var rows=s.list.length?s.list.map(function(t){
   var time=new Date(t.entryTime).toLocaleTimeString('en-GB',{timeZone:'Asia/Karachi',hour:'2-digit',minute:'2-digit'});
   return '<div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;padding:9px 12px;border:1px solid rgba(3,105,161,.18);border-radius:12px;margin-top:8px;background:rgba(240,249,255,.55)">'+
    '<span>'+time+' PKT</span><b style="color:'+(t.dir===1?'#16c784':'#ea3943')+'">'+(t.dir===1?'BUY':'SELL')+'</b>'+
    '<span>Entry '+fmt(t.entry)+'</span><span>SL '+fmt(t.sl)+'</span><span>TP '+fmt(t.tp)+'</span>'+
    '<b style="color:'+(t.r>=0?'#16c784':'#ea3943')+'">'+(t.open?'⏳ Open ':'')+(t.r>=0?'+':'')+t.r.toFixed(2)+'R</b></div>';
  }).join(''):'<p style="color:#5b6b80">Aaj abhi tak is method ka koi trade nahi mila.</p>';
  box.innerHTML='<h2 style="margin:0 0 4px">📅 Aaj — '+date+' (PKT)</h2>'+
   '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(105px,1fr));gap:10px;margin-top:12px;text-align:center">'+
   [['Aaj Trades',s.total],['✅ Profit',s.profit],['❌ Loss',s.loss],['⏳ Open',s.open],
    ['Aaj Net R',(s.net>=0?'+':'')+s.net.toFixed(2)+'R'],
    ['Success Ratio',closed?Math.round(s.profit/closed*100)+'%':'–']]
    .map(function(a){return '<div style="border:1px solid rgba(3,105,161,.18);border-radius:14px;padding:12px 6px;background:#fff"><b style="display:block;font-size:1.25rem">'+a[1]+'</b><span style="color:#5b6b80;font-size:.82rem;font-weight:700">'+a[0]+'</span></div>';}).join('')+
   '</div>'+rows+
   '<p style="color:#5b6b80;font-size:.88rem;margin:12px 0 0">Ye hisaab roz <a href="/admin/#daily-results">👑 Master Admin — Daily Results</a> mein date wise save hota hai (sirf master login se khulta hai).</p>';
 });
}
function update(){
 ['PAXGUSDT','BTCUSDT'].forEach(function(sym){
  fetchK(sym).then(function(K){
   Object.keys(DEFS).forEach(function(id){
    if(DEFS[id].sym!==sym)return;
    var s=todayStats(id,K);saveDaily(id,s);renderPage(id,s);
    document.querySelectorAll('[data-daily-stat="'+id+'"]').forEach(function(el){el.textContent=statText(s);});
   });
  }).catch(function(){});
 });
}
window.StarDailySignals={DEFS:DEFS,simulate:simulate,todayStats:todayStats,update:update};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',update);else update();
setInterval(function(){cache={};update();},60000);
})();
