// صفحة الـsandbox: بتشغّل كود الطالب في Worker جوّاها. الصفحة دي بتتقدّم بـCSP خاص (connect-src 'none')
// والـWorker بيرث السياسة دي، فمفيش شبكة مهما كانت سياسة التطبيق الأساسي.
// الـiframe نفسه sandbox="allow-scripts" من غير allow-same-origin، فأصله مجهول ومش بيشوف cookies ولا localStorage التطبيق.
(function () {
    'use strict';
// طبقة الأمان التانية (الأولى هي CSP بتاع الصفحة): بنشيل سطح الشبكة من الـWorker نفسه قبل أي سطر من كود الطالب.
// بنمسح fetch وXMLHttpRequest وWebSocket وWebTransport وEventSource وimportScripts وWorker وcaches من globalThis ومن كل سلسلة الـprototype،
// وبنجمّد الـprototypes عشان مترجعش. كود الطالب بيشتغل عادي: التجميد مش على globalThis نفسه، فتعريف المتغيرات شغال.
// معروف ومقصود: import() الديناميكي لـURL سايباه (قرار صاحب المشروع): مفيش طريقة جوّه الـrealm تشيله،
// والـCSP هو الغطاء الوحيد عليه. الـWorker مفيهوش cookies ولا storage ولا DOM، فمفيش حاجة تتسرّق؛
// وحظر ميزة لغوية حقيقية في موقع بيعلّم اللغة عشان ثقب مفيهوش حاجة وراه قرار غلط.
var HARDEN = String.raw`(function(){
'use strict';
var KILL=['fetch','XMLHttpRequest','WebSocket','WebTransport','EventSource','importScripts','Worker','caches'];
var o=globalThis,chain=[];
while(o&&o!==Object.prototype){chain.push(o);o=Object.getPrototypeOf(o);}
for(var i=0;i<chain.length;i++){for(var j=0;j<KILL.length;j++){try{delete chain[i][KILL[j]];}catch(e){}}}
for(var k=1;k<chain.length;k++){try{Object.freeze(chain[k]);}catch(e){}}
})();
`;

    var workers = Object.create(null);
    function send(msg) { parent.postMessage(msg, '*'); }
    function stop(id) {
        var w = workers[id];
        if (!w) return;
        delete workers[id];
        w.onmessage = null; w.onerror = null;
        try { w.terminate(); } catch (e) { /* ignore */ }
        if (w.__url) URL.revokeObjectURL(w.__url);
    }
    window.addEventListener('message', function (event) {
        if (event.source !== parent) return;
        var m = event.data || {};
        if (m.type === 'probe') {
            var url = '', w = null, done = false;
            var end = function (ok) {
                if (done) return; done = true;
                try { if (w) w.terminate(); } catch (e) { /* ignore */ }
                if (url) URL.revokeObjectURL(url);
                send({ type: 'probe', id: m.id, ok: ok });
            };
            try {
                url = URL.createObjectURL(new Blob(["self.postMessage('ok');"], { type: 'text/javascript' }));
                w = new Worker(url);
                w.onmessage = function (e) { end(e.data === 'ok'); };
                w.onerror = function () { end(false); };
                setTimeout(function () { end(false); }, 2500);
            } catch (e) { end(false); }
            return;
        }
        if (m.type === 'run' && typeof m.source === 'string' && typeof m.id === 'number') {
            var id = m.id;
            try {
                var u = URL.createObjectURL(new Blob([HARDEN + m.source], { type: 'text/javascript' }));
                var worker = new Worker(u);
                worker.__url = u;
                workers[id] = worker;
                worker.onmessage = function (e) { send({ type: 'msg', id: id, data: e.data }); };
                worker.onerror = function (e) { send({ type: 'error', id: id, message: String((e && e.message) || '') }); };
            } catch (err) {
                send({ type: 'start-failed', id: id, message: String(err && err.message ? err.message : err) });
            }
            return;
        }
        if (m.type === 'cancel') stop(m.id);
    });
    send({ type: 'ready' });
})();
