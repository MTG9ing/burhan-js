(function () {
    var DATA = window.BURHAN_ERRORS || [];
    var $ = function (id) { return document.getElementById(id); };
    function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
    function norm(s) { return String(s).toLowerCase().replace(/\s+/g, ' ').trim(); }
    function cls(s) { var m = String(s).match(/([A-Z][A-Za-z]*Error)/); return m ? m[1] : ''; }
    function tokens(s) {
        return norm(s).replace(/[^a-z0-9_$. ]+/g, ' ').split(' ').filter(function (w) { return w.length >= 4; });
    }
    function score(input, e) {
        var ic = cls(input), s = 0;
        if (ic && ic === e.cls) s += 4;
        var it = tokens(input), et = tokens(e.out);
        var hit = {};
        it.forEach(function (w) { if (et.indexOf(w) >= 0) hit[w] = 1; });
        s += Object.keys(hit).length;
        if (norm(input).indexOf(norm(e.out)) >= 0) s += 6;
        return s;
    }
    function best(input) {
        var ranked = DATA.map(function (e) { return { e: e, s: score(input, e) }; }).sort(function (a, b) { return b.s - a.s; });
        return ranked;
    }
    function card(e, exact) {
        return '<div class="card">' +
            '<h2>' + esc(e.title) + '</h2>' +
            '<p>' + esc(e.line) + '</p>' +
            '<span class="cls">' + esc(e.out) + '</span>' +
            '<div class="links" style="margin-top:10px">' +
            '<a href="/burhan-js/errors/' + esc(e.slug) + '/">صفحة الخطأ كاملة</a>' +
            (e.lesson ? '<a href="/burhan-js/js/' + esc(e.lesson) + '/">الدرس اللي بيشرحه</a>' : '') +
            '</div></div>';
    }
    function none(input, ranked) {
        var near = ranked.filter(function (r) { return r.s > 0; }).slice(0, 1);
        var out = '<div class="card none"><h2>مفيش تطابق</h2><p>الرسالة دي مش من الأخطاء اللي عندنا صفحة ليها لحد الآن. مش هخمّن وأديك صفحة غلط.</p>';
        if (near.length) {
            out += '<p style="margin:0 0 6px;font-size:14px;opacity:.8">أقرب حاجة عندنا:</p>' + card(near[0].e, false).replace(/^<div class="card">/, '<div class="card" style="margin:0">').replace(/<\/div><\/div>$/, '</div>');
        }
        out += '</div>';
        return out;
    }
    function explain() {
        var input = $('ex-in').value;
        if (!input.trim()) { $('ex-out').innerHTML = ''; return; }
        var ranked = best(input);
        var top = ranked[0];
        var inputCls = cls(input);
        var exact = top && (top.s >= 6 || (inputCls && inputCls === top.e.cls && top.s >= 4));
        $('ex-out').innerHTML = exact ? card(top.e, true) : none(input, ranked);
    }
    function chips() {
        $('ex-chips').innerHTML = DATA.map(function (e, i) { return '<button type="button" data-i="' + i + '">' + esc(e.cls || e.title) + '</button>'; }).join('');
    }
    $('ex-go').addEventListener('click', explain);
    $('ex-clear').addEventListener('click', function () { $('ex-in').value = ''; $('ex-out').innerHTML = ''; $('ex-in').focus(); });
    $('ex-in').addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') explain(); });
    $('ex-chips').addEventListener('click', function (ev) {
        var b = ev.target.closest('button[data-i]');
        if (!b) return;
        var e = DATA[+b.getAttribute('data-i')];
        $('ex-in').value = e.out;
        explain();
    });
    chips();
})();
