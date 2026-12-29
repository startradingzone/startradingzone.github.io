/* Price aur chart EK HI feed par: tv = BINANCE:<feed> (Gold=PAXGUSDT),
   taake oopar wali price aur chart ki price mein farq na aaye.
   Global symbol selector — poori website ek hi selected symbol par chalti hai.
   Choice localStorage "stz-symbol" mein save hoti hai; har page wahi symbol kholta hai.
   Free Binance feed pairs: Gold=PAXGUSDT, BTC, EUR, GBP, ETH.
   USD/JPY ka free Binance pair nahi hai, is liye wo list mein nahi. */
(function () {
  var SYMBOLS = [
    { key: "XAUUSD", icon: "🥇", short: "Gold", label: "Gold (XAUUSD)", feed: "PAXGUSDT", tv: "BINANCE:PAXGUSDT", dec: 2, levelDec: 0, bucket: 1, unit: "oz", whale: 2, absorb: 3 },
    { key: "BTCUSD", icon: "₿", short: "BTC", label: "Bitcoin (BTC)", feed: "BTCUSDT", tv: "BINANCE:BTCUSDT", dec: 1, levelDec: 0, bucket: 10, unit: "BTC", whale: 0.5, absorb: 1 },
    { key: "EURUSD", icon: "€", short: "EUR/USD", label: "EUR/USD", feed: "EURUSDT", tv: "BINANCE:EURUSDT", dec: 5, levelDec: 4, bucket: 0.0005, unit: "EUR", whale: 50000, absorb: 80000 },
    { key: "GBPUSD", icon: "£", short: "GBP/USD", label: "GBP/USD", feed: "GBPUSDT", tv: "BINANCE:GBPUSDT", dec: 5, levelDec: 4, bucket: 0.0005, unit: "GBP", whale: 50000, absorb: 80000 },
    { key: "ETHUSD", icon: "Ξ", short: "ETH", label: "Ethereum (ETH)", feed: "ETHUSDT", tv: "BINANCE:ETHUSDT", dec: 2, levelDec: 0, bucket: 1, unit: "ETH", whale: 20, absorb: 30 }
  ];
  function byKey(k) {
    for (var i = 0; i < SYMBOLS.length; i++) if (SYMBOLS[i].key === k) return SYMBOLS[i];
    return SYMBOLS[0];
  }
  function get() {
    var k = null;
    try { k = localStorage.getItem("stz-symbol"); } catch (e) {}
    return byKey(k);
  }
  function set(key) {
    var s = byKey(key);
    try { localStorage.setItem("stz-symbol", s.key); } catch (e) {}
    paint();
    document.dispatchEvent(new CustomEvent("stz-symbol-change", { detail: { symbol: s } }));
    return s;
  }
  function paint() {
    var cur = get().key;
    Array.prototype.forEach.call(document.querySelectorAll("[data-stz-sym]"), function (b) {
      var on = b.getAttribute("data-stz-sym") === cur;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }
  function render() {
    if (!document.getElementById("stz-sym-style")) {
      var st = document.createElement("style");
      st.id = "stz-sym-style";
      st.textContent =
        ".stzsym{display:flex;flex-wrap:nowrap;gap:6px;justify-content:flex-start;margin:4px auto 2px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;padding:1px 2px}" +
        ".stzsym::-webkit-scrollbar{display:none}" +
        "@media(min-width:560px){.stzsym{justify-content:center}}" +
        ".stzsym button{flex:0 0 auto;white-space:nowrap;border:1px solid rgba(232,182,76,.55);background:rgba(232,182,76,.08);color:#f6d58a;" +
        "font-weight:800;font-size:13px;padding:6px 11px;border-radius:999px;cursor:pointer;min-height:32px}" +
        ".stzsym button.on{background:linear-gradient(180deg,#f6d58a,#e8b64c);color:#231a05;border-color:#e8b64c}" +
        ".stzsym button:active{transform:scale(.97)}";
      document.head.appendChild(st);
    }
    Array.prototype.forEach.call(document.querySelectorAll("[data-symbol-selector]"), function (box) {
      if (box.getAttribute("data-stz-done")) return;
      box.setAttribute("data-stz-done", "1");
      box.classList.add("stzsym");
      box.setAttribute("role", "group");
      box.setAttribute("aria-label", "Symbol select karein");
      SYMBOLS.forEach(function (s) {
        var b = document.createElement("button");
        b.type = "button";
        b.setAttribute("data-stz-sym", s.key);
        b.textContent = s.icon + " " + s.short;
        b.title = s.label;
        b.addEventListener("click", function () { set(s.key); });
        box.appendChild(b);
      });
    });
    paint();
  }
  window.STZ = { SYMBOLS: SYMBOLS, byKey: byKey, get: get, set: set, renderSelector: render };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render);
  else render();
})();
