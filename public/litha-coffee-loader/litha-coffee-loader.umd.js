var LithaCoffeeLoader=(()=>{var o=Object.defineProperty;var c=Object.getOwnPropertyDescriptor;var p=Object.getOwnPropertyNames;var d=Object.prototype.hasOwnProperty;var m=(l,e)=>{for(var t in e)o(l,t,{get:e[t],enumerable:!0})},h=(l,e,t,s)=>{if(e&&typeof e=="object"||typeof e=="function")for(let i of p(e))!d.call(l,i)&&i!==t&&o(l,i,{get:()=>e[i],enumerable:!(s=c(e,i))||s.enumerable});return l};var u=l=>h(o({},"__esModule",{value:!0}),l);var x={};m(x,{LithaCoffeeLoader:()=>a,createLithaCoffeeLoader:()=>g,default:()=>b});var r="litha-coffee-loader-styles",n={espresso:{label:"Espresso",cupWidth:64,liquidColor:"#4a2c1e"},long:{label:"Caf\xE9 long",cupWidth:64,liquidColor:"#6a3d26"},cappuccino:{label:"Cappuccino",cupWidth:88,liquidColor:"#8a5a3a",foam:!0}},f={primary:"#4a2c1e",cream:"#e8d5b7",accent:"#b5651d",surface:"#2b1a12",text:"#fff8ef"};function y(){if(document.getElementById(r))return;let l=document.createElement("style");l.id=r,l.textContent=`
.lcl-overlay {
  position: fixed; inset: 0; z-index: 2147483000;
  display: flex; align-items: center; justify-content: center;
  background: rgba(10, 6, 4, 0.72);
  opacity: 0; transition: opacity .25s ease;
  padding: 1rem;
}
.lcl-overlay.lcl-open { opacity: 1; }
.lcl-modal {
  background: var(--lcl-surface); color: var(--lcl-text);
  border-radius: 20px; padding: 1.75rem 1.5rem 1.5rem;
  width: min(92vw, 320px); text-align: center;
  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  box-shadow: 0 20px 60px rgba(0,0,0,.5);
  transform: translateY(12px) scale(.97); transition: transform .25s ease;
}
.lcl-overlay.lcl-open .lcl-modal { transform: translateY(0) scale(1); }
.lcl-machine { width: 140px; height: 150px; margin: 0 auto; position: relative; }
.lcl-machine-body {
  position: absolute; top: 0; left: 50%; transform: translateX(-50%);
  width: 86px; height: 48px; background: var(--lcl-primary);
  border-radius: 10px 10px 4px 4px;
}
.lcl-machine-body::before {
  content: ''; position: absolute; top: 10px; left: 50%; transform: translateX(-50%);
  width: 14px; height: 14px; border-radius: 50%; background: var(--lcl-accent);
}
.lcl-spout {
  position: absolute; top: 46px; left: 50%; transform: translateX(-50%);
  width: 6px; height: 14px; background: var(--lcl-primary); border-radius: 0 0 3px 3px;
}
.lcl-stream {
  position: absolute; top: 58px; left: 50%; transform: translateX(-50%);
  width: 4px; height: 46px; border-radius: 2px;
  background: linear-gradient(var(--lcl-liquid), var(--lcl-liquid) 50%, transparent 50%);
  background-size: 100% 10px;
  opacity: 0; animation: lcl-flow .5s linear infinite;
}
.lcl-overlay.lcl-pouring .lcl-stream { opacity: 1; }
@keyframes lcl-flow { from { background-position-y: 0; } to { background-position-y: 10px; } }
.lcl-cup {
  position: absolute; bottom: 0; left: 50%; transform: translateX(-50%);
  width: var(--lcl-cup-width, 64px); height: 58px;
  border: 3px solid var(--lcl-cream); border-top: none;
  border-radius: 0 0 14px 14px;
  overflow: hidden; background: rgba(255,255,255,.04);
}
.lcl-cup-fill {
  position: absolute; bottom: 0; left: 0; width: 100%;
  height: var(--lcl-fill, 0%);
  background: var(--lcl-liquid);
  transition: height .4s ease;
}
.lcl-cup-foam {
  position: absolute; left: 0; width: 100%; height: 8px;
  bottom: var(--lcl-fill, 0%);
  background: var(--lcl-cream); opacity: .9; border-radius: 4px;
  transition: bottom .4s ease;
}
.lcl-handle {
  position: absolute; bottom: 10px; right: -16px; width: 16px; height: 22px;
  border: 3px solid var(--lcl-cream); border-left: none; border-radius: 0 10px 10px 0;
}
.lcl-steam span {
  position: absolute; bottom: 58px; width: 4px; height: 14px; border-radius: 4px;
  background: rgba(255,255,255,.5); opacity: 0;
  animation: lcl-steam 2.2s ease-in infinite;
}
.lcl-steam span:nth-child(1) { left: calc(50% - 10px); animation-delay: 0s; }
.lcl-steam span:nth-child(2) { left: calc(50% - 1px); animation-delay: .5s; }
.lcl-steam span:nth-child(3) { left: calc(50% + 8px); animation-delay: 1s; }
@keyframes lcl-steam {
  0% { opacity: 0; transform: translateY(0) scaleX(1); }
  30% { opacity: .6; }
  100% { opacity: 0; transform: translateY(-34px) scaleX(1.6); }
}
.lcl-message { margin: 1rem 0 .25rem; font-weight: 600; min-height: 1.3em; }
.lcl-percent { font-variant-numeric: tabular-nums; opacity: .75; font-size: .9em; }

@media (prefers-reduced-motion: reduce) {
  .lcl-overlay, .lcl-modal, .lcl-cup-fill, .lcl-cup-foam { transition: none !important; }
  .lcl-stream, .lcl-steam span { animation: none !important; opacity: 0 !important; }
}
`,document.head.appendChild(l)}var a=class{constructor(e={}){this.options={message:"Pr\xE9paration en cours\u2026",readyMessage:"Votre caf\xE9 est pr\xEAt ! \u2615",drink:"espresso",messages:null,colors:{},closeOnComplete:!0,autoCloseDelay:1800,container:typeof document<"u"?document.body:null,...e},this._messageTimer=null,this._autoCloseTimer=null,this._lastFocused=null,this._mounted=!1,this._progress=null}_build(){y();let e={...f,...this.options.colors},t=n[this.options.drink]||n.espresso,s=document.createElement("div");s.className="lcl-overlay",s.setAttribute("role","dialog"),s.setAttribute("aria-modal","true"),s.setAttribute("aria-label",t.label),s.style.setProperty("--lcl-primary",e.primary),s.style.setProperty("--lcl-cream",e.cream),s.style.setProperty("--lcl-accent",e.accent),s.style.setProperty("--lcl-surface",e.surface),s.style.setProperty("--lcl-text",e.text),s.style.setProperty("--lcl-liquid",t.liquidColor),s.style.setProperty("--lcl-cup-width",`${t.cupWidth}px`),s.innerHTML=`
      <div class="lcl-modal">
        <div class="lcl-machine">
          <div class="lcl-machine-body"></div>
          <div class="lcl-spout"></div>
          <div class="lcl-stream"></div>
          <div class="lcl-steam"><span></span><span></span><span></span></div>
          <div class="lcl-cup">
            <div class="lcl-cup-fill"></div>
            ${t.foam?'<div class="lcl-cup-foam"></div>':""}
            <div class="lcl-handle"></div>
          </div>
        </div>
        <p class="lcl-message" aria-live="polite"></p>
        <p class="lcl-percent" aria-hidden="true"></p>
      </div>
    `,this._overlay=s,this._fill=s.querySelector(".lcl-cup-fill"),this._foam=s.querySelector(".lcl-cup-foam"),this._messageEl=s.querySelector(".lcl-message"),this._percentEl=s.querySelector(".lcl-percent")}_setMessage(e){this._messageEl&&(this._messageEl.textContent=e)}_cycleMessages(){let e=this.options.messages;if(!e||!e.length)return;let t=0;this._setMessage(e[0]),this._messageTimer=setInterval(()=>{t=(t+1)%e.length,this._setMessage(e[t])},2600)}show(e={}){return Object.assign(this.options,e),this._overlay||this._build(),this._mounted||(this.options.container.appendChild(this._overlay),this._mounted=!0),this._lastFocused=document.activeElement,this._overlay.classList.add("lcl-pouring"),typeof e.progress=="number"?this.setProgress(e.progress):(this._progress=null,this._fill.style.setProperty("--lcl-fill","8%"),this._percentEl.textContent="",this.options.messages?this._cycleMessages():this._setMessage(this.options.message)),requestAnimationFrame(()=>this._overlay.classList.add("lcl-open")),this._overlay.setAttribute("tabindex","-1"),this._overlay.focus(),this}setProgress(e){this._overlay||this._build();let t=Math.max(0,Math.min(100,e));return this._progress=t,this._fill.style.setProperty("--lcl-fill",`${t}%`),this._foam&&this._foam.style.setProperty("--lcl-fill",`${t}%`),this._percentEl.textContent=`${Math.round(t)}%`,t>=100&&this._overlay.classList.remove("lcl-pouring"),this}complete(e){return this.setProgress(100),this._setMessage(e||this.options.readyMessage),this._messageTimer&&clearInterval(this._messageTimer),this.options.closeOnComplete&&(this._autoCloseTimer=setTimeout(()=>this.hide(),this.options.autoCloseDelay)),this}hide(){if(this._messageTimer&&clearInterval(this._messageTimer),this._autoCloseTimer&&clearTimeout(this._autoCloseTimer),!this._overlay||!this._mounted)return this;this._overlay.classList.remove("lcl-open");let e=this._overlay,t=()=>{e.remove(),this._mounted=!1};return e.addEventListener("transitionend",t,{once:!0}),setTimeout(t,300),this._lastFocused&&typeof this._lastFocused.focus=="function"&&this._lastFocused.focus(),this}destroy(){this.hide(),this._overlay=null}};function g(l){return new a(l)}var b=a;return u(x);})();
if (typeof window !== "undefined") { window.LithaCoffeeLoader = Object.assign(LithaCoffeeLoader.default, LithaCoffeeLoader); }
//# sourceMappingURL=litha-coffee-loader.umd.js.map
