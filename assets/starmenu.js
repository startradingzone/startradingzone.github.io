/* Star Menu + bottom bar — har tool page par same menu */
(function(){
var links=
'<div class="menulabel">Trading</div>'+
'<a class="mlink hot" href="/ict-smc-signals/"><span class="ic">🎯</span>ICT/SMC Signals</a>'+
'<a class="mlink" href="/star-method/"><span class="ic">⭐</span>Star Method</a>'+
'<div class="menulabel">⭐ 50%+ Methods (4h)</div>'+
'<a class="mlink" href="/star-method/gold-momentum/"><span class="ic">🥇</span><span>Gold Momentum<small data-method-stat="gold-momentum" style="display:block;color:#9fb3c8;font-size:11.5px;font-weight:600">Aaj: load…</small></span></a>'+
'<a class="mlink" href="/star-method/gold-donchian/"><span class="ic">📦</span><span>Gold Donchian<small data-method-stat="gold-donchian" style="display:block;color:#9fb3c8;font-size:11.5px;font-weight:600">Aaj: load…</small></span></a>'+
'<a class="mlink" href="/star-method/gold-nykz/"><span class="ic">🗽</span><span>Gold NY Killzone<small data-method-stat="gold-nykz" style="display:block;color:#9fb3c8;font-size:11.5px;font-weight:600">Aaj: load…</small></span></a>'+
'<a class="mlink" href="/star-method/gold-fvg/"><span class="ic">🧲</span><span>Gold FVG + Volume<small data-method-stat="gold-fvg" style="display:block;color:#9fb3c8;font-size:11.5px;font-weight:600">Aaj: load…</small></span></a>'+
'<a class="mlink" href="/star-method/gold-widerange/"><span class="ic">🌊</span><span>Gold Wide Range<small data-method-stat="gold-widerange" style="display:block;color:#9fb3c8;font-size:11.5px;font-weight:600">Aaj: load…</small></span></a>'+
'<a class="mlink" href="/star-method/btc-ema-cross/"><span class="ic">₿</span><span>BTC EMA Cross<small data-method-stat="btc-ema-cross" style="display:block;color:#9fb3c8;font-size:11.5px;font-weight:600">Aaj: load…</small></span></a>'+
'<a class="mlink" href="/"><span class="ic">📈</span>Live Chart</a>'+
'<a class="mlink" href="/lessons/"><span class="ic">🎓</span>ICT/SMC Lessons</a>'+
'<a class="mlink" href="/gold-order-flow/"><span class="ic">🔥</span>Order Flow</a>'+
'<a class="mlink" href="/volume-footprint/"><span class="ic">👣</span>Volume Footprint</a>'+
'<a class="mlink" href="/smc-ict-setup-engine/"><span class="ic">🧠</span>SMC/ICT Setup Engine</a>'+
'<a class="mlink" href="/gold-risk-calculator/"><span class="ic">🧮</span>Risk Calculator</a>'+
'<div class="menulabel">Community & App</div>'+
'<a class="mlink" href="https://startradingzone.github.io/Star-Trading-Zone.apk" download><span class="ic">📱</span>Download APK</a>'+
'<a class="mlink" href="https://youtube.com/@guardeerfree" target="_blank" rel="noopener"><span class="ic">▶️</span>YouTube Channel</a>'+
'<a class="mlink" href="https://chat.whatsapp.com/I8UmgrLicHUK321wmLDjio?s=cl&p=a&iam=2" target="_blank" rel="noopener"><span class="ic">💬</span>WhatsApp Community</a>'+
'<div class="menulabel">Account</div>'+
'<a class="mlink" href="/login/"><span class="ic">🔐</span>Login / Sign Up</a>'+
'<a class="mlink" href="/admin/"><span class="ic">👑</span>Admin (Master)</a>'+
'<div class="menulabel">Info</div>'+
'<a class="mlink" href="/urdu/xauusd-gold-chart-guide/"><span class="ic">🇵🇰</span>Urdu Guide</a>'+
'<a class="mlink" href="/about/"><span class="ic">ℹ️</span>About</a>'+
'<a class="mlink" href="/contact/"><span class="ic">✉️</span>Contact</a>'+
'<a class="mlink" href="/privacy/"><span class="ic">🔒</span>Privacy</a>'+
'<a class="mlink" href="/terms/"><span class="ic">📄</span>Terms</a>'+
'<a class="mlink" href="/risk-disclaimer/"><span class="ic">⚠️</span>Risk Disclaimer</a>';
function init(){
  var wrap=document.createElement('div');
  wrap.innerHTML=
  '<div class="menuoverlay" id="menuOverlay"></div>'+
  '<nav class="menudrawer" id="menuDrawer" aria-label="Star Menu" aria-hidden="true">'+
  '<div class="menuhead"><b>⭐ Star Menu</b><button class="menuclose" id="menuClose" type="button" aria-label="Close menu">✕</button></div>'+
  links+'</nav>'+
  '<nav class="bottomnav" aria-label="Bottom"><div class="bottominner">'+
  '<a href="/"><b>📈</b>Charts</a>'+
  '<div class="starwrap"><button class="starbtn" id="starMenuBtn" type="button" aria-haspopup="true" aria-expanded="false" aria-controls="menuDrawer" aria-label="Star Menu kholein">⭐</button><span class="starlabel">Star Menu</span></div>'+
  '<a href="/smc-ict-setup-engine/"><b>🎯</b>Setup</a>'+
  '</div></nav>';
  document.body.appendChild(wrap);
  var btn=document.getElementById('starMenuBtn'),drawer=document.getElementById('menuDrawer'),
      overlay=document.getElementById('menuOverlay'),close=document.getElementById('menuClose');
  function setMenu(open){
    drawer.classList.toggle('open',open);overlay.classList.toggle('open',open);
    btn.setAttribute('aria-expanded',open?'true':'false');
    drawer.setAttribute('aria-hidden',open?'false':'true');
    document.body.style.overflow=open?'hidden':'';
  }
  btn.addEventListener('click',function(){setMenu(!drawer.classList.contains('open'))});
  close.addEventListener('click',function(){setMenu(false)});
  overlay.addEventListener('click',function(){setMenu(false)});
  drawer.querySelectorAll('a.mlink').forEach(function(a){a.addEventListener('click',function(){setMenu(false)})});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')setMenu(false)});
}
if(!window.StarMethods){var ms=document.createElement('script');ms.src='/assets/methods.js?v=20261228c';document.head.appendChild(ms);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
