/* محرّك تنفيذ خطوة بخطوة — JavaScript subset, client-side only, no eval. */
const KW = new Set(['var', 'let', 'const', 'function', 'if', 'else', 'while', 'for', 'return', 'true', 'false', 'null', 'undefined', 'typeof', 'new', 'break', 'continue', 'try', 'catch', 'finally', 'throw']);
function lex(src) {
    const out = [];
    let i = 0;
    let line = 1;
    const isId = (c) => /[A-Za-z_$]/.test(c);
    const isId2 = (c) => /[A-Za-z0-9_$]/.test(c);
    while (i < src.length) {
        const c = src[i];
        if (c === '\n') {
            line++;
            i++;
            continue;
        }
        if (c === ' ' || c === '\t' || c === '\r') {
            i++;
            continue;
        }
        if (c === '/' && src[i + 1] === '/') {
            while (i < src.length && src[i] !== '\n')
                i++;
            continue;
        }
        if (c === '/' && src[i + 1] === '*') {
            i += 2;
            while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) {
                if (src[i] === '\n')
                    line++;
                i++;
            }
            i += 2;
            continue;
        }
        if (/[0-9]/.test(c)) {
            let s = '';
            while (i < src.length && /[0-9._]/.test(src[i]))
                s += src[i++];
            out.push({ t: 'num', v: s, line });
            continue;
        }
        if (c === '"' || c === "'" || c === '`') {
            const q = c;
            let s = '';
            i++;
            let started = line;
            if (q === '`') {
                let j = i, found = false;
                while (j < src.length && src[j] !== '`') {
                    if (src[j] === '\\') {
                        j += 2;
                        continue;
                    }
                    if (src[j] === '$' && src[j + 1] === '{') {
                        found = true;
                        break;
                    }
                    j++;
                }
                if (found)
                    throw new Error(`template literal فيه \${...} مش مدعوم لحد الآن (السطر ${line})`);
            }
            while (i < src.length && src[i] !== q) {
                if (src[i] === '\\') {
                    s += src[i + 1] ?? '';
                    i += 2;
                    continue;
                }
                if (src[i] === '\n')
                    line++;
                s += src[i++];
            }
            i++;
            out.push({ t: 'str', v: s, line: started });
            continue;
        }
        if (isId(c)) {
            let s = '';
            while (i < src.length && isId2(src[i]))
                s += src[i++];
            out.push({ t: KW.has(s) ? 'kw' : 'id', v: s, line });
            continue;
        }
        const three = src.slice(i, i + 3);
        if (three === '===' || three === '!==') {
            out.push({ t: 'punc', v: three, line });
            i += 3;
            continue;
        }
        const two = src.slice(i, i + 2);
        if (['==', '!=', '<=', '>=', '&&', '||', '++', '--', '+=', '-=', '*=', '/=', '=>', '**'].includes(two)) {
            out.push({ t: 'punc', v: two, line });
            i += 2;
            continue;
        }
        out.push({ t: 'punc', v: c, line });
        i++;
    }
    out.push({ t: 'eof', v: '', line });
    return out;
}
class Parser {
    constructor(toks) {
        this.p = 0;
        this.binLevels = [['||'], ['&&'], ['===', '!==', '==', '!='], ['<', '>', '<=', '>='], ['+', '-'], ['*', '/', '%']];
        this.toks = toks;
    }
    peek(o = 0) { return this.toks[Math.min(this.p + o, this.toks.length - 1)]; }
    next() { return this.toks[this.p++]; }
    is(v) { return this.peek().v === v && this.peek().t !== 'str'; }
    eat(v) { if (this.is(v)) {
        this.p++;
        return true;
    } return false; }
    expect(v) { if (!this.is(v))
        throw new Error(`متوقع "${v}" في السطر ${this.peek().line}`); return this.next(); }
    program() { const b = []; while (this.peek().t !== 'eof')
        b.push(this.stmt()); return b; }
    block() { const line = this.peek().line; this.expect('{'); const body = []; while (!this.is('}') && this.peek().t !== 'eof')
        body.push(this.stmt()); this.expect('}'); return { type: 'block', body, line }; }
    stmt() {
        const t = this.peek();
        if (t.v === 'var' || t.v === 'let' || t.v === 'const')
            return this.varDecl();
        if (t.v === 'function')
            return this.funcDecl();
        if (t.v === 'if')
            return this.ifStmt();
        if (t.v === 'while')
            return this.whileStmt();
        if (t.v === 'for')
            return this.forStmt();
        if (t.v === 'return') {
            const line = this.next().line;
            let arg = null;
            if (!this.is(';') && !this.is('}'))
                arg = this.expr();
            this.eat(';');
            return { type: 'return', arg, line };
        }
        if (t.v === 'break') {
            const line = this.next().line;
            this.eat(';');
            return { type: 'break', line };
        }
        if (t.v === 'continue') {
            const line = this.next().line;
            this.eat(';');
            return { type: 'continue', line };
        }
        if (t.v === 'throw') {
            const line = this.next().line;
            const arg = this.expr();
            this.eat(';');
            return { type: 'throw', arg, line };
        }
        if (t.v === 'try')
            return this.tryStmt();
        if (t.v === '{')
            return this.block();
        if (t.v === ';') {
            this.next();
            return { type: 'empty', line: t.line };
        }
        const line = t.line;
        const e = this.expr();
        this.eat(';');
        return { type: 'exprstmt', expr: e, line };
    }
    varDecl() {
        const kind = this.next().v;
        const line = this.peek().line;
        const decls = [];
        for (;;) {
            const name = this.next().v;
            let init = null;
            if (this.eat('='))
                init = this.expr();
            decls.push({ name, init });
            if (!this.eat(','))
                break;
        }
        this.eat(';');
        return { type: 'var', kind, decls, line };
    }
    funcDecl() {
        const line = this.next().line;
        const name = this.next().v;
        this.expect('(');
        const params = [];
        while (!this.is(')')) {
            params.push(this.next().v);
            if (!this.eat(','))
                break;
        }
        this.expect(')');
        const body = this.block();
        return { type: 'funcdecl', name, params, body, line };
    }
    tryStmt() {
        const line = this.next().line;
        const block = this.block();
        let param = null, handler = null, finalizer = null;
        if (this.is('catch')) {
            this.next();
            if (this.is('(')) {
                this.next();
                param = this.next().v;
                this.expect(')');
            }
            handler = this.block();
        }
        if (this.is('finally')) {
            this.next();
            finalizer = this.block();
        }
        return { type: 'try', block, param, handler, finalizer, line };
    }
    ifStmt() {
        const line = this.next().line;
        this.expect('(');
        const test = this.expr();
        this.expect(')');
        const cons = this.stmt();
        let alt = null;
        if (this.eat('else'))
            alt = this.stmt();
        return { type: 'if', test, cons, alt, line };
    }
    whileStmt() {
        const line = this.next().line;
        this.expect('(');
        const test = this.expr();
        this.expect(')');
        return { type: 'while', test, body: this.stmt(), line };
    }
    forStmt() {
        const line = this.next().line;
        this.expect('(');
        let init = null;
        if (!this.is(';'))
            init = (this.peek().v === 'var' || this.peek().v === 'let' || this.peek().v === 'const') ? this.varDecl() : this.stmt();
        let test = null;
        if (!this.is(';'))
            test = this.expr();
        this.expect(';');
        let update = null;
        if (!this.is(')'))
            update = this.expr();
        this.expect(')');
        return { type: 'for', init, test, update, body: this.stmt(), line };
    }
    expr() { return this.assign(); }
    assign() {
        const left = this.cond();
        if (this.is('=')) {
            const line = this.next().line;
            const right = this.assign();
            return { type: 'assign', target: left, value: right, line };
        }
        for (const op of ['+=', '-=', '*=', '/='])
            if (this.is(op)) {
                const line = this.next().line;
                const right = this.assign();
                return { type: 'assignop', op, target: left, value: right, line };
            }
        return left;
    }
    cond() {
        let left = this.binary(0);
        if (this.is('?')) {
            const line = this.next().line;
            const cons = this.assign();
            this.expect(':');
            const alt = this.assign();
            return { type: 'cond', test: left, cons, alt, line };
        }
        return left;
    }
    binary(level) {
        if (level >= this.binLevels.length)
            return this.unary();
        let left = this.binary(level + 1);
        while (this.binLevels[level].includes(this.peek().v) && this.peek().t === 'punc') {
            const op = this.next().v;
            const line = this.peek().line;
            const right = this.binary(level + 1);
            left = { type: 'binary', op, left, right, line };
        }
        return left;
    }
    unary() {
        const t = this.peek();
        if (t.t === 'punc' && ['!', '-', '+'].includes(t.v)) {
            const line = this.next().line;
            return { type: 'unary', op: t.v, arg: this.unary(), line };
        }
        if (t.t === 'punc' && (t.v === '++' || t.v === '--')) {
            const line = this.next().line;
            return { type: 'update', op: t.v, prefix: true, target: this.unary(), line };
        }
        if (t.v === 'typeof') {
            const line = this.next().line;
            return { type: 'unary', op: 'typeof', arg: this.unary(), line };
        }
        if (t.v === 'new') {
            const line = this.next().line;
            const callee = this.unary();
            return { type: 'new', callee, line };
        }
        return this.postfix();
    }
    postfix() {
        let e = this.primary();
        for (;;) {
            if (this.is('.')) {
                const line = this.next().line;
                const prop = this.next().v;
                e = { type: 'member', obj: e, prop, line };
                continue;
            }
            if (this.is('[')) {
                const line = this.next().line;
                const idx = this.expr();
                this.expect(']');
                e = { type: 'index', obj: e, idx, line };
                continue;
            }
            if (this.is('(')) {
                const line = this.next().line;
                const args = [];
                while (!this.is(')')) {
                    args.push(this.expr());
                    if (!this.eat(','))
                        break;
                }
                this.expect(')');
                e = { type: 'call', callee: e, args, line };
                continue;
            }
            if (this.is('++') || this.is('--')) {
                const line = this.next().line;
                e = { type: 'update', op: this.toks[this.p - 1].v, prefix: false, target: e, line };
                continue;
            }
            break;
        }
        return e;
    }
    primary() {
        const t = this.next();
        if (t.t === 'num')
            return { type: 'num', value: Number(t.v), line: t.line };
        if (t.t === 'str')
            return { type: 'str', value: t.v, line: t.line };
        if (t.v === 'true' || t.v === 'false')
            return { type: 'bool', value: t.v === 'true', line: t.line };
        if (t.v === 'null')
            return { type: 'null', line: t.line };
        if (t.v === 'undefined')
            return { type: 'undef', line: t.line };
        if (t.v === '(') {
            const e = this.expr();
            this.expect(')');
            return e;
        }
        if (t.v === '[') {
            const items = [];
            while (!this.is(']')) {
                items.push(this.expr());
                if (!this.eat(','))
                    break;
            }
            this.expect(']');
            return { type: 'array', items, line: t.line };
        }
        if (t.v === '{') {
            const props = [];
            while (!this.is('}')) {
                const key = this.next().v;
                this.expect(':');
                props.push({ key, value: this.expr() });
                if (!this.eat(','))
                    break;
            }
            this.expect('}');
            return { type: 'object', props, line: t.line };
        }
        if (t.v === 'function') {
            const name = this.peek().t === 'id' ? this.next().v : '(anonymous)';
            this.expect('(');
            const params = [];
            while (!this.is(')')) {
                params.push(this.next().v);
                if (!this.eat(','))
                    break;
            }
            this.expect(')');
            const body = this.block();
            return { type: 'funcexpr', name, params, body, line: t.line };
        }
        if (t.t === 'id')
            return { type: 'ident', name: t.v, line: t.line };
        throw new Error(`تعبير غير مدعوم عند "${t.v}" في السطر ${t.line}`);
    }
}
const MAX_STEPS = 2000;
const MAX_DEPTH = 120;
function show(v, nested = false) {
    if (v === undefined)
        return 'undefined';
    if (v === null)
        return 'null';
    if (typeof v === 'string')
        return nested ? v : `"${v}"`;
    if (typeof v === 'number' || typeof v === 'boolean')
        return String(v);
    if (Array.isArray(v))
        return `[${v.map((x) => show(x, true)).join(', ')}]`;
    if (v && v.__err)
        return `${v.name || 'Error'}: ${v.message}`;
    if (v && v.__fn)
        return `ƒ ${v.name}`;
    if (v && v.__promise)
        return `Promise { ${v.state === 'pending' ? '<pending>' : show(v.value)} }`;
    if (v && v.__host)
        return v.label;
    if (typeof v === 'object')
        return `{ ${Object.keys(v).map((k) => `${k}: ${show(v[k], true)}`).join(', ')} }`;
    return String(v);
}
class Interp {
    constructor(globalEnv) {
        this.steps = [];
        this.out = [];
        this.stack = [];
        this.micro = [];
        this.macro = [];
        this.phase = 'sync';
        this.stopped = false;
        this.depth = 0;
        this.env = globalEnv;
    }
    rec(line, note) {
        if (this.steps.length >= MAX_STEPS) {
            this.stopped = true;
            return;
        }
        if (this.stack.length)
            this.stack[this.stack.length - 1].line = line;
        this.steps.push({
            line,
            phase: this.phase,
            stack: this.stack.map((f) => ({ ...f })),
            scopes: this.snapScopes(),
            micro: this.micro.map((m) => m.label),
            macro: this.macro.map((m) => m.label),
            note,
            output: this.out.slice(),
        });
    }
    snapScopes() {
        const out = [];
        let e = this.env;
        while (e) {
            const vars = [];
            e.vars.forEach((v, k) => vars.push({ name: k, value: show(v.value), kind: v.kind }));
            out.push({ name: e.label, vars });
            e = e.parent;
        }
        return out;
    }
    /* --- scopes --- */
    child(label) { return { vars: new Map(), parent: this.env, label }; }
    withEnv(e, fn) { const prev = this.env; this.env = e; try {
        return fn();
    }
    finally {
        this.env = prev;
    } }
    lookup(name) {
        let e = this.env;
        while (e) {
            const hit = e.vars.get(name);
            if (hit) {
                if (hit.tdz)
                    throw new Error(`ReferenceError: Cannot access '${name}' before initialization`);
                return { env: e, entry: hit };
            }
            e = e.parent;
        }
        throw new Error(`المتغيّر "${name}" غير معرّف`);
    }
    /* TDZ: بنسجّل let/const قبل التنفيذ، وأي قراءة قبل التعريف بترمي */
    predeclare(body, env) {
        for (const st of body) {
            if (st && st.type === 'funcdecl' && !env.vars.has(st.name)) {
                env.vars.set(st.name, { kind: 'function', value: { __fn: true, name: st.name, params: st.params, body: st.body, env } });
            }
            if (st && st.type === 'var' && st.kind !== 'var') {
                for (const d of st.decls)
                    if (!env.vars.has(d.name))
                        env.vars.set(d.name, { kind: st.kind, value: undefined, tdz: true });
            }
        }
    }
    /* var hoisting: كل var في الدالة (من غير الدوال الجوّاها) بتتعرف undefined من الأول */
    hoistVars(body, env) {
        const walk = (n) => {
            if (!n || typeof n !== 'object')
                return;
            if (Array.isArray(n)) {
                n.forEach(walk);
                return;
            }
            if (n.type === 'funcdecl' || n.type === 'funcexpr')
                return;
            if (n.type === 'var' && n.kind === 'var') {
                for (const d of n.decls)
                    if (!env.vars.has(d.name))
                        env.vars.set(d.name, { kind: 'var', value: undefined });
            }
            for (const k of ['body', 'cons', 'alt', 'init', 'update', 'test', 'arg', 'expr', 'value', 'left', 'right'])
                if (n[k])
                    walk(n[k]);
        };
        walk(body);
    }
    /* --- statements --- */
    execBlock(body, env) {
        const target = env || this.env;
        this.predeclare(body, target);
        const run = () => { for (const s of body) {
            if (this.stopped)
                return;
            const r = this.exec(s);
            if (r && (r.type === 'return' || r.type === 'break' || r.type === 'continue'))
                return r;
        } return undefined; };
        return env ? this.withEnv(env, run) : run();
    }
    exec(n) {
        if (this.stopped)
            return undefined;
        switch (n.type) {
            case 'empty': return;
            case 'var': {
                for (const d of n.decls) {
                    const val = d.init ? this.eval(d.init) : undefined;
                    if (n.kind === 'var') {
                        let e = this.env;
                        let hit = null;
                        while (e) {
                            const v = e.vars.get(d.name);
                            if (v) {
                                hit = v;
                                break;
                            }
                            e = e.parent;
                        }
                        if (hit && hit.tdz) {
                            hit.value = val;
                            hit.tdz = false;
                        }
                        else if (hit)
                            hit.value = val;
                        else
                            this.env.vars.set(d.name, { kind: 'var', value: val });
                    }
                    else {
                        const existing = this.env.vars.get(d.name);
                        if (existing && existing.tdz) {
                            existing.value = val;
                            existing.tdz = false;
                        }
                        else
                            this.env.vars.set(d.name, { kind: n.kind, value: val });
                    }
                }
                const names = n.decls.map((d) => `${d.name} = ${show(this.lookup(d.name).entry.value)}`).join('، ');
                this.rec(n.line, `${n.kind} ${names}`);
                return;
            }
            case 'funcdecl': {
                const fn = { __fn: true, name: n.name, params: n.params, body: n.body, env: this.env };
                this.env.vars.set(n.name, { kind: 'function', value: fn });
                this.rec(n.line, `تعريف الدالة ${n.name}(${n.params.join(', ')})`);
                return;
            }
            case 'exprstmt': {
                const v = this.eval(n.expr);
                this.rec(n.line, `تنفيذ التعبير → ${show(v)}`);
                return;
            }
            case 'if': {
                const t = this.eval(n.test);
                this.rec(n.line, `الشرط ${this.src(n.test)} → ${t ? 'صح' : 'غلط'}`);
                if (t)
                    return this.exec(n.cons);
                if (n.alt)
                    return this.exec(n.alt);
                return;
            }
            case 'while': {
                let guard = 0;
                while (this.eval(n.test)) {
                    if (this.stopped || guard++ > 100)
                        break;
                    this.rec(n.line, `تكرار: الشرط ${this.src(n.test)} لسه صح`);
                    const r = this.exec(n.body);
                    if (r && r.type === 'break')
                        break;
                }
                this.rec(n.line, `خرجنا من الحلقة: ${this.src(n.test)} بقى غلط`);
                return;
            }
            case 'for': {
                const loopEnv = this.child('حلقة');
                return this.withEnv(loopEnv, () => {
                    if (n.init)
                        this.exec(n.init);
                    let guard = 0;
                    while (!n.test || this.eval(n.test)) {
                        if (this.stopped || guard++ > 100)
                            break;
                        if (n.test)
                            this.rec(n.line, `تكرار: ${this.src(n.test)} صح`);
                        const r = this.exec(n.body);
                        if (r && r.type === 'break')
                            break;
                        if (n.update)
                            this.eval(n.update);
                    }
                    this.rec(n.line, 'خلصت الحلقة');
                });
            }
            case 'block': {
                const e = this.child('بلوك');
                return this.execBlock(n.body, e);
            }
            case 'return': {
                const v = n.arg ? this.eval(n.arg) : undefined;
                this.rec(n.line, `return ${show(v)}`);
                return { type: 'return', value: v };
            }
            case 'throw': {
                const v = this.eval(n.arg);
                this.rec(n.line, `throw ${show(v)}`);
                throw (v && v.__err ? v : { __err: true, message: show(v) });
            }
            case 'try': {
                let thrown = null;
                let result = undefined;
                try {
                    result = this.exec(n.block);
                }
                catch (err) {
                    thrown = err;
                }
                if (thrown && n.handler) {
                    const env = this.child('catch');
                    if (n.param)
                        env.vars.set(n.param, { kind: 'catch', value: thrown });
                    this.rec(n.line, `مسكنا الخطأ: ${thrown && thrown.message ? thrown.message : show(thrown)}`);
                    result = this.withEnv(env, () => this.exec(n.handler));
                    thrown = null;
                }
                if (n.finalizer) {
                    const fr = this.exec(n.finalizer);
                    if (fr && fr.type === 'return')
                        return fr;
                }
                if (thrown)
                    throw thrown;
                return result;
            }
            case 'break':
                this.rec(n.line, 'break');
                return { type: 'break' };
            case 'continue':
                this.rec(n.line, 'continue');
                return { type: 'continue' };
        }
        throw new Error(`جملة غير مدعومة: ${n.type}`);
    }
    /* --- expressions --- */
    eval(n) {
        switch (n.type) {
            case 'num':
            case 'str':
            case 'bool': return n.value;
            case 'null': return null;
            case 'undef': return undefined;
            case 'ident': return this.lookup(n.name).entry.value;
            case 'funcexpr': return { __fn: true, name: n.name, params: n.params, body: n.body, env: this.env };
            case 'update': {
                const cur = this.eval(n.target);
                const nv = n.op === '++' ? cur + 1 : cur - 1;
                this.setTarget(n.target, nv);
                this.rec(n.line, `${this.src(n.target)}${n.op} → ${show(nv)}`);
                return n.prefix ? nv : cur;
            }
            case 'array': return n.items.map((x) => this.eval(x));
            case 'object': {
                const o = {};
                for (const p of n.props)
                    o[p.key] = this.eval(p.value);
                return o;
            }
            case 'unary': {
                const v = this.eval(n.arg);
                if (n.op === '!')
                    return !v;
                if (n.op === '-')
                    return -v;
                if (n.op === '+')
                    return +v;
                if (n.op === 'typeof')
                    return typeof v;
                return v;
            }
            case 'binary': {
                if (n.op === '&&') {
                    const l = this.eval(n.left);
                    return l ? this.eval(n.right) : l;
                }
                if (n.op === '||') {
                    const l = this.eval(n.left);
                    return l ? l : this.eval(n.right);
                }
                const l = this.eval(n.left);
                const r = this.eval(n.right);
                switch (n.op) {
                    case '+': return l + r;
                    case '-': return l - r;
                    case '*': return l * r;
                    case '/': return l / r;
                    case '%': return l % r;
                    case '===': return l === r;
                    case '!==': return l !== r;
                    case '==': return l == r;
                    case '!=': return l != r;
                    case '<': return l < r;
                    case '>': return l > r;
                    case '<=': return l <= r;
                    case '>=': return l >= r;
                }
                return undefined;
            }
            case 'cond': return this.eval(n.test) ? this.eval(n.cons) : this.eval(n.alt);
            case 'assign': {
                const v = this.eval(n.value);
                this.setTarget(n.target, v);
                this.rec(n.line, `${this.src(n.target)} = ${show(v)}`);
                return v;
            }
            case 'assignop': {
                const cur = this.eval(n.target);
                const v = this.eval(n.value);
                let nv;
                if (n.op === '+=')
                    nv = cur + v;
                else if (n.op === '-=')
                    nv = cur - v;
                else if (n.op === '*=')
                    nv = cur * v;
                else
                    nv = cur / v;
                this.setTarget(n.target, nv);
                this.rec(n.line, `${this.src(n.target)} ${n.op} ${show(v)} → ${show(nv)}`);
                return nv;
            }
            case 'member': {
                const o = this.eval(n.obj);
                if (o === undefined || o === null)
                    throw new Error(`Cannot read properties of ${o === null ? 'null' : 'undefined'} (reading '${n.prop}')`);
                return o[n.prop];
            }
            case 'index': {
                const o = this.eval(n.obj);
                const i = this.eval(n.idx);
                return o[i];
            }
            case 'new': {
                let ctor = n.callee;
                let argNodes = n.args || [];
                if (ctor.type === 'call') {
                    argNodes = ctor.args;
                    ctor = ctor.callee;
                }
                const nm = ctor.type === 'ident' ? ctor.name : (ctor.type === 'member' ? ctor.prop : '');
                if (/Error$/.test(nm)) {
                    const msg = argNodes.length ? this.eval(argNodes[0]) : '';
                    return { __err: true, message: String(msg), name: nm };
                }
                return { __host: true, label: `new ${nm || 'Object'}` };
            }
            case 'call': return this.call(n);
        }
        throw new Error(`تعبير غير مدعوم: ${n.type}`);
    }
    setTarget(t, v) {
        if (t.type === 'ident') {
            const hit = this.lookup(t.name);
            if (hit.entry.kind === 'const')
                throw new Error(`Assignment to constant variable: ${t.name}`);
            hit.entry.value = v;
            return;
        }
        if (t.type === 'member') {
            const o = this.eval(t.obj);
            o[t.prop] = v;
            return;
        }
        if (t.type === 'index') {
            const o = this.eval(t.obj);
            o[this.eval(t.idx)] = v;
            return;
        }
        throw new Error('هدف إسناد غير مدعوم');
    }
    call(n) {
        const callee = n.callee;
        const args = n.args.map((a) => this.eval(a));
        /* console.log */
        if (callee.type === 'member' && callee.prop === 'log') {
            const text = args.map((a) => (typeof a === 'string' ? a : show(a))).join(' ');
            this.out.push(text);
            this.rec(n.line, `console.log → "${text}"`);
            return undefined;
        }
        /* setTimeout / Promise.resolve / queueMicrotask */
        if (callee.type === 'ident' && callee.name === 'setTimeout') {
            const fn = args[0];
            const label = `setTimeout(${fn && fn.name ? fn.name : 'callback'})`;
            this.macro.push({ label, run: () => this.invoke(fn, [], 'macrotask', label) });
            this.rec(n.line, `setTimeout: الكولباك اتحجز في طابور الماكروتاسك`);
            return undefined;
        }
        if (callee.type === 'ident' && callee.name === 'queueMicrotask') {
            const fn = args[0];
            const label = `queueMicrotask(${fn && fn.name ? fn.name : 'callback'})`;
            this.micro.push({ label, run: () => this.invoke(fn, [], 'microtask', label) });
            this.rec(n.line, `queueMicrotask: الكولباك اتحجز في طابور الميكروتاسك`);
            return undefined;
        }
        if (callee.type === 'member' && callee.prop === 'then' && callee.obj.type === 'call' && this.src(callee.obj.callee).endsWith('Promise.resolve')) {
            const p = { __promise: true, state: 'fulfilled', value: callee.obj.args.length ? this.eval(callee.obj.args[0]) : undefined };
            const fn = args[0];
            const label = `then(${fn && fn.name ? fn.name : 'callback'})`;
            this.micro.push({ label, run: () => this.invoke(fn, [p.value], 'microtask', label) });
            this.rec(n.line, `Promise.resolve().then: اتحجز في طابور الميكروتاسك`);
            return { __promise: true, state: 'pending', value: undefined };
        }
        if (callee.type === 'member' && callee.obj.type === 'ident' && callee.obj.name === 'Object' && (callee.prop === 'keys' || callee.prop === 'values')) {
            const v = callee.prop === 'keys' ? Object.keys(args[0] || {}) : Object.values(args[0] || {});
            this.rec(n.line, `Object.${callee.prop} → ${show(v)}`);
            return v;
        }
        if (callee.type === 'member') {
            const recv = this.eval(callee.obj);
            const p = callee.prop;
            const cb = args[0];
            const call1 = (v, i) => this.invoke(cb, [v, i, recv], 'sync', cb && cb.name ? cb.name : 'callback');
            if (Array.isArray(recv)) {
                switch (p) {
                    case 'pop': {
                        const v = recv.pop();
                        this.rec(n.line, `pop → ${show(v)}`);
                        return v;
                    }
                    case 'shift': {
                        const v = recv.shift();
                        this.rec(n.line, `shift → ${show(v)}`);
                        return v;
                    }
                    case 'unshift': {
                        const len = recv.unshift(...args);
                        this.rec(n.line, `unshift → ${show(recv)}`);
                        return len;
                    }
                    case 'join': {
                        const v = recv.map((x) => (x === null || x === undefined ? '' : String(x))).join(args.length ? String(args[0]) : ',');
                        this.rec(n.line, `join → "${v}"`);
                        return v;
                    }
                    case 'indexOf': {
                        const v = recv.indexOf(args[0]);
                        this.rec(n.line, `indexOf → ${show(v)}`);
                        return v;
                    }
                    case 'includes': {
                        const v = recv.indexOf(args[0]) >= 0;
                        this.rec(n.line, `includes → ${show(v)}`);
                        return v;
                    }
                    case 'slice': {
                        const v = recv.slice(args[0], args[1]);
                        this.rec(n.line, `slice → ${show(v)}`);
                        return v;
                    }
                    case 'reverse': {
                        recv.reverse();
                        this.rec(n.line, `reverse → ${show(recv)}`);
                        return recv;
                    }
                    case 'sort': {
                        recv.sort();
                        this.rec(n.line, `sort → ${show(recv)}`);
                        return recv;
                    }
                    case 'map': {
                        const out = recv.map((v, i) => call1(v, i));
                        this.rec(n.line, `map → ${show(out)}`);
                        return out;
                    }
                    case 'filter': {
                        const out = recv.filter((v, i) => !!call1(v, i));
                        this.rec(n.line, `filter → ${show(out)}`);
                        return out;
                    }
                    case 'forEach': {
                        recv.forEach((v, i) => { call1(v, i); });
                        this.rec(n.line, 'forEach خلص');
                        return undefined;
                    }
                    case 'find': {
                        const hit = recv.find((v, i) => !!call1(v, i));
                        this.rec(n.line, `find → ${show(hit)}`);
                        return hit;
                    }
                    case 'reduce': {
                        let acc = args.length > 1 ? args[1] : recv[0];
                        const start = args.length > 1 ? 0 : 1;
                        for (let i = start; i < recv.length; i++)
                            acc = this.invoke(cb, [acc, recv[i], i, recv], 'sync', cb && cb.name ? cb.name : 'callback');
                        this.rec(n.line, `reduce → ${show(acc)}`);
                        return acc;
                    }
                }
            }
            if (typeof recv === 'string') {
                switch (p) {
                    case 'toUpperCase': return recv.toUpperCase();
                    case 'toLowerCase': return recv.toLowerCase();
                    case 'trim': return recv.trim();
                    case 'split': {
                        const v = args.length ? recv.split(String(args[0])) : [recv];
                        this.rec(n.line, `split → ${show(v)}`);
                        return v;
                    }
                    case 'indexOf': return recv.indexOf(String(args[0]));
                    case 'includes': return recv.indexOf(String(args[0])) >= 0;
                    case 'charAt': return recv.charAt(Number(args[0]));
                    case 'repeat': return recv.repeat(Number(args[0]));
                    case 'slice': return recv.slice(args[0], args[1]);
                }
            }
            if (recv && typeof recv === 'object' && callee.obj.type === 'ident' && callee.obj.name === 'Object') { /* لا */ }
            if (p === 'hasOwnProperty')
                return Object.prototype.hasOwnProperty.call(recv, args[0]);
        }
        if (callee.type === 'member' && callee.prop === 'push') {
            const arr = this.eval(callee.obj);
            arr.push(...args);
            this.rec(n.line, `push → المصفوفة بقت ${show(arr)}`);
            return arr.length;
        }
        const fn = this.eval(callee);
        if (fn && fn.__fn)
            return this.invoke(fn, args, 'sync', fn.name);
        if (fn && fn.__host)
            return fn;
        throw new Error(`"${this.src(callee)}" مش دالة`);
    }
    invoke(fn, args, phase, label) {
        if (!fn || !fn.__fn)
            return undefined;
        if (this.depth > MAX_DEPTH)
            throw new Error('Maximum call stack size exceeded');
        const prevPhase = this.phase;
        this.phase = phase;
        const env = { vars: new Map(), parent: fn.env || this.env, label: `دالة ${fn.name}` };
        this.hoistVars(fn.body.body, env);
        fn.params.forEach((p, i) => env.vars.set(p, { kind: 'param', value: args[i] }));
        const prevEnv = this.env;
        this.env = env;
        this.depth++;
        this.stack.push({ name: fn.name, line: fn.body.line });
        this.rec(fn.body.line, `دخلنا ${fn.name}(${args.map((x) => show(x, true)).join(', ')}) — ${phase === 'sync' ? 'تنفيذ متزامن' : phase === 'microtask' ? 'من طابور الميكروتاسك' : 'من طابور الماكروتاسك'}`);
        let result = undefined;
        try {
            const r = this.execBlock(fn.body.body);
            if (r && r.type === 'return')
                result = r.value;
        }
        finally {
            this.stack.pop();
            this.depth--;
            this.env = prevEnv;
            this.phase = prevPhase;
        }
        this.rec(fn.body.line, `خرجنا من ${fn.name} ورجّع ${show(result)}`);
        return result;
    }
    src(n) {
        switch (n.type) {
            case 'ident': return n.name;
            case 'num': return String(n.value);
            case 'str': return `"${n.value}"`;
            case 'bool': return String(n.value);
            case 'null': return 'null';
            case 'undef': return 'undefined';
            case 'member': return `${this.src(n.obj)}.${n.prop}`;
            case 'index': return `${this.src(n.obj)}[${this.src(n.idx)}]`;
            case 'call': return `${this.src(n.callee)}(${n.args.map((a) => this.src(a)).join(', ')})`;
            case 'binary': return `${this.src(n.left)} ${n.op} ${this.src(n.right)}`;
            case 'unary': return `${n.op}${this.src(n.arg)}`;
            case 'assign': return `${this.src(n.target)} = ${this.src(n.value)}`;
            case 'assignop': return `${this.src(n.target)} ${n.op} ${this.src(n.value)}`;
            case 'array': return `[${n.items.map((x) => this.src(x)).join(', ')}]`;
            case 'cond': return `${this.src(n.test)} ? ${this.src(n.cons)} : ${this.src(n.alt)}`;
            default: return '…';
        }
    }
}
function runSteps(src) {
    let ast;
    try {
        ast = new Parser(lex(src)).program();
    }
    catch (e) {
        return { steps: [], error: String(e.message || e) };
    }
    const globalEnv = { vars: new Map(), parent: null, label: 'global' };
    const it = new Interp(globalEnv);
    it.hoistVars(ast, globalEnv);
    try {
        it.rec(1, 'بداية التنفيذ: الكود كله بيتنفّذ على مكدّس الاستدعاء (call stack)');
        it.execBlock(ast);
        /* event loop */
        let tick = 0;
        while ((it.micro.length || it.macro.length) && !it.stopped && tick++ < 40) {
            while (it.micro.length && !it.stopped) {
                const job = it.micro.shift();
                it.rec(job.run ? 0 : 0, `event loop: بنفّذ ميكروتاسك — ${job.label}`);
                job.run();
            }
            if (it.macro.length && !it.stopped) {
                const job = it.macro.shift();
                it.rec(0, `event loop: طابور الميكروتاسك فضي، بناخد ماكروتاسك — ${job.label}`);
                job.run();
            }
        }
        it.rec(0, 'خلص التنفيذ: الكود والطوابير فضيت');
    }
    catch (e) {
        return { steps: it.steps, error: String(e.message || e) };
    }
    return { steps: it.steps, truncated: it.stopped };
}
window.BurhanViz = { runSteps: runSteps };
