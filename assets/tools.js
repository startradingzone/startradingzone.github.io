/* Shared tools engine — homepage price + tool pages (order flow, footprint, setup) */

/* Missing tool sections ke liye hidden stubs — taake shared code har page par chale */
(function(){
  var need=["alerts", "bal", "bias", "buypct", "buyring", "buyvol", "chart", "clock", "cvd", "delta", "dlj", "dom", "heat", "imb", "indicators", "journal", "kill", "ladder", "livedot", "lot", "plan", "poc", "price", "priceLabel", "risk", "savej", "score", "scorebar", "sellpct", "sellring", "sellvol", "signal", "sld", "updated", "vprofile", "whale", "zone"];
  var box=document.createElement('div');box.style.display='none';box.setAttribute('aria-hidden','true');
  need.forEach(function(id){
    if(document.getElementById(id))return;
    var el;
    if(id==='chart'||id==='heat'||id==='vprofile'){el=document.createElement('canvas');el.width=1200;el.height=440;}
    else if(id==='bal'||id==='risk'||id==='sld'){el=document.createElement('input');el.type='number';el.value=id==='bal'?'1000':id==='risk'?'1':'5';}
    else if(id==='savej'||id==='dlj'){el=document.createElement('button');el.type='button';}
    else el=document.createElement('div');
    el.id=id;box.appendChild(el);
  });
  document.body.appendChild(box);
})();
var $=function(id){return document.getElementById(id)};
var state={}, heatHist=[], lastTrades=[], journal=[], loading=false, lastShownPrice=null, loadSeq=0;
var SYM=(window.STZ?STZ.get():{key:'XAUUSD',label:'Gold (XAUUSD)',icon:'🥇',feed:'PAXGUSDT',tv:'BINANCE:PAXGUSDT',dec:2,levelDec:0,bucket:1,unit:'oz',whale:2,absorb:3});
function applySymbol(sym,fromTV){
  SYM=sym; heatHist=[]; lastTrades=[]; lastShownPrice=null; state={};
  (document.getElementById('priceLabel')||{}).textContent=sym.icon+' '+sym.label.toUpperCase()+' Live Price';
  var srcEl=document.getElementById('priceSource');
  if(srcEl)srcEl.textContent='Source: Binance '+sym.feed+' — chart bhi isi feed par hai'
    +(sym.key==='XAUUSD'?' • Broker XAUUSD se thora farq ho sakta hai':'');
  Array.prototype.forEach.call(document.querySelectorAll('.symname'),function(el){el.textContent=sym.label;});
  $('price').textContent='Loading…'; $('price').style.color='';
  if(!fromTV&&window.__setTvSymbol)window.__setTvSymbol(sym.tv);
  load();
}
document.addEventListener('stz-symbol-change',function(e){applySymbol(e.detail.symbol,false);});
var fmt=function(n,d){if(d===undefined)d=2;return Number(n).toLocaleString(undefined,{minimumFractionDigits:d,maximumFractionDigits:d})};

/* Free public market data: Binance public mirror first, main API as fallback */
var API_HOSTS=['https://data-api.binance.vision','https://api.binance.com'];
function api(path){
  var tryHost=function(i){
    return fetch(API_HOSTS[i]+path).then(function(r){
      if(!r.ok)throw new Error('http '+r.status);
      return r.json();
    }).catch(function(e){
      if(i+1<API_HOSTS.length)return tryHost(i+1);
      throw e;
    });
  };
  return tryHost(0);
}

function swings(c){var hi=[],lo=[];
  for(var i=2;i<c.length-2;i++){
    if(c[i].h>c[i-1].h&&c[i].h>c[i-2].h&&c[i].h>c[i+1].h&&c[i].h>c[i+2].h)hi.push(c[i]);
    if(c[i].l<c[i-1].l&&c[i].l<c[i-2].l&&c[i].l<c[i+1].l&&c[i].l<c[i+2].l)lo.push(c[i]);
  }
  return{hi:hi.slice(-6),lo:lo.slice(-6)};
}

