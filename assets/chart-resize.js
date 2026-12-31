/* Star Forex Zone — adjustable chart size (2026-12-31)
   Har chart ke neeche drag handle + chhote/ bare buttons + Fit Screen.
   Size localStorage mein yaad rehta hai. Chart ka content/logo nahi chhedta. */
(function(){
'use strict';
var css=''
+'.stz-sizebar{display:flex;align-items:center;gap:6px;margin:6px 0 2px;user-select:none;-webkit-user-select:none}'
+'.stz-sizebar .stz-grip{flex:1;height:22px;border-radius:999px;background:rgba(3,105,161,.10);border:1px solid rgba(3,105,161,.25);cursor:ns-resize;touch-action:none;display:flex;align-items:center;justify-content:center;color:#0369a1;font-size:13px;font-weight:800;letter-spacing:2px}'
+'.stz-sizebar .stz-grip:active{background:rgba(3,105,161,.22)}'
+'.stz-sizebar button{flex:0 0 auto;min-width:38px;height:30px;padding:0 10px;border-radius:999px;border:1px solid rgba(3,105,161,.35);background:#ffffff;color:#0369a1;font-size:14px;font-weight:800;cursor:pointer}'
+'.stz-sizebar button:active{background:#e0f2fe}'
+'#tvchart iframe{width:100%!important;height:100%!important}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

function clamp(h){return Math.max(240,Math.min(1800,Math.round(h)));}
function defaultH(el){
  var vh=window.innerHeight||700;
  if(el.id==='tvchart')return clamp(vh-205); /* compact top + search ke baad baqi screen */
  return clamp(Math.max(380,vh*0.62));
}
var resizeTimer=null;
function notify(){
  clearTimeout(resizeTimer);
  resizeTimer=setTimeout(function(){
    try{window.dispatchEvent(new Event('resize'));}catch(e){}
  },120);
}
function setup(el){
  if(!el||el.dataset.stzSize)return;
  el.dataset.stzSize='1';
  var key='stz-chart-h:'+location.pathname+':'+el.id;
  var saved=0;
  try{saved=parseInt(localStorage.getItem(key),10)||0;}catch(e){}
  var cur=saved?clamp(saved):defaultH(el);
  var fit=false,beforeFit=0;
  function apply(h,save){
    cur=clamp(h);
    el.dataset.stzH=String(cur);
    el.style.setProperty('height',cur+'px','important');
    el.style.setProperty('min-height','240px','important');
    el.style.setProperty('max-height','none','important');
    if(save){try{localStorage.setItem(key,String(cur));}catch(e){}}
    notify();
  }
  var bar=document.createElement('div');
  bar.className='stz-sizebar';
  bar.innerHTML='<button type="button" data-a="minus" aria-label="Chart chhota karein">−</button>'
    +'<div class="stz-grip" role="slider" aria-label="Chart size drag karein" title="Drag karke chart kam / zyada karein">⠿ ⠿ ⠿</div>'
    +'<button type="button" data-a="plus" aria-label="Chart bara karein">+</button>'
    +'<button type="button" data-a="fit" aria-label="Chart poori screen par karein">⛶ Fit</button>';
  var anchor=el.closest? (el.closest('.chartrow')||el) : el;
  anchor.parentNode.insertBefore(bar,anchor.nextSibling);
  var fitBtn=bar.querySelector('[data-a="fit"]');
  bar.addEventListener('click',function(ev){
    var b=ev.target.closest?ev.target.closest('button'):null;
    if(!b)return;
    var a=b.getAttribute('data-a');
    if(a==='plus'){fit=false;fitBtn.textContent='⛶ Fit';apply(cur+90,true);}
    else if(a==='minus'){fit=false;fitBtn.textContent='⛶ Fit';apply(cur-90,true);}
    else if(a==='fit'){
      if(!fit){beforeFit=cur;fit=true;fitBtn.textContent='⛶ Normal';
        apply((window.innerHeight||700)-76,false);
        try{el.scrollIntoView({behavior:'smooth',block:'start'});}catch(e){}
      }else{fit=false;fitBtn.textContent='⛶ Fit';apply(beforeFit||defaultH(el),true);}
    }
  });
  var grip=bar.querySelector('.stz-grip'),drag=null;
  grip.addEventListener('pointerdown',function(ev){
    drag={y:ev.clientY,h:cur};
    try{grip.setPointerCapture(ev.pointerId);}catch(e){}
    ev.preventDefault();
  });
  grip.addEventListener('pointermove',function(ev){
    if(!drag)return;
    fit=false;fitBtn.textContent='⛶ Fit';
    apply(drag.h+(ev.clientY-drag.y),false);
  });
  function endDrag(){if(drag){drag=null;apply(cur,true);}}
  grip.addEventListener('pointerup',endDrag);
  grip.addEventListener('pointercancel',endDrag);
  apply(cur,false);
}
function init(){
  ['tvchart','chart','heat','vprofile'].forEach(function(id){
    setup(document.getElementById(id));
  });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
else init();
})();
