// عامل الخدمة: بيخلّي الصفحات اللي زرتها تفتح من غير شبكة، وبيقول بوضوح لما حاجة مش متاحة.
// مفيش أي بيانات مستخدم هنا: الكاش للصفحات والأصول بس.
const V = 'burhan-v1';
const SHELL = ['/offline/', '/manifest.webmanifest'];

self.addEventListener('install', (event) => {
    event.waitUntil(caches.open(V).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
    );
});

const isStatic = (url) => url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/og/') || /\.(?:css|js|woff2|png|jpg|svg|ico)$/.test(url.pathname);

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    if (url.origin !== self.location.origin) return;

    if (isStatic(url)) {
        event.respondWith(
            caches.match(req).then((hit) => hit || fetch(req).then((res) => {
                if (res.ok) { const copy = res.clone(); caches.open(V).then((cache) => cache.put(req, copy)); }
                return res;
            }).catch(() => hit)),
        );
        return;
    }

    if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
        event.respondWith(
            fetch(req).then((res) => {
                if (res.ok) { const copy = res.clone(); caches.open(V).then((cache) => cache.put(req, copy)); }
                return res;
            }).catch(() => caches.match(req).then((hit) => hit || caches.match('/offline/'))),
        );
    }
});
