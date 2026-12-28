/* Star Menu + bottom bar — har tool page par same menu */
(function(){
/* Menu styles self-injected: menu kabhi unstyled nahi hoga, chahe page par CSS ho ya na ho */
if(!document.getElementById('starmenu-style')){var st=document.createElement('style');st.id='starmenu-style';st.textContent="/* Star Menu + bottom bar \u2014 professional glass/gold (2026-12-28i)\n   Self-contained: method pages load this directly, and starmenu.js also\n   injects the same rules so the menu is never unstyled on any page. */\n.menuoverlay{position:fixed;inset:0;background:rgba(2,6,16,.68);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);z-index:100000;opacity:0;pointer-events:none;transition:opacity .25s ease}\n.menuoverlay.open{opacity:1;pointer-events:auto}\n.menudrawer{position:fixed;top:0;right:0;height:100dvh;width:min(348px,90vw);box-sizing:border-box;\n  background:linear-gradient(165deg,rgba(16,38,68,.97),rgba(6,17,38,.98));border-left:1px solid rgba(232,182,76,.55);\n  z-index:100001;transform:translateX(105%);visibility:hidden;transition:transform .28s ease,visibility .28s;\n  overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;\n  padding:18px 16px calc(28px + env(safe-area-inset-bottom,0px));\n  box-shadow:-18px 0 44px rgba(0,0,0,.55);font-family:system-ui,-apple-system,\"Segoe UI\",Roboto,Arial,sans-serif;color:#eaf1fb}\n.menudrawer.open{transform:translateX(0);visibility:visible}\n.menuhead{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;padding-bottom:12px;border-bottom:1px solid rgba(232,182,76,.35)}\n.menuhead b{font-size:19px;color:#f6d58a;letter-spacing:.2px}\n.menuclose{background:rgba(19,44,82,.9);border:1px solid rgba(120,170,230,.45);color:#fff;border-radius:11px;width:42px;height:42px;font-size:17px;padding:0;cursor:pointer;line-height:1}\n.menuclose:active{transform:scale(.95)}\n.menulabel{color:#9fb3c8;font-size:11px;font-weight:800;letter-spacing:1.1px;text-transform:uppercase;margin:18px 4px 7px}\n.menudrawer a.mlink{display:flex;align-items:center;gap:12px;color:#eaf1fb;text-decoration:none;font-size:15.5px;font-weight:600;\n  padding:12px;border-radius:13px;border:1px solid rgba(120,170,230,.14);background:rgba(10,26,50,.55);margin-bottom:6px;line-height:1.35}\n.menudrawer a.mlink:hover,.menudrawer a.mlink:active{background:rgba(25,54,96,.9);border-color:rgba(232,182,76,.55)}\n.menudrawer a.mlink:focus-visible,.menuclose:focus-visible,.starbtn:focus-visible{outline:2px solid #e8b64c;outline-offset:2px}\n.menudrawer a.mlink .ic{width:26px;text-align:center;font-size:17px;flex:0 0 auto}\n.menudrawer a.mlink small{display:block;color:#9fb3c8;font-size:11.5px;font-weight:600;margin-top:2px}\n.menudrawer a.mlink.hot{background:linear-gradient(90deg,rgba(232,182,76,.24),rgba(232,182,76,.07));border-color:rgba(232,182,76,.6);color:#f6d58a}\nnav.bottomnav{position:fixed;bottom:0;left:0;right:0;z-index:99990;background:rgba(8,20,40,.97);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);\n  border-top:1px solid rgba(232,182,76,.5);box-shadow:0 -8px 28px rgba(0,0,0,.45);\n  padding-bottom:max(env(safe-area-inset-bottom,0px),var(--bottom-padding,0px));\n  font-family:system-ui,-apple-system,\"Segoe UI\",Roboto,Arial,sans-serif}\n.bottominner{max-width:560px;margin:auto;display:flex;align-items:flex-end}\nnav.bottomnav a{flex:1;text-align:center;color:#cfe0f2;text-decoration:none;padding:9px 2px 10px;font-size:12.5px;font-weight:700;min-height:56px;box-sizing:border-box}\nnav.bottomnav a b{display:block;font-size:20px;line-height:1.25}\nnav.bottomnav a:active{color:#f6d58a}\n.starwrap{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:7px}\n.starbtn{width:50px;height:50px;border-radius:50%;border:2px solid #081426;margin-top:-16px;cursor:pointer;\n  background:radial-gradient(circle at 35% 30%,#f9e0a0,#e8b64c 55%,#c9932e);color:#0a1a3a;font-size:30px;line-height:1;\n  box-shadow:0 10px 26px rgba(232,182,76,.45),0 0 0 2px rgba(232,182,76,.65);display:flex;align-items:center;justify-content:center;padding:0}\n.starbtn:active{transform:scale(.96)}\n.starlabel{color:#f6d58a;font-size:12.5px;font-weight:800;margin-top:3px;letter-spacing:.2px}\n.menudrawer button.mlink{width:100%;box-sizing:border-box;display:flex;align-items:center;gap:12px;color:#eaf1fb;font:inherit;font-size:15.5px;font-weight:700;padding:12px;border-radius:13px;border:1px solid rgba(232,182,76,.6);background:linear-gradient(90deg,rgba(232,182,76,.24),rgba(232,182,76,.07));margin-bottom:6px;line-height:1.35;text-align:left;cursor:pointer}\n.menudrawer button.mlink small{display:block;color:#9fb3c8;font-size:11.5px;font-weight:600;margin-top:2px}\n.menudrawer button.mlink .ic{width:26px;text-align:center;font-size:17px;flex:0 0 auto}\n.menudrawer button.mlink .chev{margin-left:auto;color:#f6d58a;font-size:18px;transition:transform .25s ease}\n.menudrawer button.mlink[aria-expanded=\"true\"] .chev{transform:rotate(180deg)}\n.menudrawer button.mlink:focus-visible{outline:2px solid #e8b64c;outline-offset:2px}\n.mgroup-panel{display:grid;grid-template-rows:0fr;transition:grid-template-rows .3s ease}\n.mgroup-panel.open{grid-template-rows:1fr}\n.mgroup-inner{overflow:hidden;min-height:0;padding-left:14px}\n.mgroup-inner a.mlink{padding:10px 12px;font-size:14.5px}\n@media(prefers-reduced-motion:reduce){.mgroup-panel,.menudrawer button.mlink .chev{transition:none}}\n@media(prefers-reduced-motion:reduce){.menudrawer,.menuoverlay{transition:none}}\nbody{padding-bottom:calc(120px + env(safe-area-inset-bottom,0px))}\n";document.head.appendChild(st);}
var links=
'<div class="menulabel">Trading</div>'+
'<a class="mlink hot" href="/ict-smc-signals/"><span class="ic">🎯</span>ICT/SMC Signals</a>'+
'<button class="mlink mgroup" type="button" aria-expanded="false" aria-controls="starMethodPanel"><span class="ic">⭐</span><span>Star Method<small>Gold aur BTC — 2 methods</small></span><span class="chev" aria-hidden="true">▾</span></button>'+
'<div class="mgroup-panel" id="starMethodPanel" aria-hidden="true"><div class="mgroup-inner">'+
'<a class="mlink" href="/star-method/gold/"><span class="ic">🥇</span>Star Method — Gold</a>'+
'<a class="mlink" href="/star-method/btc/"><span class="ic">₿</span>Star Method — BTC</a>'+
'</div></div>'+
'<button class="mlink mgroup" type="button" aria-expanded="false" aria-controls="starSignalPanel"><span class="ic">⭐</span><span>Star Signal<small>50%+ Methods (4h) — 6 methods</small></span><span class="chev" aria-hidden="true">▾</span></button>'+
'<div class="mgroup-panel" id="starSignalPanel" aria-hidden="true"><div class="mgroup-inner">'+
'<a class="mlink" href="/star-method/gold-momentum/"><span class="ic">🥇</span><span>Gold Momentum<small data-method-stat="gold-momentum" style="display:block;color:#9fb3c8;font-size:11.5px;font-weight:600">Aaj: load…</small></span></a>'+
'<a class="mlink" href="/star-method/gold-donchian/"><span class="ic">📦</span><span>Gold Donchian<small data-method-stat="gold-donchian" style="display:block;color:#9fb3c8;font-size:11.5px;font-weight:600">Aaj: load…</small></span></a>'+
'<a class="mlink" href="/star-method/gold-nykz/"><span class="ic">🗽</span><span>Gold NY Killzone<small data-method-stat="gold-nykz" style="display:block;color:#9fb3c8;font-size:11.5px;font-weight:600">Aaj: load…</small></span></a>'+
'<a class="mlink" href="/star-method/gold-fvg/"><span class="ic">🧲</span><span>Gold FVG + Volume<small data-method-stat="gold-fvg" style="display:block;color:#9fb3c8;font-size:11.5px;font-weight:600">Aaj: load…</small></span></a>'+
'<a class="mlink" href="/star-method/gold-widerange/"><span class="ic">🌊</span><span>Gold Wide Range<small data-method-stat="gold-widerange" style="display:block;color:#9fb3c8;font-size:11.5px;font-weight:600">Aaj: load…</small></span></a>'+
'<a class="mlink" href="/star-method/btc-ema-cross/"><span class="ic">₿</span><span>BTC EMA Cross<small data-method-stat="btc-ema-cross" style="display:block;color:#9fb3c8;font-size:11.5px;font-weight:600">Aaj: load…</small></span></a>'+
'</div></div>'+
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
  var groups=drawer.querySelectorAll('.mgroup');
  function setGroup(btn,open){var panel=document.getElementById(btn.getAttribute('aria-controls'));if(!panel)return;btn.setAttribute('aria-expanded',open?'true':'false');panel.classList.toggle('open',open);panel.setAttribute('aria-hidden',open?'false':'true');}
  function closeGroups(){groups.forEach(function(btn){setGroup(btn,false)});}
  groups.forEach(function(btn){btn.addEventListener('click',function(){setGroup(btn,btn.getAttribute('aria-expanded')!=='true')})});
  function setMenu(open){
    if(!open)closeGroups();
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
if(!window.StarMethods){var ms=document.createElement('script');ms.src='/assets/methods.js?v=20261228e';document.head.appendChild(ms);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
