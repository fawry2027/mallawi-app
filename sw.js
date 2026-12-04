const CACHE = "mallawi-directory-v4";
const CORE = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.all(CORE.map((u) => c.add(u).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // لا نتدخل في الطلبات الخارجية (مواقيت الصلاة، القرآن، الصوت...) عشان تفضل محدثة دايماً
  if (url.origin !== self.location.origin) return;

  // الصفحة: نجرب الإنترنت الأول وبعدين النسخة المحفوظة (يشتغل أوفلاين)
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put("./index.html", copy));
          return res;
        })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }

  // باقي الملفات: من الكاش مع تحديث في الخلفية
  event.respondWith(
    caches.match(req).then((cached) => {
      const fresh = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || fresh;
    })
  );
});

/* ===== التنبيهات ===== */
// لو وصل push من سيرفر (payload اختياري): { title, body, tag, open }
self.addEventListener("push", (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) { data = { body: event.data ? event.data.text() : "" }; }
  const title = data.title || "دليل خدمات ملوي";
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || "",
      tag: data.tag || "mallawi",
      icon: "icon-192.png",
      badge: "favicon-32.png",
      lang: "ar",
      dir: "rtl",
      vibrate: [250, 120, 250, 120, 500],
      renotify: true,
      silent: false,
      data: { open: data.open || "" }
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const open = (event.notification.data && event.notification.data.open) || "";
  const target = new URL(open ? "./?open=" + open : "./", self.registration.scope).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if ("focus" in c) {
          if (open && "navigate" in c) return c.navigate(target).then((w) => w && w.focus());
          return c.focus();
        }
      }
      return self.clients.openWindow(target);
    })
  );
});
