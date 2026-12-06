(function () {
    var EX = {
        loop: 'let sum = 0;\nfor (let i = 1; i <= 3; i++) {\n  sum += i;\n}\nconsole.log(sum);',
        recur: 'function fact(n) {\n  if (n <= 1) return 1;\n  return n * fact(n - 1);\n}\nconst r = fact(3);\nconsole.log(r);',
        async: "function a() {\n  console.log('a');\n}\nsetTimeout(a, 0);\nPromise.resolve(7).then(function b(v) {\n  console.log(v);\n});\nconsole.log('sync');"
    };
    var $ = function (id) { return document.getElementById(id); };
    var steps = [], at = 0, timer = null, codeLines = [];

    function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
    function mix(s) {
        var t = String(s);
        if (!/[\u0600-\u06FF]/.test(t)) return '<bdi dir="ltr">' + esc(t) + '</bdi>';
        return t.split(/([A-Za-z0-9_$][A-Za-z0-9_$.:()\[\]{}+=<>!%'"\/\-]*(?: [A-Za-z0-9_$][A-Za-z0-9_$.:()\[\]{}+=<>!%'"\/\-]*)*)/).map(function (part, i) {
            return i % 2 ? '<bdi dir="ltr">' + esc(part) + '</bdi>' : esc(part);
        }).join('');
    }

    function drawCode() {
        var ol = $('viz-lines');
        ol.innerHTML = codeLines.map(function (l) { return '<li>' + (esc(l) || '&nbsp;') + '</li>'; }).join('');
    }
    function markLine(line) {
        var items = $('viz-lines').children;
        for (var i = 0; i < items.length; i++) items[i].className = i + 1 === line ? 'on' : '';
        var on = $('viz-lines').querySelector('.on');
        if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' });
    }
    function render() {
        var s = steps[at];
        if (!s) return;
        markLine(s.line);
        $('viz-count').textContent = (at + 1) + ' / ' + steps.length + ' · ' + (s.phase === 'sync' ? 'تنفيذ متزامن' : s.phase === 'microtask' ? 'ميكروتاسك' : s.phase === 'macrotask' ? 'ماكروتاسك' : 'خلص');
        $('viz-note').innerHTML = mix(s.note || '');
        $('viz-stack').innerHTML = s.stack.length
            ? s.stack.slice().reverse().map(function (f) { return '<li><bdi dir="ltr">' + esc(f.name) + '</bdi> <span>سطر ' + f.line + '</span></li>'; }).join('')
            : '<li class="viz-empty">فاضي</li>';
        $('viz-scopes').innerHTML = s.scopes.map(function (sc) {
            var vars = sc.vars.length
                ? sc.vars.map(function (v) { return '<li><bdi dir="ltr">' + esc(v.name) + '</bdi> <span class="viz-kind">' + esc(v.kind) + '</span> = <bdi dir="ltr"><b>' + esc(v.value) + '</b></bdi></li>'; }).join('')
                : '<li class="viz-empty">مفيش متغيّرات</li>';
            return '<div class="viz-scope"><h3>' + mix(sc.name) + '</h3><ul>' + vars + '</ul></div>';
        }).join('');
        $('viz-queues').innerHTML =
            '<div class="viz-q"><h3>ميكروتاسك <bdi dir="ltr">microtask</bdi></h3>' + (s.micro.length ? '<ul>' + s.micro.map(function (m) { return '<li><bdi dir="ltr">' + esc(m) + '</bdi></li>'; }).join('') + '</ul>' : '<p class="viz-empty">فاضي</p>') + '</div>' +
            '<div class="viz-q"><h3>ماكروتاسك <bdi dir="ltr">macrotask</bdi></h3>' + (s.macro.length ? '<ul>' + s.macro.map(function (m) { return '<li><bdi dir="ltr">' + esc(m) + '</bdi></li>'; }).join('') + '</ul>' : '<p class="viz-empty">فاضي</p>') + '</div>';
        $('viz-out').textContent = s.output.join('\n') || '(مفيش)';
    }
    function run() {
        stopPlay();
        var code = $('viz-code').value;
        codeLines = code.split('\n');
        drawCode();
        var res = window.BurhanViz.runSteps(code);
        steps = res.steps || [];
        at = 0;
        var err = $('viz-err');
        if (res.error) { err.hidden = false; err.textContent = 'وقفت عند: ' + res.error; } else { err.hidden = true; err.textContent = ''; }
        if (!steps.length) { $('viz-note').textContent = 'مفيش خطوات.'; return; }
        render();
    }
    function stopPlay() { if (timer) { clearInterval(timer); timer = null; $('viz-play').textContent = 'تشغيل تلقائي'; } }
    function play() {
        if (timer) { stopPlay(); return; }
        $('viz-play').textContent = 'وقّف';
        timer = setInterval(function () { if (at < steps.length - 1) { at++; render(); } else stopPlay(); }, 700);
    }
    function init() {
        if (!window.BurhanViz || !document.getElementById('viz-code')) return false;
        if (window.__vizInit) return true;
        window.__vizInit = true;
        $('viz-code').value = EX.loop;
        $('viz-examples').addEventListener('click', function (e) {
            var b = e.target.closest('button[data-ex]');
            if (!b) return;
            $('viz-code').value = EX[b.getAttribute('data-ex')];
            run();
        });
        $('viz-run').addEventListener('click', run);
        $('viz-next').addEventListener('click', function () { stopPlay(); if (at < steps.length - 1) { at++; render(); } });
        $('viz-prev').addEventListener('click', function () { stopPlay(); if (at > 0) { at--; render(); } });
        $('viz-play').addEventListener('click', play);
        document.addEventListener('keydown', function (e) {
            if (e.target && e.target.tagName === 'TEXTAREA') return;
            if (e.key === 'ArrowLeft') { if (at < steps.length - 1) { at++; render(); } }
            if (e.key === 'ArrowRight') { if (at > 0) { at--; render(); } }
        });
        run();
        return true;
    }
    if (!init()) {
        document.addEventListener('DOMContentLoaded', init);
        window.addEventListener('load', init);
        var tries = 0;
        var t = setInterval(function () { if (init() || ++tries > 40) clearInterval(t); }, 150);
    }
})();
