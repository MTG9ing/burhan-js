(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,85381,a=>{"use strict";var b=a.i(43476),c=a.i(71645),d=a.i(86781),e=a.i(57013),f=a.i(47580);let g=String.raw`
const post = (m) => self.postMessage(m);

const fmt = (v, d = 0, seen = new Set()) => {
  const t = typeof v;
  if (v === null) return 'null';
  if (t === 'undefined') return 'undefined';
  if (t === 'string') return d ? "'" + v + "'" : v;
  if (t === 'bigint') return v + 'n';
  if (t === 'function') return '[Function: ' + (v.name || 'anonymous') + ']';
  if (t === 'symbol') return v.toString();
  if (t !== 'object') return String(v);
  if (v instanceof Error) return v.name + ': ' + v.message;
  if (seen.has(v)) return '[Circular]';
  if (d > 3) return Array.isArray(v) ? '[Array]' : '[Object]';
  seen.add(v);
  let out;
  if (Array.isArray(v)) out = v.length ? '[ ' + v.map((x) => fmt(x, d + 1, seen)).join(', ') + ' ]' : '[]';
  else if (v instanceof Map) out = 'Map(' + v.size + ') { ' + [...v].map(([k, x]) => fmt(k, d + 1, seen) + ' => ' + fmt(x, d + 1, seen)).join(', ') + ' }';
  else if (v instanceof Set) out = 'Set(' + v.size + ') { ' + [...v].map((x) => fmt(x, d + 1, seen)).join(', ') + ' }';
  else if (v instanceof Promise) out = 'Promise { <pending> }';
  else if (v instanceof Date) out = v.toISOString();
  else {
    const keys = Reflect.ownKeys(v);
    out = keys.length ? '{ ' + keys.map((k) => String(k) + ': ' + fmt(v[k], d + 1, seen)).join(', ') + ' }' : '{}';
  }
  seen.delete(v);
  return out;
};

const emit = (kind, text) => post({ type: 'log', kind, text });
const cons = {
  log: (...a) => emit('log', a.map((x) => fmt(x)).join(' ')),
  info: (...a) => emit('log', a.map((x) => fmt(x)).join(' ')),
  debug: (...a) => emit('log', a.map((x) => fmt(x)).join(' ')),
  warn: (...a) => emit('warn', a.map((x) => fmt(x)).join(' ')),
  error: (...a) => emit('error', a.map((x) => fmt(x)).join(' ')),
  table: (...a) => emit('log', a.map((x) => fmt(x)).join(' ')),
};
try { self.console = cons; } catch (e) {}
try { console.log = cons.log; console.warn = cons.warn; console.error = cons.error; console.info = cons.info; } catch (e) {}

// بنعدّ التايمرات عشان نستنى الـasync يخلّص قبل ما نقفل الـworker.
let __pending = 0;
const __st = self.setTimeout.bind(self);
const __ct = self.clearTimeout.bind(self);
const __si = self.setInterval.bind(self);
const __ci = self.clearInterval.bind(self);
const __timeouts = new Set();
const __intervals = new Set();
self.setTimeout = function (fn, ms, ...args) {
  const id = __st(() => {
    __timeouts.delete(id);
    __pending--;
    try { if (typeof fn === 'function') fn(...args); else post({ type: 'log', kind: 'log', text: String(fn) }); }
    catch (e) { post({ type: 'log', kind: 'error', text: (e && e.name ? e.name : 'Error') + ': ' + (e && e.message) }); }
  }, ms);
  __timeouts.add(id);
  __pending++;
  return id;
};
self.clearTimeout = function (id) {
  if (__timeouts.delete(id)) __pending--;
  return __ct(id);
};
self.setInterval = function (fn, ms, ...args) {
  const id = __si(() => {
    try { if (typeof fn === 'function') fn(...args); }
    catch (e) { post({ type: 'log', kind: 'error', text: (e && e.name ? e.name : 'Error') + ': ' + (e && e.message) }); }
  }, ms);
  __intervals.add(id);
  __pending++;
  return id;
};
self.clearInterval = function (id) {
  if (__intervals.delete(id)) __pending--;
  return __ci(id);
};

const settle = async () => {
  const started = Date.now();
  await new Promise((r) => __st(r, 40));
  while (__pending > 0 && Date.now() - started < 2000) {
    await new Promise((r) => __st(r, 25));
  }
  post({ type: 'done' });
};

// بنشيل الشبكة والتخزين من الـworker قبل ما كود الطالب يشتغل.
// مش كفاية نشيلها من الـglobal: fetch و indexedDB و caches ساكنين على الـprototype
// (WorkerGlobalScope.prototype)، فبنمشي على سلسلة الـprototype كلها ونشيلهم من كل مستوى.
(() => {
  const names = ['fetch', 'XMLHttpRequest', 'WebSocket', 'WebTransport', 'EventSource', 'importScripts', 'indexedDB', 'caches', 'CacheStorage', 'Cache', 'IDBFactory', 'navigator', 'location', 'Worker', 'SharedWorker', 'BroadcastChannel', 'RTCPeerConnection', 'sendBeacon'];
  const objs = [];
  for (let o = self; o && o !== Object.prototype; o = Object.getPrototypeOf(o)) objs.push(o);
  for (const o of objs) {
    for (const name of names) {
      try { delete o[name]; } catch (e) {}
      try { if (Object.getOwnPropertyDescriptor(o, name)) Object.defineProperty(o, name, { value: undefined, configurable: false, writable: false }); } catch (e) {}
    }
  }
  // الـglobal نفسه: قيمة undefined ثابتة عشان مفيش حد يرجّعها.
  for (const name of names) {
    try { if (!Object.getOwnPropertyDescriptor(self, name)) Object.defineProperty(self, name, { value: undefined, configurable: false, writable: false }); } catch (e) {}
  }
})();
`,h=null,i=null,j=0,k=new Map;function l(a){if(!h||a.source!==h.contentWindow)return;let b=a.data;b&&"object"==typeof b&&"number"==typeof b.id&&k.get(b.id)?.(b)}function m(){return i||(i=new Promise(a=>{if("u"<typeof document)return a(!1);try{window.addEventListener("message",l);let b=document.createElement("iframe");b.setAttribute("sandbox","allow-scripts"),b.setAttribute("aria-hidden","true"),b.tabIndex=-1,b.title="sandbox",b.style.cssText="position:absolute;width:0;height:0;border:0;visibility:hidden";let c=!1,d=e=>{e.source===b.contentWindow&&e.data&&"ready"===e.data.type&&(c=!0,window.removeEventListener("message",d),a(!0))};window.addEventListener("message",d),b.src="/burhan-js/sandbox.html",h=b,document.body.appendChild(b),window.setTimeout(()=>{c||(window.removeEventListener("message",d),a(!1))},4e3)}catch{a(!1)}}))}function n(a){h?.contentWindow?.postMessage(a,"*")}function o(a,b,c,d,e,f){let h=!1,i=0,l=++j,o=()=>{h||(h=!0,window.clearTimeout(i),k.delete(l),n({type:"cancel",id:l}),c())},p="";try{var q;let b;q=e??null,b=g+"\n(async () => {\n  try {\n"+a+"\n",q&&q.length&&q.forEach((a,c)=>{b+=`try {
  const __v${c} = (${a.run});
  const __e${c} = (${a.expect});
  post({ type: 'test', i: ${c}, ok: fmt(__v${c}, 1) === fmt(__e${c}, 1) && typeof __v${c} === typeof __e${c}, actual: fmt(__v${c}, 1) });
} catch (e${c}) {
  post({ type: 'test', i: ${c}, err: (e${c} && e${c}.name ? e${c}.name : 'Error') + ': ' + (e${c} && e${c}.message) });
}
`}),p=b+="  } catch (err) {\n    post({ type: 'fatal', text: (err && err.name ? err.name : 'Error') + ': ' + (err && err.message !== undefined ? err.message : String(err)) });\n  }\n})().then(settle, settle);\n"}catch(a){return b("fatal",`مش قادر أشغّل الكود في بيئة معزولة: ${a instanceof Error?a.message:String(a)}`),o(),{cancel:o}}return k.set(l,a=>{if(h)return;if("start-failed"===a.type){b("fatal",`مش قادر أشغّل الكود في بيئة معزولة: ${String(a.message)}`),o();return}if("error"===a.type){b("fatal",String(a.message||"").replace(/^Uncaught\s+/,"")||"Error: خطأ في التشغيل"),o();return}if("msg"!==a.type)return;let c=a.data||{};"log"===c.type?b("warn"===c.kind?"warn":"error"===c.kind?"error":"log",String(c.text)):"test"===c.type?f?.({i:c.i,ok:c.ok,actual:c.actual,err:c.err}):"fatal"===c.type?b("fatal",String(c.text)):"done"===c.type&&o()}),i=window.setTimeout(()=>{h||(b("info","اتوقّف الكود بعد الحد الزمني. غالبًا فيه لوب أو تايمر مبيخلّصش."),o())},d+1500),m().then(a=>{if(!h){if(!a){b("fatal","مش قادر أشغّل الكود في بيئة معزولة: صفحة الـsandbox مش متاحة."),o();return}n({type:"run",id:l,source:p})}}),{cancel:o}}let p=(a,b=0,c=new Set)=>{let d,e=typeof a;if(null===a)return"null";if("undefined"===e)return"undefined";if("string"===e)return b?`'${a}'`:a;if("bigint"===e)return`${a}n`;if("function"===e)return`[Function: ${a.name||"anonymous"}]`;if("symbol"===e)return a.toString();if("object"!==e)return String(a);if(a instanceof Error)return`${a.name}: ${a.message}`;if(c.has(a))return"[Circular]";if(b>3)return Array.isArray(a)?"[Array]":"[Object]";if(c.add(a),Array.isArray(a))d=a.length?`[ ${a.map(a=>p(a,b+1,c)).join(", ")} ]`:"[]";else if(a instanceof Map)d=`Map(${a.size}) { ${[...a].map(([a,d])=>`${p(a,b+1,c)} => ${p(d,b+1,c)}`).join(", ")} }`;else if(a instanceof Set)d=`Set(${a.size}) { ${[...a].map(a=>p(a,b+1,c)).join(", ")} }`;else if(a instanceof Promise)d="Promise { <pending> }";else if(a instanceof Date)d=a.toISOString();else{let e=Reflect.ownKeys(a);d=e.length?`{ ${e.map(d=>`${String(d)}: ${p(a[d],b+1,c)}`).join(", ")} }`:"{}"}return c.delete(a),d};function q({id:a,initial:f,title:g="جرّبه بنفسك",rows:h,tests:i,taskId:l,onPass:p,harness:r}){let[s,t]=(0,c.useState)(f),[u,v]=(0,c.useState)([]),[w,x]=(0,c.useState)(!1),[y,z]=(0,c.useState)("checking");(0,c.useEffect)(()=>{let a=!0;return m().then(a=>!!a&&new Promise(a=>{let b=++j,c=c=>{k.delete(b),a(c)};k.set(b,a=>{"probe"===a.type&&c(!0===a.ok)}),window.setTimeout(()=>c(!1),3500),n({type:"probe",id:b})})).then(b=>{a&&z(b?"ok":"dead")}),()=>{a=!1}},[]);let[A,B]=(0,c.useState)(""),[C,D]=(0,c.useState)(!1),E=(0,c.useRef)(null),[F,G]=(0,c.useState)(null),[H,I]=(0,c.useState)(!1),J=(0,c.useRef)(null),K=(0,c.useRef)(null);(0,c.useEffect)(()=>{r&&F&&K.current?.scrollIntoView({block:"nearest"})},[F]);let L=(0,c.useRef)(null),M=(0,e.f)(),N=(0,c.useRef)(!1);(0,c.useEffect)(()=>{if(!M.ready||N.current)return;N.current=!0;let b=M.getCode(a);void 0!==b&&b!==f&&(t(b),B("restored"))},[M.ready]),(0,c.useEffect)(()=>()=>O(),[]);let O=()=>{E.current?.cancel(),E.current=null},P=b=>{t(b),M.ready&&(M.saveCode(a,b===f?null:b),B(b===f?"":"saved"))},Q=(0,c.useCallback)(()=>{if("ok"!==y)return;O(),v([]),D(!0),x(!0);let a=[];E.current=o(s,(b,c)=>{a.length<300&&a.push({kind:b,text:c}),v([...a])},()=>x(!1),4e3)},[s,y]),R=(0,d.q)(s),S=Math.min(Math.max(R.length,h??3),18);return(0,b.jsxs)("section",{className:r?"bx-ide bx-ide-drill":"bx-ide","aria-label":g,children:[(0,b.jsxs)("div",{className:"bx-ide-bar",children:[(0,b.jsx)("span",{className:"bx-ide-title",children:g}),(0,b.jsx)("span",{className:"bx-ide-state",role:"status",children:"saved"===A&&M.ready?"اتحفظ في جهازك":"restored"===A?"رجّعنا آخر نسخة حفظتها":M.message})]}),(0,b.jsxs)("div",{className:"bx-ide-ed",dir:"ltr",style:{height:`${1.75*S+2.4}em`},children:[(0,b.jsx)("pre",{className:"bx-ide-hl",ref:L,"aria-hidden":"true",children:(0,b.jsx)("code",{children:R.map((a,d)=>(0,b.jsxs)(c.default.Fragment,{children:[a.map((a,d)=>{let e=/[\u0600-\u06FF]/.test(a.t);return a.c?(0,b.jsx)("span",{className:`tk-${a.c}`,children:e?(0,b.jsx)("bdi",{dir:"rtl",children:a.t}):a.t},d):(0,b.jsx)(c.default.Fragment,{children:e?(0,b.jsx)("bdi",{dir:"rtl",children:a.t}):a.t},d)}),"\n"]},d))})}),(0,b.jsx)("textarea",{ref:J,className:"bx-ide-ta",value:s,onChange:a=>P(a.target.value),onKeyDown:a=>{if((a.ctrlKey||a.metaKey)&&"Enter"===a.key){a.preventDefault(),Q();return}if("Tab"===a.key&&!a.shiftKey){a.preventDefault();let b=a.currentTarget,c=b.selectionStart;P(s.slice(0,c)+"  "+s.slice(b.selectionEnd)),requestAnimationFrame(()=>{b.selectionStart=b.selectionEnd=c+2})}},onScroll:()=>{L.current&&J.current&&(L.current.scrollTop=J.current.scrollTop,L.current.scrollLeft=J.current.scrollLeft)},spellCheck:!1,autoCapitalize:"off",autoCorrect:"off",wrap:"off","aria-label":"محرر الكود"})]}),(0,b.jsxs)("div",{className:"bx-ide-actions",children:[(0,b.jsx)("button",{type:"button",className:"bx-btn bx-ide-run",onClick:Q,disabled:w||"ok"!==y,title:"dead"===y?"التشغيل متاح بس في متصفح بيدعم الـWeb Workers":void 0,children:"dead"===y?"▶ التشغيل مش متاح":w?"شغّال...":"▶ شغّل"}),i?(0,b.jsx)("button",{type:"button",className:"bx-btn bx-ide-check",onClick:()=>{if(!i||"ok"!==y)return;O(),v([]),G(null),I(!0);let a=new Map,b="";E.current=o(r?s+"\n"+r:s,(a,c)=>{"fatal"===a&&(b=c)},()=>{if(I(!1),b)return void G([{name:"تشغيل الكود",ok:!1,err:b}]);let c=i.map((b,c)=>a.get(c)??{name:b.n,ok:!1,err:"اختبار مأجابش نتيجة"});G(c),c.length===i.length&&c.every(a=>a.ok)&&(l&&M.markDone(l),p?.())},4e3,i.map(a=>({n:a.n,run:a.run,expect:a.expect})),b=>{let c=i[b.i]?i[b.i].n:"اختبار";a.set(b.i,b.err?{name:c,ok:!1,err:b.err}:{name:c,ok:!!b.ok,actual:b.actual??""})})},disabled:H||w||"ok"!==y,children:H?"بنفحص...":"✓ افحص الحل"}):null,(0,b.jsx)("button",{type:"button",className:"bx-btn-ghost",onClick:()=>{O(),x(!1),t(f),v([]),G(null),D(!1),B(""),M.saveCode(a,null)},children:i?"ابدأ من الأول":"رجّع الأصل"}),(0,b.jsx)("span",{className:"bx-ide-hint",children:"بيشتغل في sandbox معزول جوه المتصفح وبدون شبكة، فـ process و require و DOM مش موجودين. Ctrl + Enter للتشغيل"})]}),F?(0,b.jsxs)("div",{className:"bx-ide-res",role:"status",ref:K,children:[(0,b.jsx)("span",{className:"bx-out-lbl bx-ide-lbl",children:"نتيجة الاختبارات المخفية"}),(0,b.jsx)("p",{className:F.every(a=>a.ok)&&F.length===(i?.length??0)?"bx-ide-win":"bx-ide-lose",children:F.every(a=>a.ok)&&F.length===(i?.length??0)?"✓ ممتاز! كل الاختبارات نجحت. ∎":`نجح ${F.filter(a=>a.ok).length} من ${i?.length??F.length}. راجع اللي فشل وجرّب تاني.`}),(0,b.jsx)("ul",{children:F.map((a,c)=>(0,b.jsxs)("li",{className:a.ok?"ok":"no",children:[(0,b.jsx)("b",{children:a.ok?"✓":"✕"})," ",a.name,a.ok?null:(0,b.jsx)("small",{dir:"ltr",children:a.err?a.err:`طلع: ${a.actual}`})]},c))})]}):null,(0,b.jsxs)("div",{className:"bx-ide-out",dir:"ltr","aria-live":"polite",children:[(0,b.jsx)("span",{className:"bx-out-lbl bx-ide-lbl",children:"الكونسول"}),C?null:(0,b.jsx)("p",{className:"bx-ide-empty",dir:"rtl",children:"دوس «شغّل» وشوف الناتج هنا."}),C&&!w&&0===u.length?(0,b.jsx)("p",{className:"bx-ide-empty",dir:"rtl",children:"الكود اشتغل ومطبعش حاجة. جرّب console.log."}):null,u.map((a,c)=>(0,b.jsxs)("pre",{className:`bx-ide-line bx-ide-${a.kind}`,children:["fatal"===a.kind?"✕ ":"warn"===a.kind?"! ":"› ",a.text]},c))]})]})}a.s(["Ide",0,q,"Playground",0,function({trackId:a}){let c=(0,f.G)(a),d=c?.playground;return d?(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)("p",{className:"bx-crumb",children:(0,b.jsx)("b",{children:"الملعب"})}),(0,b.jsxs)("section",{className:"bx-lhead",children:[(0,b.jsx)("h1",{children:"الملعب"}),(0,b.jsx)("p",{className:"bx-lede-s",children:"اكتب أي كود جافاسكريبت وشغّله. بيشتغل في جهازك، ومبيتبعتش لأي مكان، وكودك بيتحفظ عندك."})]}),(0,b.jsx)("div",{className:"bx-ide-page",children:(0,b.jsx)(q,{id:"playground",rows:12,title:d.title??"الملعب",initial:d.initial+"\n"})})]}):null},"fmt",0,p],85381)}]);