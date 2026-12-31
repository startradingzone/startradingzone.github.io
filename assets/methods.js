/* Star Methods engine — exact backtest rules, live Binance 4h */
(function(){
"use strict";
var METHODS={
 'gold-momentum':{name:'Gold Momentum',icon:'🥇',sym:'PAXGUSDT',tp:1.0,href:'/star-method/gold-momentum/'},
 'gold-donchian':{name:'Gold Donchian',icon:'📦',sym:'PAXGUSDT',tp:1.0,href:'/star-method/gold-donchian/'},
 'gold-nykz':{name:'Gold NY Killzone',icon:'🗽',sym:'PAXGUSDT',tp:1.0,href:'/star-method/gold-nykz/'},
 'gold-fvg':{name:'Gold FVG + Volume',icon:'🧲',sym:'PAXGUSDT',tp:1.25,href:'/star-method/gold-fvg/'},
 'gold-widerange':{name:'Gold Wide Range',icon:'🌊',sym:'PAXGUSDT',tp:1.0,href:'/star-method/gold-widerange/'},
 'btc-ema-cross':{name:'BTC EMA Cross',icon:'₿',sym:'BTCUSDT',tp:1.0,href:'/star-method/btc-ema-cross/'}
};
function ema(v,n){var k=2/(n+1),o=[],e=v[0];for(var i=0;i<v.length;i++){e=i===0?v[0]:v[i]*k+e*(1-k);o.push(i<n-1?NaN:e);}return o;}
function sma(v,n){var o=[],s=0;for(var i=0;i<v.length;i++){s+=v[i];if(i>=n)s-=v[i-n];o.push(i<n-1?NaN:s/n);}return o;}
function ctx(K){
 var c=K.map(function(x){return x.c}),h=K.map(function(x){return x.h}),l=K.map(function(x){return x.l}),v=K.map(function(x){return x.v});
 var tr=K.map(function(x,i){return i===0?x.h-x.l:Math.max(x.h-x.l,Math.abs(x.h-K[i-1].c),Math.abs(x.l-K[i-1].c));});
 return {e20:ema(c,20),e50:ema(c,50),e200:ema(c,200),atr:sma(tr,14),volavg:sma(v,20)};
}
function pktHour(t){return new Date(t).toLocaleString('en-GB',{timeZone:'Asia/Karachi',hour:'2-digit',hour12:false})*1;}
function pktDay(t){return new Date(t).toLocaleDateString('en-CA',{timeZone:'Asia/Karachi'});}
/* signal at closed candle i -> +1/-1/0, checklist */
function signal(id,K,X,i){
 var k=K[i],p=K[i-1],p2=K[i-2];if(!p||!p2)return{dir:0,checks:[]};
 var bull=k.c>k.o,bear=k.c<k.o,body=Math.abs(k.c-k.o),rng=Math.max(k.h-k.l,1e-12);
 var trend=X.e50[i]>X.e200[i]?1:(X.e50[i]<X.e200[i]?-1:0);
 var strongB=bull&&body>0.7*rng&&k.c>p.h&&k.v>X.volavg[i];
 var strongS=bear&&body>0.7*rng&&k.c<p.l&&k.v>X.volavg[i];
 var checks=[],dir=0;
 function ck(label,ok){checks.push({label:label,ok:!!ok});}
 if(id==='gold-momentum'||id==='gold-nykz'||id==='gold-widerange'){
   ck('Bari momentum candle (body >70%, close pichle high/low ke paar)',strongB||strongS);
   ck('Volume 20-average se zyada',k.v>X.volavg[i]);
   ck('EMA50/200 trend signal ki side', (strongB&&trend===1)||(strongS&&trend===-1));
   if(id==='gold-nykz'){var hr=pktHour(k.t);ck('NY window 17–21 PKT (ab '+hr+':00 candle)',hr>=17&&hr<21);
     dir=(hr>=17&&hr<21)?(strongB&&trend===1?1:(strongS&&trend===-1?-1:0)):0;}
   else if(id==='gold-widerange'){ck('Range 1.5×ATR se bari',rng>1.5*X.atr[i]);
     dir=(rng>1.5*X.atr[i])?(strongB&&trend===1?1:(strongS&&trend===-1?-1:0)):0;}
   else dir=strongB&&trend===1?1:(strongS&&trend===-1?-1:0);
 }else if(id==='gold-donchian'){
   var dh=-Infinity,dl=Infinity;for(var j=i-20;j<i;j++){dh=Math.max(dh,K[j].h);dl=Math.min(dl,K[j].l);}
   var brB=k.c>dh,brS=k.c<dl;
   ck('20-candle channel close break',brB||brS);
   ck('Volume 1.2× average se zyada',k.v>1.2*X.volavg[i]);
   ck('EMA50/200 trend break ki side',(brB&&trend===1)||(brS&&trend===-1));
   dir=(brB&&trend===1&&k.v>1.2*X.volavg[i])?1:((brS&&trend===-1&&k.v>1.2*X.volavg[i])?-1:0);
   return{dir:dir,checks:checks,channel:{dh:dh,dl:dl}};
 }else if(id==='gold-fvg'){
   var fB=k.l>p2.h&&bull,fS=k.h<p2.l&&bear;
   ck('FVG bana (gap)',fB||fS);
   ck('Volume 20-average se zyada',k.v>X.volavg[i]);
   ck('EMA50/200 trend FVG ki side',(fB&&trend===1)||(fS&&trend===-1));
   dir=(fB&&trend===1&&k.v>X.volavg[i])?1:((fS&&trend===-1&&k.v>X.volavg[i])?-1:0);
   return{dir:dir,checks:checks,fvg:fB?{lo:p2.h,hi:k.l}:fS?{lo:k.h,hi:p2.l}:null};
 }else if(id==='btc-ema-cross'){
   var up=X.e20[i]>X.e50[i]&&X.e20[i-1]<=X.e50[i-1];
   var dn=X.e20[i]<X.e50[i]&&X.e20[i-1]>=X.e50[i-1];
   ck('EMA20/50 cross hua',up||dn);
   ck('Price EMA200 ki trend side par',(up&&k.c>X.e200[i])||(dn&&k.c<X.e200[i]));
   dir=(up&&k.c>X.e200[i])?1:((dn&&k.c<X.e200[i])?-1:0);
 }
 return{dir:dir,checks:checks};
}
/* simulate trades: entry next open, SL1.5ATR, TP tpR, max30, SL-first, one at a time */
function trades(id,K){
 var X=ctx(K),tp=METHODS[id].tp,out=[],until=-1;
 for(var i=210;i<K.length-1;i++){
   if(i<=until)continue;
   var s=signal(id,K,X,i);if(!s.dir)continue;
   var entry=K[i+1].o,dist=1.5*X.atr[i];if(!dist||isNaN(dist))continue;
   var sl=entry-s.dir*dist,tpp=entry+s.dir*tp*dist,res=null,exit=Math.min(K.length-1,i+30);
   for(var j=i+1;j<Math.min(K.length,i+31);j++){
     if(s.dir===1){if(K[j].l<=sl){res=-1;exit=j;break;}if(K[j].h>=tpp){res=tp;exit=j;break;}}
     else{if(K[j].h>=sl){res=-1;exit=j;break;}if(K[j].l<=tpp){res=tp;exit=j;break;}}
   }
   var open=res===null;
   if(open){var last=K[K.length-1];res=s.dir*(last.c-entry)/dist;exit=K.length-1;}
   out.push({signalTime:K[i].t,entryTime:K[i+1].t,dir:s.dir,entry:entry,sl:sl,tp:tpp,r:res,open:open,exitTime:K[exit].t});
   until=open?K.length:exit;
 }
 return{trades:out,X:X};
}
function todayStats(id,K){
 var today=pktDay(Date.now()),all=trades(id,K).trades;
 var t=all.filter(function(x){return pktDay(x.entryTime)===today;});
 var profit=t.filter(function(x){return !x.open&&x.r>0;}).length;
 var loss=t.filter(function(x){return !x.open&&x.r<=0;}).length;
 var open=t.filter(function(x){return x.open;}).length;
 var net=t.reduce(function(a,x){return a+x.r;},0);
 return{total:t.length,profit:profit,loss:loss,open:open,net:net,list:t};
}
var cache={};
function fetchK(sym){
 if(cache[sym])return cache[sym];
 cache[sym]=fetch('https://data-api.binance.vision/api/v3/klines?symbol='+sym+'&interval=4h&limit=500')
  .then(function(r){if(!r.ok)throw new Error(r.status);return r.json();})
  .then(function(rows){return rows.map(function(x){return{t:x[0],o:+x[1],h:+x[2],l:+x[3],c:+x[4],v:+x[5]};});});
 return cache[sym];
}
function fmt(n){return n>=1000?n.toLocaleString('en-US',{maximumFractionDigits:2}):n.toFixed(2);}

/* ---- daily results save (Firestore dailyResults, master admin) ---- */
var savedSig={},lastSave=0;
function saveDaily(id,s){
 var today=pktDay(Date.now());
 var closed=s.profit+s.loss;
 var payload={date:today,methodId:id,methodName:METHODS[id].name,symbol:METHODS[id].sym,
  chart:METHODS[id].sym==='PAXGUSDT'?'Gold (XAUUSD)':'BTC',timeframe:'4h (240 minute)',total:s.total,profit:s.profit,loss:s.loss,open:s.open,netR:Math.round(s.net*100)/100,
  success:closed?Math.round(s.profit/closed*100):0,
  trades:s.list.map(function(t){return{
   time:new Date(t.entryTime).toLocaleTimeString('en-GB',{timeZone:'Asia/Karachi',hour:'2-digit',minute:'2-digit'}),
   direction:t.dir===1?'BUY':'SELL',chart:METHODS[id].sym==='PAXGUSDT'?'Gold (XAUUSD)':'BTC',symbol:METHODS[id].sym,timeframe:'4h (240 minute)',entry:t.entry,sl:t.sl,tp:t.tp,
   r:Math.round(t.r*100)/100,open:!!t.open};})};
 var sig=JSON.stringify(payload);
 if(savedSig[id]===sig)return;
 if(Date.now()-lastSave<20000&&savedSig[id])return;
 savedSig[id]=sig;lastSave=Date.now();
 import('/assets/auth.js?v=20261228s').then(function(m){
   if(m.saveDailyResult)return m.saveDailyResult(payload);
 }).catch(function(){delete savedSig[id];});
}
/* ---- menu stats ---- */
function updateMenu(){
 ['PAXGUSDT','BTCUSDT'].forEach(function(sym){
  fetchK(sym).then(function(K){
   Object.keys(METHODS).forEach(function(id){
    if(METHODS[id].sym!==sym)return;
    var s=todayStats(id,K);saveDaily(id,s);
    document.querySelectorAll('[data-method-stat="'+id+'"]').forEach(function(el){
      var closed=s.profit+s.loss;el.textContent='Aaj: '+s.total+' trades • ✅'+s.profit+' profit • ❌'+s.loss+' loss'+(closed?' • Success '+Math.round(s.profit/closed*100)+'%':'')+(s.open?' • ⏳'+s.open+' open':'');
    });
   });
  }).catch(function(){});
 });
}
/* ---- method page ---- */
function draw(K,X,levels,markers,extra){
 var cv=document.getElementById('chart');if(!cv)return;
 var dpr=window.devicePixelRatio||1,W=cv.clientWidth,H=parseInt(cv.dataset.stzH,10)||520; /* adjustable height */
 cv.width=W*dpr;cv.height=H*dpr;cv.style.height=H+'px';
 var g=cv.getContext('2d');g.scale(dpr,dpr);
 var data=K.slice(-90),off=K.length-data.length;
 var hi=-Infinity,lo=Infinity,vmax=0;
 data.forEach(function(k){hi=Math.max(hi,k.h);lo=Math.min(lo,k.l);vmax=Math.max(vmax,k.v);});
 [X.e200[off],levels&&levels.sl,levels&&levels.tp].forEach(function(v){if(v){hi=Math.max(hi,v);lo=Math.min(lo,v);}});
 var pad=(hi-lo)*0.08;hi+=pad;lo-=pad;
 var pw=W-70,ph=H-110,top=14;
 function Y(p){return top+(hi-p)/(hi-lo)*ph;}
 function Xp(i){return 8+(i+0.5)*(pw/data.length);}
 var cw=Math.max(2,pw/data.length*0.62);
 g.fillStyle='#ffffff';g.fillRect(0,0,W,H);
 g.strokeStyle='rgba(91,107,128,.18)';g.fillStyle='#5b6b80';g.font='11px system-ui';
 for(var i=0;i<=5;i++){var p=lo+(hi-lo)*i/5,y=Y(p);g.beginPath();g.moveTo(0,y);g.lineTo(pw,y);g.stroke();g.fillText(fmt(p),pw+6,y+4);}
 if(extra&&extra.channel){[['dh','#0284c7'],['dl','#0284c7']].forEach(function(a){g.strokeStyle=a[1];g.setLineDash([6,5]);g.beginPath();g.moveTo(0,Y(extra.channel[a[0]]));g.lineTo(pw,Y(extra.channel[a[0]]));g.stroke();g.setLineDash([]);});}
 if(extra&&extra.fvg){g.fillStyle='rgba(3,105,161,.22)';g.fillRect(0,Y(extra.fvg.hi),pw,Y(extra.fvg.lo)-Y(extra.fvg.hi));}
 data.forEach(function(k,i){
   var x=Xp(i),up=k.c>=k.o,col=up?'#16c784':'#ea3943';
   g.strokeStyle=col;g.fillStyle=col;
   g.beginPath();g.moveTo(x,Y(k.h));g.lineTo(x,Y(k.l));g.stroke();
   g.fillRect(x-cw/2,Y(Math.max(k.o,k.c)),cw,Math.max(1,Math.abs(Y(k.o)-Y(k.c))));
   var vh=k.v/vmax*46;g.globalAlpha=.55;g.fillRect(x-cw/2,H-14-vh,cw,vh);g.globalAlpha=1;
 });
 [['e20','#2f81f7'],['e50','#0284c7'],['e200','#c084fc']].forEach(function(a){
   g.strokeStyle=a[1];g.lineWidth=1.6;g.beginPath();var started=false;
   data.forEach(function(k,i){var v=X[a[0]][off+i];if(isNaN(v))return;if(!started){g.moveTo(Xp(i),Y(v));started=true;}else g.lineTo(Xp(i),Y(v));});
   g.stroke();g.lineWidth=1;
 });
 markers.forEach(function(m){
   var i=m.idx-off;if(i<0||i>=data.length)return;var x=Xp(i);
   g.fillStyle=m.dir===1?'#16c784':'#ea3943';g.font='bold 15px system-ui';g.textAlign='center';
   g.fillText(m.dir===1?'▲':'▼',x,m.dir===1?Y(data[i].l)+18:Y(data[i].h)-8);g.textAlign='left';
 });
 if(levels){[['entry','#0369a1','ENTRY'],['sl','#ea3943','SL'],['tp','#16c784','TP']].forEach(function(a){
   g.strokeStyle=a[1];g.setLineDash([7,5]);g.beginPath();g.moveTo(0,Y(levels[a[0]]));g.lineTo(pw,Y(levels[a[0]]));g.stroke();g.setLineDash([]);
   g.fillStyle=a[1];g.font='bold 11px system-ui';g.fillText(a[2]+' '+fmt(levels[a[0]]),10,Y(levels[a[0]])-5);
 });}
}
function renderPage(){
 var id=document.body.getAttribute('data-method');if(!id||!METHODS[id])return;
 document.getElementById('todayDate').textContent=new Date().toLocaleDateString('en-GB',{timeZone:'Asia/Karachi',weekday:'long',day:'numeric',month:'long',year:'numeric'});
 var sym=METHODS[id].sym,K=null;
 function load(){
  cache[sym]=null;
  fetchK(sym).then(function(data){
   K=data;var X=ctx(K);
   var closed=K.length-2; /* last closed candle */
   var s=signal(id,K,X,closed);
   var entry=K[K.length-1].o,dist=1.5*X.atr[closed];
   var levels=s.dir?{entry:entry,sl:entry-s.dir*dist,tp:entry+s.dir*METHODS[id].tp*dist}:null;
   var card=document.getElementById('signalCard');
   card.className='signal glass '+(s.dir===1?'buy':s.dir===-1?'sell':'none');
   document.getElementById('sigBig').textContent=s.dir===1?'🟢 BUY':s.dir===-1?'🔴 SELL':'⚪ NO TRADE';
   document.getElementById('sigWhy').textContent=s.dir?
     'Signal candle band ho gayi — entry is candle open par, late ho to chhor do.':
     'Aakhri band 4h candle par setup mukammal nahi. Agli candle ka intizar karo.';
   document.getElementById('lvEntry').textContent=levels?fmt(levels.entry):'–';
   document.getElementById('lvSL').textContent=levels?fmt(levels.sl):'–';
   document.getElementById('lvTP').textContent=levels?fmt(levels.tp):'–';
   document.getElementById('checklist').innerHTML=s.checks.map(function(c){
     return '<li class="'+(c.ok?'ok':'bad')+'"><span>'+(c.ok?'✅':'❌')+'</span>'+c.label+'</li>';}).join('');
   var st=todayStats(id,K);
   document.getElementById('tTrades').textContent=st.total;
   document.getElementById('tProfit').textContent=st.profit;
   document.getElementById('tLoss').textContent=st.loss;
   document.getElementById('tOpen').textContent=st.open;
   document.getElementById('tR').textContent=(st.net>=0?'+':'')+st.net.toFixed(2)+'R';
   var closedToday=st.profit+st.loss,succEl=document.getElementById('tSuccess');if(succEl)succEl.textContent=closedToday?Math.round(st.profit/closedToday*100)+'%':'–';
   document.getElementById('todayList').innerHTML=st.list.length?st.list.map(function(t){
     var time=new Date(t.entryTime).toLocaleTimeString('en-GB',{timeZone:'Asia/Karachi',hour:'2-digit',minute:'2-digit'});
     return '<div class="trow"><span>'+time+' PKT</span><b class="'+(t.dir===1?'pos':'neg')+'">'+(t.dir===1?'BUY':'SELL')+'</b><span>Entry '+fmt(t.entry)+'</span><b class="'+(t.r>=0?'pos':'neg')+'">'+(t.open?'⏳ Open ':'')+(t.r>=0?'+':'')+t.r.toFixed(2)+'R</b></div>';
   }).join(''):'Aaj abhi tak is method ka koi trade nahi mila.';
   var markers=[];for(var i=210;i<K.length-1;i++){var sg=signal(id,K,X,i);if(sg.dir)markers.push({idx:i,dir:sg.dir});}
   draw(K,X,levels,markers,s);
   tick();updateMenu();
  }).catch(function(e){
   document.getElementById('sigBig').textContent='⚠️ DATA ERROR';
   document.getElementById('sigWhy').textContent='Live feed load nahi hua, page refresh karo.';
  });
 }
 function tick(){
  fetch('https://data-api.binance.vision/api/v3/ticker/price?symbol='+sym).then(function(r){return r.json();}).then(function(d){
   var p=+d.price,el=document.getElementById('livePrice');
   el.textContent=(sym==='PAXGUSDT'?'🥇 Gold':'₿ BTC')+'  $'+fmt(p);
   document.getElementById('liveTime').textContent='• '+new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Karachi'})+' PKT';
   if(K){var k=K[K.length-1];k.c=p;k.h=Math.max(k.h,p);k.l=Math.min(k.l,p);}
  }).catch(function(){});
 }
 load();setInterval(load,60000);setInterval(tick,3000);
 window.addEventListener('resize',function(){if(K)load();});
}
window.StarMethods={METHODS:METHODS,signal:signal,trades:trades,todayStats:todayStats,ctx:ctx,updateMenu:updateMenu};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){renderPage();updateMenu();});
else{renderPage();updateMenu();}
})();