function drawChart(c,sw){
  var x=$('chart'),g=x.getContext('2d');g.clearRect(0,0,x.width,x.height);
  var d=c.slice(-80);
  var min=Math.min.apply(null,d.map(function(v){return v.l}));
  var max=Math.max.apply(null,d.map(function(v){return v.h}));
  var pad=(max-min)*.08;min-=pad;max+=pad;
  var Y=function(p){return 25+(max-p)/(max-min)*390},W=x.width/d.length;
  g.strokeStyle='#dde0e5';g.lineWidth=1;
  for(var i=0;i<6;i++){g.beginPath();g.moveTo(0,25+i*78);g.lineTo(x.width,25+i*78);g.stroke();}
  d.forEach(function(v,i){var cx=i*W+W/2;
    g.strokeStyle=v.c>=v.o?'#00c896':'#ff5c5c';g.fillStyle=g.strokeStyle;
    g.beginPath();g.moveTo(cx,Y(v.h));g.lineTo(cx,Y(v.l));g.stroke();
    g.fillRect(cx-W*.32,Math.min(Y(v.o),Y(v.c)),W*.64,Math.max(2,Math.abs(Y(v.o)-Y(v.c))));
  });
  g.setLineDash([7,6]);g.font='20px Arial';
  sw.hi.forEach(function(v){if(v.h<min||v.h>max)return;
    g.strokeStyle='#0369a1';g.fillStyle='#0369a1';
    g.beginPath();g.moveTo(0,Y(v.h));g.lineTo(x.width,Y(v.h));g.stroke();
    g.fillText('BSL '+fmt(v.h,SYM.levelDec),12,Y(v.h)-6);});
  sw.lo.forEach(function(v){if(v.l<min||v.l>max)return;
    g.strokeStyle='#2f81f7';g.fillStyle='#2f81f7';
    g.beginPath();g.moveTo(0,Y(v.l));g.lineTo(x.width,Y(v.l));g.stroke();
    g.fillText('SSL '+fmt(v.l,SYM.levelDec),12,Y(v.l)+22);});
  g.setLineDash([]);
}

function drawHeat(depth,price){
  heatHist.push({bids:depth.bids.slice(0,40),asks:depth.asks.slice(0,40),price:price});
  if(heatHist.length>36)heatHist.shift();
  var x=$('heat'),g=x.getContext('2d');g.clearRect(0,0,x.width,x.height);
  var levels=[],maxQ=0;
  heatHist.forEach(function(h){
    h.bids.concat(h.asks).forEach(function(v){levels.push(+v[0]);if(+v[1]>maxQ)maxQ=+v[1];});
  });
  var min=Math.min.apply(null,levels),max=Math.max.apply(null,levels);
  if(max===min){max=min+1;}
  var cw=x.width/36;
  heatHist.forEach(function(h,ti){
    var draw=function(arr,color){arr.forEach(function(v){
      var p=+v[0],q=+v[1];
      var y=20+(max-p)/(max-min)*440,a=Math.min(1,q/maxQ);
      g.fillStyle=color.replace('A',(.12+a*.88).toFixed(2));
      g.fillRect(ti*cw,y-5,cw-1,10);
    });};
    draw(h.bids,'rgba(0,200,150,A)');
    draw(h.asks,'rgba(255,92,92,A)');
  });
  var py=20+(max-price)/(max-min)*440;
  g.strokeStyle='#142033';g.lineWidth=2;
  g.beginPath();g.moveTo(0,py);g.lineTo(x.width,py);g.stroke();
  g.fillStyle='#142033';g.font='bold 22px Arial';
  g.fillText('$'+fmt(price,SYM.dec),14,Math.max(24,py-10));
  /* Volume dots: executed market orders */
  var recent=lastTrades.slice(-220);
  recent.forEach(function(tr,i){
    var p=+tr.p;if(p<min||p>max)return;
    var dx=40+(recent.length>1?i/(recent.length-1):0)*(x.width-80);
    var y=20+(max-p)/(max-min)*440;
    var r=Math.min(16,3+Math.sqrt(+tr.q)*7);
    g.beginPath();g.arc(dx,y,r,0,7);
    g.fillStyle=tr.m?'rgba(255,60,60,.75)':'rgba(0,230,160,.75)';
    g.fill();
  });
}

function whaleCount(t){return t.filter(function(tr){return +tr.q>=SYM.whale;}).length;}

function killzone(){
  var pkt=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Karachi'}));
  var h=pkt.getHours()+pkt.getMinutes()/60,z='Outside Killzone';
  if(h>=12&&h<15)z='London Killzone';
  else if(h>=17&&h<20)z='New York Killzone';
  else if(h>=5&&h<8)z='Asian Session';
  $('clock').textContent='PKT '+pkt.toLocaleTimeString();
  $('kill').textContent=z;
  return z!=='Outside Killzone';
}

