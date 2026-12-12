// Rackr page script: finds products on any shopping page, applies the popup's filter.
(() => {
  // after an extension reload the old copy is orphaned: replace it
  const alive = (() => { try { return !!chrome.runtime?.id; } catch { return false; } })();
  if (window.__rackrScan && window.__rackrAlive?.()) return;
  document.getElementById("rackr-root")?.remove();
  window.__rackrScan = true;
  window.__rackrAlive = () => { try { return !!chrome.runtime?.id; } catch { return false; } };
  if (!alive) return;
  const E = globalThis.RackrEngine;
  const gsap = globalThis.gsap;
  var X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';
  var LEFT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>';
  var RIGHT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';
  var MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var CSS = `
.nav{display:flex;gap:6px}.nav .icon:disabled{opacity:.35;cursor:default}
.ask{display:flex;align-items:center;gap:6px;margin:0 22px 10px;padding:5px;border-radius:14px;background:#141417;border:1px solid rgba(255,255,255,.09);box-shadow:0 1px 2px rgba(0,0,0,.3)}
.ask input{flex:1;border:0;outline:0;background:none;font:inherit;font-size:14px;color:#f4f4f5;padding:6px 4px;min-width:0}
.ask .mic,.ask .go{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;flex:none}
.ask .mic{background:#1c1c20;color:#f4f4f5}.ask .go{background:#f4f4f5;color:#141417}
.ask .mic.on{background:#f4f4f5;color:#141417;animation:pulse 1.2s ease-in-out infinite}
@keyframes pulse{50%{box-shadow:0 0 0 6px rgba(255,255,255,.12)}}
.fl{grid-column:1/-1;display:flex;flex-direction:column;gap:14px}
.route{display:flex;align-items:baseline;gap:8px;font-size:20px;font-weight:700;letter-spacing:-.02em}
.acts{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:12px;color:#a1a1aa}.acts a,.acts button{padding:5px 10px;border-radius:999px;border:1px solid rgba(255,255,255,.09);background:#141417;color:#f4f4f5;font:inherit;font-size:12px;font-weight:600;text-decoration:none;cursor:pointer}.acts a:hover,.acts button:hover{border-color:#3f3f46}.acts button:disabled{opacity:.6;cursor:default}.xpl{grid-column:1/-1;display:flex;flex-direction:column;gap:6px;padding:14px 16px;border-radius:16px;background:#141417;border:1px solid rgba(255,255,255,.09)}.xh{margin:4px 0 0;font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#a1a1aa}.xh.as{color:#fb923c}.xr{display:grid;grid-template-columns:72px 1fr;gap:8px;font-size:13px;line-height:1.4}.xr span{color:#a1a1aa}.xr b{font-weight:500;color:#f4f4f5}.cities{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;max-height:292px;overflow:auto;padding:1px 2px 1px 1px;scrollbar-width:thin}.cities.one .city span{display:none}.pickc{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 16px;border-radius:16px;background:#f4f4f5;color:#141417;text-decoration:none}.pickc small{display:block;font-size:11px;color:#71717a;font-weight:600;letter-spacing:.02em;text-transform:uppercase;margin-bottom:3px}.pickc b{font-size:16px;font-weight:700;display:block}.pickc span{font-size:12px;color:#3f3f46}.pickc strong{font-size:20px;font-weight:700;white-space:nowrap}.city{display:flex;flex-direction:column;gap:5px;padding:9px 10px 8px;border-radius:14px;background:#141417;border:1px solid #232327;text-align:left;cursor:pointer;transition:border-color .15s,transform .15s;min-width:0}.city:hover{border-color:#3f3f46;transform:translateY(-1px)}.city .t{display:flex;flex-direction:column;gap:1px}.city b{font-size:13px;font-weight:600;color:#f4f4f5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.city strong{font-size:12.5px;font-weight:600;color:#d4d4d8;white-space:nowrap}.city span{font-size:11.5px;color:#a1a1aa;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.city i{display:block;height:3px;border-radius:2px;background:#232327;overflow:hidden}.city i::after{content:"";display:block;height:100%;width:var(--w);background:#f4f4f5;border-radius:2px}.city.top{background:#f4f4f5;border-color:#f4f4f5}.city.top b,.city.top strong{color:#141417}.city.top span{color:#71717a}.city.top i{background:#d4d4d8}.city.top i::after{background:#141417}.sec{font-size:13px;font-weight:600;color:#f4f4f5;display:flex;justify-content:space-between;align-items:baseline}.sec small{font-weight:500;color:#a1a1aa;font-size:12px}.route small{font-size:13px;font-weight:500;color:#a1a1aa;letter-spacing:0}
.months{display:grid;grid-template-columns:repeat(12,1fr);gap:4px;align-items:end;height:92px}
.months div{display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end;font-size:10px;color:#a1a1aa}
.months i{display:block;width:100%;border-radius:4px 4px 2px 2px;background:rgba(255,255,255,.09);min-height:3px}
.months .best i{background:#f4f4f5}.months .best{color:#f4f4f5;font-weight:700}
.rows{display:flex;flex-direction:column;border-radius:14px;background:#141417;border:1px solid #232327;overflow:hidden}
.row{display:grid;grid-template-columns:28px 1fr auto;gap:10px;align-items:center;padding:12px 14px;text-decoration:none;color:inherit;border-top:1px solid #1c1c20}
.row:first-child{border-top:0}.row:hover{background:#1c1c20}
.row .n{font-size:12px;color:#a1a1aa;font-weight:600}
.row b{font-size:14px;font-weight:600;display:block}.row span{font-size:12px;color:#a1a1aa}
.row .p{font-size:15px;font-weight:700;white-space:nowrap;text-align:right}.row .p em{display:block;font-style:normal;font-size:11px;font-weight:500;color:#a1a1aa}.row .p em.top{color:#4ade80;font-weight:600}
.hint{font-size:13px;color:#a1a1aa;line-height:1.5}
.plan{grid-column:1/-1;display:flex;flex-direction:column;gap:12px;padding:16px;border-radius:18px;background:#141417;border:1px solid rgba(255,255,255,.09)}
.plan .two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}.plan .three{display:grid;grid-template-columns:72px 72px minmax(0,1fr);gap:10px}.plan label{min-width:0}.plan input:not([type=radio]):not([type=checkbox]),.plan select{width:100%;box-sizing:border-box}
.plan label{display:flex;flex-direction:column;gap:4px;font-size:13px}
.plan label>span{font-size:12px;font-weight:600;color:#a1a1aa}
.plan input:not([type=radio]):not([type=checkbox]),.plan select{height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.14);padding:0 10px;font:inherit;font-size:14px;color:#f4f4f5;background:#09090b;min-width:0}
.plan input:focus-visible,.plan select:focus-visible{outline:2px solid rgba(255,255,255,.55);outline-offset:1px}
.seg2{display:flex;gap:6px;padding:3px;border-radius:12px;background:#1c1c20}
.seg2 label{flex:1;flex-direction:row;align-items:center;justify-content:center;gap:6px;padding:8px;border-radius:9px;font-weight:500;cursor:pointer}
.seg2 label:has(input:checked){background:#141417;box-shadow:0 1px 3px rgba(0,0,0,.4)}
.seg2 input{accent-color:#f4f4f5}
.plan .chk{flex-direction:row;align-items:center;gap:8px;font-weight:500}.plan .chk input{accent-color:#f4f4f5;width:16px;height:16px}
.dy{display:flex;flex-direction:column;gap:8px}.dy .lab{font-size:12px;font-weight:600;color:#a1a1aa}
.chips2{display:flex;flex-wrap:wrap;gap:6px}.chips2 .none{font-size:13px;color:#a1a1aa}
.dchip{display:inline-flex;align-items:center;gap:6px;padding:6px 6px 6px 12px;border-radius:999px;background:#f4f4f5;color:#141417;font-size:13px;font-weight:500}
.dchip button{width:20px;height:20px;border-radius:50%;background:rgba(0,0,0,.12);color:#141417;font-size:14px;line-height:1}
.addd{display:flex;gap:8px}.addd input{flex:1}.addb{padding:0 14px;border-radius:10px;background:#1c1c20;font-size:13px;font-weight:600}
.seg2 label{font-size:13px}
.plan .search{height:44px;border-radius:12px;background:#f4f4f5;color:#141417;font-size:15px;font-weight:600}
.pick{display:flex;flex-direction:column;gap:12px;padding:18px;border-radius:18px;background:#f4f4f5;color:#141417}
.pick .lbl{font-size:11px;font-weight:600;letter-spacing:.02em;color:#71717a}
.pick .pk{display:flex;justify-content:space-between;align-items:flex-end;gap:12px}
.pick b{display:block;font-size:19px;font-weight:700;letter-spacing:-.02em}.pick .pk span{font-size:12px;color:#71717a}
.pick strong{font-size:26px;font-weight:700;letter-spacing:-.03em;white-space:nowrap}
.go2{align-self:flex-start;padding:9px 16px;border-radius:999px;background:#141417;color:#f4f4f5;font-size:13px;font-weight:600}
.sec{font-size:12px;font-weight:600;color:#a1a1aa;margin:4px 2px -4px}
.row.dest{grid-template-columns:1fr auto}
.confirm.wide{grid-column:1/-1}
.agent{padding:0 22px;display:flex;flex-direction:column;gap:10px}.agent:empty{display:none}
.log{margin:10px 0 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px;max-height:180px;overflow:auto}
.log li{position:relative;padding-left:20px;font-size:13px;color:#a1a1aa;line-height:1.4}
.log li::before{content:"";position:absolute;left:4px;top:6px;width:7px;height:7px;border-radius:50%;background:#3f3f46}
.log li.now{color:#f4f4f5;font-weight:500}.log li.now::before{background:#f4f4f5;animation:pulse 1.2s infinite}
.confirm{display:flex;flex-direction:column;gap:10px;padding:14px;border-radius:14px;background:#141417;border:1px solid rgba(255,255,255,.09)}
.confirm p{font-size:14px;font-weight:500}.confirm div{display:flex;gap:8px;justify-content:flex-end}
.confirm input{height:38px;border-radius:10px;border:1px solid rgba(255,255,255,.14);padding:0 12px;font:inherit;font-size:14px}
.confirm button{padding:8px 16px;border-radius:10px;font-size:14px;font-weight:600;background:#232327}.confirm .yes{background:#f4f4f5;color:#141417}
.answer{display:flex;flex-direction:column;gap:8px;padding:14px;border-radius:14px;background:#141417;border:1px solid #232327;margin-bottom:6px}
.answer p{font-size:14px;line-height:1.5}
.item{display:grid;grid-template-columns:1fr auto;gap:2px 10px;padding:10px 0;border-top:1px solid #1c1c20;text-decoration:none;color:inherit}
.item b{font-size:13px;font-weight:600}.item em{grid-row:1/3;grid-column:2;align-self:center;font-style:normal;font-weight:700;font-size:14px;white-space:nowrap}
.item span{font-size:12px;color:#a1a1aa}a.item:hover b{text-decoration:underline}
.verify{grid-column:1/-1;justify-self:start;padding:10px 16px;border-radius:12px;background:#f4f4f5;color:#141417;text-decoration:none;font-size:14px;font-weight:600}.hint b{color:#f4f4f5}
:host{all:initial}*{box-sizing:border-box;margin:0;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","RackrPoppins",ui-sans-serif,sans-serif;-webkit-font-smoothing:antialiased}
[hidden]{display:none!important}button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}svg{width:16px;height:16px}
.sheet{position:fixed;top:12px;right:12px;bottom:12px;z-index:2147483647;width:min(520px,calc(100vw - 24px));display:flex;flex-direction:column;background:rgba(9,9,11,.94);backdrop-filter:blur(24px);color:#f4f4f5;border-radius:22px;box-shadow:0 30px 80px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.1);overflow:hidden}
header{display:flex;justify-content:space-between;align-items:flex-start;padding:22px 22px 8px}
h1{font-size:26px;font-weight:700;letter-spacing:-.03em}.sub{color:#a1a1aa;font-size:13px;margin-top:2px}
.icon{display:grid;place-items:center;width:34px;height:34px;border-radius:999px;background:#232327}.icon:hover{background:#2a2a2f}
.status{display:flex;align-items:center;gap:10px;padding:6px 22px 12px;font-size:13px;color:#a1a1aa;border-bottom:1px solid #232327}
.txt{flex:1}.bar{display:block;width:120px;height:3px;border-radius:3px;background:#232327;overflow:hidden;transition:opacity .4s}.bar em{display:block;height:100%;width:0;background:#f4f4f5;transition:width .3s}
.stop{font-size:12px;font-weight:600;padding:4px 10px;border-radius:999px;background:#232327}
.grid{flex:1;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:18px 12px;padding:16px 22px 28px;align-content:start}
.card{text-decoration:none;color:inherit;display:flex;flex-direction:column;gap:5px}
.ph{position:relative;aspect-ratio:3/4;border-radius:12px;overflow:hidden;background:#1c1c20}
.ph img{width:100%;height:100%;object-fit:cover;transition:transform .5s}.card:hover img{transform:scale(1.04)}
.off{position:absolute;top:8px;left:8px;padding:3px 8px;border-radius:999px;background:#f4f4f5;color:#141417;font-size:12px;font-weight:700}
.t{font-size:13px;font-weight:500;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.pr{display:flex;gap:6px;align-items:baseline;font-size:13px;font-weight:600;white-space:nowrap}.pr s{color:#a1a1aa;font-weight:400;font-size:12px}
.sv{font-size:12px;color:#4ade80;font-weight:500}
.empty{grid-column:1/-1;text-align:center;color:#a1a1aa;font-size:14px;padding:36px 0}
.card:focus-visible,button:focus-visible{outline:2px solid rgba(255,255,255,.55);outline-offset:2px}
.srch{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:-6px}.srch span{padding:4px 10px;border-radius:999px;background:#232327;font-size:12px;font-weight:600;color:#f4f4f5}.srch span.dflt{background:transparent;border:1px dashed #52525b;color:#a1a1aa;font-weight:500}.srch .edit{margin-left:auto;font-size:12.5px;font-weight:600;color:#e4e4e7;padding:4px 2px}.srch .edit:hover{text-decoration:underline}
.sk{border-radius:16px;background:linear-gradient(90deg,#232327 25%,#1c1c20 50%,#232327 75%);background-size:200% 100%;animation:shim 1.3s linear infinite}.sk1{height:34px;width:70%;border-radius:999px}.sk2{height:128px}.sk3{height:58px}@keyframes shim{to{background-position:-200% 0}}
.visa{display:flex;flex-direction:column;gap:10px;padding:16px;border-radius:18px;background:#141417;border:1px solid rgba(255,255,255,.09)}
.visa .vh{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}.visa .vh small{display:block;font-size:11px;font-weight:600;color:#a1a1aa;text-transform:uppercase;letter-spacing:.02em}.visa .vh b{font-size:16px;font-weight:700}
.vs{flex:none;padding:5px 10px;border-radius:999px;font-size:12px;font-weight:700;background:#232327;color:#f4f4f5}.vs[data-s=free],.vs[data-s=voa]{background:rgba(74,222,128,.1);color:#4ade80}.vs[data-s=visa]{background:rgba(248,113,113,.1);color:#f87171}.vs[data-s=eta],.vs[data-s=evisa]{background:rgba(255,255,255,.06);color:#fafafa}
.visa .vn{font-size:13px;line-height:1.5;color:#d4d4d8}.vw:empty,.vb:empty,.vl:empty{display:none}.vw p{font-size:13px;line-height:1.45;padding:9px 12px;border-radius:12px;background:rgba(251,146,60,.1);color:#fdba74}
.vl,.vb{display:flex;flex-direction:column;gap:6px}.vb small{font-size:12px;font-weight:600;color:#a1a1aa;margin-top:2px}
.va{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.09);color:#f4f4f5;text-decoration:none;font-size:13px;font-weight:600}.va:hover{border-color:#3f3f46}.va svg{width:14px;height:14px;flex:none}.va.main{background:#f4f4f5;color:#141417;border-color:#f4f4f5}
.vd summary{cursor:pointer;font-size:13px;font-weight:600;color:#f4f4f5}.vd ul{margin:8px 0 0;padding-left:18px;display:flex;flex-direction:column;gap:3px;font-size:13px;color:#d4d4d8}
.vgo{padding:10px;border-radius:12px;background:#232327;font-size:14px;font-weight:600}.vgo:hover{background:#2a2a2f}
.vt{display:flex;flex-direction:column;border-radius:12px;border:1px solid #232327;overflow:hidden}.vr{display:grid;grid-template-columns:110px 1fr auto;gap:8px;align-items:center;padding:9px 12px;border-top:1px solid #1c1c20;font-size:13px}.vr:first-child{border-top:0}.vr span{color:#a1a1aa}.vr b{font-weight:600}.vr button{font-size:12px;font-weight:600;color:#e4e4e7;padding:2px 4px}.vt .hint{padding:10px 12px;font-size:12px}
.vby{font-size:13px;font-weight:600;color:#f4f4f5;padding:8px 12px;border-radius:12px;background:#1c1c20}.va span i{display:block;font-style:normal;font-size:11.5px;font-weight:500;color:#a1a1aa;margin-top:2px}.va.main span i{color:#71717a}
.visa .vf{font-size:11.5px;color:#a1a1aa;line-height:1.45}
.vbad{display:inline-block;align-self:flex-start;margin-top:3px;padding:1px 6px;border-radius:6px;font-style:normal;font-size:10.5px;font-weight:600;background:#232327;color:#d4d4d8}.vbad[data-s=free],.vbad[data-s=voa]{background:rgba(74,222,128,.1);color:#4ade80}.vbad[data-s=visa]{background:rgba(248,113,113,.1);color:#f87171}.vbad[data-s=eta],.vbad[data-s=evisa]{background:rgba(255,255,255,.06);color:#fafafa}.city.top .vbad{background:#d4d4d8;color:#141417}
.vtr:empty{display:none}.vtr{display:flex;flex-direction:column;gap:6px;padding:10px 12px;border-radius:12px;background:#1c1c20}.vtr small{font-size:12px;font-weight:700;color:#f4f4f5}.vtr p{font-size:12.5px;line-height:1.45;color:#d4d4d8}.vtr p.tip{color:#a1a1aa}
.vst,.vph{display:flex;flex-direction:column;gap:6px;padding:10px 12px;border-top:1px solid #1c1c20}.vst b,.vph b{font-size:13px}.vst input{height:34px;border-radius:9px;border:1px solid rgba(255,255,255,.14);padding:0 10px;font:inherit;font-size:13px;background:#09090b;min-width:0}.vst .two{display:grid;grid-template-columns:1fr 1fr;gap:6px}.vht{display:flex;flex-wrap:wrap;gap:6px}.vht a{font-size:12px;font-weight:600;color:#e4e4e7;text-decoration:none}.vht a:hover{text-decoration:underline}.vsave{height:34px;border-radius:9px;background:#f4f4f5;color:#141417;font-size:13px;font-weight:600}.vph .pick{align-self:flex-start;padding:8px 14px;border-radius:9px;background:#232327;font-size:13px;font-weight:600;cursor:pointer}.pv{display:flex;gap:12px;align-items:center}.pv canvas{width:90px;height:auto;border-radius:6px;border:1px solid rgba(255,255,255,.09)}.pv>div{display:flex;flex-direction:column;gap:6px}.pv .dl{font-size:13px;font-weight:600;color:#e4e4e7}.pv small{font-size:11.5px;color:#a1a1aa}
.mlegs{display:flex;flex-direction:column;gap:3px;margin-top:6px}.mlegs p{font-size:12px;color:#52525b;line-height:1.4}.pickc.live small{color:#15803d}
.flg{display:flex;flex-wrap:wrap;gap:4px;margin-top:5px}.flg i{font-style:normal;font-size:11px;font-weight:600;padding:2px 7px;border-radius:6px;background:#232327;color:#d4d4d8}.flg i.warn{background:rgba(251,146,60,.1);color:#fdba74}.flg i.bad{background:rgba(248,113,113,.1);color:#f87171}
.pdet{margin-top:8px;display:flex;flex-direction:column;gap:3px}.pdet p{font-size:12px;color:#52525b;line-height:1.4}.pdet p.src{color:#71717a;font-size:11.5px}.pdet p.alt{color:#15803d;font-size:11.5px}.pickc .flg i{background:#d4d4d8;color:#1c1c20}.pickc .flg i.warn{background:#fdba74;color:#7c2d12}.pickc .flg i.bad{background:#fecaca;color:#7f1d1d}
.itc{display:flex;flex-direction:column;gap:12px;padding:18px;border-radius:20px;background:#141417;border:1px solid rgba(255,255,255,.09);box-shadow:0 1px 2px rgba(0,0,0,.3),0 8px 24px rgba(0,0,0,.3)}
.ith{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}.ith small{display:block;font-size:11px;font-weight:700;letter-spacing:.02em;text-transform:uppercase;color:#a1a1aa}.itc.live .ith small{color:#4ade80}.ith .pl b{display:block;font-size:18px;letter-spacing:-.01em;margin-top:2px}.ith .pl span{font-size:12.5px;color:#a1a1aa}.ith strong{display:block;font-size:26px;letter-spacing:-.02em;text-align:right}.ith .pr2 em{display:block;font-style:normal;font-size:11.5px;color:#a1a1aa;text-align:right}
.itb{display:flex;flex-direction:column;gap:10px}.itsk{padding:14px;border-radius:14px;background:#1c1c20;font-size:13px;color:#a1a1aa}
.leg{padding:12px 14px;border-radius:14px;background:#1a1a1e}.lgh{display:flex;justify-content:space-between;gap:8px;font-size:12px;color:#a1a1aa;margin-bottom:8px}.lgh b{color:#f4f4f5;font-weight:600}
.tl{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:12px}.tp b{display:block;font-size:20px;font-weight:700;letter-spacing:-.02em;line-height:1.1}.tp b sup{font-size:10px;font-weight:700;color:#f87171;margin-left:2px}.tp span{font-size:12px;font-weight:600;color:#a1a1aa}.tp.r{text-align:right}
.ln{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:0}.ln small{font-size:11px;color:#a1a1aa;white-space:nowrap}.ln .lt{font-weight:600;color:#f4f4f5}
.tbar{position:relative;display:block;width:100%;height:2px;background:#3f3f46;border-radius:2px}.tbar::before,.tbar::after{content:"";position:absolute;top:-3px;width:8px;height:8px;border-radius:50%;background:#f4f4f5}.tbar::before{left:-2px}.tbar::after{right:-2px}.tbar u{position:absolute;top:-4px;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:#141417;border:2px solid #f4f4f5;box-sizing:border-box;text-decoration:none}
.steps{margin-top:10px}.steps summary{cursor:pointer;font-size:12px;font-weight:600;color:#e4e4e7;list-style:none}.steps summary::-webkit-details-marker{display:none}.steps summary::after{content:" ▾"}.steps[open] summary::after{content:" ▴"}
.steps ol{list-style:none;margin:10px 0 0;padding:0;position:relative}.steps li{display:grid;grid-template-columns:44px 1fr;gap:10px;position:relative;padding:3px 0}.steps time{font-size:13px;font-weight:700;text-align:right}.steps li div{position:relative;padding-left:16px;border-left:2px solid #52525b}.steps li b{display:block;font-size:13px;font-weight:600}.steps li span{display:block;font-size:11.5px;color:#a1a1aa}
.steps li.pt div::before{content:"";position:absolute;left:-6px;top:4px;width:10px;height:10px;border-radius:50%;background:#f4f4f5}.steps li.fly div{border-left-style:solid;border-left-color:#f4f4f5;padding-top:4px;padding-bottom:6px}.steps li.fly b{font-weight:500;color:#d4d4d8}
.steps li.lay div{border-left:2px dashed #3f3f46;margin:2px 0;padding:6px 0 6px 16px}.steps li.lay b{display:inline-block;font-size:12px;padding:3px 9px;border-radius:8px;background:#232327}.steps li.lay.bad b{background:rgba(248,113,113,.1);color:#f87171}
.itm{display:flex;flex-wrap:wrap;gap:6px}.itm span{font-size:11.5px;color:#a1a1aa;padding:3px 8px;border-radius:7px;background:#1c1c20}.itm span.ok{background:rgba(74,222,128,.1);color:#4ade80}
.italt{padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.05)}.italt b{display:block;font-size:12.5px;color:#fafafa}.italt span{font-size:11.5px;color:#d4d4d8}
.itc .cta{display:flex;align-items:center;justify-content:center;gap:6px;padding:12px;border-radius:14px;background:#f4f4f5;color:#141417;text-decoration:none;font-size:14.5px;font-weight:600}.itc .cta:hover{background:#fff}.itc .cta svg{width:14px;height:14px}
.rmini{display:flex!important;flex-direction:column;gap:1px}.rmini span{display:block;font-size:12px;color:#a1a1aa}
.vmore summary{cursor:pointer;font-size:13px;font-weight:600;color:#e4e4e7;list-style:none;padding:2px 0}.vmore summary::-webkit-details-marker{display:none}.vmore summary::after{content:" ▾"}.vmore[open] summary::after{content:" ▴"}.vmore[open]{display:flex;flex-direction:column;gap:10px}
.fl .sec{color:#f4f4f5;font-size:13px;margin:6px 2px -6px}
.pickc{display:grid;grid-template-columns:1fr auto;align-items:center;gap:10px 14px;padding:16px 18px 14px;border-radius:18px;background:#f4f4f5;color:#141417;text-decoration:none;transition:transform .15s}.pickc:hover{transform:translateY(-1px)}
.pickc .pl{min-width:0}.pickc b{font-size:17px;letter-spacing:-.01em}.pickc .pl span{display:block;margin-top:2px}
.pickc .pr2{text-align:right}.pickc strong{display:block;font-size:24px;letter-spacing:-.02em}.pickc .pr2 em{display:block;font-style:normal;font-size:11.5px;color:#71717a;margin-top:1px}
.pickc.live small{color:#15803d}
.pickc .cta{grid-column:1/-1;display:flex;align-items:center;justify-content:center;gap:6px;padding:10px;border-radius:12px;background:#141417;color:#f4f4f5;font-style:normal;font-size:14px;font-weight:600}.pickc .cta svg{width:14px;height:14px}
.acts .w{display:inline-flex;align-items:center;gap:6px}.acts .w svg{width:14px;height:14px}.acts .w.on{background:#f4f4f5;color:#141417;border-color:#f4f4f5;opacity:1}.acts>span{margin-left:4px}
.months{height:104px}.months button{display:flex;flex-direction:column;align-items:center;gap:3px;height:100%;justify-content:flex-end;font-size:10px;color:#a1a1aa;border-radius:8px;padding:2px 0;cursor:pointer}.months button:hover:not(:disabled) i{background:#3f3f46}.months button:disabled{cursor:default}
.months small{font-size:9.5px;font-weight:600;color:#a1a1aa;white-space:nowrap}.months .best small,.months .best span{color:#f4f4f5;font-weight:700}.months .best i{background:#f4f4f5}
.months .sel{background:#232327}.months .sel i{background:#f4f4f5}.months .sel span,.months .sel small{color:#f4f4f5;font-weight:700}
.chips3{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:-4px}.chip{padding:6px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.09);background:#141417;font-size:12.5px;font-weight:600;color:#f4f4f5}.chip.on{background:#f4f4f5;color:#141417;border-color:#f4f4f5}
.more{align-self:center;padding:8px 16px;border-radius:999px;background:#232327;font-size:13px;font-weight:600;margin-top:-4px}.more:hover{background:#2a2a2f}
.hint.pad{padding:16px;text-align:center}
.row .p em{color:#a1a1aa}
.alf{display:flex;flex-direction:column;gap:10px;padding:16px;border-radius:18px;background:#141417;border:1px solid rgba(255,255,255,.14);box-shadow:0 0 0 4px rgba(255,255,255,.03)}
.alf b{font-size:15px;font-weight:600;letter-spacing:-.01em}.alf p{font-size:12.5px;color:#a1a1aa;line-height:1.5;margin-top:-4px}
.alf label{display:flex;flex-direction:column;gap:5px;font-size:11.5px;font-weight:500;color:#a1a1aa}
.alf input{height:40px;border-radius:11px;border:1px solid rgba(255,255,255,.1);background:#1c1c20;color:#f4f4f5;padding:0 12px;font:inherit;font-size:14px;outline:0;transition:border-color .2s,box-shadow .2s}
.alf input:focus{border-color:rgba(255,255,255,.32);box-shadow:0 0 0 3px rgba(255,255,255,.06)}.alf input::placeholder{color:#71717a}
.alf details{border-radius:12px;border:1px solid rgba(255,255,255,.08);padding:10px 12px}.alf details[open]{display:flex;flex-direction:column;gap:10px}
.alf summary{cursor:pointer;font-size:12.5px;font-weight:600;color:#d4d4d8;list-style:none}.alf summary::-webkit-details-marker{display:none}
.alf small{font-size:11.5px;color:#71717a;line-height:1.45}.alf small a{color:#e4e4e7}.alf small i{font-style:normal;color:#d4d4d8}
.alf .am{font-style:normal;font-size:12px;color:#f87171}.alf .am:empty{display:none}
.alf .ab{display:flex;gap:8px;align-items:center}.alf .go2{background:#fafafa;color:#09090b;border-radius:12px;padding:10px 18px;font-size:13.5px}
.alf .lo{font-size:12.5px;font-weight:500;color:#a1a1aa;padding:8px 10px;border-radius:10px}.alf .lo:hover{color:#f4f4f5;background:#1c1c20}
.acts button.w.on{background:#fafafa;color:#09090b;border-color:#fafafa}
.theme svg{width:15px;height:15px}.theme .sun{display:none}:host([data-theme=light]) .theme .sun{display:block}:host([data-theme=light]) .theme .moon{display:none}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}`;
  var CSS_LIGHT = `
.nav{display:flex;gap:6px}.nav .icon:disabled{opacity:.35;cursor:default}
.ask{display:flex;align-items:center;gap:6px;margin:0 22px 10px;padding:5px;border-radius:14px;background:#fff;border:1px solid #e3e3e8;box-shadow:0 1px 2px rgba(0,0,0,.04)}
.ask input{flex:1;border:0;outline:0;background:none;font:inherit;font-size:14px;color:#1d1d1f;padding:6px 4px;min-width:0}
.ask .mic,.ask .go{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;flex:none}
.ask .mic{background:#f0f0f3;color:#1d1d1f}.ask .go{background:#1d1d1f;color:#fff}
.ask .mic.on{background:#1d1d1f;color:#fff;animation:pulse 1.2s ease-in-out infinite}
@keyframes pulse{50%{box-shadow:0 0 0 6px rgba(29,29,31,.12)}}
.fl{grid-column:1/-1;display:flex;flex-direction:column;gap:14px}
.route{display:flex;align-items:baseline;gap:8px;font-size:20px;font-weight:700;letter-spacing:-.02em}
.acts{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:12px;color:#86868b}.acts a,.acts button{padding:5px 10px;border-radius:999px;border:1px solid #e3e3e8;background:#fff;color:#1d1d1f;font:inherit;font-size:12px;font-weight:600;text-decoration:none;cursor:pointer}.acts a:hover,.acts button:hover{border-color:#c7c7cc}.acts button:disabled{opacity:.6;cursor:default}.xpl{grid-column:1/-1;display:flex;flex-direction:column;gap:6px;padding:14px 16px;border-radius:16px;background:#fff;border:1px solid #e3e3e8}.xh{margin:4px 0 0;font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#86868b}.xh.as{color:#b25000}.xr{display:grid;grid-template-columns:72px 1fr;gap:8px;font-size:13px;line-height:1.4}.xr span{color:#86868b}.xr b{font-weight:500;color:#1d1d1f}.cities{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;max-height:292px;overflow:auto;padding:1px 2px 1px 1px;scrollbar-width:thin}.cities.one .city span{display:none}.pickc{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 16px;border-radius:16px;background:#1d1d1f;color:#fff;text-decoration:none}.pickc small{display:block;font-size:11px;color:#a1a1a6;font-weight:600;letter-spacing:.02em;text-transform:uppercase;margin-bottom:3px}.pickc b{font-size:16px;font-weight:700;display:block}.pickc span{font-size:12px;color:#c7c7cc}.pickc strong{font-size:20px;font-weight:700;white-space:nowrap}.city{display:flex;flex-direction:column;gap:5px;padding:9px 10px 8px;border-radius:14px;background:#fff;border:1px solid #ececf0;text-align:left;cursor:pointer;transition:border-color .15s,transform .15s;min-width:0}.city:hover{border-color:#c7c7cc;transform:translateY(-1px)}.city .t{display:flex;flex-direction:column;gap:1px}.city b{font-size:13px;font-weight:600;color:#1d1d1f;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.city strong{font-size:12.5px;font-weight:600;color:#3a3a3c;white-space:nowrap}.city span{font-size:11.5px;color:#86868b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.city i{display:block;height:3px;border-radius:2px;background:#ececf0;overflow:hidden}.city i::after{content:"";display:block;height:100%;width:var(--w);background:#1d1d1f;border-radius:2px}.city.top{background:#1d1d1f;border-color:#1d1d1f}.city.top b,.city.top strong{color:#fff}.city.top span{color:#a1a1a6}.city.top i{background:#3a3a3c}.city.top i::after{background:#fff}.sec{font-size:13px;font-weight:600;color:#1d1d1f;display:flex;justify-content:space-between;align-items:baseline}.sec small{font-weight:500;color:#86868b;font-size:12px}.route small{font-size:13px;font-weight:500;color:#86868b;letter-spacing:0}
.months{display:grid;grid-template-columns:repeat(12,1fr);gap:4px;align-items:end;height:92px}
.months div{display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end;font-size:10px;color:#86868b}
.months i{display:block;width:100%;border-radius:4px 4px 2px 2px;background:#e3e3e8;min-height:3px}
.months .best i{background:#1d1d1f}.months .best{color:#1d1d1f;font-weight:700}
.rows{display:flex;flex-direction:column;border-radius:14px;background:#fff;border:1px solid #ececf0;overflow:hidden}
.row{display:grid;grid-template-columns:28px 1fr auto;gap:10px;align-items:center;padding:12px 14px;text-decoration:none;color:inherit;border-top:1px solid #f0f0f3}
.row:first-child{border-top:0}.row:hover{background:#f7f7fa}
.row .n{font-size:12px;color:#86868b;font-weight:600}
.row b{font-size:14px;font-weight:600;display:block}.row span{font-size:12px;color:#86868b}
.row .p{font-size:15px;font-weight:700;white-space:nowrap;text-align:right}.row .p em{display:block;font-style:normal;font-size:11px;font-weight:500;color:#86868b}.row .p em.top{color:#1a7f37;font-weight:600}
.hint{font-size:13px;color:#6e6e73;line-height:1.5}
.plan{grid-column:1/-1;display:flex;flex-direction:column;gap:12px;padding:16px;border-radius:18px;background:#fff;border:1px solid #e3e3e8}
.plan .two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}.plan .three{display:grid;grid-template-columns:72px 72px minmax(0,1fr);gap:10px}.plan label{min-width:0}.plan input:not([type=radio]):not([type=checkbox]),.plan select{width:100%;box-sizing:border-box}
.plan label{display:flex;flex-direction:column;gap:4px;font-size:13px}
.plan label>span{font-size:12px;font-weight:600;color:#6e6e73}
.plan input:not([type=radio]):not([type=checkbox]),.plan select{height:40px;border-radius:10px;border:1px solid #d9d9df;padding:0 10px;font:inherit;font-size:14px;color:#1d1d1f;background:#fbfbfd;min-width:0}
.plan input:focus-visible,.plan select:focus-visible{outline:2px solid #0a84ff;outline-offset:1px}
.seg2{display:flex;gap:6px;padding:3px;border-radius:12px;background:#f0f0f3}
.seg2 label{flex:1;flex-direction:row;align-items:center;justify-content:center;gap:6px;padding:8px;border-radius:9px;font-weight:500;cursor:pointer}
.seg2 label:has(input:checked){background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.12)}
.seg2 input{accent-color:#1d1d1f}
.plan .chk{flex-direction:row;align-items:center;gap:8px;font-weight:500}.plan .chk input{accent-color:#1d1d1f;width:16px;height:16px}
.dy{display:flex;flex-direction:column;gap:8px}.dy .lab{font-size:12px;font-weight:600;color:#6e6e73}
.chips2{display:flex;flex-wrap:wrap;gap:6px}.chips2 .none{font-size:13px;color:#86868b}
.dchip{display:inline-flex;align-items:center;gap:6px;padding:6px 6px 6px 12px;border-radius:999px;background:#1d1d1f;color:#fff;font-size:13px;font-weight:500}
.dchip button{width:20px;height:20px;border-radius:50%;background:rgba(255,255,255,.18);color:#fff;font-size:14px;line-height:1}
.addd{display:flex;gap:8px}.addd input{flex:1}.addb{padding:0 14px;border-radius:10px;background:#f0f0f3;font-size:13px;font-weight:600}
.seg2 label{font-size:13px}
.plan .search{height:44px;border-radius:12px;background:#1d1d1f;color:#fff;font-size:15px;font-weight:600}
.pick{display:flex;flex-direction:column;gap:12px;padding:18px;border-radius:18px;background:#1d1d1f;color:#fff}
.pick .lbl{font-size:11px;font-weight:600;letter-spacing:.02em;color:#a1a1a6}
.pick .pk{display:flex;justify-content:space-between;align-items:flex-end;gap:12px}
.pick b{display:block;font-size:19px;font-weight:700;letter-spacing:-.02em}.pick .pk span{font-size:12px;color:#a1a1a6}
.pick strong{font-size:26px;font-weight:700;letter-spacing:-.03em;white-space:nowrap}
.go2{align-self:flex-start;padding:9px 16px;border-radius:999px;background:#fff;color:#1d1d1f;font-size:13px;font-weight:600}
.sec{font-size:12px;font-weight:600;color:#86868b;margin:4px 2px -4px}
.row.dest{grid-template-columns:1fr auto}
.confirm.wide{grid-column:1/-1}
.agent{padding:0 22px;display:flex;flex-direction:column;gap:10px}.agent:empty{display:none}
.log{margin:10px 0 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px;max-height:180px;overflow:auto}
.log li{position:relative;padding-left:20px;font-size:13px;color:#6e6e73;line-height:1.4}
.log li::before{content:"";position:absolute;left:4px;top:6px;width:7px;height:7px;border-radius:50%;background:#c7c7cc}
.log li.now{color:#1d1d1f;font-weight:500}.log li.now::before{background:#1d1d1f;animation:pulse 1.2s infinite}
.confirm{display:flex;flex-direction:column;gap:10px;padding:14px;border-radius:14px;background:#fff;border:1px solid #e3e3e8}
.confirm p{font-size:14px;font-weight:500}.confirm div{display:flex;gap:8px;justify-content:flex-end}
.confirm input{height:38px;border-radius:10px;border:1px solid #d9d9df;padding:0 12px;font:inherit;font-size:14px}
.confirm button{padding:8px 16px;border-radius:10px;font-size:14px;font-weight:600;background:#ececf0}.confirm .yes{background:#1d1d1f;color:#fff}
.answer{display:flex;flex-direction:column;gap:8px;padding:14px;border-radius:14px;background:#fff;border:1px solid #ececf0;margin-bottom:6px}
.answer p{font-size:14px;line-height:1.5}
.item{display:grid;grid-template-columns:1fr auto;gap:2px 10px;padding:10px 0;border-top:1px solid #f0f0f3;text-decoration:none;color:inherit}
.item b{font-size:13px;font-weight:600}.item em{grid-row:1/3;grid-column:2;align-self:center;font-style:normal;font-weight:700;font-size:14px;white-space:nowrap}
.item span{font-size:12px;color:#86868b}a.item:hover b{text-decoration:underline}
.verify{grid-column:1/-1;justify-self:start;padding:10px 16px;border-radius:12px;background:#1d1d1f;color:#fff;text-decoration:none;font-size:14px;font-weight:600}.hint b{color:#1d1d1f}
:host{all:initial}*{box-sizing:border-box;margin:0;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","RackrPoppins",ui-sans-serif,sans-serif;-webkit-font-smoothing:antialiased}
[hidden]{display:none!important}button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}svg{width:16px;height:16px}
.sheet{position:fixed;top:12px;right:12px;bottom:12px;z-index:2147483647;width:min(520px,calc(100vw - 24px));display:flex;flex-direction:column;background:rgba(251,251,253,.96);backdrop-filter:blur(24px);color:#1d1d1f;border-radius:22px;box-shadow:0 30px 80px rgba(0,0,0,.22),0 0 0 1px rgba(0,0,0,.06);overflow:hidden}
header{display:flex;justify-content:space-between;align-items:flex-start;padding:22px 22px 8px}
h1{font-size:26px;font-weight:700;letter-spacing:-.03em}.sub{color:#86868b;font-size:13px;margin-top:2px}
.icon{display:grid;place-items:center;width:34px;height:34px;border-radius:999px;background:#ececf0}.icon:hover{background:#e2e2e7}
.status{display:flex;align-items:center;gap:10px;padding:6px 22px 12px;font-size:13px;color:#6e6e73;border-bottom:1px solid #ececf0}
.txt{flex:1}.bar{display:block;width:120px;height:3px;border-radius:3px;background:#e8e8ed;overflow:hidden;transition:opacity .4s}.bar em{display:block;height:100%;width:0;background:#1d1d1f;transition:width .3s}
.stop{font-size:12px;font-weight:600;padding:4px 10px;border-radius:999px;background:#ececf0}
.grid{flex:1;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:18px 12px;padding:16px 22px 28px;align-content:start}
.card{text-decoration:none;color:inherit;display:flex;flex-direction:column;gap:5px}
.ph{position:relative;aspect-ratio:3/4;border-radius:12px;overflow:hidden;background:#f0f0f3}
.ph img{width:100%;height:100%;object-fit:cover;transition:transform .5s}.card:hover img{transform:scale(1.04)}
.off{position:absolute;top:8px;left:8px;padding:3px 8px;border-radius:999px;background:#1d1d1f;color:#fff;font-size:12px;font-weight:700}
.t{font-size:13px;font-weight:500;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.pr{display:flex;gap:6px;align-items:baseline;font-size:13px;font-weight:600;white-space:nowrap}.pr s{color:#86868b;font-weight:400;font-size:12px}
.sv{font-size:12px;color:#1a7f37;font-weight:500}
.empty{grid-column:1/-1;text-align:center;color:#86868b;font-size:14px;padding:36px 0}
.card:focus-visible,button:focus-visible{outline:2px solid #0a84ff;outline-offset:2px}
.srch{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:-6px}.srch span{padding:4px 10px;border-radius:999px;background:#ececf0;font-size:12px;font-weight:600;color:#1d1d1f}.srch span.dflt{background:transparent;border:1px dashed #d1d1d6;color:#86868b;font-weight:500}.srch .edit{margin-left:auto;font-size:12.5px;font-weight:600;color:#0a66d8;padding:4px 2px}.srch .edit:hover{text-decoration:underline}
.sk{border-radius:16px;background:linear-gradient(90deg,#ececf0 25%,#f5f5f7 50%,#ececf0 75%);background-size:200% 100%;animation:shim 1.3s linear infinite}.sk1{height:34px;width:70%;border-radius:999px}.sk2{height:128px}.sk3{height:58px}@keyframes shim{to{background-position:-200% 0}}
.visa{display:flex;flex-direction:column;gap:10px;padding:16px;border-radius:18px;background:#fff;border:1px solid #e3e3e8}
.visa .vh{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}.visa .vh small{display:block;font-size:11px;font-weight:600;color:#86868b;text-transform:uppercase;letter-spacing:.02em}.visa .vh b{font-size:16px;font-weight:700}
.vs{flex:none;padding:5px 10px;border-radius:999px;font-size:12px;font-weight:700;background:#ececf0;color:#1d1d1f}.vs[data-s=free],.vs[data-s=voa]{background:#e3f6e8;color:#1a7f37}.vs[data-s=visa]{background:#fdecea;color:#b3261e}.vs[data-s=eta],.vs[data-s=evisa]{background:#e8f0fe;color:#0a58ca}
.visa .vn{font-size:13px;line-height:1.5;color:#3a3a3c}.vw:empty,.vb:empty,.vl:empty{display:none}.vw p{font-size:13px;line-height:1.45;padding:9px 12px;border-radius:12px;background:#fff4e5;color:#8a4b00}
.vl,.vb{display:flex;flex-direction:column;gap:6px}.vb small{font-size:12px;font-weight:600;color:#6e6e73;margin-top:2px}
.va{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;border-radius:12px;border:1px solid #e3e3e8;color:#1d1d1f;text-decoration:none;font-size:13px;font-weight:600}.va:hover{border-color:#c7c7cc}.va svg{width:14px;height:14px;flex:none}.va.main{background:#1d1d1f;color:#fff;border-color:#1d1d1f}
.vd summary{cursor:pointer;font-size:13px;font-weight:600;color:#1d1d1f}.vd ul{margin:8px 0 0;padding-left:18px;display:flex;flex-direction:column;gap:3px;font-size:13px;color:#3a3a3c}
.vgo{padding:10px;border-radius:12px;background:#ececf0;font-size:14px;font-weight:600}.vgo:hover{background:#e2e2e7}
.vt{display:flex;flex-direction:column;border-radius:12px;border:1px solid #ececf0;overflow:hidden}.vr{display:grid;grid-template-columns:110px 1fr auto;gap:8px;align-items:center;padding:9px 12px;border-top:1px solid #f0f0f3;font-size:13px}.vr:first-child{border-top:0}.vr span{color:#86868b}.vr b{font-weight:600}.vr button{font-size:12px;font-weight:600;color:#0a66d8;padding:2px 4px}.vt .hint{padding:10px 12px;font-size:12px}
.vby{font-size:13px;font-weight:600;color:#1d1d1f;padding:8px 12px;border-radius:12px;background:#f5f5f7}.va span i{display:block;font-style:normal;font-size:11.5px;font-weight:500;color:#86868b;margin-top:2px}.va.main span i{color:#a1a1a6}
.visa .vf{font-size:11.5px;color:#86868b;line-height:1.45}
.vbad{display:inline-block;align-self:flex-start;margin-top:3px;padding:1px 6px;border-radius:6px;font-style:normal;font-size:10.5px;font-weight:600;background:#ececf0;color:#3a3a3c}.vbad[data-s=free],.vbad[data-s=voa]{background:#e3f6e8;color:#1a7f37}.vbad[data-s=visa]{background:#fdecea;color:#b3261e}.vbad[data-s=eta],.vbad[data-s=evisa]{background:#e8f0fe;color:#0a58ca}.city.top .vbad{background:#3a3a3c;color:#fff}
.vtr:empty{display:none}.vtr{display:flex;flex-direction:column;gap:6px;padding:10px 12px;border-radius:12px;background:#f5f5f7}.vtr small{font-size:12px;font-weight:700;color:#1d1d1f}.vtr p{font-size:12.5px;line-height:1.45;color:#3a3a3c}.vtr p.tip{color:#6e6e73}
.vst,.vph{display:flex;flex-direction:column;gap:6px;padding:10px 12px;border-top:1px solid #f0f0f3}.vst b,.vph b{font-size:13px}.vst input{height:34px;border-radius:9px;border:1px solid #d9d9df;padding:0 10px;font:inherit;font-size:13px;background:#fbfbfd;min-width:0}.vst .two{display:grid;grid-template-columns:1fr 1fr;gap:6px}.vht{display:flex;flex-wrap:wrap;gap:6px}.vht a{font-size:12px;font-weight:600;color:#0a66d8;text-decoration:none}.vht a:hover{text-decoration:underline}.vsave{height:34px;border-radius:9px;background:#1d1d1f;color:#fff;font-size:13px;font-weight:600}.vph .pick{align-self:flex-start;padding:8px 14px;border-radius:9px;background:#ececf0;font-size:13px;font-weight:600;cursor:pointer}.pv{display:flex;gap:12px;align-items:center}.pv canvas{width:90px;height:auto;border-radius:6px;border:1px solid #e3e3e8}.pv>div{display:flex;flex-direction:column;gap:6px}.pv .dl{font-size:13px;font-weight:600;color:#0a66d8}.pv small{font-size:11.5px;color:#86868b}
.mlegs{display:flex;flex-direction:column;gap:3px;margin-top:6px}.mlegs p{font-size:12px;color:#d1d1d6;line-height:1.4}.pickc.live small{color:#7ee2a0}
.flg{display:flex;flex-wrap:wrap;gap:4px;margin-top:5px}.flg i{font-style:normal;font-size:11px;font-weight:600;padding:2px 7px;border-radius:6px;background:#ececf0;color:#3a3a3c}.flg i.warn{background:#fff4e5;color:#8a4b00}.flg i.bad{background:#fdecea;color:#b3261e}
.pdet{margin-top:8px;display:flex;flex-direction:column;gap:3px}.pdet p{font-size:12px;color:#d1d1d6;line-height:1.4}.pdet p.src{color:#a1a1a6;font-size:11.5px}.pdet p.alt{color:#7ee2a0;font-size:11.5px}.pickc .flg i{background:#3a3a3c;color:#f5f5f7}.pickc .flg i.warn{background:#5a3d10;color:#ffd79a}.pickc .flg i.bad{background:#5c1d18;color:#ffb4ab}
.itc{display:flex;flex-direction:column;gap:12px;padding:18px;border-radius:20px;background:#fff;border:1px solid #e3e3e8;box-shadow:0 1px 2px rgba(0,0,0,.04),0 8px 24px rgba(0,0,0,.04)}
.ith{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}.ith small{display:block;font-size:11px;font-weight:700;letter-spacing:.02em;text-transform:uppercase;color:#86868b}.itc.live .ith small{color:#1a7f37}.ith .pl b{display:block;font-size:18px;letter-spacing:-.01em;margin-top:2px}.ith .pl span{font-size:12.5px;color:#6e6e73}.ith strong{display:block;font-size:26px;letter-spacing:-.02em;text-align:right}.ith .pr2 em{display:block;font-style:normal;font-size:11.5px;color:#86868b;text-align:right}
.itb{display:flex;flex-direction:column;gap:10px}.itsk{padding:14px;border-radius:14px;background:#f5f5f7;font-size:13px;color:#6e6e73}
.leg{padding:12px 14px;border-radius:14px;background:#f7f7f9}.lgh{display:flex;justify-content:space-between;gap:8px;font-size:12px;color:#6e6e73;margin-bottom:8px}.lgh b{color:#1d1d1f;font-weight:600}
.tl{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:12px}.tp b{display:block;font-size:20px;font-weight:700;letter-spacing:-.02em;line-height:1.1}.tp b sup{font-size:10px;font-weight:700;color:#b3261e;margin-left:2px}.tp span{font-size:12px;font-weight:600;color:#6e6e73}.tp.r{text-align:right}
.ln{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:0}.ln small{font-size:11px;color:#6e6e73;white-space:nowrap}.ln .lt{font-weight:600;color:#1d1d1f}
.tbar{position:relative;display:block;width:100%;height:2px;background:#c7c7cc;border-radius:2px}.tbar::before,.tbar::after{content:"";position:absolute;top:-3px;width:8px;height:8px;border-radius:50%;background:#1d1d1f}.tbar::before{left:-2px}.tbar::after{right:-2px}.tbar u{position:absolute;top:-4px;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:#fff;border:2px solid #1d1d1f;box-sizing:border-box;text-decoration:none}
.steps{margin-top:10px}.steps summary{cursor:pointer;font-size:12px;font-weight:600;color:#0a66d8;list-style:none}.steps summary::-webkit-details-marker{display:none}.steps summary::after{content:" ▾"}.steps[open] summary::after{content:" ▴"}
.steps ol{list-style:none;margin:10px 0 0;padding:0;position:relative}.steps li{display:grid;grid-template-columns:44px 1fr;gap:10px;position:relative;padding:3px 0}.steps time{font-size:13px;font-weight:700;text-align:right}.steps li div{position:relative;padding-left:16px;border-left:2px solid #d1d1d6}.steps li b{display:block;font-size:13px;font-weight:600}.steps li span{display:block;font-size:11.5px;color:#86868b}
.steps li.pt div::before{content:"";position:absolute;left:-6px;top:4px;width:10px;height:10px;border-radius:50%;background:#1d1d1f}.steps li.fly div{border-left-style:solid;border-left-color:#1d1d1f;padding-top:4px;padding-bottom:6px}.steps li.fly b{font-weight:500;color:#3a3a3c}
.steps li.lay div{border-left:2px dashed #c7c7cc;margin:2px 0;padding:6px 0 6px 16px}.steps li.lay b{display:inline-block;font-size:12px;padding:3px 9px;border-radius:8px;background:#ececf0}.steps li.lay.bad b{background:#fdecea;color:#b3261e}
.itm{display:flex;flex-wrap:wrap;gap:6px}.itm span{font-size:11.5px;color:#6e6e73;padding:3px 8px;border-radius:7px;background:#f5f5f7}.itm span.ok{background:#e3f6e8;color:#1a7f37}
.italt{padding:10px 12px;border-radius:12px;background:#eef6ff}.italt b{display:block;font-size:12.5px;color:#0a58ca}.italt span{font-size:11.5px;color:#3a3a3c}
.itc .cta{display:flex;align-items:center;justify-content:center;gap:6px;padding:12px;border-radius:14px;background:#1d1d1f;color:#fff;text-decoration:none;font-size:14.5px;font-weight:600}.itc .cta:hover{background:#000}.itc .cta svg{width:14px;height:14px}
.rmini{display:flex!important;flex-direction:column;gap:1px}.rmini span{display:block;font-size:12px;color:#6e6e73}
.vmore summary{cursor:pointer;font-size:13px;font-weight:600;color:#0a66d8;list-style:none;padding:2px 0}.vmore summary::-webkit-details-marker{display:none}.vmore summary::after{content:" ▾"}.vmore[open] summary::after{content:" ▴"}.vmore[open]{display:flex;flex-direction:column;gap:10px}
.fl .sec{color:#1d1d1f;font-size:13px;margin:6px 2px -6px}
.pickc{display:grid;grid-template-columns:1fr auto;align-items:center;gap:10px 14px;padding:16px 18px 14px;border-radius:18px;background:#1d1d1f;color:#fff;text-decoration:none;transition:transform .15s}.pickc:hover{transform:translateY(-1px)}
.pickc .pl{min-width:0}.pickc b{font-size:17px;letter-spacing:-.01em}.pickc .pl span{display:block;margin-top:2px}
.pickc .pr2{text-align:right}.pickc strong{display:block;font-size:24px;letter-spacing:-.02em}.pickc .pr2 em{display:block;font-style:normal;font-size:11.5px;color:#a1a1a6;margin-top:1px}
.pickc.live small{color:#7ee2a0}
.pickc .cta{grid-column:1/-1;display:flex;align-items:center;justify-content:center;gap:6px;padding:10px;border-radius:12px;background:#fff;color:#1d1d1f;font-style:normal;font-size:14px;font-weight:600}.pickc .cta svg{width:14px;height:14px}
.acts .w{display:inline-flex;align-items:center;gap:6px}.acts .w svg{width:14px;height:14px}.acts .w.on{background:#1d1d1f;color:#fff;border-color:#1d1d1f;opacity:1}.acts>span{margin-left:4px}
.months{height:104px}.months button{display:flex;flex-direction:column;align-items:center;gap:3px;height:100%;justify-content:flex-end;font-size:10px;color:#86868b;border-radius:8px;padding:2px 0;cursor:pointer}.months button:hover:not(:disabled) i{background:#c7c7cc}.months button:disabled{cursor:default}
.months small{font-size:9.5px;font-weight:600;color:#86868b;white-space:nowrap}.months .best small,.months .best span{color:#1d1d1f;font-weight:700}.months .best i{background:#1d1d1f}
.months .sel{background:#ececf0}.months .sel i{background:#1d1d1f}.months .sel span,.months .sel small{color:#1d1d1f;font-weight:700}
.chips3{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:-4px}.chip{padding:6px 12px;border-radius:999px;border:1px solid #e3e3e8;background:#fff;font-size:12.5px;font-weight:600;color:#1d1d1f}.chip.on{background:#1d1d1f;color:#fff;border-color:#1d1d1f}
.more{align-self:center;padding:8px 16px;border-radius:999px;background:#ececf0;font-size:13px;font-weight:600;margin-top:-4px}.more:hover{background:#e2e2e7}
.hint.pad{padding:16px;text-align:center}
.row .p em{color:#86868b}
.alf{display:flex;flex-direction:column;gap:10px;padding:16px;border-radius:18px;background:#fff;border:1px solid #d9d9df;box-shadow:0 1px 2px rgba(0,0,0,.04)}
.alf b{font-size:15px;font-weight:600;letter-spacing:-.01em}.alf p{font-size:12.5px;color:#6e6e73;line-height:1.5;margin-top:-4px}
.alf label{display:flex;flex-direction:column;gap:5px;font-size:11.5px;font-weight:500;color:#6e6e73}
.alf input{height:40px;border-radius:11px;border:1px solid #e3e3e8;background:#f7f7f9;color:#1d1d1f;padding:0 12px;font:inherit;font-size:14px;outline:0;transition:border-color .2s,box-shadow .2s}
.alf input:focus{border-color:#1d1d1f;box-shadow:0 0 0 3px rgba(0,0,0,.06)}.alf input::placeholder{color:#a1a1a6}
.alf details{border-radius:12px;border:1px solid #ececf0;padding:10px 12px}.alf details[open]{display:flex;flex-direction:column;gap:10px}
.alf summary{cursor:pointer;font-size:12.5px;font-weight:600;color:#3a3a3c;list-style:none}.alf summary::-webkit-details-marker{display:none}
.alf small{font-size:11.5px;color:#86868b;line-height:1.45}.alf small a{color:#1d1d1f}.alf small i{font-style:normal;color:#3a3a3c}
.alf .am{font-style:normal;font-size:12px;color:#b3261e}.alf .am:empty{display:none}
.alf .ab{display:flex;gap:8px;align-items:center}.alf .go2{background:#1d1d1f;color:#fff;border-radius:12px;padding:10px 18px;font-size:13.5px}
.alf .lo{font-size:12.5px;font-weight:500;color:#6e6e73;padding:8px 10px;border-radius:10px}.alf .lo:hover{color:#1d1d1f;background:#f0f0f3}
.acts button.w.on{background:#1d1d1f;color:#fff;border-color:#1d1d1f}
.theme svg{width:15px;height:15px}.theme .sun{display:none}:host([data-theme=light]) .theme .sun{display:block}:host([data-theme=light]) .theme .moon{display:none}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}`;

  const S = { products: [], deep: null, filter: null, loading: false, stop: false, currency: "" };

  // ---------------- generic DOM extraction ----------------
  const SKIP = "script,style,noscript,svg,header,nav,footer,aside,label,select,option,form,#rackr-root,[role=navigation],[role=dialog],[class*=facet i],[class*=refinement i],[id*=refinement i],[class*=breadcrumb i],[class*=minicart i],[class*=sidebar i]";

  // every open shadow root too (web-component storefronts)
  function roots() {
    const out = [document];
    const walk = (r, depth) => {
      if (depth > 4) return;
      for (const el of r.querySelectorAll("*")) if (el.shadowRoot && el.id !== "rackr-root") { out.push(el.shadowRoot); walk(el.shadowRoot, depth + 1); }
    };
    try { walk(document, 0); } catch {}
    return out;
  }
  const NOT_PRICE = /emi|\/\s?mo\b|month|per\s|\/\s?(kg|g|ml|l|unit|pc)\b|cashback|coupon|shipping|delivery|free over|orders? above|cart|subtotal|total|offer price|best price|with code|use code|bank offer|effective price|\bBBS\b|\b(?:deal|member|club|app|extra|coupon|final|nett?|special|lowest) price\b|after coupon|with coupon|get it for/i;
  const visible = (el) => el.getClientRects().length > 0;
  let ownOnly = new WeakSet();
  const priceText = (el) => (ownOnly.has(el) ? [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue).join(" ") : el.textContent);

  function priceElements() {
    const out = new Set();
    for (const r of roots()) {
      const base = r === document ? document.body : r;
      if (!base) continue;
      const tw = document.createTreeWalker(base, NodeFilter.SHOW_TEXT, {
        acceptNode: (n) => (n.nodeValue.length < 60 && /\d|₹|\$|€|£/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
      });
      const checked = new Set();
      while (tw.nextNode()) {
        let el = tw.currentNode.parentElement;
        if (!el || checked.has(el)) continue;
        checked.add(el);
        // "₹" and "1,299" can sit in sibling spans: climb one level if needed
        if (!E.HAS_PRICE.test(el.textContent) && el.parentElement && el.parentElement.textContent.length < 40) el = el.parentElement;
        const t = el.textContent;
        if (t.length > 60 || !E.HAS_PRICE.test(t)) continue;
        const ctx = el.parentElement && el.parentElement.textContent.length < 90 ? el.parentElement.textContent : t;
        if (el.closest(SKIP) || NOT_PRICE.test(ctx) || !visible(el)) continue;
        out.add(el);
        if (out.size > 6000) return [...out];
      }
      // prices split across spans ("₹" + "1,299")
      r.querySelectorAll("[class*=price i],[data-testid*=price i],[itemprop=price]").forEach((el) => {
        const t = el.textContent;
        const ctx = el.parentElement && el.parentElement.textContent.length < 90 ? el.parentElement.textContent : t;
        if (!el.closest(SKIP) && t.length < 80 && /\d/.test(t) && !NOT_PRICE.test(ctx) && visible(el)) out.add(el);
      });
    }
    // keep innermost: drop an element if a child of it is also a price element
    // keep innermost; a parent that also has its own price text ("₹899 <s>₹2,999</s>") stays, read by its own text only
    const drop = new Set();
    for (const el of out) for (let p = el.parentElement, i = 0; p && i < 6; p = p.parentElement, i++) if (out.has(p)) drop.add(p);
    ownOnly = new WeakSet();
    for (const p of drop) {
      const own = [...p.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue).join(" ");
      if (E.HAS_PRICE.test(own)) { ownOnly.add(p); drop.delete(p); }
    }
    return [...out].filter((el) => !drop.has(el));
  }

  let memo = new Map();
  const cached = (k, el, fn) => { let m = memo.get(el); if (!m) memo.set(el, (m = {})); return k in m ? m[k] : (m[k] = fn()); };
  function hasPrice(el) {
    return cached("hp", el, () => E.HAS_PRICE.test(el.textContent) || !!el.querySelector("[class*=price i],[itemprop=price]"));
  }

  const letters = (t) => t.replace(/(₹|rs\.?|inr|\$|usd|€|£)\s?[\d,.]+|[\d,.]+\s?(₹|€|£|inr)|\(?\d+%\s?off\)?/gi, "").replace(/[^\p{L}]/gu, "").length;
  const LINK = (n) => n.tagName === "A" || n.querySelector("a[href]") || n.closest("a[href]");
  // one product's worth of prices: few distinct values, modest text
  const single = (n) => cached("sg", n, () => {
    const t = n.textContent;
    return t.length <= 8000 && new Set(E.findPrices(t)).size <= 4;
  });
  const lettersOf = (n) => cached("lt", n, () => letters(n.textContent));
  const linked = (n) => cached("ln", n, () => !!LINK(n));
  function cardFor(el) {
    let node = el, fallback = null, best = null;
    for (let depth = 0; node && node !== document.body && depth < 14; depth++, node = node.parentElement) {
      const parent = node.parentElement;
      if (!parent) break;
      if (!single(node)) break;
      const rich = lettersOf(node) >= 3; // has a title, not just prices
      if (!fallback && rich && linked(node) && node.querySelector("img,picture,[style*=background-image]")) fallback = node;
      if (!rich || !linked(node)) continue;
      let alike = 0;
      for (const c of parent.children) {
        if (c !== node && c.tagName === node.tagName && hasPrice(c) && lettersOf(c) >= 3) alike++;
        if (alike >= 2) { best = node; break; }
      }
    }
    return best || fallback;
  }

  let struckCache = new WeakMap();
  function isStruck(el, card) {
    for (let n = el; n && n !== card; n = n.parentElement) {
      if (/^(S|DEL|STRIKE)$/.test(n.tagName)) return true;
      let td = struckCache.get(n);
      if (td === undefined) { td = getComputedStyle(n).textDecorationLine || ""; struckCache.set(n, td); }
      if (td && td.includes("line-through")) return true;
      if (/strike|line-?through|crossed|compare|mrp|(old|was|original|regular|list|before|full|retail)[-_ ]?price|price[-_ ]?(old|was|before|regular|original|full|compare)|price--regular|a-text-price/i.test(n.className + " " + (n.getAttribute("data-testid") || ""))) return true;
    }
    return false;
  }

  function imgOf(card) {
    const img = [...card.querySelectorAll("img")].find((i) => !/data:|sprite|icon|logo|badge|rating/i.test((i.currentSrc || i.src || "") + i.className)) || card.querySelector("img");
    if (img) {
      const src = [img.currentSrc, img.src, img.dataset.src, img.dataset.lazySrc, img.dataset.original, img.getAttribute("data-srcset")?.split(" ")[0], img.srcset?.split(" ")[0]].find((u) => u && !u.startsWith("data:"));
      if (src) return { src, alt: img.alt };
    }
    const bg = card.querySelector("[style*=background-image]");
    const m = bg?.style.backgroundImage.match(/url\(["']?(.*?)["']?\)/);
    if (!m) { const so = card.querySelector("source[srcset],source[data-srcset]"); const u = (so?.srcset || so?.dataset.srcset || "").split(" ")[0]; if (u) return { src: u, alt: img?.alt || "" }; }
    return { src: m ? m[1] : "", alt: img?.alt || "" };
  }

  function titleOf(card, alt) {
    const parts = [];
    for (const h of card.querySelectorAll("h1,h2,h3,h4,[class*=brand i],[class*=title i],[class*=name i],[class*=product-product]")) {
      const t = h.textContent.trim().replace(/\s+/g, " ");
      if (!t || t.length > 120 || E.HAS_PRICE.test(t) || parts.some((p) => p.includes(t) || t.includes(p))) continue;
      parts.push(t);
      if (parts.length === 2) break;
    }
    const clean = (t) => t.replace(/^(sponsored( ad)?|ad\b|bestseller|new arrival|new in|trending)\s*[-:|·]?\s*/i, "").trim();
    const good = parts.map(clean).filter((t) => t.length > 2 && !/^(sponsored|bazaar|ad|new|sale|bestseller|trending|only on \w+)$/i.test(t));
    if (good.length) return good.join(" ");
    if (alt) return alt;
    const a = card.querySelector("a[title]");
    return (a?.title || card.querySelector("a")?.textContent || "").trim().replace(/\s+/g, " ").slice(0, 140);
  }

  // star rating (out of 5) and review count from a card: Amazon, Flipkart, Myntra, Zomato, Swiggy, Booking (out of 10), Airbnb, Google...
  function ratingOf(card, text) {
    let r = null, n = null;
    for (const el of card.querySelectorAll("[aria-label],[title],[class*=rating i],[class*=star i],[data-testid*=rating i],[itemprop=ratingValue],[class*=review-score i],[class*=score i]")) {
      const a = `${el.getAttribute("aria-label") || ""} ${el.getAttribute("title") || ""} ${el.getAttribute("content") || ""} ${el.children.length < 4 ? el.textContent : ""}`;
      const m = a.match(/(\d(?:[.,]\d{1,2})?)\s*(?:out of|\/|of)\s*(5|10)\b/i) || a.match(/\brat(?:ed|ing)[: ]*(\d(?:[.,]\d)?)\b/i) || a.match(/\bscored?\s*(\d{1,2}(?:[.,]\d)?)\b/i) || (/rating|star|score/i.test(el.className + (el.getAttribute("data-testid") || "")) && a.trim().match(/^(\d(?:[.,]\d)?)\b/));
      if (m) { let v = parseFloat(m[1].replace(",", ".")); const scale = +(m[2] || 0) || (v > 5 && v <= 10 ? 10 : 5); if (scale === 10) v = v / 2; if (v > 0 && v <= 5) { r = Math.round(v * 10) / 10; break; } }
    }
    if (r == null) { const m = text.match(/(?:^|\s)([1-5][.,]\d)\s*(?:★|⭐|stars?\b|\(|\n\s*\(?[\d,.]+k?\s*\)?\s*(?:ratings?|reviews?))/i) || text.match(/(?:★|⭐)\s*([1-5](?:[.,]\d)?)/); if (m) r = parseFloat(m[1].replace(",", ".")); }
    const rv = text.match(/([\d,.]+)\s*(k|l|lakh)?\+?\s*(?:ratings?|reviews?|votes?)\b/i) || (r != null ? text.match(/\(\s*([\d,.]+)\s*(k|l)?\s*\)/i) : null);
    if (rv) { n = parseFloat(rv[1].replace(/,/g, "")); if (/^k$/i.test(rv[2] || "")) n *= 1000; if (/^(l|lakh)$/i.test(rv[2] || "")) n *= 100000; n = Math.round(n); if (!(n > 0 && n < 5e8)) n = null; }
    return { rating: r, reviews: n };
  }

  function extract() {
    try { return extractInner(); } catch (e) { console.warn("[rackr]", e); return []; }
  }
  function extractInner() {
    struckCache = new WeakMap();
    memo = new Map();
    const cards = new Map();
    for (const el of priceElements()) {
      const c = cardFor(el);
      if (!c) continue;
      if (!cards.has(c)) cards.set(c, []);
      cards.get(c).push(el);
    }
    // drop cards that contain other cards
    const list = [...cards.keys()];
    const inner = list.filter((c) => !list.some((o) => o !== c && c.contains(o)));
    const products = [];
    const seen = new Set();
    for (const card of inner) {
      const els = cards.get(card);
      const struck = [], live = [];
      let currency = "";
      for (const el of els) {
        const t = priceText(el);
        const ps = E.findPrices(t);
        if (!ps.length) { const n = E.parseNumber(t); if (n && /\d/.test(t) && t.length < 20) ps.push(n); }
        currency = currency || E.currencyOf(t);
        (isStruck(el, card) ? struck : live).push(...ps);
      }
      const all = [...live, ...struck];
      if (!all.length) continue;
      const price = live.length ? Math.min(...live) : Math.min(...all);
      let original = struck.length ? Math.max(...struck) : null;
      if (!original && live.length > 1 && Math.max(...live) > price * 1.03) original = Math.max(...live);
      if (original && original <= price) original = null;
      const text = card.innerText || card.textContent;
      if (original && original > price * 20) original = null; // parse glitch, not a 95% sale
      // the card's own "(69% off)" label wins: pick the shown price that matches it, not a coupon-only one
      const explicit = E.explicitDiscount(text);
      let price2 = price;
      if (explicit && original) {
        const target = original * (1 - explicit / 100);
        const near = live.concat(price).reduce((a, b) => (Math.abs(b - target) < Math.abs(a - target) ? b : a), price);
        if (Math.abs(near - target) / target < 0.06) price2 = near;
      }
      const discount = E.discountOf(price2, original, explicit);
      const { src, alt } = imgOf(card);
      const link = card.closest("a[href]") || card.querySelector("a[href]");
      const url = link ? link.href : "";
      const title = titleOf(card, alt);
      const key = url ? url.split(/[?#]/)[0] : (src || "") + "|" + title + "|" + price;
      if (seen.has(key)) continue;
      seen.add(key);
      S.currency = S.currency || currency;
      const { rating, reviews } = ratingOf(card, text);
      products.push({ id: key, title, url, img: src, price: price2, original, discount, currency, rating, reviews, el: card, desc: text.slice(0, 300) });
    }
    return products;
  }

  // ---------------- H&M deep scan (all pages via its JSON) ----------------
  const HM = {
    ok: () => /(^|\.)hm\.com$/.test(location.hostname) && !!document.getElementById("__NEXT_DATA__") && /\.html$/.test(location.pathname),
    async run(progress) {
      const id = JSON.parse(document.getElementById("__NEXT_DATA__").textContent).buildId;
      const path = location.pathname.replace(/^\//, "").replace(/\.html$/, "");
      const q = new URLSearchParams(location.search);
      const page = async (n) => {
        q.set("page", n);
        const r = await fetch(`${location.origin}/hm-product-listing/_next/data/${id}/${path}.json?${q}`, { credentials: "include" });
        if (!r.ok) throw new Error(`H&M ${r.status}`);
        return (await r.json())?.pageProps?.plpProps?.productListingSectionProps?.productListingData;
      };
      const first = await page(1);
      if (!first?.hits) throw new Error("No product list on this page");
      const total = Math.min(first.totalHits || 0, 150 * 36);
      const pages = Math.ceil(total / 36);
      const out = new Map();
      const add = (hits) => (hits || []).forEach((h) => out.set(h.articleCode, HM.slim(h)));
      add(first.hits);
      let next = 2, done = 1;
      await Promise.all(Array.from({ length: 4 }, async () => {
        while (next <= pages && !S.stop) {
          const n = next++;
          try { add((await page(n))?.hits); } catch {}
          progress(`Scanning all of H&M: ${out.size} / ${total}`, ++done / pages);
        }
      }));
      return [...out.values()];
    },
    slim(h) {
      const red = (h.prices || []).find((x) => x.priceType === "redPrice");
      const white = (h.prices || []).find((x) => x.priceType === "whitePrice");
      const price = red ? red.price : (white || (h.prices || [])[0] || {}).price;
      const original = red && white ? white.price : null;
      const explicit = parseInt(String(h.discountPercentage || "").replace(/\D/g, "")) || 0;
      return {
        id: h.articleCode, title: String(h.title || "").replace(/\s+/g, " ").trim(), url: location.origin + h.pdpUrl,
        img: h.imageModelSrc || h.imageProductSrc, img2: h.imageProductSrc, price, original,
        discount: E.discountOf(price, original, explicit), currency: "₹",
        color: (h.swatches || []).map((s) => s.colorName).join(" "), category: h.category || "",
        desc: (h.galleryImages || []).map((g) => g.altText).filter(Boolean).join(" "),
      };
    },
  };

  // ---------------- auto load more (infinite scroll / "load more" buttons) ----------------
  async function loadMore(progress) {
    const all = new Map();
    const merge = () => { for (const p of extract()) all.set(p.id, p); return all.size; };
    let stable = 0, last = merge();
    const t0 = Date.now();
    for (let round = 0; round < 400 && stable < 3 && !S.stop && Date.now() - t0 < 150000 && all.size < 3000; round++) {
      window.scrollBy({ top: Math.max(600, innerHeight * 0.9), behavior: "instant" });
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 50) {
        // only in-page "load more" controls: never a link that leaves the page
        const btn = [...document.querySelectorAll("button,[role=button],a")].find((b) => {
          if (!/^(load|show|view|see) more\b|^more (products|items|results)$/i.test(b.textContent.trim()) || !b.offsetParent || b.closest("#rackr-root") || b.disabled) return false;
          if (b.tagName !== "A") return true;
          const h = b.getAttribute("href") || "";
          return !h || h === "#" || h.startsWith("javascript:");
        });
        if (btn) btn.click();
        await new Promise((r) => setTimeout(r, 1200));
        const n = merge();
        stable = n > last ? 0 : stable + 1;
        last = n;
      } else {
        await new Promise((r) => setTimeout(r, 250));
        last = merge();
      }
      progress(`Loading more products… ${all.size} found`, Math.min(0.95, (Date.now() - t0) / 150000));
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    return [...all.values()];
  }

  // ---------------- Skyscanner: cheapest dates across months ----------------
  const FLY = {
    ok: () => { const y = /(^|\.)skyscanner\./.test(location.hostname); if (y) try { chrome.storage.local.set({ skyHost: location.origin }); } catch {} return y; },
    culture() {
      const c = decodeURIComponent((document.cookie.match(/(?:^|; )ssculture=([^;]+)/) || [])[1] || "");
      const get = (k) => (c.match(new RegExp(k + ":+([^&|;]+)")) || [])[1];
      const tld = location.hostname.split(".skyscanner.")[1] || "net";
      const byTld = { "co.in": ["IN", "INR"], "com": ["US", "USD"], "co.uk": ["UK", "GBP"], "net": ["UK", "GBP"], "ae": ["AE", "AED"], "com.au": ["AU", "AUD"], "ca": ["CA", "CAD"], "com.sg": ["SG", "SGD"] }[tld] || ["UK", "GBP"];
      return { market: get("market") || byTld[0], currency: get("currency") || byTld[1], locale: get("locale") || "en-GB" };
    },
    fromUrl() {
      const m = location.pathname.match(/\/transport\/flights\/([a-z0-9]{3,4})\/([a-z0-9]{3,4})?/i);
      return m ? { from: m[1].toUpperCase(), to: (m[2] || "").toUpperCase() } : {};
    },
    // 30-minute cache so repeat searches don't hit Skyscanner again (fewer "are you human" checks)
    cache(key, val) {
      try {
        const k = "rackr:" + key;
        if (val === undefined) { const c = JSON.parse(sessionStorage.getItem(k) || "null"); return c && Date.now() - c.t < 30 * 60 * 1000 ? c.v : undefined; }
        sessionStorage.setItem(k, JSON.stringify({ t: Date.now(), v: val }));
      } catch {}
      return val;
    },
    async get(url) {
      const hit = FLY.cache(url);
      if (hit !== undefined) return hit;
      const j = await FLY.getLive(url);
      return FLY.cache(url, j);
    },
    async getLive(url) {
      const r = await fetch(url, { credentials: "include", headers: { accept: "application/json" } });
      if (r.status === 403 || r.status === 429) {
        let to = "";
        try { to = (await r.json()).redirect_to || ""; } catch {}
        const err = new Error("Skyscanner wants to check you're human. Open the check, solve it, then ask again.");
        err.verify = to ? new URL(to, location.origin).href : location.href;
        throw err;
      }
      if (!r.ok) throw new Error(`Skyscanner returned ${r.status}`);
      return r.json();
    },
    async place(q, c) {
      q = q.trim();
      const known = CITIES[q.toLowerCase().replace(/\s+(city|airport)$/, "")];
      if (known) return { id: known[0], code: known[0], name: known[1] };
      if (/^[a-z]{3,4}$/i.test(q) && q === q.toUpperCase()) { const nm = Object.values(CITIES).find((v) => v[0] === q); const ap = globalThis.RackrAsk.AIRPORTS_IN.find((a) => a.code === q); const wa = !nm && !ap && globalThis.RackrWorld ? globalThis.RackrWorld.list.find((a) => a.code === q) : null; return { id: q, code: q, name: ap ? ap.city : nm && nm[1] && nm[1] !== q ? nm[1] : wa && wa.city ? wa.city : q, geo: ap && ap.geo }; }
      const list = await FLY.get(`/g/autosuggest-search/api/v1/search-flight/${c.market}/${c.locale}/${encodeURIComponent(q)}`);
      // only accept a suggestion whose own name matches what was typed (no "north india" -> Amsterdam via "North Holland")
      const n = (v) => String(v || "").toLowerCase().replace(/[^a-z]/g, "");
      const key = n(q);
      const hit = (list || []).find((h) => [h.PlaceName, h.CityName, h.IataCode, h.PlaceId].some((v) => n(v) && (n(v) === key || n(v).startsWith(key) || (key.length > 4 && key.startsWith(n(v))))))
        || (list || []).find((h) => [h.PlaceName, h.CityName].some((v) => key.length >= 4 && n(v).slice(0, 4) === key.slice(0, 4))); // small typos like "dubay"
      if (!hit) throw new Error(`Couldn't find an airport for "${q}". Try a city or airport name.`);
      return { id: hit.PlaceId, code: hit.IataCode || hit.PlaceId, name: hit.CityName || hit.PlaceName || hit.PlaceId, geo: hit.GeoId };
    },
    // Skyscanner's numeric place id, needed by the explore API
    async geo(p, c) {
      if (p.geo) return p.geo;
      const A = globalThis.RackrAsk;
      if (A.GEO[p.code]) return (p.geo = A.GEO[p.code]);
      const k = "rackr:geo:" + p.code;
      try { const g = localStorage.getItem(k); if (g) return (p.geo = g); } catch {}
      const list = await FLY.get(`/g/autosuggest-search/api/v1/search-flight/${c.market}/${c.locale}/${encodeURIComponent(p.code)}`).catch(() => []);
      const hit = (list || []).find((h) => h.PlaceId === p.code);
      if (hit) try { localStorage.setItem(k, hit.GeoId); } catch {}
      return (p.geo = hit ? hit.GeoId : null);
    },
    // cheapest cities in a country from one airport (Skyscanner's own explore API, same as its "Explore China" page)
    // Skyscanner's explore API (what its "Explore" pages use). dest "everywhere" returns countries, a country returns its cities.
    // Prices follow the passengers/cabin asked for, and are round-trip totals when intent.roundTrip.
    async radar(c, originGeo, destGeo, dates, intent = {}) {
      const leg = (o, d) => ({ legOrigin: { "@type": "entity", entityId: o }, legDestination: d === "everywhere" ? { "@type": "everywhere" } : { "@type": "entity", entityId: d }, dates });
      const legs = [leg(originGeo, destGeo)];
      if (intent.roundTrip && destGeo !== "everywhere") legs.push({ legOrigin: { "@type": "entity", entityId: destGeo }, legDestination: { "@type": "entity", entityId: originGeo }, dates: { "@type": "anytime" } });
      const childAges = [...Array(intent.children || 0).fill(8), ...Array(intent.infants || 0).fill(1)];
      const cabin = { premiumeconomy: "PREMIUM_ECONOMY", business: "BUSINESS", first: "FIRST" }[intent.cabin] || "ECONOMY";
      const ck = `radar2:${c.market}:${c.currency}:${originGeo}:${destGeo}:${JSON.stringify(dates)}:${intent.roundTrip ? 1 : 0}:${intent.adults || 1}:${childAges.join(",")}:${cabin}`;
      const hit = FLY.cache(ck);
      if (hit !== undefined) return hit;
      const r = await fetch("/g/radar/api/v2/web-unified-search/", {
        method: "POST", credentials: "include",
        headers: { "content-type": "application/json", accept: "application/json", "X-Skyscanner-ChannelId": "banana", "X-Skyscanner-Market": c.market, "X-Skyscanner-Locale": c.locale, "X-Skyscanner-Currency": c.currency },
        body: JSON.stringify({ cabinClass: cabin, childAges, adults: intent.adults || 1, legs, options: { includePricingOptions: true } }),
      });
      if (r.status === 403 || r.status === 429) { const e = new Error("Skyscanner wants to check you're human. Open the check, solve it, then ask again."); e.verify = location.href; throw e; }
      if (!r.ok) return [];
      const j = await r.json();
      const block = j.countryDestination || j.everywhereDestination || Object.values(j).find((v) => v && Array.isArray(v.results)) || {};
      const out = (block.results || []).filter((x) => x.type === "LOCATION" && x.content && x.content.flightQuotes && x.content.flightQuotes.cheapest).map((x) => {
        const l = x.content.location, q = x.content.flightQuotes;
        const sky = String(l.skyCode || "");
        const code = l.type === "Nation" ? sky.toLowerCase() : sky; // city code like CSHA / CIXA; turned into a calendar code by cityCode()
        return { city: l.name, code, geo: l.id, nation: l.type === "Nation", continent: l.continent && l.continent.code, cheapest: q.cheapest && q.cheapest.rawPrice, direct: q.direct && q.direct.rawPrice };
      });
      return FLY.cache(ck, out);
    },
    // what a place name means: a country (any in the world), a group of countries, or a list of airports
    async side(q, c, dest) {
      const A = globalThis.RackrAsk;
      const g = A.groupOf(q);
      if (g) return { kind: "group", group: g };
      // a whole country as destination is explored city by city; as origin it expands to its airports
      if (dest && A.countryOf(q)) return { kind: "country", ctry: { ...A.countryOf(q) } };
      if (A.regionOf(q)) return { kind: "airports", list: await FLY.places(q, c) };
      const known = A.countryOf(q);
      if (known) return { kind: "country", ctry: { ...known } };
      if (!/^[A-Z]{3,4}$/.test(q) && !CITIES[q.toLowerCase().replace(/\s+(city|airport)$/, "")]) {
        const list = await FLY.get(`/g/autosuggest-search/api/v1/search-flight/${c.market}/${c.locale}/${encodeURIComponent(q)}`).catch(() => []);
        const h = (list || [])[0];
        const n = (v) => String(v || "").toLowerCase().replace(/[^a-z]/g, "");
        if (h && /^[A-Z]{2}$/.test(h.PlaceId) && !h.CityId && (n(h.PlaceName).startsWith(n(q)) || n(q).startsWith(n(h.PlaceName))))
          return { kind: "country", ctry: { name: h.PlaceName, cc: h.PlaceId.toLowerCase(), geo: h.GeoId, airports: [] } };
      }
      return { kind: "airports", list: await FLY.places(q, c) };
    },
    MAX_ORIGINS: 120,
    // Skyscanner city code (CSHA, CIXA) -> code its calendar and links accept: the city itself if it has several airports, else its airport
    async cityCode(c, name, sky) {
      const list = await FLY.get(`/g/autosuggest-search/api/v1/search-flight/${c.market}/${c.locale}/${encodeURIComponent(name)}`).catch(() => []);
      const hits = (list || []).filter((h) => h.CityId === sky);
      if (hits.some((h) => h.PlaceId === sky)) return sky;
      return hits[0] ? hits[0].PlaceId : sky;
    },
    // "anywhere": every country with fares from these airports (cheapest first), then the cities in the best ones.
    // "abroad" leaves out the home country, "domestic" searches only inside it, "visa free" keeps visa-free countries.
    anySide(intent, froms, fs) {
      const A = globalThis.RackrAsk, W = globalThis.RackrWorld;
      const homeCc = fs.kind === "country" ? fs.ctry.cc : froms.some((o) => (A.GEO || {})[o.code]) ? "in" : ((W && W.list.find((a) => a.code === froms[0].code)) || {}).cc;
      const home = homeCc && (Object.values({ india: A.countryOf("india") }).find((x) => x && x.cc === homeCc.toLowerCase()) || { name: (W && W.countries[homeCc.toUpperCase()]) || homeCc.toUpperCase(), cc: homeCc.toLowerCase(), airports: [] });
      if (intent.scope === "domestic" && home) return { kind: "country", ctry: { ...home } };
      // "india to anywhere": from a whole country, anywhere means abroad (say "within india" for trips at home)
      if (intent.scope === "both" && home && (fs.kind === "country" || A.countryOf(String(intent.from || "")))) intent.scope = "intl";
      const abroad = intent.scope === "intl" || !!intent.visaFree;
      return { kind: "group", group: { name: abroad && home ? `Anywhere outside ${home.name}` : "Anywhere", any: true, exclude: abroad && home ? [home.cc] : [], visa: !!intent.visaFree, top: 6 } };
    },
    async countryGeo(c, ctry) {
      if (ctry.geo) return ctry.geo;
      const list = await FLY.get(`/g/autosuggest-search/api/v1/search-flight/${c.market}/${c.locale}/${encodeURIComponent(ctry.name)}`).catch(() => []);
      return (ctry.geo = ((list || []).find((h) => String(h.PlaceId).toLowerCase() === ctry.cc) || {}).GeoId || null);
    },
    // a foreign country as origin: its main airports
    async countryAirports(c, ctry) {
      const W = globalThis.RackrWorld;
      if (W) {
        const all = W.byCountry(ctry.cc);
        if (all.length) {
          const pick = all.slice(0, FLY.MAX_ORIGINS);
          ctry.originNote = all.length > pick.length ? `${pick.length} biggest of ${all.length} airports` : `all ${all.length} airports`;
          return pick.map((a) => ({ id: a.code, code: a.code, name: a.city || a.code, geo: (globalThis.RackrAsk.GEO || {})[a.code] }));
        }
      }
      if (ctry.airports && ctry.airports.length) return Promise.all(ctry.airports.map((code) => FLY.place(code, c)));
      const list = await FLY.get(`/g/autosuggest-search/api/v1/search-flight/${c.market}/${c.locale}/${encodeURIComponent(ctry.name + " airport")}`).catch(() => []);
      const hits = (list || []).filter((h) => h.CountryId === ctry.cc.toUpperCase() && /^[A-Z]{3}$/.test(h.PlaceId)).slice(0, 6);
      if (!hits.length) throw new Error(`Couldn't find airports in ${ctry.name}. Try a city there.`);
      return hits.map((h) => ({ id: h.PlaceId, code: h.PlaceId, name: h.CityName || h.PlaceName, geo: h.GeoId }));
    },
    async places(q, c) {
      const A = globalThis.RackrAsk;
      const ctry = A.countryOf(q);
      if (ctry) return ctry.airports.map((code) => ({ id: code, code, name: code, country: ctry }));
      const reg = A.regionOf(q);
      if (reg) return Promise.all(reg.map((code) => FLY.place(code, c)));
      return [await FLY.place(q, c)];
    },
    // one row per date (and return date): the cheapest route wins, so a city with two airports doesn't list a day twice
    perDate(list) {
      const m = new Map();
      for (const d of list) { const k = `${d.date.toDateString()}|${d.ret ? d.ret.toDateString() : ""}`; const o = m.get(k); if (!o || d.price < o.price) m.set(k, o ? { ...d, alts: (o.alts || 0) + 1 } : d); else o.alts = (o.alts || 0) + 1; }
      return [...m.values()].sort((a, b) => a.price - b.price || (a.off || 0) - (b.off || 0) || a.date - b.date);
    },
    // several origins/destinations (regions) or exact dates: cheapest per date across every route
    async runMulti(intent, c, froms, tos, progress, given) {
      const pairs = given || froms.flatMap((f) => tos.map((t) => [f, t])).filter(([f, t]) => f.code !== t.code).slice(0, 12);
      // stay gentle with Skyscanner: at most ~40 calendar requests per search
      if (pairs.length * intent.months.length > 40) { intent = { ...intent, months: intent.months.slice(0, Math.max(1, Math.floor(40 / pairs.length))), capped: true }; }
      const want = intent.dates ? new Set(intent.dates) : null;
      const best = [];
      const monthMin = new Map(intent.months.map((m) => [m, null]));
      for (let i = 0; i < pairs.length && !S.stop; i++) {
        const [f, t] = pairs[i];
        if (intent.blocked) break;
        // given routes (country search): route 1 gets every month, the others only the 4 cheapest months seen so far
        let ms = intent.months;
        if (given && i > 0 && ms.length > 4) ms = [...monthMin].filter(([, v]) => v != null).sort((a, b) => a[1] - b[1]).slice(0, 4).map(([m]) => m).sort();
        if (!ms.length) ms = intent.months.slice(0, 4);
        if (best.length) intent.partialOk = true;
        const map = await FLY.oneWay(c, f, t, ms, intent, `${f.name} → ${t.name}`, i * intent.months.length, pairs.length * intent.months.length + 1);
        for (const d of map.values()) {
          if (want && !want.has(d.date.toDateString())) continue;
          if (intent.maxPrice && d.price > intent.maxPrice) continue;
          best.push({ ...d, route: { from: f, to: t } });
          const mk = `${d.date.getFullYear()}-${String(d.date.getMonth() + 1).padStart(2, "0")}`;
          if (monthMin.has(mk) && (monthMin.get(mk) == null || d.price < monthMin.get(mk))) monthMin.set(mk, d.price);
        }
      }
      const label = (arr, q) => (arr.length > 1 ? q.replace(/\b\w/g, (x) => x.toUpperCase()) : arr[0].name);
      return { from: { name: label(froms, intent.from), code: froms[0].code }, to: { name: label(tos, intent.to), code: tos[0].code }, months: [...monthMin].map(([m, min]) => ({ m, min })), best: FLY.perDate(best), currency: c.currency, intent };
    },
    async run(intent, progress) {
      const c = FLY.culture();
      if (!intent.from) { const e = new Error("Which city or airport are you flying from?"); e.needFrom = true; throw e; }
      if (!intent.to && !intent.explore) throw new Error('Tell me where to, e.g. "delhi to goa and back in march, 4 nights".');
      progress("Finding airports…", 0.05);
      const fs = await FLY.side(intent.from, c);
      if (fs.kind === "group") throw new Error(`Flying from ${fs.group.name} is too broad. Pick a country or city to fly from.`);
      let froms = fs.kind === "country" ? await FLY.countryAirports(c, fs.ctry) : fs.list;
      const ts = intent.explore ? FLY.anySide(intent, froms, fs) : await FLY.side(intent.to, c, true);
      // a country or a group of countries as destination: explore every city with fares, then check the cheapest routes across months
      if (ts.kind === "country" || ts.kind === "group") {
        const { pairs, cities, label } = await FLY.scout(intent, c, froms, ts, progress);
        let r;
        if (intent.roundTrip) r = await FLY.rtMerge(intent, c, pairs, froms, progress);
        else r = await FLY.runMulti(intent, c, froms, pairs.map((p) => p[1]), progress, pairs);
        r.cities = cities;
        r.from.name = froms.length > 1 ? (fs.kind === "country" ? fs.ctry.name : intent.from.replace(/\b\w/g, (x) => x.toUpperCase())) : froms[0].name;
        r.to.name = label; r.to.country = { name: label };
        return r;
      }
      const tos = ts.list;
      if (froms.length * tos.length > 1) {
        // several origins or destinations (a region, NCR, Goa's two airports): find the cheapest routes first instead of
        // checking whichever airports happen to come first in the list
        const pairs = await FLY.rankPairs(intent, c, froms, tos, progress);
        const r = intent.roundTrip ? await FLY.rtMerge(intent, c, pairs, froms, progress) : await FLY.runMulti(intent, c, froms, tos, progress, pairs);
        if (froms.length > 1) r.from.name = fs.kind === "country" ? fs.ctry.name : intent.from.replace(/\b\w/g, (x) => x.toUpperCase());
        if (tos.length > 1) r.to.name = intent.to.replace(/\b\w/g, (x) => x.toUpperCase());
        return r;
      }
      if (!intent.roundTrip && intent.dates) return FLY.runMulti(intent, c, froms, tos, progress);
      const from = froms[0], to = tos[0];
      if (intent.roundTrip) return FLY.runReturn(intent, c, from, to, progress);
      const days = [], months = [];
      for (let i = 0; i < intent.months.length && !S.stop; i++) {
        const m = intent.months[i];
        progress(`Checking ${monthName(m)}…`, (i + 1) / (intent.months.length + 1));
        let j;
        try { j = await FLY.get(`/g/monthviewservice/${c.market}/${c.currency}/${c.locale}/calendar/${from.id}/${to.id}/${m}/?profile=minimalmonthviewgridv2`); }
        catch (e) { if (/human/.test(e.message)) throw e; months.push({ m, min: null }); continue; }
        const row = (j.PriceGrids && j.PriceGrids.Grid && j.PriceGrids.Grid[0]) || [];
        let min = null;
        row.forEach((cell, d) => {
          if (!cell) return;
          const date = new Date(`${m}-${String(d + 1).padStart(2, "0")}T00:00:00`);
          if (date < new Date(new Date().toDateString())) return;
          if (intent.weekends && date.getDay() !== 0 && date.getDay() !== 6) return;
          for (const k of intent.directOnly ? ["Direct"] : ["Direct", "Indirect"]) {
            const p = cell[k] && cell[k].Price;
            if (!p || (intent.maxPrice && p > intent.maxPrice)) continue;
            const trace = (j.Traces || {})[(cell[k].TraceRefs || [])[0]] || "";
            const ts = (trace.match(/:(\d{12})\*/) || [])[1];
            const seen = ts ? Date.UTC(+ts.slice(0, 4), +ts.slice(4, 6) - 1, +ts.slice(6, 8), +ts.slice(8, 10), +ts.slice(10, 12)) : null;
            days.push({ date, price: p, direct: k === "Direct", airline: trace.split("*").pop() || "", seen });
            if (min == null || p < min) min = p;
          }
        });
        months.push({ m, min });
        await new Promise((r) => setTimeout(r, 250 + Math.random() * 200)); // stay gentle, like a person clicking months
      }
      // one entry per date: its cheapest option
      const byDate = new Map();
      for (const d of days) { const k = d.date.toDateString(); if (!byDate.has(k) || d.price < byDate.get(k).price) byDate.set(k, d); }
      const best = [...byDate.values()].sort((a, b) => a.price - b.price || a.date - b.date);
      return { from, to, months, best, currency: c.currency, intent };
    },
    // explore: cheapest destinations from one origin or a whole region, using Skyscanner's Everywhere and country views
    // countries an "anywhere" search lists last: travel warnings for everyone, plus tense neighbours per home market
    LATER_ALL: ["af", "sy", "ye", "so", "ss", "sd", "ly", "iq", "kp", "ml", "cf", "ht", "mm", "ua", "ps"],
    LATER: { in: ["pk", "bd"], pk: ["in"], il: ["ir", "lb"], ir: ["il"], am: ["az"], az: ["am"] },
    laterSet(c) { const h = String((c && c.market) || "").toLowerCase(); return new Set([...FLY.LATER_ALL, ...(FLY.LATER[h] || [])]); },
    async explore(intent, progress) {
      const A = globalThis.RackrAsk;
      const c = FLY.culture();
      if (!intent.from) { const e = new Error("Which city, airport or region are you flying from?"); e.needFrom = true; throw e; }
      let origins = await FLY.places(intent.from, c);
      if (intent.scope === "intl" && origins.length > 1) origins = origins.filter((o) => A.INTL.has(o.code));
      if (!origins.length) throw new Error("None of those airports has international flights.");
      const read = async (path) => {
        const r = await chrome.runtime.sendMessage({ type: "page:read", url: location.origin + path }).catch(() => null);
        if (r && r.blocked) { const e = new Error("Skyscanner wants to check you're human. Open the check, solve it, then ask again."); e.verify = location.origin + path; throw e; }
        return r || { text: "", links: [] };
      };
      const yymm = (m) => m.slice(2, 4) + m.slice(5, 7);
      const m0 = intent.dates ? (() => { const d = new Date(intent.dates[0]); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; })() : intent.monthSet ? intent.months[0] : null;
      const q = `?adultsv2=1&cabinclass=economy&rtn=${intent.roundTrip ? 1 : 0}${m0 ? `&oym=${yymm(m0)}${intent.roundTrip ? `&iym=${yymm(m0)}` : ""}` : ""}`;
      const home = (c.market || "").toLowerCase().replace("uk", "gb");
      // 1) Everywhere view for every origin (3 at a time in the background)
      let done = 0;
      const perOrigin = await Promise.all(origins.map(async (o) => {
        const ev = await read(`/transport/flights-from/${o.code.toLowerCase()}/${q}`);
        progress(`Checked ${++done} of ${origins.length} airports…`, 0.1 + (done / origins.length) * 0.5);
        const list = [];
        for (const m of ev.text.matchAll(/(Direct|1\+ stops) flights to ([^\n]+?) from (?:₹|Rs\.?|INR|\$|£|€|AED)\s?([\d,.]+)\./g)) {
          const name = m[2].trim();
          const l = ev.links.find((x) => x.text.includes(name) && /\/transport\/flights\/[a-z0-9]+\/([a-z]{2})\//.test(x.href));
          list.push({ country: name, cc: l ? l.href.match(/\/transport\/flights\/[a-z0-9]+\/([a-z]{2})\//)[1] : null, price: E.parseNumber(m[3]), direct: m[1] === "Direct", origin: o });
        }
        return list;
      }));
      // 2) best origin per country, then scope + visa filters
      const byCountry = new Map();
      for (const k of perOrigin.flat()) { const p = byCountry.get(k.country); if (!p || k.price < p.price) byCountry.set(k.country, k); }
      let countries = [...byCountry.values()];
      if (!countries.length) throw new Error("Couldn't read Skyscanner's Everywhere view right now. Try again in a minute.");
      // fill missing country codes from the world list, so ordering rules always apply
      const ccOf = new Map(((globalThis.RackrWorld && RackrWorld.countries) || []).map(([cc, n]) => [n.toLowerCase(), cc.toLowerCase()]));
      for (const k of countries) if (!k.cc) k.cc = ccOf.get(k.country.toLowerCase()) || null;
      const homeName = (countries.find((k) => k.cc === home) || {}).country || "India";
      countries.forEach((k) => { k.home = k.cc === home; k.visa = k.home ? null : A.visaOf(k.country); });
      // "india to anywhere": from a whole country, anywhere means abroad (say "within india" for home trips)
      if (intent.scope === "both" && ccOf.has(String(intent.from).toLowerCase().trim()) && countries.some((k) => !k.home)) intent.scope = "intl";
      if (intent.scope === "intl") countries = countries.filter((k) => !k.home);
      if (intent.scope === "domestic") countries = countries.filter((k) => k.home);
      if (intent.visaFree) countries = countries.filter((k) => k.home || k.visa);
      // "anywhere" means a trip: leisure-friendly countries first, the rest (conflict zones, tense borders) at the end, still listed
      const later = FLY.laterSet(c);
      countries.forEach((k) => { k.later = !!(k.cc && later.has(k.cc)); });
      countries.sort((a, b) => a.later - b.later || a.price - b.price);
      if (!countries.length) throw new Error(intent.visaFree ? "No visa-free countries showed up in those fares. Try another month or drop visa-free." : "No fares found for that search.");
      // 3) cities for the cheapest few countries, from their cheapest origin
      const dests = [];
      const topC = countries.slice(0, 5);
      done = 0;
      await Promise.all(topC.map(async (k) => {
        if (!k.cc) return;
        const page = await read(`/transport/flights/${k.origin.code.toLowerCase()}/${k.cc}/${q}`);
        progress(`Cities in ${k.country}…`, 0.65 + (++done / topC.length) * 0.3);
        for (const m of page.text.matchAll(/\n([^\n]{2,40})\nFlights\n[^\n]*\n(Direct|1\+ stops)\n(?:₹|Rs\.?|INR|\$|£|€|AED)\s?([\d,.]+)/g))
          dests.push({ city: m[1].trim(), country: k.country, direct: m[2] === "Direct", price: E.parseNumber(m[3]), origin: k.origin, home: k.home, visa: k.visa });
      }));
      // every other country stays in the list at country level
      for (const k of countries) if (!dests.some((d) => d.country === k.country)) dests.push({ city: k.country, country: k.country, direct: k.direct, price: k.price, origin: k.origin, home: k.home, visa: k.visa, countryOnly: true });
      for (const d of dests) d.later = (countries.find((k) => k.country === d.country) || {}).later || false;
      dests.sort((a, b) => a.later - b.later || a.price - b.price);
      const label = origins.length > 1 ? intent.from.replace(/\b\w/g, (x) => x.toUpperCase()) : origins[0].name;
      return { origin: { name: label, multi: origins.length > 1, count: origins.length }, dests, currency: c.currency, intent, homeName, month: m0 };
    },
    // round trip over several routes: cheapest route gets every month, the others only its 4 cheapest months; one merged list
    async rtMerge(intent, c, pairs, froms, progress) {
          const best = [], monthMin = new Map(intent.months.map((m) => [m, null]));
        for (let i = 0; i < pairs.length && !S.stop && !intent.blocked; i++) {
          let ms = intent.months;
          if (i > 0 && ms.length > 4) ms = [...monthMin].filter(([, v]) => v != null).sort((a, b) => a[1] - b[1]).slice(0, 4).map(([m]) => m).sort();
          if (!ms.length) ms = intent.months.slice(0, 4);
          if (best.length) intent.partialOk = true;
          const one = await FLY.runReturn({ ...intent, months: ms }, c, pairs[i][0], pairs[i][1], progress).catch((e) => { if (best.length && /human/.test(e.message)) { intent.blocked = e.verify; return null; } throw e; });
          if (!one) break;
          for (const d of one.best) best.push({ ...d, route: { from: pairs[i][0], to: pairs[i][1] } });
          for (const x of one.months) if (x.min != null && monthMin.has(x.m) && (monthMin.get(x.m) == null || x.min < monthMin.get(x.m))) monthMin.set(x.m, x.min);
        }
        return { from: { ...pairs[0][0] }, to: { ...pairs[0][1] }, months: [...monthMin].map(([m, min]) => ({ m, min })), best: FLY.perDate(best), currency: c.currency, intent };

    },
    // rank origin -> destination routes by recent fares (explore API, one call per origin per destination country), keep 3
    async rankPairs(intent, c, froms, tos, progress) {
      const all = froms.flatMap((f) => tos.map((t) => [f, t])).filter(([f, t]) => f.code !== t.code);
      if (all.length <= 3) return all;
      const dest = [];
      for (const t of tos.slice(0, 40)) {
        const list = await FLY.get(`/g/autosuggest-search/api/v1/search-flight/${c.market}/${c.locale}/${encodeURIComponent(t.code)}`).catch(() => []);
        const h = (list || []).find((x) => x.PlaceId === t.code) || (list || [])[0];
        if (h) dest.push({ t, city: h.CityId || h.PlaceId, cc: String(h.CountryId).toLowerCase(), cname: h.CountryName });
      }
      const geos = {};
      for (const d of dest) if (!(d.cc in geos)) geos[d.cc] = await FLY.countryGeo(c, { name: d.cname, cc: d.cc });
      const m0 = intent.monthSet && intent.months.length === 1 ? intent.months[0].split("-").map(Number) : null;
      const dates = m0 ? { "@type": "month", year: String(m0[0]), month: String(m0[1]).padStart(2, "0") } : { "@type": "anytime" };
      const found = [];
      let done = 0;
      const jobs = froms.flatMap((o) => Object.keys(geos).filter((k) => geos[k]).map((k) => [o, k]));
      for (let i = 0; i < jobs.length && !S.stop; i += 6) {
        await Promise.all(jobs.slice(i, i + 6).map(async ([o, cc]) => {
          const og = await FLY.geo(o, c);
          const res = og ? await FLY.radar(c, og, geos[cc], dates, intent).catch((e) => { if (/human/.test(e.message)) throw e; return []; }) : [];
          for (const x of res) for (const d of dest) if (d.cc === cc && (x.code === d.city || x.code === d.t.code) && o.code !== d.t.code) {
            const p = intent.directOnly ? x.direct : x.cheapest;
            if (p) found.push({ o, t: d.t, p });
          }
          progress(`Ranking routes: ${++done} of ${jobs.length}…`, 0.05 + (done / jobs.length) * 0.35);
        }));
        await new Promise((r) => setTimeout(r, 120 + Math.random() * 120));
      }
      found.sort((a, b) => a.p - b.p);
      const pairs = [];
      for (const f of found) { if (pairs.length >= 3) break; if (!pairs.some(([o, t]) => o.code === f.o.code && t.code === f.t.code)) pairs.push([f.o, f.t]); }
      return pairs.length ? pairs : all.slice(0, 3);
    },
    // which airport -> city routes are cheapest, from every origin airport (small ones too).
    // country: one explore call per origin. group (Europe, Gulf...): "everywhere" per origin -> best countries -> their cities.
    // Keeps the 3 cheapest routes for the month-by-month check, and every city for the grid.
    async scout(intent, c, froms, ts, progress) {
      const m0 = intent.dates ? (() => { const d = new Date(intent.dates[0]); return [d.getFullYear(), d.getMonth() + 1]; })() : intent.monthSet && intent.months.length === 1 ? intent.months[0].split("-").map(Number) : null;
      const dates = m0 ? { "@type": "month", year: String(m0[0]), month: String(m0[1]).padStart(2, "0") } : { "@type": "anytime" };
      const price = (x) => (intent.directOnly ? x.direct : x.cheapest);
      const pool = async (items, fn, label) => {
        let done = 0;
        for (let i = 0; i < items.length && !S.stop; i += 6) {
          await Promise.all(items.slice(i, i + 6).map(async (it) => { await fn(it); progress(`${label} ${++done} of ${items.length}…${S.bestSoFar ? ` Cheapest so far: ${S.bestSoFar.t}` : ""}`, 0.05 + (done / items.length) * 0.45); }));
          await new Promise((r) => setTimeout(r, 120 + Math.random() * 120));
        }
      };
      const human = (e) => { if (/human/.test(e.message)) throw e; return []; };
      S.bestSoFar = null;
      let targets, label;
      if (ts.kind === "country") {
        const geo = await FLY.countryGeo(c, ts.ctry);
        if (!geo) throw new Error(`Couldn't find ${ts.ctry.name} on Skyscanner.`);
        targets = [{ name: ts.ctry.name, geo, origins: froms }];
        label = ts.ctry.name;
      } else {
        const g = ts.group; label = g.name;
        const byNation = new Map();
        await pool(froms, async (o) => {
          const og = await FLY.geo(o, c); if (!og) return;
          for (const x of await FLY.radar(c, og, "everywhere", dates, { ...intent, roundTrip: false }).catch(human)) {
            const inGroup = g.any ? !g.exclude.includes(x.code) && (!g.visa || !!globalThis.RackrAsk.visaOf(x.city)) : g.continent ? x.continent === g.continent : g.ccs.includes(x.code);
            if (!x.nation || !price(x) || !inGroup) continue;
            const e = byNation.get(x.code) || { name: x.city, geo: x.geo, best: [] };
            e.best.push([price(x), o]); byNation.set(x.code, e);
          }
        }, `Checking ${g.name} from airport`);
        // the 5 cheapest countries, each explored from its 4 cheapest origins
        // conflict zones and tense neighbours go last, so the cities explored first are places people holiday in
        const later = FLY.laterSet(c);
        targets = [...byNation.entries()].map(([code, e]) => ({ ...e, later: g.any && later.has(String(code).toLowerCase()), min: Math.min(...e.best.map((b) => b[0])), origins: e.best.sort((a, b) => a[0] - b[0]).slice(0, 4).map((b) => b[1]) })).sort((a, b) => a.later - b.later || a.min - b.min).slice(0, g.top || 5);
        if (!targets.length) throw new Error(`No fares to ${g.name} from ${froms.length > 1 ? "those airports" : froms[0].name} right now. Try another month.`);
      }
      const found = [];
      const jobs = targets.flatMap((t) => t.origins.map((o) => [t, o]));
      await pool(jobs, async ([t, o]) => {
        const og = await FLY.geo(o, c); if (!og) return;
        for (const x of await FLY.radar(c, og, t.geo, dates, intent).catch(human)) if (price(x) && x.code && !x.nation) { found.push({ origin: o, city: x.city, code: x.code, price: price(x), country: t.name }); if (!S.bestSoFar || price(x) < S.bestSoFar.p) S.bestSoFar = { p: price(x), t: `${o.name} → ${x.city} ${Number(price(x)).toLocaleString(undefined, { style: "currency", currency: c.currency, maximumFractionDigits: 0 })}` }; }
      }, ts.kind === "group" ? "Exploring cities, route" : "Checked airport");
      found.sort((a, b) => (a.later || 0) - (b.later || 0) || a.price - b.price);
      const cities = [];
      for (const f of found) if (!cities.some((x) => x.code === f.code)) cities.push({ city: f.city, code: f.code, price: f.price, country: ts.kind === "group" ? f.country : null, rt: !!intent.roundTrip, origin: { code: f.origin.code, name: f.origin.name } });
      const pairs = [];
      for (const f of found) {
        if (pairs.length >= 3) break;
        if (pairs.some(([o, t]) => o.code === f.origin.code && t.code === f.code)) continue;
        const cc = await FLY.cityCode(c, f.city, f.code);
        pairs.push([f.origin, { id: cc, code: cc, name: f.city }]);
      }
      if (!pairs.length) throw new Error(`No fares from ${froms.length > 1 ? "any of those " + froms.length + " airports" : froms[0].name} to ${label} right now. Try another month.`);
      return { pairs, cities: cities.slice(0, 100), label };
    },
    // cheapest fare per day for one direction across months: Map(dateKey -> {date, price, direct, airline, seen})
    async oneWay(c, a, b, months, intent, label, step, total) {
      const map = new Map();
      for (let i = 0; i < months.length && !S.stop; i++) {
        const m = months[i];
        progress(`${label} ${monthName(m)}…`, (step + i + 1) / total);
        let j;
        try { j = await FLY.get(`/g/monthviewservice/${c.market}/${c.currency}/${c.locale}/calendar/${a.id}/${b.id}/${m}/?profile=minimalmonthviewgridv2`); }
        catch (e) { if (/human/.test(e.message)) { if (map.size || intent.partialOk) { intent.blocked = e.verify || location.href; break; } throw e; } continue; }
        const row = (j.PriceGrids && j.PriceGrids.Grid && j.PriceGrids.Grid[0]) || [];
        row.forEach((cell, d) => {
          if (!cell) return;
          const date = new Date(`${m}-${String(d + 1).padStart(2, "0")}T00:00:00`);
          if (date < new Date(new Date().toDateString())) return;
          for (const k of intent.directOnly ? ["Direct"] : ["Direct", "Indirect"]) {
            const p = cell[k] && cell[k].Price;
            if (!p) continue;
            const trace = (j.Traces || {})[(cell[k].TraceRefs || [])[0]] || "";
            const ts = (trace.match(/:(\d{12})\*/) || [])[1];
            const seen = ts ? Date.UTC(+ts.slice(0, 4), +ts.slice(4, 6) - 1, +ts.slice(6, 8), +ts.slice(8, 10), +ts.slice(10, 12)) : null;
            const key = date.toDateString();
            const prev = map.get(key);
            if (!prev || p < prev.price) map.set(key, { date, price: p, direct: k === "Direct", airline: trace.split("*").pop() || "", seen });
          }
        });
        await new Promise((r) => setTimeout(r, 250 + Math.random() * 200));
      }
      return map;
    },
    // round trip: pair each departure with the cheapest return about `stay` days later (plus or minus 2)
    async runReturn(intent, c, from, to, progress) {
      const months = intent.months;
      const last = months[months.length - 1];
      const nxt = new Date(`${last}-01T00:00:00`); nxt.setMonth(nxt.getMonth() + 1);
      const backMonths = [...months, `${nxt.getFullYear()}-${String(nxt.getMonth() + 1).padStart(2, "0")}`];
      const total = months.length + backMonths.length + 1;
      const out = await FLY.oneWay(c, from, to, months, intent, "Outbound", 0, total);
      const back = await FLY.oneWay(c, to, from, backMonths, intent, "Return", months.length, total);
      // nights you asked for are kept tight (±1, exact for 1-3 nights); the default 7 can stretch ±2
      const flex = intent.stayGiven ? (intent.stay <= 3 ? 0 : 1) : intent.stay <= 3 ? 1 : 2;
      const best = [];
      const monthMin = new Map(months.map((m) => [m, null]));
      for (const o of out.values()) {
        let pick = null;
        for (let n = intent.stay - flex; n <= intent.stay + flex; n++) {
          if (n < 1) continue;
          const rd = new Date(o.date); rd.setDate(rd.getDate() + n);
          const b = back.get(rd.toDateString());
          if (b && (!pick || b.price < pick.price || (b.price === pick.price && Math.abs(n - intent.stay) < Math.abs((pick.date - o.date) / 864e5 - intent.stay)))) pick = b;
        }
        if (!pick) continue;
        const price = o.price + pick.price;
        if (intent.maxPrice && price > intent.maxPrice) continue;
        if (intent.weekends && o.date.getDay() !== 5 && o.date.getDay() !== 6) continue;
        best.push({ date: o.date, ret: pick.date, price, off: Math.abs(Math.round((pick.date - o.date) / 864e5) - intent.stay), direct: o.direct && pick.direct, airline: o.airline === pick.airline ? o.airline : [o.airline, pick.airline].filter(Boolean).join(" / "), seen: Math.min(o.seen || Infinity, pick.seen || Infinity) });
        const mk = `${o.date.getFullYear()}-${String(o.date.getMonth() + 1).padStart(2, "0")}`;
        if (monthMin.has(mk) && (monthMin.get(mk) == null || price < monthMin.get(mk))) monthMin.set(mk, price);
      }
      best.sort((a, b) => a.price - b.price || a.off - b.off || a.date - b.date);
      return { from, to, months: [...monthMin].map(([m, min]) => ({ m, min })), best, currency: c.currency, intent };
    },
    link(r, d) {
      const ymd = (x) => `${String(x.getFullYear()).slice(2)}${String(x.getMonth() + 1).padStart(2, "0")}${String(x.getDate()).padStart(2, "0")}`;
      const rt = d.ret ? `${ymd(d.ret)}/` : "";
      const fc = (d.route ? d.route.from : r.from).code.toLowerCase(), tc = (d.route ? d.route.to : r.to).code.toLowerCase();
      const it = r.intent || {};
      const kids = [...Array(it.children || 0).fill(8), ...Array(it.infants || 0).fill(1)];
      return `${location.origin}/transport/flights/${fc}/${tc}/${ymd(d.date)}/${rt}?adultsv2=${it.adults || 1}${kids.length ? `&childrenv2=${kids.join("|")}` : ""}&cabinclass=${it.cabin || "economy"}&rtn=${d.ret ? 1 : 0}${it.directOnly ? "&preferdirects=true" : ""}`;
    },
    // live fare for one exact date: the same search Skyscanner's results page runs, so the number matches its "Cheapest" tab.
    // Returns the per-person price (Skyscanner gives the booking total for all travellers).
    async live(r, d) {
      const c = FLY.culture(), it = r.intent || {}, rt = d.route || { from: r.from, to: r.to };
      const [og, dg] = await Promise.all([FLY.geo(rt.from, c), FLY.geo(rt.to, c)]);
      if (!og || !dg) return { price: null };
      const day = (x) => ({ "@type": "date", year: String(x.getFullYear()), month: String(x.getMonth() + 1).padStart(2, "0"), day: String(x.getDate()).padStart(2, "0") });
      const legs = [{ legOrigin: { "@type": "entity", entityId: og }, legDestination: { "@type": "entity", entityId: dg }, dates: day(d.date) }];
      if (d.ret) legs.push({ legOrigin: { "@type": "entity", entityId: dg }, legDestination: { "@type": "entity", entityId: og }, dates: day(d.ret) });
      return FLY.radarLive(legs, it);
    },
    // live search for any list of legs (one-way, return, or multi-city); per-person cheapest + itinerary details
    async radarLive(legs, it) {
      const c = FLY.culture();
      const adults = it.adults || 1, childAges = [...Array(it.children || 0).fill(8), ...Array(it.infants || 0).fill(1)];
      const cabin = { premiumeconomy: "PREMIUM_ECONOMY", business: "BUSINESS", first: "FIRST" }[it.cabin] || "ECONOMY";
      const vid = crypto.randomUUID();
      const H = { "content-type": "application/json", accept: "application/json", "X-Skyscanner-ChannelId": "banana", "X-Skyscanner-Market": c.market, "X-Skyscanner-Locale": c.locale, "X-Skyscanner-Currency": c.currency, "X-Skyscanner-ViewId": vid, "X-Skyscanner-TrustedFunnelId": vid };
      const read = async (res) => {
        if (res.status === 403 || res.status === 429) return { blocked: true };
        if (!res.ok) return null;
        try { return JSON.parse(await res.text()); } catch { return null; }
      };
      let j = await read(await fetch("/g/radar/api/v2/web-unified-search/", { method: "POST", credentials: "include", headers: H, body: JSON.stringify({ cabinClass: cabin, childAges, adults, legs, options: { includePricingOptions: true } }) }).catch(() => ({ ok: false })));
      if (!j) return { price: null };
      if (j.blocked) return { price: null, blocked: true };
      // poll until every agent has answered, like the results page does
      for (let i = 0; i < 25 && j.itineraries && j.itineraries.context && j.itineraries.context.status !== "complete" && !S.stop; i++) {
        await new Promise((s) => setTimeout(s, 900));
        const n = await read(await fetch("/g/radar/api/v2/web-unified-search/" + encodeURIComponent(j.context.sessionId), { credentials: "include", headers: H }).catch(() => ({ ok: false })));
        if (!n || n.blocked || !n.itineraries) break;
        j = n;
      }
      const its = j.itineraries;
      if (!its || !its.context || its.context.status === "failure") return { price: null };
      let res = its.results || [];
      if (it.directOnly) res = res.filter((x) => (x.legs || []).every((l) => !l.stopCount));
      res = res.filter((x) => x.price && x.price.raw > 0);
      if (!res.length) return { price: null, none: its.context.status === "complete" };
      const pax = adults + (it.children || 0) + (it.infants || 0);
      res.sort((a, b) => a.price.raw - b.price.raw);
      const agents = Object.fromEntries((its.agents || []).map((a) => [a.id, a.name]));
      const cheap = res[0];
      const itin = FLY.itin(cheap, agents);
      // a much shorter trip for a little more: worth offering
      const dur = (x) => (x.legs || []).reduce((t, l) => t + (l.durationInMinutes || 0), 0);
      const alt = res.slice(1, 60).filter((x) => x.price.raw <= cheap.price.raw * 1.2 && dur(x) <= dur(cheap) * 0.7 && dur(cheap) - dur(x) >= 120).sort((a, b) => a.price.raw - b.price.raw)[0];
      return { price: Math.round(cheap.price.raw / pax), total: cheap.price.raw, complete: its.context.status === "complete", count: res.length, sites: (its.agents || []).length, itin, alt: alt ? { price: Math.round(alt.price.raw / pax), saves: dur(cheap) - dur(alt), itin: FLY.itin(alt, agents) } : null };
    },
    // multi-city / open-jaw: search each leg, then pick the cheapest dates that keep the legs in order
    async multiCity(m, base, progress) {
      const A = globalThis.RackrAsk;
      const ym = (d) => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}`; };
      const nextMonth = (k) => { const [y, mo] = k.split("-").map(Number); const d = new Date(y, mo, 1); return ym(d); };
      // when nothing is said, look at the next 4 months (12 months x every leg would take too long)
      const first = m.legs[0].months || (m.legs[0].dates ? [...new Set(m.legs[0].dates.map(ym))] : (m.months && m.months.length < 12 ? m.months : A.parseFlight("x to y").months.slice(0, 4)));
      const results = [];
      for (let i = 0; i < m.legs.length && !S.stop; i++) {
        const L = m.legs[i];
        const it = { ...A.parseFlight(`${L.from} to ${L.to}`), adults: base.adults || 1, children: base.children || 0, infants: base.infants || 0, cabin: base.cabin || "economy", cabinGiven: base.cabinGiven, paxGiven: base.paxGiven, directOnly: !!base.directOnly, roundTrip: false, explore: false, saidAnywhere: false, top: 120 };
        if (L.dates) { it.dates = L.dates; it.months = [...new Set(L.dates.map(ym))]; }
        else if (L.months) { it.months = L.months; it.monthSet = true; }
        else { const prev = results[i - 1]; const ms = new Set(first); if (prev) prev.best.slice(0, 40).forEach((d) => ms.add(ym(d.date))); [...ms].forEach((k) => ms.add(nextMonth(k))); it.months = [...ms].sort().slice(0, 6); it.monthSet = true; }
        const r = await FLY.run(it, (msg, f) => progress(`Leg ${i + 1} of ${m.legs.length} (${L.from} → ${L.to}): ${msg}`, (i + (f || 0)) / m.legs.length));
        if (!r.best.length) throw new Error(`No fares found for ${L.from} → ${L.to} in those months. Try other dates.`);
        results.push(r);
      }
      // cheapest chain of dates: leg i+1 leaves after the stay at leg i's destination
      const day = 864e5, cand = results.map((r) => r.best.slice(0, 150));
      const gap = (i) => { const st = m.legs[i].stay; return st ? [st, st + 1] : [1, m.openJaw ? 30 : 14]; };
      let layer = cand[0].map((d) => ({ cost: d.price, path: [d] }));
      for (let i = 1; i < cand.length; i++) {
        const [lo, hi] = gap(i - 1), next = [];
        for (const d of cand[i]) {
          let best = null;
          for (const p of layer) { const g = Math.round((d.date - p.path[p.path.length - 1].date) / day); if (g >= lo && g <= hi && (!best || p.cost < best.cost)) best = p; }
          if (best) next.push({ cost: best.cost + d.price, path: [...best.path, d] });
        }
        layer = next;
        if (!layer.length) throw new Error(`Couldn't fit leg ${i + 1} after leg ${i} within ${lo} to ${hi} nights. Say how many nights, or widen the months.`);
      }
      layer.sort((a, b) => a.cost - b.cost);
      // the best few, with different first dates so they are real alternatives
      const seen = new Set(), combos = [];
      for (const c of layer) { const k = c.path[0].date.toDateString(); if (seen.has(k)) continue; seen.add(k); combos.push(c); if (combos.length >= 6) break; }
      return { kind: "multi", legs: m.legs, openJaw: !!m.openJaw, results, combos, intent: { ...base, multi: m }, currency: results[0].currency };
    },
    async liveMulti(x, combo) {
      const c = FLY.culture();
      const day = (d) => ({ "@type": "date", year: String(d.getFullYear()), month: String(d.getMonth() + 1).padStart(2, "0"), day: String(d.getDate()).padStart(2, "0") });
      const legs = [];
      for (let i = 0; i < combo.path.length; i++) {
        const d = combo.path[i], rt = d.route || { from: x.results[i].from, to: x.results[i].to };
        const [og, dg] = await Promise.all([FLY.geo(rt.from, c), FLY.geo(rt.to, c)]);
        if (!og || !dg) return { price: null };
        legs.push({ legOrigin: { "@type": "entity", entityId: og }, legDestination: { "@type": "entity", entityId: dg }, dates: day(d.date) });
      }
      return FLY.radarLive(legs, x.intent);
    },
    multiLink(x, combo) {
      const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const it = x.intent, kids = [...Array(it.children || 0).fill(8), ...Array(it.infants || 0).fill(1)];
      const parts = combo.path.map((d, i) => { const rt = d.route || { from: x.results[i].from, to: x.results[i].to }; return `${rt.from.code.toLowerCase()}/${iso(d.date)}/${rt.to.code.toLowerCase()}`; });
      return `${location.origin}/transport/d/${parts.join("/")}/?adultsv2=${it.adults || 1}${kids.length ? `&childrenv2=${kids.join("|")}` : ""}&cabinclass=${it.cabin || "economy"}`;
    },
    // one live itinerary, boiled down to what a traveller needs to judge it
    itin(x, agents = {}) {
      const legs = (x.legs || []).map((l) => {
        const seg = l.segments || [];
        const stops = [];
        for (let i = 0; i < seg.length - 1; i++) {
          const a = seg[i], b = seg[i + 1];
          const mins = Math.round((new Date(b.departure) - new Date(a.arrival)) / 60000);
          const night = new Date(a.arrival).getHours() < 6 || new Date(b.departure).getHours() < 6 || new Date(b.departure).getDate() !== new Date(a.arrival).getDate();
          stops.push({ code: a.destination.displayCode, city: (a.destination.parent && a.destination.parent.name) || a.destination.name, cc: a.destination.countryId, mins, changeAirport: a.destination.displayCode !== b.origin.displayCode, night });
        }
        const segs = seg.map((g) => ({ from: g.origin.displayCode, fromCity: (g.origin.parent && g.origin.parent.name) || g.origin.name, fromAirport: g.origin.name, to: g.destination.displayCode, toCity: (g.destination.parent && g.destination.parent.name) || g.destination.name, toAirport: g.destination.name, dep: g.departure, arr: g.arrival, mins: g.durationInMinutes, flight: `${(g.marketingCarrier && g.marketingCarrier.displayCode) || ""} ${g.flightNumber || ""}`.trim(), carrier: g.marketingCarrier && g.marketingCarrier.name, op: g.operatingCarrier && g.marketingCarrier && g.operatingCarrier.name !== g.marketingCarrier.name ? g.operatingCarrier.name : "" }));
        return { segs, fromCity: segs[0] ? segs[0].fromCity : l.origin.city, toCity: segs.length ? segs[segs.length - 1].toCity : l.destination.city, from: l.origin.displayCode, to: l.destination.displayCode, toCc: seg.length ? seg[seg.length - 1].destination.countryId : null, dep: l.departure, arr: l.arrival, days: l.timeDeltaInDays || 0, mins: l.durationInMinutes, stops, flights: seg.map((g) => `${(g.marketingCarrier && g.marketingCarrier.displayCode) || ""} ${g.flightNumber || ""}`.trim()), carriers: [...new Set(seg.map((g) => g.marketingCarrier && g.marketingCarrier.name).filter(Boolean))] };
      });
      const po = (x.pricingOptions || [])[0];
      const agent = po && po.agentIds && agents[po.agentIds[0]];
      return { legs, mashUp: !!x.isMashUp, selfTransfer: !!x.isSelfTransfer, protectedSelf: !!x.isProtectedSelfTransfer, refundable: !!(x.farePolicy && (x.farePolicy.isCancellationAllowed || x.farePolicy.isPartiallyRefundable)), changeable: !!(x.farePolicy && (x.farePolicy.isChangeAllowed || x.farePolicy.isPartiallyChangeable)), agent, options: (x.pricingOptions || []).length };
    },
    // warnings a traveller should see before booking
    flags(itin) {
      const out = [];
      if (!itin) return out;
      const V = globalThis.RackrVisa;
      const hm = (m) => `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ""}`;
      // on a return or multi-city trip, say which flight each warning is on
      const many = itin.legs.length > 1;
      const tag = (i) => (!many ? "" : itin.legs.length === 2 ? (i ? "Return: " : "Outbound: ") : `Flight ${i + 1}: `);
      itin.legs.forEach((l, i) => {
        const p = tag(i);
        for (const st of l.stops) {
          if (st.mins >= 12 * 60) out.push({ bad: 1, t: `${p}${hm(st.mins)} layover in ${st.city}` });
          else if (st.mins >= 6 * 60) out.push({ warn: 1, t: `${p}long layover, ${hm(st.mins)} in ${st.city}` });
          else if (st.mins < 75 && st.cc !== "IN") out.push({ warn: 1, t: `${p}tight connection, ${st.mins}m in ${st.city}` });
          if (st.night && st.mins >= 3 * 60) out.push({ warn: 1, t: `${p}overnight layover in ${st.city}` });
          if (st.changeAirport) out.push({ bad: 1, t: `${p}change airports in ${st.city}` });
          if (V) {
            const tv = V.transit({ cc: st.cc, mins: st.mins, changeAirport: st.changeAirport, selfTransfer: itin.selfTransfer || itin.mashUp, destCc: l.toCc, destSchengen: V.SCHENGEN.includes(l.toCc) });
            if (tv && tv.need) out.push({ bad: 1, visa: 1, t: tv.label, note: tv.note, link: tv.link });
          }
        }
        if (l.days > 0) out.push({ info: 1, t: `${p}${p ? "lands" : "Lands"} ${l.days === 1 ? "next day" : `+${l.days} days`}` });
      });
      // capitalise after the leg tag, drop exact repeats
      for (const f of out) f.t = f.t.replace(/^(Outbound: |Return: |Flight \d+: )?(\w)/, (_, a, b) => (a || "") + b.toUpperCase());
      const nStops = Math.max(0, ...itin.legs.map((l) => l.stops.length));
      if (nStops >= 3) out.push({ warn: 1, t: `${nStops} stops` });
      if (itin.mashUp && !itin.selfTransfer) out.push({ bad: 1, t: "Combined tickets from different airlines: you may need to re-check bags" });
      if (itin.selfTransfer) out.push({ bad: 1, t: itin.protectedSelf ? "Separate tickets (protected): collect and re-check bags" : "Separate tickets: collect bags and check in again, no protection if you miss it" });
      return out.filter((f, i) => out.findIndex((g) => g.t === f.t) === i);
    },
    // same trip on Google Flights / MakeMyTrip, to compare
    compare(r, d) {
      const it = r.intent || {}, rt = d.route || { from: r.from, to: r.to };
      const iso = (x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
      const dmy = (x) => `${String(x.getDate()).padStart(2, "0")}/${String(x.getMonth() + 1).padStart(2, "0")}/${x.getFullYear()}`;
      const pax = (it.adults || 1) + (it.children || 0);
      const g = `https://www.google.com/travel/flights?q=${encodeURIComponent(`Flights from ${rt.from.name || rt.from.code} to ${rt.to.name || rt.to.code} on ${iso(d.date)}${d.ret ? ` returning ${iso(d.ret)}` : " one way"}${pax > 1 ? ` for ${pax} passengers` : ""}${it.cabin && it.cabin !== "economy" ? ` ${it.cabin} class` : ""}`)}`;
      const cab = { premiumeconomy: "PE", business: "B", first: "F" }[it.cabin] || "E";
      const m = `https://www.makemytrip.com/flight/search?itinerary=${rt.from.code}-${rt.to.code}-${dmy(d.date)}${d.ret ? `_${rt.to.code}-${rt.from.code}-${dmy(d.ret)}` : ""}&tripType=${d.ret ? "R" : "O"}&paxType=A-${it.adults || 1}_C-${it.children || 0}_I-${it.infants || 0}&intl=true&cabinClass=${cab}`;
      return { google: g, mmt: /^[A-Z]{3}$/.test(rt.from.code) && /^[A-Z]{3}$/.test(rt.to.code) ? m : null };
    },
  };
  const C = (code, name, ...alias) => [code, name, alias];
  const CITIES = Object.fromEntries([
    C("DEL", "Delhi", "delhi", "new delhi", "dilli"), C("BOM", "Mumbai", "mumbai", "bombay"), C("BLR", "Bengaluru", "bangalore", "bengaluru", "blr"),
    C("MAA", "Chennai", "chennai", "madras"), C("CCU", "Kolkata", "kolkata", "calcutta"), C("HYD", "Hyderabad", "hyderabad"),
    C("GOI", "Goa", "goa", "dabolim"), C("GOX", "Goa (Mopa)", "mopa", "north goa"), C("PNQ", "Pune", "pune"), C("AMD", "Ahmedabad", "ahmedabad"),
    C("JAI", "Jaipur", "jaipur"), C("COK", "Kochi", "kochi", "cochin"), C("TRV", "Thiruvananthapuram", "trivandrum", "thiruvananthapuram"),
    C("LKO", "Lucknow", "lucknow"), C("PAT", "Patna", "patna"), C("GAU", "Guwahati", "guwahati"), C("IXC", "Chandigarh", "chandigarh"),
    C("SXR", "Srinagar", "srinagar"), C("IXL", "Leh", "leh", "ladakh"), C("VNS", "Varanasi", "varanasi", "banaras"), C("ATQ", "Amritsar", "amritsar"),
    C("BBI", "Bhubaneswar", "bhubaneswar"), C("IXB", "Bagdogra", "bagdogra", "siliguri"), C("UDR", "Udaipur", "udaipur"), C("IDR", "Indore", "indore"),
    C("NAG", "Nagpur", "nagpur"), C("VTZ", "Visakhapatnam", "vizag", "visakhapatnam"), C("CJB", "Coimbatore", "coimbatore"), C("IXE", "Mangaluru", "mangalore", "mangaluru"),
    C("DED", "Dehradun", "dehradun"), C("IXZ", "Port Blair", "port blair", "andaman"), C("RPR", "Raipur", "raipur"), C("BHO", "Bhopal", "bhopal"),
    C("DXB", "Dubai", "dubai"), C("AUH", "Abu Dhabi", "abu dhabi"), C("DOH", "Doha", "doha"), C("SIN", "Singapore", "singapore"), C("BKK", "Bangkok", "bangkok"),
    C("KUL", "Kuala Lumpur", "kuala lumpur", "kl"), C("DPS", "Bali", "bali", "denpasar"), C("CMB", "Colombo", "colombo", "sri lanka"), C("KTM", "Kathmandu", "kathmandu"),
    C("MLE", "Male", "maldives", "male"), C("HKT", "Phuket", "phuket"), C("LOND", "London", "london"), C("NYCA", "New York", "new york", "nyc"),
    C("PARI", "Paris", "paris"), C("TYOA", "Tokyo", "tokyo"), C("SFO", "San Francisco", "san francisco"), C("YTOA", "Toronto", "toronto"),
    C("SYD", "Sydney", "sydney"), C("MEL", "Melbourne", "melbourne"), C("IST", "Istanbul", "istanbul"), C("FRA", "Frankfurt", "frankfurt"),
  ].flatMap(([code, name, al]) => al.map((a) => [a, [code, name]])));
  const monthName = (m) => new Date(`${m}-01T00:00:00`).toLocaleString(undefined, { month: "short", year: "numeric" });
  const AIRLINES = { "6E": "IndiGo", AI: "Air India", UK: "Vistara", SG: "SpiceJet", QP: "Akasa Air", IX: "Air India Express", I5: "AIX Connect", G8: "Go First", EK: "Emirates", QR: "Qatar Airways", EY: "Etihad", SQ: "Singapore Airlines", BA: "British Airways", LH: "Lufthansa", FZ: "flydubai", G9: "Air Arabia", TG: "Thai Airways", AA: "American", DL: "Delta", UA: "United", EZY: "easyJet", U2: "easyJet", FR: "Ryanair", RA: "Nepal Airlines", "S5": "Shree Airlines", BS: "US-Bangla", BG: "Biman", UL: "SriLankan", KU: "Kuwait Airways", GF: "Gulf Air", WY: "Oman Air", SV: "Saudia", XY: "flynas", J9: "Jazeera", MU: "China Eastern", CZ: "China Southern", CA: "Air China", "9C": "Spring Airlines", HU: "Hainan", MF: "Xiamen Air", "3U": "Sichuan Airlines", CX: "Cathay Pacific", UO: "HK Express", AK: "AirAsia", FD: "Thai AirAsia", D7: "AirAsia X", MH: "Malaysia Airlines", OD: "Batik Air", TR: "Scoot", VJ: "VietJet", VN: "Vietnam Airlines", PR: "Philippine Airlines", "5J": "Cebu Pacific", GA: "Garuda", JL: "JAL", NH: "ANA", KE: "Korean Air", OZ: "Asiana", TK: "Turkish Airlines", PC: "Pegasus", AF: "Air France", KL: "KLM", LX: "Swiss", OS: "Austrian", SK: "SAS", AY: "Finnair", IB: "Iberia", VY: "Vueling", W6: "Wizz Air", AZ: "ITA Airways", TP: "TAP", EI: "Aer Lingus", VS: "Virgin Atlantic", AC: "Air Canada", WS: "WestJet", QF: "Qantas", VA: "Virgin Australia", NZ: "Air New Zealand", ET: "Ethiopian", KQ: "Kenya Airways", MS: "EgyptAir", HY: "Uzbekistan Airways", KC: "Air Astana", J2: "AZAL", PS: "UIA", SU: "Aeroflot", "2T": "TruJet", S2: "Jet Konnect", B3: "Bhutan Airlines", KB: "Druk Air", Q2: "Maldivian", "8M": "Myanmar Airways", KU2: "Kuwait", VZ: "Thai VietJet", SL: "Thai Lion Air", DD: "Nok Air", PG: "Bangkok Airways", JT: "Lion Air", ID: "Batik Air Indonesia", QZ: "Indonesia AirAsia", Z2: "AirAsia Philippines", "3K": "Jetstar Asia", JQ: "Jetstar", BR: "EVA Air", CI: "China Airlines", W4: "Wizz Air Malta", W9: "Wizz Air UK", HV: "Transavia", TO: "Transavia France", LS: "Jet2", BY: "TUI", "4Y": "Discover", DE: "Condor", EW: "Eurowings", LO: "LOT", A3: "Aegean", RJ: "Royal Jordanian", ME: "MEA", AT: "Royal Air Maroc", WB: "RwandAir", "8Q": "Onur Air", XQ: "SunExpress", AJ: "AZAL", "5W": "Wizz Air Abu Dhabi", OV: "SalamAir", "3L": "Air Arabia Abu Dhabi", E5: "Air Arabia Egypt", BX: "Air Busan", "7C": "Jeju Air", LJ: "Jin Air", TW: "T'way", MM: "Peach", GK: "Jetstar Japan" };

  // ---------------- Ask: prompt or voice ----------------
  const isAlive = () => { try { return !!(chrome.runtime && chrome.runtime.id); } catch { return false; } };
  const store = { set(v) { try { chrome.storage?.sync?.set(v).catch?.(() => {}); } catch {} } };
  async function ask(prompt, opts) {
    const A = globalThis.RackrAsk;
    prompt = String(prompt || "").trim();
    if (!prompt) return;
    if (!isAlive()) { showSheet(); progress("Rackr was updated. Click the Rackr icon once (or reload this page) and ask again.", 1); return; }
    root.querySelector(".ask input").value = prompt;
    showSheet();
    // 1) instant, exact: flights on Skyscanner, and price/discount ranking on any store
    const quick = !FLY.ok() && !A.looksLikeFlight(prompt) ? A.localShop(prompt) : null;
    const flightHere = FLY.ok() && (A.isFlightPrompt(prompt) || / (?:to|se|o|2|from) /i.test(` ${prompt} `) || /cheap|sasta|anywhere|everywhere|kahin|->|→/i.test(prompt) || (() => { const x = A.parseFlight(prompt); return !!(x.from || x.to); })());
    if (quick && !S.deep) S.products = fresh();
    if (!flightHere && !(quick && current().length)) {
      // 2) anything else: the AI agent
      const ai = await chrome.runtime.sendMessage({ type: "ai:status" }).catch(() => null);
      if (ai && ai.ok) { $(".agent").innerHTML = ""; $(".grid").innerHTML = ""; chrome.runtime.sendMessage({ type: "agent:start", goal: prompt }); return; }
    }
    $(".agent").innerHTML = "";
    S.stop = false; S.busy = true;
    try {
      if (FLY.ok() || A.isFlightPrompt(prompt) || A.looksLikeFlight(prompt)) {
        if (!FLY.ok()) {
          // flights run on Skyscanner: open it in a new tab and run the same question there
          progress("Opening Skyscanner and searching there…", 0.1);
          await chrome.runtime.sendMessage({ type: "flight:handoff", prompt });
          return;
        }
        let intent = opts && opts.intent ? opts.intent : A.parseFlight(prompt);
        if (!(opts && opts.intent)) {
          progress("Understanding your request…", 0.3);
          const ai = await Promise.race([chrome.runtime.sendMessage({ type: "ai:parse", prompt }).catch(() => null), new Promise((r) => setTimeout(() => r(null), 4000))]);
          intent = mergeAI(intent, ai, prompt);
        }
        // multi-city / open-jaw trips
        const multi = !(opts && opts.intent) && A.parseMulti ? A.parseMulti(prompt) : null;
        if (multi) {
          showLoading({ from: multi.legs[0].from, to: multi.legs.map((l) => l.to).join(" → ") });
          const x = await FLY.multiCity(multi, intent, progress);
          renderMulti(x);
          progress(`Cheapest ${x.openJaw ? "open-jaw" : "multi-city"} combination of ${x.results.reduce((n, r) => n + r.best.length, 0)} fares`, 1);
          return;
        }
        // a clear request runs straight away (the results show what was searched, with Edit); only unclear ones get the form first
        const clear = intent.from && (intent.to ? !intent.explore || intent.saidAnywhere : intent.saidAnywhere) && !(intent.fixes || []).length && !(intent.aiFilled || []).some((k) => k === "from" || k === "to");
        if (!(opts && opts.confirmed) && !clear) { renderPlan(prompt, intent); progress("Check the search, then press Search", 1); return; }
        showLoading(intent);
        const r = await FLY.run(intent, progress);
        r.prompt = prompt;
        renderFlights(r);
        progress(r.intent && r.intent.blocked ? `Skyscanner paused the checks (human check), so this is what was found before that: ${r.best.length} dates` : r.best.length ? `Cheapest of ${r.best.length} dates checked` : "No prices found for that search", 1);
      } else {
        const f = quick || A.parseShop(prompt);
        store.set({ last: f });
        const q = A.searchQuery(prompt);
        if (q && f.all && !S.deep) {
          const have = E.apply(fresh(), { ...f, minDisc: 0, maxDisc: 100, minPrice: "", maxPrice: "", onlyDiscounted: false }).length;
          const box = have < 3 && searchBox();
          if (box) {
            progress(`Searching this site for "${q}"…`, 0.4);
            S.pendingFilter = f; S.pendingAt = Date.now();
            await chrome.runtime.sendMessage({ type: "pending:set", filter: f, prompt }).catch(() => {});
            submitSearch(box, q);
            return;
          }
        }
        if (HM.ok() && !S.deep) { progress("Scanning the whole sale…", 0.1); S.deep = await HM.run(progress); }
        else if (!S.deep) S.products = fresh();
        const n = runFilter(f);
        const top = E.apply(current(), f)[0];
        if (top) progress(`${n} matches. Best: ${top.title.slice(0, 40)} at ${money(top.price, top.currency)}${top.discount ? `, ${top.discount}% off` : ""}`, 1);
        else progress(`No matches in ${current().length} products. Try a wider range${S.deep ? "" : ", or Scan more from the popup"}.`, 1);
      }
    } catch (e) {
      reportErr("ask", e);
      progress(e.message, 1);
      const grid = root.querySelector(".grid");
      grid.innerHTML = "";
      if (e.needFrom) {
        const f = document.createElement("form");
        f.className = "confirm wide";
        f.innerHTML = `<p>Which city or airport are you flying from?</p><input placeholder="e.g. Delhi, Noida, Mumbai" autocomplete="off"><div><button class="yes">Search</button></div>`;
        f.onsubmit = (ev) => { ev.preventDefault(); const v = f.querySelector("input").value.trim(); if (v) ask(`${prompt} from ${v}`, opts && opts.intent ? { intent: { ...opts.intent, from: v }, confirmed: true } : undefined); };
        grid.appendChild(f);
        f.querySelector("input").focus();
      }
      if (e.verify) {
        const a = document.createElement("a");
        a.href = e.verify; a.target = "_blank"; a.rel = "noopener"; a.className = "verify";
        a.textContent = "Verify you're human on Skyscanner";
        grid.appendChild(a);
      }
    } finally { S.busy = false; }
  }

  function searchBox() {
    const sel = 'input[type=search],input[name=q],input[name=query],input[name=search],input[name=keyword],input[name=k],input[name=searchTerm],input[placeholder*="search" i],input[aria-label*="search" i]';
    return [...document.querySelectorAll(sel)].find((el) => !el.closest("#rackr-root") && el.getClientRects().length && !el.disabled);
  }
  function submitSearch(el, q) {
    setValue(el, q);
    ["keydown", "keypress", "keyup"].forEach((t) => el.dispatchEvent(new KeyboardEvent(t, { key: "Enter", code: "Enter", keyCode: 13, which: 13, bubbles: true })));
    setTimeout(() => { if (el.form) { try { el.form.requestSubmit(); } catch {} } }, 300);
  }
  async function applyPending(f, prompt) {
    showSheet();
    if (prompt) root.querySelector(".ask input").value = prompt;
    for (let i = 0; i < 8 && !current().length; i++) { await new Promise((r) => setTimeout(r, 700)); S.products = fresh(); }
    S.products = fresh();
    const n = runFilter(f);
    const top = E.apply(current(), f)[0];
    progress(top ? `${n} matches. Best: ${top.title.slice(0, 40)} at ${money(top.price, top.currency)}${top.discount ? `, ${top.discount}% off` : ""}` : `No matches in ${current().length} products here. Try a wider range or Scan more from the popup.`, 1);
  }

  let rec = null;
  function listen() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    showSheet();
    const mic = root.querySelector(".mic"), input = root.querySelector(".ask input");
    if (!SR) { progress("Voice isn't supported in this browser. Type your request instead.", 1); return; }
    if (rec) { rec.stop(); return; }
    rec = new SR();
    rec.lang = navigator.language && navigator.language.startsWith("en") ? navigator.language : "en-IN";
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    let final = "";
    rec.onstart = () => { mic.classList.add("on"); progress("Listening… speak now", 0.5); input.value = ""; input.placeholder = "Listening…"; };
    rec.onresult = (e) => { let txt = ""; for (const r of e.results) txt += r[0].transcript; input.value = txt; if (e.results[e.results.length - 1].isFinal) final = txt; };
    rec.onerror = (e) => { progress(e.error === "not-allowed" ? "Microphone blocked. Allow mic for this site (address bar icon) and try again." : `Voice error: ${e.error}`, 1); };
    rec.onend = () => { mic.classList.remove("on"); input.placeholder = "Ask, e.g. delhi to goa and back in march, 4 nights"; rec = null; if (final || input.value) ask(final || input.value); };
    try { rec.start(); } catch { rec = null; }
  }

  // live fare: the background opens the date in an inactive tab (a normal page visit), reads the cheapest ticket, closes it
  async function livePrice(url) {
    const r = await chrome.runtime.sendMessage({ type: "live:price", url }).catch(() => null);
    return r || { price: null };
  }
  const ago = (t) => { if (!t) return ""; const h = Math.round((Date.now() - t) / 3600000); return h < 1 ? "seen just now" : h < 48 ? `seen ${h}h ago` : `seen ${Math.round(h / 24)}d ago`; };

  // ask where alerts should go (email, or WhatsApp through CallMeBot); resolves with the contact, {local:true}, or null
  function askContact(after, route, price) {
    return new Promise((done) => {
      const old = after.parentElement.querySelector(".alf"); if (old) old.remove();
      const f = document.createElement("form"); f.className = "alf";
      f.innerHTML = `<b>Where should Rackr tell you?</b><p></p>
        <label><span>Email</span><input type="email" name="email" placeholder="you@example.com" autocomplete="email"></label>
        <details><summary>Or WhatsApp</summary><label><span>WhatsApp number, with country code</span><input type="tel" name="whatsapp" placeholder="+91 98765 43210" autocomplete="tel"></label><label><span>CallMeBot key</span><input name="wa_key" placeholder="e.g. 123456"></label><small>Once, from your WhatsApp: send <i>I allow callmebot to send me messages</i> to the number on <a href="https://www.callmebot.com/blog/free-api-whatsapp-messages/" target="_blank" rel="noopener">callmebot.com</a>, then paste the key it sends back. Free.</small></details>
        <em class="am"></em>
        <div class="ab"><button type="submit" class="go2">Set alert</button><button type="button" class="lo">Only in this browser</button></div>
        <small>Free. Only route and price alerts, unsubscribe from any message.</small>`;
      f.querySelector("p").textContent = `Rackr checks ${route} every 6 hours and messages you if it goes below ${price}.`;
      const g = (n) => f.querySelector(`[name=${n}]`), msg = f.querySelector(".am");
      f.onsubmit = async (e) => {
        e.preventDefault();
        const c = { email: g("email").value.trim().toLowerCase(), whatsapp: g("whatsapp").value.replace(/[\s()-]/g, ""), wa_key: g("wa_key").value.trim() };
        if (!c.email && !c.whatsapp) { msg.textContent = "Add an email, or open WhatsApp and add your number."; g("email").focus(); return; }
        if (c.email && !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(c.email)) { msg.textContent = "That email doesn't look right."; g("email").focus(); return; }
        if (c.whatsapp && !/^\+?\d{8,15}$/.test(c.whatsapp)) { msg.textContent = "Add the WhatsApp number with country code, like +919876543210."; return; }
        if (c.whatsapp && !c.wa_key) { msg.textContent = "WhatsApp needs the CallMeBot key, see the steps above."; return; }
        await chrome.storage.local.set({ contact: c }).catch(() => {});
        f.remove(); done(c);
      };
      f.querySelector(".lo").onclick = () => { f.remove(); done({ local: true }); };
      after.after(f);
      if (gsap) gsap.fromTo(f, { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" });
      setTimeout(() => g("email").focus(), 50);
    });
  }

  async function verifyTop(r, list, cur, multi, npax) {
    if (r._verifying) { r._again = [list, cur, multi, npax]; return; }
    r._verifying = true;
    const sheet = list.closest(".fl");
    const refresh = () => {
      // keep the answer card and header on the cheapest known price
      const top = [...r.best].filter((d) => !d.noSeats).sort((a, b) => (a.live && !b.live ? -1 : !a.live && b.live ? 1 : (a.live || a.price) - (b.live || b.price)))[0];
      const pk = sheet && sheet.querySelector("[data-pick]");
      if (pk && top) fillPick(r, pk, top, cur, multi, npax);
      const vtr = sheet && sheet.querySelector(".visa .vtr");
      if (vtr && top && top.itin && FLY.culture().market === "IN") fillTransit(vtr, top.itin);
      const fromEl = sheet && sheet.parentElement && sheet.parentElement.querySelector(".route small.from");
      if (fromEl && top) fromEl.textContent = `from ${cur(top.live || top.price)}${top.live ? " live" : ""}`;
    };
    let bestLive = null, checked = 0, blocked = false;
    try {
      const rows = [...list.querySelectorAll(".row")];
      const one = async (row) => {
        const d = r.best[row.dataset.k];
        d.checking = true; d.liveTried = true; rowStatus(row, d, cur); refresh();
        let res = await FLY.live(r, d).catch(() => ({ price: null }));
        if (!res.price && !res.blocked && !res.none) res = await livePrice(FLY.link(r, d));
        d.checking = false;
        if (res.blocked) { d.liveTried = false; blocked = true; }
        else { checked++; if (res.none) d.noSeats = true; else if (res.price) { d.live = res.price; d.itin = res.itin; d.alt = res.alt; d.sites = res.sites; if (bestLive == null || res.price < bestLive) bestLive = res.price; } }
        if (row.isConnected) rowStatus(row, d, cur);
        refresh();
      };
      for (const row of rows.slice(0, 6)) { const d = r.best[row.dataset.k]; if (d && d.live && (bestLive == null || d.live < bestLive)) bestLive = d.live; }
      // the top 3 at once (round trips take a while each), then more only while a recent fare could still beat the best live one
      const first = rows.slice(0, 3).filter((row) => { const d = r.best[row.dataset.k]; return d && !d.live && !d.liveTried; });
      await Promise.all(first.map(one));
      for (let i = 3; i < rows.length && i < 6 && !S.stop && !blocked; i++) {
        const d = r.best[rows[i].dataset.k];
        if (!d || d.live || d.liveTried) continue;
        if (bestLive != null && d.price >= bestLive) break;
        await one(rows[i]);
      }
    } finally { r._verifying = false; }
    if (blocked) progress("Skyscanner asked to check you're human, so live checks paused. Tap any date to see its live fare.", 1);
    // re-order the visible list by real prices
    const rows = [...list.querySelectorAll(".row")];
    if (list.isConnected && rows.length) {
      const val = (row) => { const d = r.best[row.dataset.k]; return d.noSeats ? Infinity : d.live ? d.live - 1e9 : d.price; };
      rows.sort((a, b) => val(a) - val(b)).forEach((row, i) => { row.querySelector(".n").textContent = i + 1; list.appendChild(row); });
    }
    const off = r.best.filter((d) => d.live && d.live > d.price * 1.3);
    if (off.length && sheet && !sheet.querySelector(".stale")) {
      const p = document.createElement("p"); p.className = "hint stale";
      p.textContent = `Some recent fares on this route were out of date (live prices came back up to ${Math.round(Math.max(...off.map((d) => d.live / d.price)) * 100 - 100)}% higher). Trust the live prices.`;
      list.after(p);
    }
    if (bestLive != null && checked) {
      const top = r.best.filter((d) => d.live).sort((a, b) => a.live - b.live)[0];
      progress(`Cheapest live fare: ${cur(top.live)} on ${top.date.toDateString()}${npax > 1 ? ` (${cur(top.live * npax)} for ${npax})` : ""}`, 1);
      const cur0 = H.list.find((e) => e.kind === "flights" && e.data === r);
      if (cur0) cur0.txt = $(".status .txt").textContent;
    }
    if (r._again) { const a = r._again; r._again = null; if (a[0].isConnected) verifyTop(r, ...a); }
  }

  function mergeAI(it, ai, prompt = "") {
    if (!ai || typeof ai !== "object") return it;
    const n = { ...it };
    const str = (v) => (typeof v === "string" ? v.trim() : "");
    const A = globalThis.RackrAsk;
    n.aiFilled = [];
    if (!n.from && str(ai.from)) { n.from = A.norm(str(ai.from)); n.aiFilled.push("from"); }
    if (!n.to && str(ai.to) && !ai.anywhere) { n.to = A.norm(str(ai.to)); n.aiFilled.push("to"); }
    if (ai.anywhere || !n.to) n.explore = true;
    if (n.scope === "both" && /^(domestic|intl)$/.test(ai.scope)) n.scope = ai.scope;
    if (ai.visaFree) n.visaFree = true;
    // only trust the AI on round trips when the user actually hinted at coming back
    if (ai.roundTrip && /\b(back|return|round|fro|wapas|aana|both ways|two ways?)\b/i.test(prompt)) n.roundTrip = true;
    if (+ai.nights > 0 && !n.stayGiven) { n.stay = +ai.nights; n.stayGiven = true; n.aiFilled.push("stay"); }
    if (ai.directOnly) n.directOnly = true;
    if (!n.maxPrice && +ai.maxPrice > 0) n.maxPrice = +ai.maxPrice;
    if (!n.dates && /^\d{4}-\d{2}-\d{2}$/.test(ai.dateFrom || "")) {
      const a = new Date(ai.dateFrom + "T00:00:00"), b = new Date((ai.dateTo || ai.dateFrom) + "T00:00:00");
      if (a >= new Date(new Date().toDateString())) { const list = []; for (let d = new Date(a); d <= b && list.length < 62; d.setDate(d.getDate() + 1)) list.push(d.toDateString()); n.dates = list; n.months = [...new Set(list.map((x) => { const d = new Date(x); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; }))]; }
    }
    if (!n.dates && Array.isArray(ai.months) && ai.months.length && ai.months.every((m) => /^\d{4}-\d{2}$/.test(m)) && n.months.length === 12) { n.months = ai.months.slice(0, 12); n.monthSet = true; }
    return n;
  }

  // the "search plan": what Rackr understood, editable, before it runs
  // what Rackr understood, and every default it filled in, so nothing is a hidden assumption
  function explainBox(it) {
    const A = globalThis.RackrAsk;
    const where = (q, origin) => {
      if (!q) return null;
      const W = globalThis.RackrWorld;
      const g = A.groupOf(q); if (g) return `${g.name}: the cheapest countries, then every city in them`;
      const c = A.countryOf(q);
      if (origin && A.regionOf(q) && (!c || c.cc === "in")) { const r = A.regionOf(q); return `${q.replace(/\b\w/g, (x) => x.toUpperCase())}: all ${r.length} airports (${r.slice(0, 6).join(", ")}${r.length > 6 ? ", …" : ""})`; }
      if (c && origin && W) { const n = W.byCountry(c.cc).length; return `${c.name}: ${n > 120 ? `the 120 biggest of ${n} airports` : `all ${n} airports`}`; }
      if (c) return `${c.name}: every city with fares`;
      const r = A.regionOf(q); if (r) return r.length > 1 ? `${q.replace(/\b\w/g, (x) => x.toUpperCase())}: all ${r.length} airports (${r.slice(0, 6).join(", ")}${r.length > 6 ? ", …" : ""})` : `${q.replace(/\b\w/g, (x) => x.toUpperCase())} (${r[0]})`;
      return q.replace(/\b\w/g, (x) => x.toUpperCase());
    };
    const ai = new Set(it.aiFilled || []);
    const got = [], assumed = [];
    if (it.from) got.push(["From", where(it.from, true) + (ai.has("from") ? " (guessed by AI from your words)" : "")]);
    const anyTxt = `${it.scope === "domestic" ? "anywhere in the same country" : it.scope === "intl" ? "anywhere abroad" : "anywhere"}${it.visaFree ? " with no prior visa" : ""}: the cheapest countries first, then every city in them`;
    if (it.to && !it.explore) got.push(["To", where(it.to) + (ai.has("to") ? " (guessed by AI from your words)" : "")]);
    else if (it.saidAnywhere || it.visaFree) got.push(["To", anyTxt.replace(/^\w/, (x) => x.toUpperCase())]);
    else assumed.push(["To", `Anywhere: you didn't name a destination, so Rackr ranks ${anyTxt.split(": ")[1]}`]);
    for (const [a, b] of it.fixes || []) got.push(["Spelling", `read "${a}" as ${b.replace(/\b\w/g, (x) => x.toUpperCase())}`]);
    const fmt = (d) => new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
    if (it.dates) got.push(["When", it.dates.length <= 4 ? it.dates.map(fmt).join(" or ") : `${fmt(it.dates[0])} to ${fmt(it.dates[it.dates.length - 1])}`]);
    else if (it.monthSet) got.push(["When", it.months.length > 1 ? `${monthName(it.months[0])} to ${monthName(it.months[it.months.length - 1])}` : monthName(it.months[0])]);
    else assumed.push(["When", "any day in the next 12 months (no date given)"]);
    if (it.roundTrip) { got.push(["Trip", "round trip"]); (it.stayGiven ? got : assumed).push(["Stay", `${it.stay} nights${it.stay > 3 ? `, ±${it.stayGiven ? 1 : 2}` : it.stayGiven ? " exactly" : ", ±1"}${it.stayGiven ? "" : " (you didn't say how long)"}${ai.has("stay") ? ", guessed by AI" : ""}`]); }
    else assumed.push(["Trip", "one-way (you didn't say return)"]);
    if (it.directOnly) got.push(["Stops", "direct only"]); else assumed.push(["Stops", "any number of stops"]);
    const pax = `${it.adults || 1} adult${(it.adults || 1) > 1 ? "s" : ""}${it.children ? `, ${it.children} child${it.children > 1 ? "ren" : ""}` : ""}${it.infants ? `, ${it.infants} infant${it.infants > 1 ? "s" : ""}` : ""}`;
    (it.paxGiven ? got : assumed).push(["People", it.paxGiven ? pax : "1 adult (you didn't say how many)"]);
    const cabs = { economy: "economy", premiumeconomy: "premium economy", business: "business", first: "first class" };
    (it.cabinGiven ? got : assumed).push(["Cabin", it.cabinGiven ? cabs[it.cabin] : "economy"]);
    if (it.weekends) got.push(["Days", it.roundTrip ? "weekend trips: leave Fri or Sat" : "weekends only"]);
    if (it.maxPrice) got.push(["Budget", `under ${Number(it.maxPrice).toLocaleString()}`]);
    if (it.visaFree) got.push(["Visa", "no prior visa needed (Indian passport)"]);
    const box = document.createElement("div"); box.className = "xpl";
    const sec = (title, rows, cls) => { if (!rows.length) return; const h = document.createElement("p"); h.className = "xh " + cls; h.textContent = title; box.appendChild(h); for (const [k, v] of rows) { const r = document.createElement("div"); r.className = "xr"; r.innerHTML = "<span></span><b></b>"; r.firstChild.textContent = k; r.lastChild.textContent = v; box.appendChild(r); } };
    sec("Understood", got, "ok");
    sec("Not said, so Rackr will use", assumed, "as");
    const tip = document.createElement("p"); tip.className = "hint"; tip.textContent = "Change anything below before searching.";
    box.appendChild(tip);
    return box;
  }

  function renderPlan(prompt, it) {
    const grid = $(".grid");
    grid.innerHTML = "";
    $(".sub").textContent = "Flight search";
    const iso = (d) => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };
    grid.appendChild(explainBox(it));
    const f = document.createElement("form");
    f.className = "plan";
    const d0 = it.dates ? iso(it.dates[0]) : "", d1 = it.dates ? iso(it.dates[it.dates.length - 1]) : "";
    f.innerHTML = `
      <div class="two"><label><span>From</span><input name="from" placeholder="City, airport or region" required></label>
      <label><span>To</span><input name="to" placeholder="City, airport, region, or leave empty for anywhere"></label></div>
      <label class="sc"><span>If anywhere</span><select name="scope"><option value="both">In India and international</option><option value="domestic">Only within India</option><option value="intl">Only international</option></select></label>
      <div class="seg2" role="radiogroup"><label><input type="radio" name="when" value="flex"> Flexible</label><label><input type="radio" name="when" value="month"> Month</label><label><input type="radio" name="when" value="days"> Days</label><label><input type="radio" name="when" value="range"> Range</label></div>
      <label class="mo"><span>Month</span><input type="month" name="month"></label>
      <div class="dy"><span class="lab">Fly on any of these days (Rackr picks the cheapest)</span><div class="chips2"></div><div class="addd"><input type="date" name="dadd" aria-label="Add a departure day"><button type="button" class="addb">Add day</button></div></div>
      <div class="two dr"><label><span>Earliest departure</span><input type="date" name="d0"></label><label><span>Latest departure</span><input type="date" name="d1"></label></div>
      <div class="two"><label><span>Trip</span><select name="trip"><option value="one">One-way</option><option value="rt">Round trip</option></select></label>
      <label class="nt"><span>Nights away</span><input type="number" name="stay" min="1" max="30"></label></div>
      <div class="three"><label><span>Adults</span><input type="number" name="adults" min="1" max="9"></label><label><span>Children</span><input type="number" name="children" min="0" max="8"></label><label><span>Cabin</span><select name="cabin"><option value="economy">Economy</option><option value="premiumeconomy">Premium economy</option><option value="business">Business</option><option value="first">First</option></select></label></div>
      <label class="chk"><input type="checkbox" name="direct"> Direct flights only</label>
      <label class="chk vz"><input type="checkbox" name="visa"> Only countries with no prior visa (Indian passport)</label>
      <p class="hint">Regions work too: North India (every airport incl. Noida and Hindon), South, West, East India, Delhi NCR, UP, Punjab, Rajasthan.</p>
      <button class="search">Search</button>`;
    const el = f.elements;
    el.from.value = it.from || ""; el.to.value = it.explore ? "" : it.to || ""; el.scope.value = it.scope || "both";
    // specific days -> chips; a long consecutive run -> range
    let days = (it.dates || []).map(iso);
    const consecutive = days.length > 2 && days.every((d, i) => i === 0 || (new Date(d) - new Date(days[i - 1])) === 86400000);
    el.when.value = it.dates ? (consecutive ? "range" : "days") : it.monthSet ? "month" : "flex"; el.d0.value = d0; el.d1.value = d1;
    const drawChips = () => {
      const box = f.querySelector(".chips2");
      box.replaceChildren();
      if (!days.length) { const n = document.createElement("span"); n.className = "none"; n.textContent = "No days yet, add one below"; box.appendChild(n); }
      days.sort().forEach((d) => {
        const c = document.createElement("span"); c.className = "dchip";
        c.textContent = new Date(d + "T00:00:00").toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
        const x = document.createElement("button"); x.type = "button"; x.textContent = "×"; x.setAttribute("aria-label", "Remove " + c.textContent);
        x.onclick = () => { days = days.filter((v) => v !== d); drawChips(); };
        c.appendChild(x); box.appendChild(c);
      });
    };
    drawChips();
    f.querySelector(".addb").onclick = () => { const v = el.dadd.value; if (v && !days.includes(v)) { days.push(v); drawChips(); } el.dadd.value = ""; };
    el.month.value = it.monthSet ? it.months[0] : ""; el.visa.checked = !!it.visaFree;
    el.trip.value = it.roundTrip ? "rt" : "one"; el.stay.value = it.stay || 7; el.direct.checked = !!it.directOnly;
    el.adults.value = it.adults || 1; el.children.value = it.children || 0; el.cabin.value = it.cabin || "economy";
    const today = iso(new Date()); el.d0.min = today; el.d1.min = today; el.dadd.min = today;
    const sync = () => {
      f.querySelector(".dr").style.display = el.when.value === "range" ? "" : "none";
      f.querySelector(".dy").style.display = el.when.value === "days" ? "" : "none";
      f.querySelector(".mo").style.display = el.when.value === "month" ? "" : "none";
      f.querySelector(".vz").style.display = el.to.value.trim() ? "none" : "";
      f.querySelector(".nt").style.visibility = el.trip.value === "rt" ? "visible" : "hidden";
      f.querySelector(".sc").style.display = el.to.value.trim() ? "none" : "";
    };
    f.oninput = sync; sync();
    f.onsubmit = (e) => {
      e.preventDefault();
      const n = { ...it };
      n.from = el.from.value.trim(); n.to = el.to.value.trim(); n.explore = !n.to; n.scope = el.scope.value;
      n.roundTrip = el.trip.value === "rt"; n.stay = Math.max(1, +el.stay.value || 7); n.directOnly = el.direct.checked; n.visaFree = el.visa.checked;
      n.adults = Math.max(1, Math.min(9, +el.adults.value || 1)); n.children = Math.max(0, Math.min(8, +el.children.value || 0)); n.cabin = el.cabin.value;
      if (!n.from) { el.from.focus(); return; }
      if (el.when.value === "days" && days.length) {
        const list = days.slice().sort().map((d) => new Date(d + "T00:00:00").toDateString());
        n.dates = list;
        n.months = [...new Set(days.map((d) => d.slice(0, 7)))];
      } else if (el.when.value === "range" && el.d0.value) {
        const a = new Date(el.d0.value + "T00:00:00"), b = new Date((el.d1.value || el.d0.value) + "T00:00:00");
        const list = []; for (let d = new Date(a); d <= b && list.length < 62; d.setDate(d.getDate() + 1)) list.push(d.toDateString());
        n.dates = list;
        n.months = [...new Set(list.map((x) => { const d = new Date(x); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; }))];
      } else if (el.when.value === "month" && el.month.value) {
        delete n.dates; n.months = [el.month.value]; n.monthSet = true;
      } else {
        delete n.dates; n.monthSet = false;
        n.months = globalThis.RackrAsk.parseFlight("x to y").months;
      }
      ask(prompt, { intent: n, confirmed: true });
    };
    grid.appendChild(f);
    (el.from.value ? f.querySelector(".search") : el.from).focus();
    rememberLater("plan", { prompt, intent: it });
  }

  function renderExplore(x) {
    const cur = (n) => Number(n).toLocaleString(undefined, { style: "currency", currency: x.currency, maximumFractionDigits: 0 });
    const scopeLabel = x.intent.scope === "intl" ? "outside " + x.homeName : x.intent.scope === "domestic" ? "within " + x.homeName : "anywhere";
    $(".sub").textContent = `Cheapest ${x.intent.roundTrip ? "round trips" : "flights"} from ${x.origin.name}${x.origin.multi ? ` (${x.origin.count} airports)` : ""}, ${scopeLabel}${x.intent.visaFree ? ", no prior visa" : ""}${x.month ? `, ${monthName(x.month)}` : ""}`;
    const grid = $(".grid");
    grid.innerHTML = "";
    const wrap = document.createElement("div");
    wrap.className = "fl";
    const findDates = (d) => { const it = { ...x.intent, from: d.origin.name, to: d.city, explore: false }; ask(`flights from ${d.origin.name} to ${d.city}`, { intent: it, confirmed: true }); };
    const meta = (d) => [d.countryOnly ? "" : d.country, d.direct ? "Direct" : "1+ stops", d.visa || ""].filter(Boolean).join(" · ");
    const best = x.dests[0];
    if (best) {
      const card = document.createElement("div");
      card.className = "pick";
      card.innerHTML = `<span class="lbl">Best pick</span><div class="pk"><div><b></b><span></span></div><strong></strong></div><button class="go2">Find cheapest dates</button>`;
      card.querySelector("b").textContent = `${best.origin.name} → ${best.city}`;
      card.querySelector(".pk span").textContent = meta(best);
      card.querySelector("strong").textContent = cur(best.price);
      card.querySelector(".go2").onclick = () => findDates(best);
      wrap.appendChild(card);
    }
    const section = (title, items) => {
      if (!items.length) return;
      const h = document.createElement("div"); h.className = "sec";
      h.textContent = `${title} · ${items.length}`;
      wrap.appendChild(h);
      const list = document.createElement("div"); list.className = "rows";
      items.slice(0, 40).forEach((d) => {
        const a = document.createElement("a");
        a.className = "row dest"; a.href = "#";
        a.innerHTML = `<div><b></b><span></span></div><div class="p"><em></em></div>`;
        a.querySelector("b").textContent = x.origin.multi ? `${d.origin.name} → ${d.city}` : d.city;
        a.querySelector(":scope > div > span").textContent = meta(d);
        a.querySelector(".p").prepend(cur(d.price));
        a.querySelector("em").textContent = "Dates →";
        a.onclick = (e) => { e.preventDefault(); findDates(d); };
        list.appendChild(a);
      });
      wrap.appendChild(list);
    };
    const dom = x.dests.filter((d) => d.home), intl = x.dests.filter((d) => !d.home);
    if (x.intent.scope !== "intl") section(`In ${x.homeName}`, dom);
    if (x.intent.scope !== "domestic") section("International", intl);
    const note = document.createElement("p"); note.className = "hint";
    note.textContent = `Starting prices from Skyscanner's Everywhere view (recent fares).${x.intent.visaFree ? " Visa labels are for Indian passports (main countries checked Dec 2026): always confirm on the official site before booking." : ""} Pick a destination to get its cheapest dates, checked live.`;
    wrap.appendChild(note);
    grid.appendChild(wrap);
    gsap.from(wrap.querySelectorAll(".pick, .row"), { opacity: 0, y: 8, stagger: { amount: 0.3 }, duration: 0.3, ease: "power2.out" });
    rememberLater("explore", x);
  }

  function renderFlights(r) {
    const cur = (n) => Number(n).toLocaleString(undefined, { style: "currency", currency: r.currency, maximumFractionDigits: 0 });
    const fmtD = (x) => new Date(x).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
    let span = r.intent.dates ? (r.intent.dates.length <= 4 ? "departing " + r.intent.dates.map(fmtD).join(" or ") : `departing ${fmtD(r.intent.dates[0])} to ${fmtD(r.intent.dates[r.intent.dates.length - 1])}`) : r.months.length > 1 ? `${monthName(r.months[0].m)} to ${monthName(r.months[r.months.length - 1].m)}` : monthName(r.months[0].m);
    if (r.intent.capped) span += " (next few months, many airports)";
    $(".sub").textContent = `Cheapest ${r.intent.roundTrip ? `round trips (about ${r.intent.stay} nights)` : "one-way fares"}, ${span}${r.intent.directOnly ? ", direct only" : ""}${r.intent.weekends ? ", weekends" : ""}`;
    const grid = $(".grid");
    grid.innerHTML = "";
    const wrap = document.createElement("div");
    wrap.className = "fl";
    const head = document.createElement("div");
    head.className = "route";
    head.textContent = `${r.from.name} → ${r.to.name} `;
    const sm = document.createElement("small");
    sm.textContent = r.best[0] ? `from ${cur(r.best[0].price)}` : "";
    sm.className = "from";
    head.appendChild(sm);
    wrap.appendChild(head);
    wrap.appendChild(searchedBar(r));
    const npax = (r.intent.adults || 1) + (r.intent.children || 0) + (r.intent.infants || 0);
    const f2 = (x) => x.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
    const multi = !!(r.cities && r.cities.length > 1) || r.best.some((d) => d.route && (d.route.from.code !== r.best[0].route?.from.code || d.route.to.code !== r.best[0].route?.to.code));
    if (r.best[0]) {
      // the answer first: the single cheapest date, bookable in one tap
      const b0 = r.best[0];
      const pick = document.createElement("div");
      pick.className = "itc"; pick.dataset.pick = "1";
      pick.innerHTML = '<div class="ith"><div class="pl"><small></small><b></b><span></span></div><div class="pr2"><strong></strong><em></em></div></div><div class="itb"></div><a class="cta" target="_blank" rel="noopener">Book on Skyscanner<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3l5 5-5 5"/></svg></a>';
      fillPick(r, pick, b0, cur, multi, npax);
      wrap.appendChild(pick);

      // then what you can do with it
      const cmp = FLY.compare(r, b0), rt0 = b0.route || { from: r.from, to: r.to };
      const acts = document.createElement("div"); acts.className = "acts";
      acts.innerHTML = '<button type="button" class="w"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M8 2.5a3.5 3.5 0 00-3.5 3.5c0 3-1.5 4.5-1.5 4.5h10S11.5 9 11.5 6A3.5 3.5 0 008 2.5zM6.6 13a1.5 1.5 0 002.8 0"/></svg>Alert me if it drops</button><span>Compare on</span><a class="g" target="_blank" rel="noopener">Google Flights</a><a class="m" target="_blank" rel="noopener">MakeMyTrip</a>';
      acts.querySelector(".g").href = cmp.google; if (cmp.mmt) acts.querySelector(".m").href = cmp.mmt; else acts.querySelector(".m").remove();
      const wb = acts.querySelector(".w");
      wb.onclick = async () => {
        if (r._verifying) { wb.disabled = true; wb.lastChild.nodeValue = "Waiting for the live price…"; for (let i = 0; i < 60 && r._verifying; i++) await new Promise((res) => setTimeout(res, 500)); }
        const top = r.best.filter((d) => d.live).sort((a, b) => a.live - b.live)[0] || b0;
        const rtw = top.route || { from: r.from, to: r.to };
        const mk = `${top.date.getFullYear()}-${String(top.date.getMonth() + 1).padStart(2, "0")}`;
        const c0w = FLY.culture(); const [fromGeo, toGeo] = await Promise.all([FLY.geo(rtw.from, c0w).catch(() => null), FLY.geo(rtw.to, c0w).catch(() => null)]);
        const watch = { fromGeo, toGeo, adults: r.intent.adults || 1, children: r.intent.children || 0, cabin: r.intent.cabin || "economy", id: `${rtw.from.code}-${rtw.to.code}-${mk}-${top.ret ? "rt" : "ow"}`, from: rtw.from.code, fromName: rtw.from.name, to: rtw.to.code, toName: rtw.to.name, month: mk, rt: !!top.ret, stay: r.intent.stay, price: top.live || top.price, currency: r.currency, market: FLY.culture().market, locale: FLY.culture().locale, host: location.origin, link: FLY.link(r, top), added: Date.now() };
        // first alert with nowhere to send it: ask where, right here
        let { contact = {}, ntfyTopic } = await chrome.storage.local.get(["contact", "ntfyTopic"]).catch(() => ({}));
        const hasContact = () => !!(contact.email || (contact.whatsapp && contact.wa_key));
        if (!hasContact() && !wb.dataset.local) {
          wb.disabled = false; wb.lastChild.nodeValue = "Alert me if it drops";
          const got = await askContact(acts, `${rtw.from.name} → ${rtw.to.name}`, cur(watch.price));
          if (!got) return;
          if (got.local) wb.dataset.local = "1"; else contact = got;
        }
        wb.disabled = true;
        let res = await chrome.runtime.sendMessage({ type: "watch:add", watch }).catch((e) => ({ ok: false, error: String(e && e.message || e) }));
        if (!res || !res.ok) {
          // background is an older copy (extension not reloaded) or asleep: save it ourselves; the background picks it up on its next start
          try { const { watches = [] } = await chrome.storage.local.get("watches"); await chrome.storage.local.set({ watches: [...watches.filter((x) => x.id !== watch.id), { ...watch, last: watch.price, checked: Date.now() }].slice(-20) }); res = { ok: true, saved: true }; } catch (e) { res = { ok: false, error: String(e.message || e) }; }
        }
        wb.lastChild.nodeValue = res.ok ? `Alert set below ${cur(watch.price)}` : "Couldn't set alert";
        wb.classList.toggle("on", !!res.ok);
        const where = [contact.email && `email (${contact.email})`, contact.whatsapp && contact.wa_key && "WhatsApp", ntfyTopic && "the phone app", "this browser"].filter(Boolean);
        const whereTxt = where.length > 1 ? `${where.slice(0, -1).join(", ")} and ${where[where.length - 1]}` : where[0];
        if (!res.ok) { wb.disabled = false; progress(`Couldn't save the alert: ${res.error || "unknown error"}. Reload Rackr in your extensions page and try again.`, 1); }
        else progress(`Alert on. If ${rtw.from.name} → ${rtw.to.name} in ${monthName(mk)} drops below ${cur(watch.price)}, Rackr tells you by ${whereTxt}.${res.server ? " A confirmation is on its way." : hasContact() ? " Your contact is saved, the server will confirm on the next check." : ""}`, 1);
      };
      wrap.appendChild(acts);
      const c0 = r.cities && r.cities[0];
      if (c0 && c0.price < b0.price * 0.95 && c0.city !== rt0.to.name) {
        // the grid's cheapest city had no matching calendar dates: say so instead of hiding it
        const h = document.createElement("p"); h.className = "hint";
        h.textContent = `${c0.city} showed ${cur(c0.price)} recently, but no dates matched it. Tap ${c0.city} below to check its dates.`;
        wrap.appendChild(h);
      }
      try { const vc = visaCard(r, b0); if (vc) wrap.appendChild(vc); } catch (e) { console.warn("[rackr] visa", e); reportErr("visa", e); }
    }
    if (r.cities && r.cities.length > 1) {
      // every destination city in the country, cheapest first; tap one for its own cheapest dates
      const sec = document.createElement("div"); sec.className = "sec";
      sec.innerHTML = "<span></span><small></small>";
      const where = r.to.country ? r.to.country.name : r.to.name;
      sec.firstChild.textContent = /^Anywhere/.test(where) ? `${r.cities.length} cheapest places, ${where.toLowerCase()}` : `All ${r.cities.length} destinations in ${where}`;
      sec.lastChild.textContent = `${r.cities[0].rt ? "return" : "one-way"}, per person · tap one`;
      const box = document.createElement("div"); box.className = "cities" + (new Set(r.cities.map((x) => x.origin.code)).size === 1 && !r.cities.some((x) => x.country) ? " one" : "");
      const lo = r.cities[0].price, hi = Math.max(lo + 1, ...r.cities.map((x) => x.price));
      r.cities.forEach((x, i) => {
        const a = document.createElement("button");
        a.type = "button"; a.className = "city" + (i === 0 ? " top" : "");
        a.innerHTML = `<div class="t"><b></b><strong></strong></div><span></span><i></i>`;
        a.querySelector("b").textContent = x.city;
        a.querySelector("strong").textContent = cur(x.price);
        a.querySelector("span").textContent = [x.country, `from ${x.origin.name}`].filter(Boolean).join(" · ");
        const vr = x.country ? visaBadge(x.country, r) : null;
        if (vr) { const vb = document.createElement("em"); vb.className = "vbad"; vb.dataset.s = vr.s; vb.textContent = VSHORT[vr.s]; vb.title = `${vr.name}: ${vr.label} (Indian passport). Confirm on the official site.`; a.querySelector(".t").appendChild(vb); }
        a.querySelector("i").style.setProperty("--w", `${Math.round(100 - ((x.price - lo) / (hi - lo)) * 85)}%`);
        a.title = `${x.origin.name} → ${x.city}: from ${cur(x.price)} (recent fare). Tap for its cheapest dates.`;
        a.addEventListener("click", () => ask(`${x.origin.name} to ${x.city}${r.intent.roundTrip ? ` return ${r.intent.stay} nights` : ""}`, { intent: { ...r.intent, from: x.origin.code, to: x.city, dates: undefined, blocked: undefined, partialOk: undefined, capped: undefined, explore: false, saidAnywhere: false, visaFree: false, scope: "both", aiFilled: [] }, confirmed: true }));
        box.appendChild(a);
      });
      wrap.append(sec, box);
    }
    if (!r.best.length) {
      const p = document.createElement("p"); p.className = "hint"; p.textContent = "No fares found for that. Try more months, allow stops, or raise the price cap.";
      wrap.appendChild(p);
      grid.appendChild(wrap);
      rememberLater("flights", r);
      return;
    }
    // date list with quick filters: tap a month, or show direct flights only
    const st = { month: null, direct: false };
    const sec2 = document.createElement("div"); sec2.className = "sec";
    sec2.innerHTML = "<span></span><small></small>";
    const nRoutes = new Set(r.best.map((d) => d.route ? d.route.from.code + d.route.to.code : "")).size;
    sec2.firstChild.textContent = nRoutes > 1 ? `Cheapest dates across ${nRoutes} routes` : "Cheapest dates";
    sec2.lastChild.textContent = "tap a date to book";
    wrap.appendChild(sec2);
    let bars = null;
    const ym = (d) => `${d.date.getFullYear()}-${String(d.date.getMonth() + 1).padStart(2, "0")}`;
    if (r.months.length > 1 && !r.intent.dates) {
      const priced = r.months.filter((x) => x.min != null);
      const hi = Math.max(1, ...priced.map((x) => x.min)), lo = Math.min(...priced.map((x) => x.min));
      const short = (n) => n >= 100000 ? `${(n / 100000).toFixed(1).replace(/\.0$/, "")}L` : n >= 1000 ? `${Math.round(n / 100) / 10}k`.replace(/\.0k$/, "k") : String(Math.round(n));
      bars = document.createElement("div");
      bars.className = "months";
      bars.style.gridTemplateColumns = `repeat(${r.months.length},1fr)`;
      for (const x of r.months) {
        const d = document.createElement("button"); d.type = "button";
        if (x.min === lo) d.classList.add("best");
        if (x.min == null) d.disabled = true;
        d.dataset.m = x.m;
        d.title = x.min ? `${monthName(x.m)}: from ${cur(x.min)}. Tap to see only ${monthName(x.m)}.` : `${monthName(x.m)}: no fares`;
        const pz = document.createElement("small"); pz.textContent = x.min ? short(x.min) : "–";
        const bar = document.createElement("i");
        bar.style.height = x.min ? `${hi === lo ? 45 : 12 + ((x.min - lo) / (hi - lo)) * 52}%` : "3px";
        const lab = document.createElement("span");
        lab.textContent = new Date(`${x.m}-01T00:00:00`).toLocaleString(undefined, { month: "short" });
        d.append(pz, bar, lab);
        d.onclick = () => { st.month = st.month === x.m ? null : x.m; draw(true); };
        bars.appendChild(d);
      }
      wrap.appendChild(bars);
    }
    const chips = document.createElement("div"); chips.className = "chips3";
    const hasDirect = r.best.some((d) => d.direct), hasStops = r.best.some((d) => !d.direct);
    wrap.appendChild(chips);
    const list = document.createElement("div");
    list.className = "rows";
    wrap.appendChild(list);
    const more = document.createElement("button"); more.type = "button"; more.className = "more";
    wrap.appendChild(more);
    let limit = r.intent.top || 10;
    const draw = (refilter) => {
      if (refilter) limit = r.intent.top || 10;
      chips.innerHTML = "";
      const chip = (label, on, fn) => { const b = document.createElement("button"); b.type = "button"; b.className = "chip" + (on ? " on" : ""); b.textContent = label; b.onclick = fn; chips.appendChild(b); };
      if (hasDirect && hasStops) chip("Direct only", st.direct, () => { st.direct = !st.direct; draw(true); });
      if (st.month) chip(`${monthName(st.month)}  ×`, true, () => { st.month = null; draw(true); });
      chips.hidden = !chips.children.length;
      if (bars) bars.querySelectorAll("button").forEach((b) => b.classList.toggle("sel", b.dataset.m === st.month));
      const pool = r.best.filter((d) => (!st.direct || d.direct) && (!st.month || ym(d) === st.month));
      const val = (d) => d.live || d.price;
      const order = [...pool.filter((d) => d.live), ...pool.filter((d) => !d.live)].sort((a, b) => (a.live && !b.live ? -1 : !a.live && b.live ? 1 : val(a) - val(b)));
      list.innerHTML = "";
      order.slice(0, limit).forEach((d, i) => {
        const a = document.createElement("a");
        a.className = "row"; a.href = FLY.link(r, d); a.target = "_blank"; a.rel = "noopener";
        a.dataset.k = r.best.indexOf(d);
        a.innerHTML = `<span class="n"></span><div><b></b><span></span></div><div class="p"><em></em></div>`;
        a.querySelector(".n").textContent = i + 1;
        const nights = d.ret ? Math.round((d.ret - d.date) / 86400000) : 0;
        // nights stay in the title: the line under it is replaced by the live itinerary
        a.querySelector("b").textContent = d.ret ? `${f2(d.date)} → ${f2(d.ret)} · ${nights} night${nights === 1 ? "" : "s"}` : f2(d.date);
        a.querySelector(":scope > div > span").textContent = [d.route && nRoutes > 1 ? `${d.route.from.name} → ${d.route.to.name}` : "", airlineName(d.airline), d.direct ? "Direct" : "1+ stops", nights ? `${nights} nights` : ""].filter(Boolean).join(" · ");
        const p = a.querySelector(".p");
        p.prepend(cur(val(d)));
        rowStatus(a, d, cur);
        list.appendChild(a);
      });
      if (!order.length) { const e = document.createElement("p"); e.className = "hint pad"; e.textContent = "No dates match. Clear a filter above."; list.appendChild(e); }
      more.hidden = order.length <= limit;
      more.textContent = `Show ${Math.min(10, order.length - limit)} more dates`;
      if (!H.restoring) verifyTop(r, list, cur, multi, npax);
    };
    more.onclick = () => { limit += 10; draw(); };
    draw();
    const note = document.createElement("p");
    note.className = "hint";
    note.textContent = `Prices are per person${npax > 1 ? `, for ${npax} travellers` : ""}. "Live" was checked on Skyscanner just now and should match what you see there. "Seen" prices are recent fares that may have changed; Rackr checks the cheapest ones live and re-orders them.` + (r.intent.cabin && r.intent.cabin !== "economy" ? ` The destination grid shows economy fares; live prices are ${r.intent.cabin}.` : "");
    wrap.appendChild(note);
    if (r.best.length < 4 && !r.intent.dates) {
      // thin cached data (small airports, rare routes): say so instead of pretending this is the full picture
      const thin = document.createElement("p"); thin.className = "hint";
      const a = document.createElement("a"); a.target = "_blank"; a.rel = "noopener"; a.textContent = "See every date on Skyscanner";
      a.href = FLY.link(r, r.best[0]).replace(/\/\d{6}\/(\d{6}\/)?\?/, "/?");
      thin.textContent = `Skyscanner only has recent prices for ${r.best.length} date${r.best.length > 1 ? "s" : ""} on this route, so cheaper days may exist. `;
      thin.appendChild(a);
      wrap.appendChild(thin);
    }
    grid.appendChild(wrap);
    gsap.from(grid.querySelectorAll(".itc, .city, .row, .months button"), { opacity: 0, y: 8, stagger: { amount: 0.35 }, duration: 0.35, ease: "power2.out" });
    rememberLater("flights", r);
  }

  // ---------------- visa: what an Indian passport needs, official links only, and the trip details for the form ----------------
  const VSHORT = { free: "Visa-free", voa: "Visa on arrival", eta: "Online pass", evisa: "e-Visa", visa: "Visa needed", unknown: "" };
  // layover visas for the chosen itinerary (filled once the live check knows the route)
  function fillTransit(box, itin) {
    box.innerHTML = "";
    const fl = FLY.flags(itin).filter((f) => f.visa);
    const stops = itin.legs.flatMap((l) => l.stops);
    if (!stops.length) return;
    const h = document.createElement("small"); h.textContent = fl.length ? "Transit visa needed for this route" : `Layovers on this route: ${[...new Set(stops.map((x) => x.city))].join(", ")}, no transit visa needed for Indians`; box.appendChild(h);
    fl.forEach((f) => { const p = document.createElement("p"); p.textContent = f.note; box.appendChild(p); if (f.link) { const a = document.createElement("a"); a.className = "va"; a.href = f.link; a.target = "_blank"; a.rel = "noopener"; a.textContent = `${f.t}: official info`; box.appendChild(a); } });
    if (fl.length) { const p = document.createElement("p"); p.className = "tip"; p.textContent = "Or pick a date with a different route: tap \"Direct only\" or another date below."; box.appendChild(p); }
  }
  // visa photo: crop and size a phone photo to the country's spec, under the upload size limit
  const PHOTO = { US: [600, 600, 240, "2x2 in"], IN: [413, 531, 240, "35x45 mm"], VN: [472, 709, 300, "4x6 cm"], CN: [354, 472, 120, "33x48 mm"], MY: [413, 590, 300, "35x50 mm"], GB: [600, 750, 1000, "35x45 mm digital"], CA: [420, 540, 240, "35x45 mm"], AU: [413, 531, 500, "35x45 mm"], JP: [413, 531, 300, "35x45 mm"], SG: [400, 514, 300, "35x45 mm"], GE: [472, 600, 300, "40x50 mm"], KE: [413, 531, 300, "35x45 mm"] };
  function photoTool(cc, v) {
    const spec = PHOTO[cc] || [413, 531, 240, v && v.cc && globalThis.RackrVisa.SCHENGEN.includes(v.cc) ? "35x45 mm Schengen" : "35x45 mm"];
    const box = document.createElement("div"); box.className = "vph";
    box.innerHTML = '<b>Visa photo</b><p class="hint"></p><label class="pick"><input type="file" accept="image/*" hidden><span>Choose a photo</span></label><div class="pv" hidden><canvas></canvas><div><input type="range" min="100" max="250" value="100" aria-label="Zoom"><a class="dl" download="visa-photo.jpg">Download photo</a><small></small></div></div>';
    box.querySelector(".hint").textContent = `Makes a ${spec[3]} photo (${spec[0]}x${spec[1]} px, under ${spec[2]} KB). Use a plain light wall, face the camera, no glasses. Check the portal's own photo rules before uploading.`;
    const cv = box.querySelector("canvas"), zoom = box.querySelector("[type=range]"), dl = box.querySelector(".dl"), info = box.querySelector("small");
    cv.width = spec[0]; cv.height = spec[1];
    let img = null;
    const draw = () => {
      if (!img) return;
      const ctx = cv.getContext("2d"), z = zoom.value / 100;
      const ar = spec[0] / spec[1];
      let sw = img.width, sh = sw / ar; if (sh > img.height) { sh = img.height; sw = sh * ar; }
      sw /= z; sh /= z;
      const sx = (img.width - sw) / 2, sy = Math.max(0, Math.min(img.height - sh, (img.height - sh) * 0.35)); // faces sit in the upper middle
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
      // smallest file under the limit, best quality first
      let q = 0.92, url = cv.toDataURL("image/jpeg", q);
      while (url.length * 0.75 / 1024 > spec[2] && q > 0.4) { q -= 0.08; url = cv.toDataURL("image/jpeg", q); }
      dl.href = url; info.textContent = `${Math.round(url.length * 0.75 / 1024)} KB`;
    };
    box.querySelector("[type=file]").onchange = (e) => {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      const u = URL.createObjectURL(f), im = new Image();
      im.onload = () => { img = im; box.querySelector(".pv").hidden = false; draw(); };
      im.src = u;
    };
    zoom.oninput = draw;
    return box;
  }
  function visaBadge(country, r) {
    const V = globalThis.RackrVisa;
    if (!V || !country || FLY.culture().market !== "IN") return null;
    const v = V.rule(country);
    return v && v.s !== "unknown" ? v : null;
  }
  function tripFor(r, d) {
    const rt = d.route || { from: r.from, to: r.to };
    const V = globalThis.RackrVisa;
    const iso = (x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
    const toCc = V.airportCc(rt.to.code, rt.to.name) || V.ccOf(r.to.country && r.to.country.name) || V.ccOf(r.to.name);
    const fromCc = V.airportCc(rt.from.code, rt.from.name) || "IN";
    const W = globalThis.RackrWorld || { countries: {} };
    const nights = d.ret ? Math.round((d.ret - d.date) / 86400000) : null;
    const L0 = d.itin && d.itin.legs[0], L1 = d.itin && d.itin.legs[1];
    const arrive = L0 && L0.arr ? L0.arr.slice(0, 10) : iso(d.date), leave = L1 && L1.dep ? L1.dep.slice(0, 10) : d.ret ? iso(d.ret) : null;
    const nights2 = leave ? Math.round((new Date(leave) - new Date(arrive)) / 86400000) : null;
    return {
      toCc, fromCc, country: W.countries[toCc] || r.to.name, fromCountry: W.countries[fromCc] || "",
      arrive, arriveTime: L0 && L0.arr ? L0.arr.slice(11, 16) : "", leave, leaveTime: L1 && L1.dep ? L1.dep.slice(11, 16) : "", nights: nights2, days: nights2 != null ? nights2 + 1 : null,
      flightIn: L0 ? L0.flights[L0.flights.length - 1].replace(/\s+/g, "") : "", flightOut: L1 ? L1.flights[0].replace(/\s+/g, "") : "", exact: !!L0,
      entry: { code: /^[A-Z]{3}$/.test(rt.to.code) ? rt.to.code : "", city: rt.to.name }, exit: d.ret ? { code: /^[A-Z]{3}$/.test(rt.to.code) ? rt.to.code : "", city: rt.to.name } : null, from: { code: /^[A-Z]{3}$/.test(rt.from.code) ? rt.from.code : "", city: rt.from.name },
      airline: airlineName(d.airline), travellers: (r.intent.adults || 1) + (r.intent.children || 0) + (r.intent.infants || 0), purpose: "Tourism", saved: Date.now(),
    };
  }
  function visaCard(r, d) {
    const V = globalThis.RackrVisa;
    if (!V || !d) return null;
    const t = tripFor(r, d);
    if (!t.toCc || t.toCc === t.fromCc) return null;
    const indian = FLY.culture().market === "IN" || t.fromCc === "IN";
    const v = V.rule(t.toCc, t.arrive);
    if (!v) return null;
    const box = document.createElement("div"); box.className = "visa";
    const fmt = (s) => new Date(s + "T00:00:00").toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
    box.innerHTML = '<div class="vh"><div><small></small><b></b></div><span class="vs"></span></div><p class="vn"></p><div class="vw"></div><div class="vtr"></div><div class="vl"></div><div class="vb"></div><details class="vd"><summary>Documents to keep ready</summary><ul></ul></details><button type="button" class="vgo">Get my visa form ready</button><div class="vt" hidden></div><p class="vf"></p>';
    box.querySelector("small").textContent = indian ? `Visa · Indian passport · checked ${v.verified ? V.checked : "Jul 2026"}` : "Visa · depends on your passport";
    box.querySelector("b").textContent = `Visa for ${v.name}`;
    const vs = box.querySelector(".vs");
    if (indian) { vs.textContent = v.label; vs.dataset.s = v.s; } else vs.remove();
    box.querySelector(".vn").textContent = indian ? v.note : `Rackr's visa rules are for Indian passports. Check what your passport needs on the IATA Travel Centre, then apply only on the official sites below.`;
    const warn = box.querySelector(".vw");
    const w = (txt) => { const p = document.createElement("p"); p.textContent = txt; warn.appendChild(p); };
    if (indian && v.expired) w(`Your trip starts ${fmt(t.arrive)}, after the visa-free period ends. Plan for the visa below unless it gets extended.`);
    if (indian && v.stay && t.days && t.days > v.stay && v.s !== "visa") w(`Your trip is ${t.days} days, longer than the ${v.stay} days allowed. You'll need a visa or extension for the extra days.`);
    const day0 = new Date(new Date().toDateString()), arr = new Date(t.arrive + "T00:00:00");
    const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
    const f1 = (d) => d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
    const daysLeft = Math.round((arr - day0) / 864e5);
    const applyBy = indian && v.lead ? addD(arr, -v.lead) : null;
    if (applyBy) {
      if (applyBy < day0) w(`Your flight is in ${daysLeft} day${daysLeft === 1 ? "" : "s"}, and a ${v.name} ${v.s === "visa" ? "visa" : v.s === "eta" ? "travel pass" : "e-Visa"} usually takes about ${v.lead} days. Apply today, or pick a later date.`);
      else { const p = document.createElement("p"); p.className = "vby"; p.textContent = `Apply by ${f1(applyBy)}, it usually takes about ${v.lead} days.`; box.querySelector(".vn").after(p); }
    }
    const links = box.querySelector(".vl");
    const link = (label, href, cls) => { const a = document.createElement("a"); a.className = cls; a.href = href; a.target = "_blank"; a.rel = "noopener"; a.innerHTML = '<span></span><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3l5 5-5 5"/></svg>'; a.firstChild.textContent = label; return a; };
    const apply = indian ? v.apply : v.apply.concat([["Check your passport's rules (IATA Travel Centre)", V.IATA]]);
    apply.forEach(([l, u], i) => links.appendChild(link(l, u, i === 0 ? "va main" : "va")));
    if (!apply.length && indian && v.s === "unknown") links.appendChild(link("Check entry rules (IATA Travel Centre)", V.IATA, "va main"));
    const bf = box.querySelector(".vb");
    if (v.before.length) {
      const h = document.createElement("small"); h.textContent = "Also needed before you fly"; bf.appendChild(h);
      v.before.forEach(([l, u, win]) => { const a = link(l, u, "va"); if (win && indian) { const sm = document.createElement("i"); const from = addD(arr, -win); sm.textContent = from <= day0 ? "You can file it now" : `File from ${f1(from)}`; a.firstChild.appendChild(sm); } bf.appendChild(a); });
    }
    const ul = box.querySelector("ul");
    v.docs.concat(["Flight ticket for " + (t.leave ? `${fmt(t.arrive)} → ${fmt(t.leave)}` : fmt(t.arrive))]).forEach((x) => { const li = document.createElement("li"); li.textContent = x; ul.appendChild(li); });
    const go = box.querySelector(".vgo"), sheet = box.querySelector(".vt");
    if (v.s === "free" && !v.before.length && !v.apply.length) go.textContent = "Show my trip details";
    go.onclick = async () => {
      // use the cheapest live date if one was found since the card was drawn
      const top = r.best.filter((x) => x.live).sort((a, b) => a.live - b.live)[0] || d;
      const trip = { ...tripFor(r, top), visa: { s: v.s, label: v.label, links: v.apply.concat(v.before).map((x) => x[1]) } };
      try { await chrome.storage.local.set({ visaTrip: trip }); } catch {}
      // reminders: when to apply, and when each arrival card's window opens (10am local)
      const at10 = (d) => { const x = new Date(d); x.setHours(10, 0, 0, 0); return x.getTime(); };
      const arr2 = new Date(trip.arrive + "T00:00:00"), rem = [], idb = `${trip.toCc}-${trip.arrive}`;
      if (indian && v.lead) {
        const by = addD(arr2, -v.lead);
        if (by > day0) { rem.push({ id: idb + "-visa-early", when: at10(addD(by, -3)), title: `Apply for your ${v.name} visa`, msg: `Apply by ${f1(by)} for your ${f1(arr2)} trip. It usually takes about ${v.lead} days. Tap to open the official site.`, link: (v.apply[0] || [])[1] });
          rem.push({ id: idb + "-visa-due", when: at10(by), title: `Last day to apply: ${v.name} visa`, msg: `Today is the safe last day to apply for your ${f1(arr2)} trip. Tap to open the official site.`, link: (v.apply[0] || [])[1] }); }
      }
      if (indian) v.before.forEach(([l, u, win], i) => { if (win) rem.push({ id: `${idb}-card${i}`, when: at10(addD(arr2, -win)), title: `Fill your ${v.name} arrival form now`, msg: `${l.split(",")[0]}: it's free and needed before you land on ${f1(arr2)}. Tap to open the official site.`, link: u }); });
      if (rem.length) { const rr = await chrome.runtime.sendMessage({ type: "trip:remind", reminders: rem, trip: { from: trip.from.code || (r.from && r.from.code), fromName: trip.from.city, to: trip.entry.code || (r.to && r.to.code), toName: trip.entry.city, month: trip.arrive.slice(0, 7) } }).catch(() => null); trip.reminded = !!(rr && rr.ok); trip.remCount = rem.length; }
      sheet.innerHTML = ""; sheet.hidden = false;
      const rows = [["Arrival date", fmt(trip.arrive) + (trip.arriveTime ? `, ${trip.arriveTime}` : "")], trip.flightIn && ["Arriving flight", trip.flightIn], trip.leave && ["Departure date", fmt(trip.leave) + (trip.leaveTime ? `, ${trip.leaveTime}` : "")], trip.flightOut && ["Departing flight", trip.flightOut], trip.days && ["Length of stay", `${trip.days} days (${trip.nights} nights)`], ["Port of entry", trip.entry.code ? `${trip.entry.city} airport (${trip.entry.code})` : `${trip.entry.city} (airport is on your ticket)`], trip.exit && ["Port of exit", trip.exit.code ? `${trip.exit.city} airport (${trip.exit.code})` : `${trip.exit.city} (airport is on your ticket)`], ["Flying from", `${trip.from.city}${trip.from.code ? ` (${trip.from.code})` : ""}${trip.fromCountry ? ", " + trip.fromCountry : ""}`], trip.airline && ["Airline", trip.airline], ["Travellers", String(trip.travellers)], ["Purpose of visit", "Tourism"]].filter(Boolean);
      for (const [k, val] of rows) {
        const row = document.createElement("div"); row.className = "vr";
        row.innerHTML = '<span></span><b></b><button type="button">Copy</button>';
        row.children[0].textContent = k; row.children[1].textContent = val;
        row.children[2].onclick = async (e) => { try { await navigator.clipboard.writeText(val); e.target.textContent = "Copied"; setTimeout(() => (e.target.textContent = "Copy"), 1200); } catch { e.target.textContent = "Select it"; } };
        sheet.appendChild(row);
      }
      // where you're staying: visa forms and arrival cards ask for it
      const st = document.createElement("div"); st.className = "vst";
      st.innerHTML = '<b>Where you\'re staying</b><div class="vht"></div><input name="hn" placeholder="Hotel or host name"><input name="ha" placeholder="Address"><div class="two"><input name="hc" placeholder="City"><input name="hp" placeholder="Postcode"></div><button type="button" class="vsave">Save stay for the form</button>';
      const q = encodeURIComponent(trip.entry.city || trip.country);
      const hl = st.querySelector(".vht");
      const mk = (label, href) => { const a = document.createElement("a"); a.href = href; a.target = "_blank"; a.rel = "noopener"; a.textContent = label; hl.appendChild(a); };
      if (trip.toCc === "QA") mk("Book via Discover Qatar (needed for visa-free entry)", "https://www.discoverqatar.qa/");
      if (trip.leave) {
        mk(`Hotels in ${trip.entry.city} for these dates (Booking.com)`, `https://www.booking.com/searchresults.html?ss=${q}&checkin=${trip.arrive}&checkout=${trip.leave}&group_adults=${r.intent.adults || 1}&group_children=${r.intent.children || 0}&no_rooms=1`);
        mk("Google Hotels", `https://www.google.com/travel/search?q=${encodeURIComponent(`hotels in ${trip.entry.city} ${trip.arrive} to ${trip.leave}`)}`);
      } else mk(`Hotels in ${trip.entry.city} (Booking.com)`, `https://www.booking.com/searchresults.html?ss=${q}&checkin=${trip.arrive}&group_adults=${r.intent.adults || 1}&no_rooms=1`);
      st.querySelector('[name=hc]').value = trip.entry.city || "";
      st.querySelector(".vsave").onclick = async (e) => {
        const g = (n) => st.querySelector(`[name=${n}]`).value.trim();
        trip.stay = { name: g("hn"), address: g("ha"), city: g("hc"), postcode: g("hp") };
        try { await chrome.storage.local.set({ visaTrip: trip }); e.target.textContent = "Saved, the form helper will fill it"; } catch { e.target.textContent = "Couldn't save"; }
      };
      sheet.appendChild(st);
      sheet.appendChild(photoTool(trip.toCc, v));
      const p = document.createElement("p"); p.className = "hint";
      p.textContent = (trip.reminded ? `Rackr will remind you ${trip.remCount === 1 ? "once" : `${trip.remCount} times`}: when to apply and when to fill the arrival form. ` : "") + "Saved. Open the official form above, then click the Rackr icon on that page and press \"Fill trip details\": Rackr fills the dates, airports, stay length and purpose. You type your own name, passport and payment details. " + (trip.exact ? "Dates and flight numbers are from the live fare Rackr checked; use the ones on your ticket if you book a different flight." : "Check the arrival date on your ticket, overnight flights land the next day.");
      sheet.appendChild(p);
      go.hidden = true;
    };
    // keep the answer visible (status, apply-by, warnings); fold links, forms and documents
    const more = document.createElement("details"); more.className = "vmore";
    const ms = document.createElement("summary"); ms.textContent = "Official links, arrival forms and documents"; more.appendChild(ms);
    [box.querySelector(".vn"), box.querySelector(".vl"), box.querySelector(".vb"), box.querySelector(".vd"), box.querySelector(".vgo"), box.querySelector(".vt")].filter(Boolean).forEach((x) => more.appendChild(x));
    box.querySelector(".vf").before(more);
    box.querySelector(".vgo").addEventListener("click", () => { more.open = true; });
    box.querySelector(".vf").textContent = "Rules change often. Confirm on the official site before you book or fly. Rackr links only government sites, never paid agents.";
    return box;
  }
  // while searching: clear the old answer so it can't be mistaken for the new one
  function showLoading(it) {
    const t = (v) => String(v || "").replace(/\b\w/g, (x) => x.toUpperCase());
    $(".sub").textContent = "Searching…";
    const g = $(".grid"); g.innerHTML = "";
    const w = document.createElement("div"); w.className = "fl loading";
    w.innerHTML = '<div class="route"></div><div class="sk sk1"></div><div class="sk sk2"></div><div class="sk sk3"></div><div class="sk sk3"></div><p class="hint">Checking every date and airport. Results show here as soon as they are ready.</p>';
    w.firstChild.textContent = `${t(it.from)} → ${it.to && !it.explore ? t(it.to) : "Anywhere"}`;
    g.appendChild(w);
  }
  // one line: what was searched. Things the user didn't say are lighter, so nothing is a hidden assumption; Edit opens the form
  function searchedBar(r) {
    const it = r.intent || {};
    const bar = document.createElement("div"); bar.className = "srch";
    const add = (txt, said, tip) => { const c = document.createElement("span"); c.textContent = txt; if (!said) { c.className = "dflt"; c.title = tip || "You didn't say this, so Rackr used the usual default. Tap Edit to change it."; } bar.appendChild(c); };
    const fmt = (d) => new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "short" });
    if (it.dates) add(it.dates.length <= 3 ? it.dates.map(fmt).join(", ") : `${fmt(it.dates[0])} to ${fmt(it.dates[it.dates.length - 1])}`, true);
    else if (it.monthSet) add(it.months.length > 1 ? `${monthName(it.months[0])} to ${monthName(it.months[it.months.length - 1])}` : monthName(it.months[0]), true);
    else add("Any date, next 12 months", false);
    add(it.roundTrip ? `Return, ${it.stay} nights${it.stayGiven ? "" : " (about)"}` : "One-way", !!it.roundTrip);
    const pax = (it.adults || 1) + (it.children || 0) + (it.infants || 0);
    add(`${pax} traveller${pax > 1 ? "s" : ""}`, !!it.paxGiven);
    add({ premiumeconomy: "Premium economy", business: "Business", first: "First" }[it.cabin] || "Economy", !!it.cabinGiven);
    if (it.directOnly) add("Direct only", true);
    if (it.weekends) add("Weekends", true);
    if (it.maxPrice) add(`Under ${Number(it.maxPrice).toLocaleString()}`, true);
    const ed = document.createElement("button"); ed.type = "button"; ed.className = "edit"; ed.textContent = "Edit search";
    ed.onclick = () => renderPlan(r.prompt || root.querySelector(".ask input").value, it);
    bar.appendChild(ed);
    return bar;
  }
  function renderMulti(x) {
    const cur = (n) => Number(n).toLocaleString(undefined, { style: "currency", currency: x.currency, maximumFractionDigits: 0 });
    const f2 = (d) => d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
    const names = [x.results[0].from.name, ...x.results.map((r) => r.to.name)];
    $(".sub").textContent = x.openJaw ? "Open-jaw trip: fly into one city, out of another" : `Multi-city trip, ${x.legs.length} flights`;
    const grid = $(".grid"); grid.innerHTML = "";
    const wrap = document.createElement("div"); wrap.className = "fl";
    const head = document.createElement("div"); head.className = "route"; head.textContent = x.openJaw ? `${names[0]} → ${names[1]} · ${x.results[1].from.name} → ${names[2]}` : names.join(" → ");
    wrap.appendChild(head);
    const npax = (x.intent.adults || 1) + (x.intent.children || 0) + (x.intent.infants || 0);
    const lineOf = (combo) => combo.path.map((d, i) => { const rt = d.route || { from: x.results[i].from, to: x.results[i].to }; const nights = i < combo.path.length - 1 ? Math.round((combo.path[i + 1].date - d.date) / 864e5) : 0; return { d, rt, nights }; });
    const card = (combo, idx) => {
      if (idx === 0) {
        const a = document.createElement("div"); a.className = "itc";
        a.innerHTML = '<div class="ith"><div class="pl"><small>Cheapest combination</small><b></b><span></span></div><div class="pr2"><strong></strong><em></em></div></div><div class="itb"></div><a class="cta" target="_blank" rel="noopener">Book this trip on Skyscanner<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3l5 5-5 5"/></svg></a>';
        a.querySelector(".cta").href = FLY.multiLink(x, combo);
        a.querySelector(".pl b").textContent = `${f2(combo.path[0].date)} → ${f2(combo.path[combo.path.length - 1].date)}`;
        a.querySelector(".pl span").textContent = `${combo.path.length} flights · ${Math.round((combo.path[combo.path.length - 1].date - combo.path[0].date) / 864e5)} days`;
        a.querySelector("strong").textContent = cur(combo.cost);
        a.querySelector(".pr2 em").textContent = `about, per person${npax > 1 ? ` · ${cur(combo.cost * npax)} total` : ""}`;
        const body = a.querySelector(".itb");
        lineOf(combo).forEach(({ d, rt, nights }, i) => { const sk = document.createElement("div"); sk.className = "leg"; sk.innerHTML = '<div class="lgh"><b></b><span></span></div><div class="itsk"></div>'; sk.querySelector("b").textContent = `Flight ${i + 1} · ${f2(d.date)}`; sk.querySelector(".lgh span").textContent = `${rt.from.name} → ${rt.to.name}`; sk.querySelector(".itsk").textContent = `${airlineName(d.airline)} · ${d.direct ? "Direct" : "1+ stops"} · about ${cur(d.price)}${nights ? ` · then ${nights} nights in ${rt.to.name}` : ""}`; body.appendChild(sk); });
        return a;
      }
      const a = document.createElement("a"); a.className = "row mcr"; a.href = FLY.multiLink(x, combo); a.target = "_blank"; a.rel = "noopener";
      a.innerHTML = '<span class="n"></span><div><b></b><span></span></div><div class="p"><em></em></div>';
      a.querySelector(".n").textContent = idx + 1;
      a.querySelector("b").textContent = `${f2(combo.path[0].date)} → ${f2(combo.path[combo.path.length - 1].date)}`;
      const ml = a.querySelector(":scope > div > span"); ml.className = "rmini";
      lineOf(combo).forEach(({ d, rt }) => { const sp = document.createElement("span"); sp.textContent = `${f2(d.date)} ${rt.from.name} → ${rt.to.name} · ${airlineName(d.airline)} · about ${cur(d.price)}`; ml.appendChild(sp); });
      a.querySelector(".p").prepend(cur(combo.cost)); a.querySelector(".p em").textContent = "sum of one-ways";
      return a;
    };
    const top = card(x.combos[0], 0); wrap.appendChild(top);
    const note0 = document.createElement("p"); note0.className = "hint"; note0.textContent = "Checking the whole trip as one multi-city ticket…"; wrap.appendChild(note0);
    // visa for each foreign stop
    const seen = new Set();
    x.combos[0].path.forEach((d, i) => { const r = x.results[i]; try { const vc = visaCard(r, d); if (vc) { const k = vc.querySelector("b").textContent; if (!seen.has(k)) { seen.add(k); wrap.appendChild(vc); } } } catch {} });
    if (x.combos.length > 1) {
      const sec = document.createElement("div"); sec.className = "sec"; sec.innerHTML = "<span>Other date combinations</span><small>tap to book</small>"; wrap.appendChild(sec);
      const list = document.createElement("div"); list.className = "rows";
      x.combos.slice(1).forEach((c, i) => list.appendChild(card(c, i + 1)));
      wrap.appendChild(list);
    }
    const note = document.createElement("p"); note.className = "hint";
    note.textContent = "Rackr adds up the cheapest recent one-way fare for each leg, keeping the legs in order" + (x.legs.some((l) => l.stay) ? " with the nights you asked for" : " (1 to 14 nights between flights)") + ". The live check prices them as one multi-city ticket, which can be cheaper or dearer than separate tickets.";
    wrap.appendChild(note);
    grid.appendChild(wrap);
    rememberLater("flights-multi", x);
    // live price for the whole trip as one ticket
    FLY.liveMulti(x, x.combos[0]).then((res) => {
      if (!note0.isConnected) return;
      if (res && res.price) {
        top.querySelector("strong").textContent = cur(res.price);
        top.querySelector(".pr2 em").textContent = `per person, one ticket${npax > 1 ? ` · ${cur(res.price * npax)} total` : ""}`;
        top.querySelector("small").textContent = "Cheapest combination · live price";
        top.classList.add("live");
        const body = top.querySelector(".itb"); body.replaceChildren();
        res.itin.legs.forEach((l, i) => body.appendChild(renderLeg(l, `Flight ${i + 1}`)));
        const fl = document.createElement("div"); fl.className = "flg"; FLY.flags(res.itin).forEach((f) => { const c = document.createElement("i"); c.className = f.bad ? "bad" : f.warn ? "warn" : ""; c.textContent = f.t; if (f.note) c.title = f.note; fl.appendChild(c); }); if (fl.children.length) body.appendChild(fl);
        const diff = res.price - x.combos[0].cost;
        note0.textContent = diff > 0 ? `As one ticket it's ${cur(res.price)}, ${cur(diff)} more than booking each leg separately (${cur(x.combos[0].cost)}). Separate tickets are cheaper but give no protection if one flight is late.` : `As one ticket it's ${cur(res.price)}, ${cur(-diff)} less than separate one-ways. Cheapest of ${res.sites || "many"} booking sites${res.itin.agent ? `, via ${res.itin.agent}` : ""}.`;
        progress(`Multi-city trip, live: ${cur(res.price)} per person`, 1);
      } else note0.textContent = "Couldn't price it as one ticket right now. The total above is the sum of the cheapest one-way fares; tap Book to see live prices.";
    }).catch(() => { if (note0.isConnected) note0.textContent = "Couldn't price it as one ticket right now. Tap Book to see live prices."; });
  }
  // anonymous bug reports: only real code errors (not friendly messages like "no fares"), no URLs or prompts
  function reportErr(area, e) {
    try {
      if (!e || (e.name === "Error" && !e.stack)) return;
      if (e.name === "Error" && !/is not|undefined|null|Cannot|Unexpected|failed to fetch/i.test(String(e.message))) return;
      chrome.runtime.sendMessage({ type: "err:report", area, msg: String(e.message || e).slice(0, 400), stack: String(e.stack || "").slice(0, 1200), host: location.hostname }).catch(() => {});
    } catch {}
  }
  const airlineName = (a) => String(a || "").split(" / ").filter(Boolean).map((x) => AIRLINES[x] || x).join(" / ");
  function rowStatus(a, d, cur) {
    const em = a.querySelector(".p em");
    em.className = "";
    if (d.live) { em.textContent = Math.abs(d.live - d.price) <= Math.max(50, d.price * 0.01) ? "Live price" : d.live < d.price ? `Live, down from ${cur(d.price)}` : `Live, was ${cur(d.price)}`; em.className = "top"; }
    else if (d.checking) em.textContent = "Checking live…";
    else if (d.noSeats) em.textContent = "Sold out now";
    else em.textContent = `Seen ${ago(d.seen).replace(/^seen /, "") || "recently"}`;
    if (d.live) a.querySelector(".p").firstChild.nodeValue = cur(d.live);
    if (d.itin) {
      const sub = a.querySelector(":scope > div > span");
      sub.replaceChildren();
      sub.className = "rmini";
      d.itin.legs.forEach((l) => { const ln = document.createElement("span"); ln.textContent = `${hhmm(l.dep)} ${l.from} → ${hhmm(l.arr)}${l.days ? `+${l.days}` : ""} ${l.to} · ${hm(l.mins)} · ${l.stops.length ? `${l.stops.length} stop ${l.stops.map((x) => x.code).join(", ")}` : "Direct"} · ${l.carriers.join(", ")}`; sub.appendChild(ln); });
      let fl = a.querySelector(".flg");
      if (!fl) { fl = document.createElement("div"); fl.className = "flg"; sub.after(fl); }
      fl.innerHTML = "";
      FLY.flags(d.itin).forEach((f) => { const c = document.createElement("i"); c.className = f.bad ? "bad" : f.warn ? "warn" : ""; c.textContent = f.t; if (f.note) c.title = f.note; fl.appendChild(c); });
    }
  }
  const hm = (m) => `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ""}`;
  const hhmm = (iso) => iso ? iso.slice(11, 16) : "";
  function legLine(l) {
    const stops = l.stops.length ? `${l.stops.length} stop${l.stops.length > 1 ? "s" : ""} ${l.stops.map((x) => `${x.code} ${hm(x.mins)}`).join(", ")}` : "Direct";
    return `${hhmm(l.dep)} → ${hhmm(l.arr)}${l.days ? ` (+${l.days})` : ""} · ${hm(l.mins)} · ${stops} · ${l.flights.join(", ")}`;
  }
  // one leg as an itinerary: times, airports, a line with the stops, and the step-by-step details
  function renderLeg(l, label) {
    const el = document.createElement("div"); el.className = "leg";
    const day = new Date(l.dep).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
    el.innerHTML = '<div class="lgh"><b></b><span></span></div><div class="tl"><div class="tp"><b></b><span></span></div><div class="ln"><small class="lt"></small><i class="tbar"></i><small class="lb"></small></div><div class="tp r"><b></b><span></span></div></div>';
    el.querySelector(".lgh b").textContent = (label ? label + " · " : "") + day;
    el.querySelector(".lgh span").textContent = `${l.fromCity} → ${l.toCity}`;
    const [a, z] = el.querySelectorAll(".tp");
    a.querySelector("b").textContent = hhmm(l.dep); a.querySelector("span").textContent = l.from;
    z.querySelector("b").textContent = hhmm(l.arr); z.querySelector("span").textContent = l.to;
    if (l.days) { const sup = document.createElement("sup"); sup.textContent = `+${l.days}`; z.querySelector("b").appendChild(sup); }
    el.querySelector(".lt").textContent = hm(l.mins);
    el.querySelector(".lb").textContent = l.stops.length ? `${l.stops.length} stop${l.stops.length > 1 ? "s" : ""} · ${l.stops.map((x) => x.code).join(", ")}` : "Direct";
    const bar = el.querySelector(".tbar");
    // dots placed by when each stop happens in the journey
    const t0 = new Date(l.dep).getTime(), span = Math.max(1, new Date(l.arr).getTime() - t0 + (l.days ? 0 : 0));
    (l.segs || []).slice(0, -1).forEach((g, i) => { const dot = document.createElement("u"); const at = (new Date(g.arr).getTime() - t0) / (l.mins * 60000 || span); dot.style.left = `${Math.min(92, Math.max(8, at * 100))}%`; dot.title = `${l.stops[i] ? l.stops[i].city + ", " + hm(l.stops[i].mins) : ""}`; bar.appendChild(dot); });
    if (l.segs && l.segs.length) {
      const det = document.createElement("details"); det.className = "steps";
      const sum = document.createElement("summary"); sum.textContent = `Flight details · ${[...new Set(l.segs.map((g) => g.carrier).filter(Boolean))].join(", ")}`; det.appendChild(sum);
      const ol = document.createElement("ol");
      const add = (cls, time, main, sub) => { const li = document.createElement("li"); li.className = cls; li.innerHTML = "<time></time><div><b></b><span></span></div>"; li.querySelector("time").textContent = time; li.querySelector("b").textContent = main; li.querySelector("span").textContent = sub || ""; ol.appendChild(li); return li; };
      l.segs.forEach((g, i) => {
        add("pt", hhmm(g.dep), `${g.fromCity} (${g.from})`, g.fromAirport);
        add("fly", "", `${g.flight} · ${g.carrier || ""}`, `${hm(g.mins)}${g.op ? ` · operated by ${g.op}` : ""}`);
        add("pt", hhmm(g.arr), `${g.toCity} (${g.to})`, g.toAirport);
        const st = l.stops[i];
        if (st) { const li = add("lay" + (st.mins >= 360 || st.changeAirport ? " bad" : ""), "", `${hm(st.mins)} layover in ${st.city}`, [st.changeAirport ? "change airports" : "", st.night ? "overnight" : ""].filter(Boolean).join(" · ")); li.dataset.m = st.mins; }
      });
      det.appendChild(ol); el.appendChild(det);
    }
    return el;
  }
  function fillPick(r, pk, d, cur, multi, npax) {
    const rt = d.route || { from: r.from, to: r.to };
    const f1 = (x) => x.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
    const price = d.live || d.price;
    const cta = pk.querySelector(".cta"); if (cta) cta.href = FLY.link(r, d);
    pk.querySelector("small").textContent = d.live ? "Cheapest date · live price" : d.checking ? "Cheapest date · checking the live price…" : "Cheapest date · recent price";
    pk.querySelector(".pl b").textContent = d.ret ? `${f1(d.date)} → ${f1(d.ret)}` : d.date.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });
    pk.querySelector(".pl span").textContent = [multi ? `${rt.from.name} → ${rt.to.name}` : "", d.ret ? `${Math.round((d.ret - d.date) / 864e5)} nights` : "", d.itin ? "" : airlineName(d.airline)].filter(Boolean).join(" · ");
    pk.querySelector("strong").textContent = cur(price);
    pk.querySelector(".pr2 em").textContent = npax > 1 ? `per person · ${cur(price * npax)} total` : "per person";
    pk.classList.toggle("live", !!d.live);
    const body = pk.querySelector(".itb"); body.replaceChildren();
    if (!d.itin) {
      const sk = document.createElement("div"); sk.className = "itsk";
      sk.textContent = d.checking ? "Getting flight times, layovers and the live price…" : `${airlineName(d.airline)} · ${d.direct ? "Direct" : "1+ stops"} · times show after the live check`;
      body.appendChild(sk); return;
    }
    d.itin.legs.forEach((l, i) => body.appendChild(renderLeg(l, d.itin.legs.length > 1 ? (i ? "Return" : "Outbound") : "")));
    const flags = FLY.flags(d.itin);
    if (flags.length) { const fl = document.createElement("div"); fl.className = "flg"; flags.forEach((f) => { const c = document.createElement("i"); c.className = f.bad ? "bad" : f.warn ? "warn" : ""; c.textContent = f.t; if (f.note) c.title = f.note; fl.appendChild(c); }); body.appendChild(fl); }
    const meta = document.createElement("div"); meta.className = "itm";
    [[d.sites ? `Cheapest of ${d.sites} sites` : "", ""], [d.itin.agent ? `via ${d.itin.agent}` : "", ""], [d.itin.refundable ? "Refundable" : "Non-refundable", d.itin.refundable ? "ok" : ""], ["Check baggage when booking", ""]].filter((x) => x[0]).forEach(([t, c]) => { const sp = document.createElement("span"); sp.textContent = t; if (c) sp.className = c; meta.appendChild(sp); });
    body.appendChild(meta);
    if (d.alt) {
      const a = document.createElement("div"); a.className = "italt";
      a.innerHTML = "<b></b><span></span>";
      a.querySelector("b").textContent = `Faster: ${hm(d.alt.saves)} shorter for ${cur(d.alt.price - price)} more`;
      a.querySelector("span").textContent = d.alt.itin.legs.map((l) => `${hhmm(l.dep)} → ${hhmm(l.arr)}${l.days ? ` (+${l.days})` : ""} · ${hm(l.mins)} · ${l.stops.length ? l.stops.map((x) => x.code).join(", ") : "direct"} · ${l.carriers.join(", ")}`).join(" / ");
      body.appendChild(a);
    }
  }

  // ---------------- apply to the page ----------------
  const style = document.createElement("style");
  style.textContent = `[data-rackr-hide]{display:none!important}[data-rackr-dim]{opacity:.12!important;filter:grayscale(1)!important;transition:opacity .2s}[data-rackr-best]{outline:2px solid #1d1d1f!important;outline-offset:2px;border-radius:8px}`;
  document.documentElement.appendChild(style);

  function clearPage() {
    document.querySelectorAll("[data-rackr-hide],[data-rackr-best],[data-rackr-dim]").forEach((e) => { e.removeAttribute("data-rackr-hide"); e.removeAttribute("data-rackr-best"); e.removeAttribute("data-rackr-dim"); });
    document.querySelectorAll("[data-rackr-order]").forEach((e) => { e.style.order = ""; e.removeAttribute("data-rackr-order"); });
  }

  function applyToPage(rows, f) {
    clearPage();
    if (!f.hideOthers) return;
    const keep = new Set(rows.map((r) => r.el).filter(Boolean));
    S.products.forEach((p) => {
      if (!p.el || keep.has(p.el) || !p.el.isConnected) return;
      const pos = getComputedStyle(p.el).position;
      p.el.setAttribute(pos === "absolute" || pos === "fixed" ? "data-rackr-dim" : "data-rackr-hide", "");
    });
    rows.forEach((r, i) => {
      if (!r.el || !r.el.isConnected || !r.el.parentElement) return;
      const d = getComputedStyle(r.el.parentElement).display;
      if (/flex|grid/.test(d)) { r.el.style.order = i; r.el.setAttribute("data-rackr-order", ""); }
      if (i < 3 && ["disc", "savings", "best", "rating"].includes(f.sort)) r.el.setAttribute("data-rackr-best", "");
    });
  }

  // ---------------- results panel ----------------
  const host = document.createElement("div");
  host.id = "rackr-root";
  // Poppins for the panel where SF isn't installed (Windows, Linux, Android)
  try { if (![...document.fonts].some((f) => f.family === "RackrPoppins")) for (const w of [400, 500, 600, 700]) { const f = new FontFace("RackrPoppins", `url(${chrome.runtime.getURL(`fonts/poppins-${w}.woff2`)})`, { weight: String(w) }); document.fonts.add(f); f.load().catch(() => {}); } } catch {}
  const root = host.attachShadow({ mode: "open" });
  {
    // built from Rackr's own fixed markup (no page or user text)
    // dark or light, the same choice as the popup's switch
    const st = document.createElement("style"); st.textContent = CSS;
    const setTheme = (t) => { const light = t === "light"; st.textContent = light ? CSS_LIGHT : CSS; host.setAttribute("data-theme", light ? "light" : "dark"); };
    chrome.storage.local.get("theme").then((o) => setTheme(o && o.theme)).catch(() => {});
    try { chrome.storage.onChanged.addListener((ch, area) => { if (area === "local" && ch.theme) setTheme(ch.theme.newValue); }); } catch {}
    const doc = new DOMParser().parseFromString(`<body>
    <aside class="sheet" hidden role="dialog" aria-label="Rackr results">
      <header><div><h1>Rackr</h1><p class="sub"></p></div><div class="nav"><button class="icon theme" aria-label="Switch dark or light" title="Dark or light"><svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg><svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></button><button class="icon back" aria-label="Back" title="Back" disabled>${LEFT}</button><button class="icon fwd" aria-label="Forward" title="Forward" disabled>${RIGHT}</button><button class="icon close" aria-label="Close">${X}</button></div></header>
      <form class="ask"><button type="button" class="mic" aria-label="Speak">${MIC}</button><input name="q" autocomplete="off" placeholder="Ask, e.g. delhi to goa and back in march, 4 nights"><button class="go" aria-label="Search">${ARROW}</button></form>
      <div class="status"><span class="txt"></span><i class="bar"><em></em></i><button class="stop" hidden>Stop</button></div>
      <div class="agent"></div>
      <div class="grid"></div>
    </aside></body>`, "text/html");
    root.append(st, ...doc.body.childNodes);
  }
  document.documentElement.appendChild(host);
  const $ = (s) => root.querySelector(s);
  const sheet = $(".sheet");
  $(".theme").onclick = async () => { const light = host.getAttribute("data-theme") !== "light"; await chrome.storage.local.set({ theme: light ? "light" : "dark" }).catch(() => {}); };
  $(".close").onclick = () => gsap.to(sheet, { xPercent: 100, duration: 0.4, ease: "power3.in", onComplete: () => (sheet.hidden = true) });
  $(".stop").onclick = () => (S.stop = true);
  $(".ask").onsubmit = (e) => { e.preventDefault(); ask($(".ask input").value); };
  // ---- history: every result screen is a step you can go back/forward to (no re-running)
  const H = { list: [], i: -1, restoring: false };
  function remember(kind, data) {
    if (H.restoring) return;
    const entry = { kind, data, prompt: $(".ask input").value, sub: $(".sub").textContent, txt: $(".status .txt").textContent };
    H.list = H.list.slice(0, H.i + 1);
    H.list.push(entry);
    if (H.list.length > 30) H.list.shift();
    H.i = H.list.length - 1;
    navState();
  }
  const rememberLater = (kind, data) => { if (H.restoring) return; setTimeout(() => remember(kind, data), 0); };
  function navState() { $(".back").disabled = H.i <= 0; $(".fwd").disabled = H.i >= H.list.length - 1; }
  function restore(i) {
    const e = H.list[i];
    if (!e) return;
    H.i = i; H.restoring = true; S.stop = true;
    try {
      $(".ask input").value = e.prompt;
      $(".agent").innerHTML = "";
      if (e.kind === "explore") renderExplore(e.data);
      else if (e.kind === "flights") renderFlights(e.data);
      else if (e.kind === "flights-multi") renderMulti(e.data);
      else if (e.kind === "plan") renderPlan(e.data.prompt, e.data.intent);
      else if (e.kind === "shop") { S.products = e.data.products; S.deep = e.data.deep; render(E.apply(current(), e.data.f)); }
      else if (e.kind === "answer") { $(".grid").innerHTML = ""; agentUI(e.data); }
      $(".sub").textContent = e.sub;
      progress(e.txt, 1);
    } finally { H.restoring = false; S.stop = false; }
    navState();
    $(".grid").scrollTop = 0;
  }
  $(".back").onclick = () => restore(H.i - 1);
  $(".fwd").onclick = () => restore(H.i + 1);
  root.addEventListener("keydown", (e) => { if (e.altKey && e.key === "ArrowLeft") restore(H.i - 1); if (e.altKey && e.key === "ArrowRight") restore(H.i + 1); });
  $(".mic").onclick = () => { if (!isAlive()) { progress("Rackr was updated. Click the Rackr icon once (or reload this page).", 1); return; } listen(); };

  function showSheet() {
    if (!sheet.hidden) return;
    sheet.hidden = false;
    gsap.fromTo(sheet, { xPercent: 100 }, { xPercent: 0, duration: 0.55, ease: "expo.out" });
  }
  function progress(txt, frac) {
    $(".status .txt").textContent = txt;
    $(".status em").style.width = `${Math.round((frac || 0) * 100)}%`;
    $(".bar").style.opacity = frac >= 1 ? 0 : 1;
    $(".stop").hidden = frac >= 1;
  }
  const money = (n, c) => (n == null ? "" : `${c || S.currency || ""}${Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 })}`);

  function render(rows) {
    const src = S.deep ? "every page of this sale" : S.loaded ? "this page (after loading more)" : "this page";
    $(".sub").textContent = `${rows.length.toLocaleString()} matches from ${(S.deep || S.products).length.toLocaleString()} products on ${src}`;
    const grid = $(".grid");
    grid.innerHTML = "";
    if (!rows.length) { grid.innerHTML = `<p class="empty">Nothing in that range. Widen the discount or price.</p>`; return; }
    const frag = document.createDocumentFragment();
    for (const p of rows.slice(0, 300)) {
      const a = document.createElement("a");
      a.className = "card"; a.href = p.url || "#"; a.target = "_blank"; a.rel = "noopener";
      a.innerHTML = `<div class="ph"><img loading="lazy" alt=""><b class="off"></b></div><div class="t"></div><div class="pr"><span></span><s></s></div><div class="sv"></div>`;
      const src = p.img || (p.el ? imgOf(p.el).src : "");
      const im = a.querySelector("img");
      if (src) im.src = src; else im.remove();
      im.onerror = () => im.remove();
      const off = a.querySelector(".off");
      off.textContent = p.discount ? `-${p.discount}%` : ""; off.hidden = !p.discount;
      a.querySelector(".t").textContent = p.title || "Product";
      a.querySelector(".pr span").textContent = money(p.price, p.currency);
      a.querySelector(".pr s").textContent = p.original ? money(p.original, p.currency) : "";
      a.querySelector(".sv").textContent = p.original ? `Save ${money(p.original - p.price, p.currency)}` : "";
      if (p.el && p.el.isConnected && !S.deep) a.onclick = (e) => { if (!e.metaKey && !e.ctrlKey) { e.preventDefault(); p.el.scrollIntoView({ behavior: "smooth", block: "center" }); gsap.fromTo(p.el, { scale: 0.97 }, { scale: 1, duration: 0.5, ease: "back.out(3)" }); } };
      frag.appendChild(a);
    }
    grid.appendChild(frag);
    if (rows.length > 300) { const m = document.createElement("p"); m.className = "empty"; m.textContent = `Showing top 300 of ${rows.length}.`; grid.appendChild(m); }
    gsap.from(grid.querySelectorAll(".card"), { opacity: 0, y: 10, stagger: { amount: 0.3 }, duration: 0.35, ease: "power2.out" });
  }

  function current() { return S.deep || S.products; }
  // re-read the page but keep products found earlier by auto-scroll
  function fresh() {
    const now = extract();
    if (!S.loaded) return now;
    const m = new Map(S.products.map((p) => [p.id, p]));
    for (const p of now) m.set(p.id, p);
    return [...m.values()];
  }
  function runFilter(f) {
    S.filter = f;
    const rows = E.apply(current(), f);
    rememberLater("shop", { f, products: S.deep ? S.products : current(), deep: S.deep });
    if (!S.deep) applyToPage(rows, f); else clearPage();
    showSheet();
    render(rows);
    progress(`${E.stats(current()).discounted} on sale, best deal ${E.stats(current()).maxDiscount}% off`, 1);
    return rows.length;
  }

  // ---------------- agent: page snapshot + actions ----------------
  const RISKY = /\b(buy|pay|payment|place order|checkout|check out|confirm|book now|book|reserve|submit|delete|remove|send|purchase|proceed to pay|subscribe|transfer|donate|sign out|log ?out)\b/i;
  const SECRET = (el) => el && (el.type === "password" || /cc-|card|cvv|cvc|otp|one-time/i.test((el.autocomplete || "") + " " + (el.name || "") + " " + (el.id || "")));
  let elMap = new Map();
  const labelOf = (el) => {
    let t = el.getAttribute("aria-label") || el.innerText || el.value || el.placeholder || el.title || el.getAttribute("alt") || "";
    if (!t.trim()) t = el.querySelector("img[alt]")?.alt || el.querySelector("[aria-label]")?.getAttribute("aria-label") || "";
    if (!t.trim() && el.tagName === "A") {
      // image-only product link: borrow the card's title
      const card = el.closest("li,article,[class*=card i],[class*=product i],[class*=item i]");
      t = card?.querySelector("h1,h2,h3,h4,[class*=title i],[class*=name i]")?.textContent || "";
    }
    if (!t.trim()) t = el.name || "";
    return t.replace(/\s+/g, " ").trim().slice(0, 90);
  };

  // fares visible on any travel site: date strip ("Fri, Jan 22  ₹ 9,103") and result cards (airline, times, price)
  function readFares() {
    const t = (document.body.innerText || "").replace(/\u00a0/g, " ");
    const W = "(Mon|Tue|Wed|Thu|Fri|Sat|Sun)[a-z]*";
    const M = "(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*";
    const P = "(?:₹|Rs\\.?|INR|\\$|£|€|AED)\\s?([\\d,]+)";
    const cal = [];
    const re = new RegExp(`${W},?\\s+(?:${M}\\s+(\\d{1,2})|(\\d{1,2})\\s+${M})\\s*\\n?\\s*${P}`, "g");
    for (const m of t.matchAll(re)) cal.push(`${m[1]} ${m[2] || m[5]} ${m[3] || m[4]}: ${m[0].match(/(?:₹|Rs\.?|INR|\$|£|€|AED)\s?[\d,]+/)[0]}`);
    const cards = [];
    const lines = t.split("\n").map((x) => x.trim()).filter(Boolean);
    for (let i = 0; i < lines.length && cards.length < 8; i++) {
      if (!/^\d{1,2}:\d{2}$/.test(lines[i])) continue;
      const win = lines.slice(Math.max(0, i - 3), i + 12).join(" | ");
      const price = win.match(/(?:₹|Rs\.?|INR|\$|£|€|AED)\s?[\d,]{3,}/);
      if (price) { cards.push(win.slice(0, 220)); i += 8; }
    }
    return { cal: [...new Set(cal)].slice(0, 14), cards };
  }

  function snapshot() {
    elMap = new Map();
    const lines = [];
    const sel = 'a[href],button,input:not([type=hidden]),select,textarea,[role=button],[role=link],[role=tab],[role=checkbox],[role=radio],[role=option],[role=menuitem],[role=combobox],[role=switch],[contenteditable=true],summary,[onclick]';
    let n = 0;
    for (const el of document.querySelectorAll(sel)) {
      if (el.closest("#rackr-root")) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2 || r.bottom < -50 || r.top > innerHeight * 2) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none" || cs.opacity === "0") continue;
      const tag = el.tagName.toLowerCase();
      const label = labelOf(el);
      const field = /^(input|select|textarea)$/.test(tag) || el.isContentEditable;
      if (!label && !field) continue;
      const id = ++n;
      elMap.set(id, el);
      const role = el.getAttribute("role") || (tag === "a" ? "link" : tag === "input" ? `input:${el.type || "text"}` : tag);
      let extra = "";
      if (tag === "select") extra = ` options=[${[...el.options].slice(0, 12).map((o) => o.text.trim()).join(" | ")}] selected="${el.selectedOptions[0]?.text || ""}"`;
      if (el.type === "checkbox" || el.type === "radio" || el.getAttribute("aria-checked")) extra += ` checked=${el.checked ?? el.getAttribute("aria-checked")}`;
      if (field && el.value && tag !== "select") extra += ` value="${String(el.value).slice(0, 40)}"`;
      if (field && el.placeholder) extra += ` placeholder="${el.placeholder.slice(0, 40)}"`;
      if (tag === "a") { try { const u = new URL(el.href); extra += ` href=${u.origin === location.origin ? u.pathname + u.search : u.href}`.slice(0, 110); } catch {} }
      lines.push(`[${id}] ${role} "${label}"${extra}${r.top > innerHeight ? " (below)" : ""}`);
      if (n >= 200) break;
    }
    S.products = S.deep ? S.products : fresh();
    const prods = current().slice(0, 25).map((p) => `- ${p.title.slice(0, 70)} | ${money(p.price, p.currency)}${p.original ? ` was ${money(p.original, p.currency)}` : ""}${p.discount ? ` -${p.discount}%` : ""} | ${p.url ? p.url.slice(0, 120) : ""}`).join("\n");
    const main = document.querySelector("main,[role=main],#main,#content") || document.body;
    S.textAll = (main.innerText || "").replace(/\n{3,}/g, "\n\n");
    S.textAt = 0;
    const skills = [
      FLY.ok() ? "SKILLS HERE: flight_cheapest works on this site." : "",
      HM.ok() ? "SKILLS HERE: scan_all_products loads every page of this H&M listing in seconds." : "",
      current().length ? "SKILLS HERE: filter_products and scan_all_products work on this page." : "",
    ].filter(Boolean).join("\n");
    return {
      url: location.href, title: document.title, elements: lines.join("\n"),
      products: prods, productCount: current().length, skills,
      scroll: `${Math.round(scrollY)} of ${Math.max(0, document.documentElement.scrollHeight - innerHeight)}`,
      text: S.textAll.slice(0, 2200),
      fares: readFares(),
    };
  }

  function setValue(el, text) {
    el.focus();
    if (el.isContentEditable) { document.execCommand("selectAll", false); document.execCommand("insertText", false, text); return; }
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
    setter ? setter.call(el, text) : (el.value = text);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function confirmStep(text) {
    return new Promise((resolve) => {
      showSheet();
      const box = $(".agent");
      const c = document.createElement("div");
      c.className = "confirm";
      c.innerHTML = `<p></p><div><button class="no">Skip</button><button class="yes">Allow</button></div>`;
      c.querySelector("p").textContent = text;
      c.querySelector(".yes").onclick = () => { c.remove(); resolve(true); };
      c.querySelector(".no").onclick = () => { c.remove(); resolve(false); };
      box.appendChild(c);
      c.scrollIntoView({ block: "nearest" });
    });
  }

  async function act(a) {
    const el = a.id != null ? elMap.get(+a.id) : null;
    const need = (x) => { if (!x || !x.isConnected) throw new Error(`element ${a.id} not found, use ids from the latest snapshot`); return x; };
    switch (a.action) {
      case "click": {
        need(el);
        const label = labelOf(el);
        if (RISKY.test(label) && !(await confirmStep(`Rackr wants to click "${label}". Allow?`))) return "user declined this click; do not retry it";
        el.scrollIntoView({ block: "center" });
        ["pointerdown", "mousedown", "pointerup", "mouseup"].forEach((t) => el.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true, view: window })));
        el.click();
        return `clicked "${label}"`;
      }
      case "type": {
        need(el);
        if (SECRET(el)) return "refused: that field needs a password, OTP or card detail. Tell the user to fill it themselves";
        el.scrollIntoView({ block: "center" });
        setValue(el, String(a.text ?? ""));
        if (a.enter) {
          ["keydown", "keypress", "keyup"].forEach((t) => el.dispatchEvent(new KeyboardEvent(t, { key: "Enter", code: "Enter", keyCode: 13, which: 13, bubbles: true })));
          if (el.form) { try { el.form.requestSubmit(); } catch { el.form.submit?.(); } }
        }
        return `typed "${String(a.text).slice(0, 40)}"${a.enter ? " and pressed Enter" : ""}`;
      }
      case "select": {
        need(el);
        if (el.tagName !== "SELECT") { el.click(); return "opened the control; pick the option by clicking it next"; }
        const want = String(a.value).toLowerCase();
        const opt = [...el.options].find((o) => o.text.trim().toLowerCase() === want) || [...el.options].find((o) => o.text.toLowerCase().includes(want) || o.value.toLowerCase() === want);
        if (!opt) return `no option like "${a.value}"`;
        el.value = opt.value;
        el.dispatchEvent(new Event("change", { bubbles: true }));
        return `selected "${opt.text.trim()}"`;
      }
      case "scroll":
        window.scrollBy({ top: (a.direction === "up" ? -1 : 1) * innerHeight * 0.85, behavior: "instant" });
        return `scrolled ${a.direction || "down"}`;
      case "read_more": {
        S.textAt = (S.textAt || 0) + 2200;
        const chunk = (S.textAll || "").slice(S.textAt, S.textAt + 2200);
        return chunk ? `TEXT: ${chunk}` : "no more text";
      }
      case "filter_products": {
        if (!S.deep) S.products = fresh();
        const f = { minDisc: 0, maxDisc: 100, minPrice: "", maxPrice: "", sort: "disc", include: "", exclude: "", onlyDiscounted: false, hideOthers: true, ...a };
        const n = runFilter(f);
        const top = E.apply(current(), f).slice(0, 10).map((p, i) => `${i + 1}. ${p.title.slice(0, 60)} | ${money(p.price, p.currency)}${p.original ? ` was ${money(p.original, p.currency)}` : ""}${p.discount ? ` -${p.discount}%` : ""} | ${p.url || ""}`).join("\n");
        return `${n} of ${current().length} products match, shown to the user, in this order:\n${top}\nYou now have what you need: use these results (finish with done if this answers the goal).`;
      }
      case "scan_all_products": {
        S.stop = false; S.busy = true;
        try {
          if (HM.ok()) S.deep = await HM.run(progress);
          else { S.products = await loadMore(progress); S.loaded = true; }
        } finally { S.busy = false; }
        const st = E.stats(current());
        return `loaded ${st.count} products, ${st.discounted} on sale, best ${st.maxDiscount}% off`;
      }
      case "flight_cheapest": {
        if (!FLY.ok()) return "flight_cheapest only works on skyscanner; navigate to https://www.skyscanner.co.in first";
        const A = globalThis.RackrAsk;
        const base = A.parseFlight(`flights from ${a.from} to ${a.to}`);
        const pick = (...k) => k.map((x) => a[x]).find((v) => typeof v === "string" && v.trim());
        const fromC = pick("from", "origin", "source", "departure", "from_city", "fromCity", "origin_city");
        const toC = pick("to", "destination", "dest", "arrival", "to_city", "toCity", "destination_city");
        if (!fromC || !toC) return "flight_cheapest needs both cities: {\"from\":\"Delhi\",\"to\":\"Dubai\"}";
        const valid = Array.isArray(a.months) ? a.months.filter((m) => /^\d{4}-\d{2}$/.test(m) && new Date(`${m}-28T00:00:00`) >= new Date()) : [];
        const intent = { ...base, from: fromC, to: toC, directOnly: !!a.directOnly, weekends: !!a.weekends, maxPrice: a.maxPrice || null, roundTrip: !!(a.roundTrip || a.return || a.round_trip), stay: +a.stay || +a.nights || 7, months: valid.length ? valid : base.months };
        const r = await FLY.run(intent, progress);
        renderFlights(r);
        return r.best.length ? `cheapest ${r.from.name} to ${r.to.name}${intent.roundTrip ? " round trip" : ""}: ` + r.best.slice(0, 6).map((d) => `${d.date.toDateString()}${d.ret ? " to " + d.ret.toDateString() : ""} ${r.currency} ${d.price}${d.direct ? " direct" : ""}`).join("; ") + ". Results are shown to the user with live checks. Finish with done now." : "no fares found";
      }
      default:
        return `unknown action ${a.action}`;
    }
  }

  // ---------------- agent: panel ----------------
  function agentUI(m) {
    showSheet();
    const box = $(".agent");
    if (m.kind === "start" || m.kind === "restore") {
      $(".ask input").value = m.goal || $(".ask input").value;
      if (m.kind === "start") $(".grid").innerHTML = "";
    }
    if (["start", "restore", "think"].includes(m.kind)) {
      box.querySelector(".log")?.remove();
      const log = document.createElement("ol");
      log.className = "log";
      for (const s of (m.steps || []).filter((x) => x.kind === "think")) {
        const li = document.createElement("li"); li.textContent = s.text; log.appendChild(li);
      }
      box.prepend(log);
      log.lastElementChild?.classList.add("now");
      progress(m.kind === "think" ? "Working…" : "Reading the page…", 0.5);
      $(".stop").hidden = false;
      $(".stop").onclick = () => { chrome.runtime.sendMessage({ type: "agent:stop" }); progress("Stopped", 1); };
    }
    if (m.kind === "ask") {
      const c = document.createElement("form");
      c.className = "confirm";
      c.innerHTML = `<p></p><input placeholder="Your answer"><div><button class="yes">Send</button></div>`;
      c.querySelector("p").textContent = m.text;
      c.onsubmit = (e) => { e.preventDefault(); chrome.runtime.sendMessage({ type: "agent:answer", answer: c.querySelector("input").value }); c.remove(); };
      box.appendChild(c);
      c.querySelector("input").focus();
      progress("Waiting for you", 1);
    }
    if (m.kind === "error") { progress(m.text, 1); box.querySelector(".log li.now")?.classList.remove("now"); }
    if (m.kind === "done") {
      box.querySelector(".log li.now")?.classList.remove("now");
      progress("Done", 1);
      const d = document.createElement("div");
      d.className = "answer";
      const p = document.createElement("p"); p.textContent = m.text; d.appendChild(p);
      for (const it of (m.items || []).slice(0, 15)) {
        const a = document.createElement(it.url ? "a" : "div");
        a.className = "item";
        if (it.url) { a.href = it.url; a.target = "_blank"; a.rel = "noopener"; }
        a.innerHTML = `<b></b><span></span><em></em>`;
        a.querySelector("b").textContent = it.title || "";
        a.querySelector("span").textContent = it.note || "";
        a.querySelector("em").textContent = it.price || "";
        d.appendChild(a);
      }
      box.querySelector(".answer")?.remove();
      box.appendChild(d);
      rememberLater("answer", { ...m });
    }
  }

  // ---------------- messages from the popup ----------------
  // latest visa rules (downloaded daily by the background from the Rackr site)
  try { chrome.storage.local.get("visaRules").then((x) => { if (x && x.visaRules && globalThis.RackrVisa) globalThis.RackrVisa.setOverrides(x.visaRules); }).catch(() => {}); } catch {}
  chrome.runtime.onMessage.addListener((m, _s, reply) => {
    (async () => {
      try { await handle(m, reply); } catch (e) { console.warn("[rackr]", e); reportErr("handle:" + (m && m.type), e); try { reply({ error: String(e.message || e), count: 0, discounted: 0, maxDiscount: 0, buckets: [] }); } catch {} }
    })();
    return true;
  });
  async function handle(m, reply) {
    {
      if (m.type === "agent:snapshot") { reply(snapshot()); return; }
      if (m.type === "agent:act") { let result; try { result = await act(m.act); } catch (e) { result = `error: ${e.message}`; } reply({ result }); return; }
      if (m.type === "agent:ui") { agentUI(m); reply({ ok: true }); return; }
      if (m.type === "ask") { reply({ ok: true }); await ask(m.prompt); return; }
      if (m.type === "ask:apply") { reply({ ok: true }); await applyPending(m.filter, m.prompt); return; }
      if (m.type === "listen") { reply({ ok: true }); listen(); return; }
      if (m.type === "scan") {
        if (!S.deep) S.products = fresh();
        reply({ ...E.stats(current()), deep: !!S.deep, canDeep: HM.ok(), flights: FLY.ok(), site: location.hostname.replace(/^www\d?\./, ""), currency: S.currency });
      } else if (m.type === "apply") {
        if (!S.deep) S.products = fresh();
        reply({ matches: runFilter(m.filter) });
      } else if (m.type === "deep") {
        reply({ started: true });
        S.stop = false; S.busy = true; showSheet(); progress("Starting…", 0.02);
        try {
          if (HM.ok()) S.deep = await HM.run(progress);
          else { S.products = await loadMore(progress); S.loaded = true; }
        } catch (e) { progress(e.message, 1); return; } finally { S.busy = false; href = pageKey(); }
        runFilter(m.filter || S.filter || {});
        chrome.runtime.sendMessage({ type: "rackr:stats", stats: { ...E.stats(current()), deep: !!S.deep } }).catch(() => {});
      } else if (m.type === "reset") {
        clearPage(); S.deep = null; S.loaded = false; S.products = []; sheet.hidden = true; reply({ ok: true });
      }
    }
  }

  if (window.__rackrTest) window.__rackrDump = () => ({ S, extract, priceElements, cardFor });
  // a client-side route change invalidates the scan
  const pageKey = () => {
    const q = new URLSearchParams(location.search);
    ["page", "p", "pg", "start", "offset", "o", "_pos", "scroll"].forEach((k) => q.delete(k));
    return location.pathname + "?" + q;
  };
  let href = pageKey();
  setInterval(() => {
    if (S.busy || pageKey() === href) return;
    href = pageKey(); S.deep = null; S.loaded = false; S.products = []; clearPage();
    if (S.pendingFilter && Date.now() - S.pendingAt < 60000) { const f = S.pendingFilter; S.pendingFilter = null; chrome.runtime.sendMessage({ type: "pending:set", filter: null }).catch(() => {}); setTimeout(() => applyPending(f), 1500); }
  }, 1000);

})();