function calc(){
  var r=+$('bal').value*+$('risk').value/100,d=+$('sld').value;
  $('lot').innerHTML='Risk: <b>$'+fmt(r)+'</b> &nbsp;•&nbsp; Lot size: <b class="gold">'+fmt(d>0?r/(d*100):0,3)+'</b>';
}
['bal','risk','sld'].forEach(function(id){$(id).addEventListener('input',calc);});

function renderJ(){
  $('journal').innerHTML=journal.length
    ? journal.map(function(x){
        return '<div class="jrow"><span>'+new Date(x.time).toLocaleString()+'</span><span><b>'+x.signal+'</b> • $'+fmt(x.price)+' • '+x.score+'/100</span></div>';
      }).join('')
    : '<div class="muted">Journal is empty. When you like a setup, press "Save current setup".</div>';
}
$('savej').addEventListener('click',function(){
  if(!state.signal){$('journal').innerHTML='<div class="muted err">Data is still loading — try again in a moment.</div>';return;}
  journal.unshift({price:state.price,signal:state.signal,score:state.score,time:new Date().toISOString()});
  journal=journal.slice(0,50);
  renderJ();
});
$('dlj').addEventListener('click',function(){
  var lines=['Star Trading Charts — Trade Journal',''];
  if(!journal.length)lines.push('(empty)');
  journal.forEach(function(x){
    lines.push(new Date(x.time).toLocaleString()+' | '+x.signal+' | $'+fmt(x.price)+' | Score '+x.score+'/100');
  });
  var blob=new Blob([lines.join('\n')],{type:'text/plain'});
  var a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download='star-trading-charts-journal.txt';
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(a.href);},2000);
});
renderJ();calc();

function load(){
  var seq=++loadSeq, feed=SYM.feed, sym=SYM;
  /* Price foran selected currency ki: halka ticker pehle, baqi data baad mein.
     BTC select ho to BTC price hi aayegi, Gold ki nahi — seq guard purani
     currency ka jawab ignore kar deta hai. */
  api('/api/v3/ticker/price?symbol='+feed).then(function(d){
    if(seq!==loadSeq)return;
    var p=+d.price;
    if(!p)return;
    $('price').textContent='$'+fmt(p,sym.dec);
    if(lastShownPrice!==null&&p!==lastShownPrice)$('price').style.color=p>lastShownPrice?'#00c896':'#ff5c5c';
    lastShownPrice=p;
    $('livedot').style.background='#00c896';
  }).catch(function(){});
  Promise.all([
    api('/api/v3/klines?symbol='+feed+'&interval=15m&limit=320'),
    api('/api/v3/aggTrades?symbol='+feed+'&limit=1000'),
    api('/api/v3/depth?symbol='+feed+'&limit=100')
  ]).then(function(res){
    if(seq!==loadSeq)return; /* symbol badal gaya — purana data ignore */
    var k=res[0],t=res[1],dep=res[2];
    var c=k.map(function(v){return{o:+v[1],h:+v[2],l:+v[3],c:+v[4],v:+v[5]};});
    var last=c[c.length-1],sw=swings(c);
    var recent=c.slice(-96);
    var hi=Math.max.apply(null,recent.map(function(v){return v.h;}));
    var lo=Math.min.apply(null,recent.map(function(v){return v.l;}));
    var eq=(hi+lo)/2;
    var bull=last.c>c[c.length-50].c,premium=last.c>eq;
    var atr=c.slice(-14).reduce(function(s,v){return s+v.h-v.l;},0)/14;
    var livePrice=t.length?+t[t.length-1].p:last.c;
    $('price').textContent='$'+fmt(livePrice,SYM.dec);
    if(lastShownPrice!==null&&livePrice!==lastShownPrice){
      $('price').style.color=livePrice>lastShownPrice?'#00c896':'#ff5c5c';
    }
    lastShownPrice=livePrice;
    $('livedot').style.background='#00c896';
    var pktNow=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Karachi'}));
    $('updated').textContent='• Updated '+pktNow.toLocaleTimeString();
    $('bias').textContent='Bias: '+(bull?'Bullish':'Bearish');
    $('zone').textContent=(premium?'Premium':'Discount')+' • EQ $'+fmt(eq,SYM.dec);

    var ema=function(arr,n){var kk=2/(n+1),e=arr[0];arr.forEach(function(v){e=v*kk+e*(1-kk);});return e;};
    var closes=c.map(function(v){return v.c;});
    var e20=ema(closes.slice(-80),20),e50=ema(closes.slice(-120),50);
    var gains=0,losses=0;
    for(var i=c.length-14;i<c.length;i++){var d=c[i].c-c[i-1].c;if(d>0)gains+=d;else losses-=d;}
    var rsi=losses?100-100/(1+gains/losses):100;
    var vwapNum=0,vwapDen=0;
    recent.forEach(function(v){vwapNum+=(v.h+v.l+v.c)/3*v.v;vwapDen+=v.v;});
    var vwap=vwapDen?vwapNum/vwapDen:last.c;
    $('indicators').innerHTML='<table>'
      +'<tr><td>EMA 20</td><td>$'+fmt(e20,SYM.dec)+'</td></tr>'
      +'<tr><td>EMA 50</td><td>$'+fmt(e50,SYM.dec)+'</td></tr>'
      +'<tr><td>Trend</td><td>'+(e20>e50?'<b class="green">Bullish</b>':'<b class="red">Bearish</b>')+'</td></tr>'
      +'<tr><td>RSI 14</td><td>'+fmt(rsi,1)+(rsi>70?' (Overbought)':rsi<30?' (Oversold)':'')+'</td></tr>'
      +'<tr><td>VWAP</td><td>$'+fmt(vwap,SYM.dec)+'</td></tr>'
      +'<tr><td>24h range (96 × 15m)</td><td>$'+fmt(lo,SYM.levelDec)+' – $'+fmt(hi,SYM.levelDec)+'</td></tr></table>';

    var inKZ=killzone();
    lastTrades=t;
    drawChart(c,sw);
    drawHeat(dep,last.c);

    var buy=0,sell=0,levels={},cvdSeries=[],run=0;
    t.forEach(function(tr){
      var q=+tr.q,p=Math.round(+tr.p/SYM.bucket)*SYM.bucket;
      if(!levels[p])levels[p]={b:0,s:0};
      if(tr.m){sell+=q;levels[p].s+=q;run-=q;}
      else{buy+=q;levels[p].b+=q;run+=q;}
      cvdSeries.push(run);
    });
    var total=buy+sell,bp=total?buy/total*100:50,delta=buy-sell;
    $('buyring').style.setProperty('--p',bp);
    $('sellring').style.setProperty('--p',100-bp);
    $('buypct').textContent=fmt(bp,0)+'%';
    $('sellpct').textContent=fmt(100-bp,0)+'%';
    $('buyvol').textContent=fmt(buy,3)+' '+SYM.unit;
    $('sellvol').textContent=fmt(sell,3)+' '+SYM.unit;

    var entries=Object.keys(levels).map(function(p){return[p,levels[p]];});
    var poc=entries.slice().sort(function(a,b){return (b[1].b+b[1].s)-(a[1].b+a[1].s);})[0];
    $('delta').innerHTML='<b class="'+(delta>=0?'green':'red')+'">'+fmt(delta,3)+'</b>';
    $('cvd').textContent=cvdSeries[cvdSeries.length-1]>cvdSeries[0]?'Rising (buyers)':'Falling (sellers)';
    $('poc').textContent='$'+fmt(+poc[0],SYM.levelDec);
    $('whale').textContent=whaleCount(t);
    var bidQ=dep.bids.reduce(function(s,v){return s+ +v[1];},0);
    var askQ=dep.asks.reduce(function(s,v){return s+ +v[1];},0);
    $('imb').textContent=fmt(bidQ/(bidQ+askQ)*100,1)+'% bids';

    var rows=entries.slice().sort(function(a,b){return b[0]-a[0];}).slice(0,14);
    $('ladder').innerHTML='<table><tr><th>Price</th><th>Bid vol</th><th>Ask vol</th><th>Delta</th></tr>'
      +rows.map(function(row){
          var p=row[0],v=row[1];
          return '<tr><td>$'+fmt(+p,SYM.levelDec)+'</td><td class="green">'+fmt(v.b,2)+'</td><td class="red">'+fmt(v.s,2)+'</td><td>'+fmt(v.b-v.s,2)+'</td></tr>';
        }).join('')+'</table>';

    var alerts=[];
    rows.slice(0,6).forEach(function(row){
      var p=row[0],v=row[1],tot=v.b+v.s;
      if(tot>SYM.absorb&&Math.abs(last.c-+p)<atr*1.5){
        alerts.push((v.s>v.b?'🧊 Possible buy absorption near $':'🧊 Possible sell absorption near $')
          +fmt(+p,SYM.levelDec)+' — volume '+fmt(tot,2)+' '+SYM.unit+', price level is holding.');
      }
    });
    if(whaleCount(t)>=5)alerts.push('🐋 Heavy whale activity — large market orders are coming in.');
    $('alerts').innerHTML=alerts.length
      ? alerts.map(function(a){return '<div class="alert">'+a+'</div>';}).join('')
      : '<div class="muted">No strong absorption/iceberg signal right now.</div>';

    var vp=$('vprofile'),vg=vp.getContext('2d');
    vg.clearRect(0,0,vp.width,vp.height);
    var vrows=entries.slice().sort(function(a,b){return b[0]-a[0];}).slice(0,22);
    var vmax=0.001;
    vrows.forEach(function(row){var tot=row[1].b+row[1].s;if(tot>vmax)vmax=tot;});
    vrows.forEach(function(row,i){
      var p=row[0],v=row[1],y=8+i*17.5,tot=v.b+v.s;
      vg.fillStyle='#00c896';vg.fillRect(150,y,(v.b/vmax)*720,12);
      vg.fillStyle='#ff5c5c';vg.fillRect(150+(v.b/vmax)*720,y,(v.s/vmax)*720,12);
      if(+p===+poc[0]){vg.strokeStyle='#0369a1';vg.lineWidth=2;vg.strokeRect(148,y-2,724,16);}
      vg.fillStyle='#142033';vg.font='17px Arial';
      vg.fillText('$'+fmt(+p,SYM.levelDec),10,y+12);
      vg.fillText(fmt(tot,2),890,y+12);
    });

    $('dom').innerHTML='<table><tr><th>Bid</th><th>Qty</th><th>Ask</th><th>Qty</th></tr>'
      +Array.from({length:10},function(_,i){
          return '<tr><td class="green">'+fmt(+dep.bids[i][0],SYM.dec)+'</td><td>'+fmt(+dep.bids[i][1],3)
            +'</td><td class="red">'+fmt(+dep.asks[i][0],SYM.dec)+'</td><td>'+fmt(+dep.asks[i][1],3)+'</td></tr>';
        }).join('')+'</table>';

    var checks=[true, bull?!premium:premium, inKZ, bull?delta>0:delta<0, bull?bp>52:bp<48,
      bull?sw.hi.some(function(v){return v.h>last.c;}):sw.lo.some(function(v){return v.l<last.c;})];
    var score=Math.round(checks.filter(Boolean).length/checks.length*100);
    var signal=score>=60?(bull?'BUY SETUP':'SELL SETUP'):'NO TRADE';
    $('signal').textContent=signal;
    $('signal').className='big '+(signal==='NO TRADE'?'gold':bull?'green':'red');
    $('scorebar').style.width=score+'%';
    $('score').textContent='Confluence '+score+'/100 • Grade '+(score>=80?'A':score>=60?'B':'C')
      +' • '+(bull?'Bullish':'Bearish')+' bias • '+(premium?'Premium':'Discount')+' zone';
    var sl=bull?last.c-atr*1.2:last.c+atr*1.2;
    var targets=(bull
      ? sw.hi.filter(function(v){return v.h>last.c;}).map(function(v){return v.h;})
      : sw.lo.filter(function(v){return v.l<last.c;}).map(function(v){return v.l;})).slice(0,3);
    $('plan').innerHTML='<table>'
      +'<tr><td>Entry zone</td><td>$'+fmt(last.c-atr*.2,SYM.dec)+' – $'+fmt(last.c+atr*.2,SYM.dec)+'</td></tr>'
      +'<tr><td>Stop loss</td><td>$'+fmt(sl,SYM.dec)+'</td></tr>'
      +targets.map(function(v,i){return '<tr><td>TP'+(i+1)+' (liquidity)</td><td>$'+fmt(v,SYM.dec)+'</td></tr>';}).join('')
      +'</table>';
    if(document.activeElement!==$('sld')){$('sld').value=Math.abs(last.c-sl).toFixed(Math.max(2,SYM.dec));calc();}
    state={price:last.c,signal:signal,score:score};
  }).catch(function(){
    if(seq!==loadSeq)return;
    $('price').textContent='Data error';
    $('livedot').style.background='#ff5c5c';
    $('clock').textContent='Check your internet / data source — retrying';
  }).then(function(){loading=false;});
}
applySymbol(SYM,false);
setInterval(load,5000);
setInterval(killzone,30000);
