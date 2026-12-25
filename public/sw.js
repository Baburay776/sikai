/* Keeps the student app working without internet. Never stores a signed-in page or any server answer. */
const CACHE = "sikai-" + (new URL(self.location.href).searchParams.get("v") || "0");
const SHELL = "/offline";
const STUDENT = /^\/($|home$|login$|offline$|play\/|subjects|rewards$|settings$)/;

async function prepare() {
  const cache = await caches.open(CACHE);
  const page = await fetch(SHELL, { cache: "reload" });
  if (!page.ok || page.redirected) throw new Error("no offline page");
  const html = await page.clone().text(), files = new Set();
  for (const m of html.matchAll(/static\/(?:chunks|css|media)\/[^"'\\\s)<>?]+?\.(?:js|css|woff2)/g)) files.add("/_next/" + m[0]);
  await Promise.all([...files].map(async (file) => {
    const res = await fetch(file);
    if (!res.ok) throw new Error(file);
    if (file.endsWith(".css")) {
      const css = await res.clone().text();
      await Promise.all([...css.matchAll(/url\(["']?([^"')]+\.woff2)["']?\)/g)].map(async (m) => {
        const font = new URL(m[1], new URL(file, self.location.origin)).pathname, f = await fetch(font);
        if (f.ok) await cache.put(font, f);
      }));
    }
    await cache.put(file, res);
  }));
  await cache.put(SHELL, page); // last: its presence means everything else is there
}
self.addEventListener("install", (e) => e.waitUntil(prepare().then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("sikai-") && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

async function asset(request) {
  const cache = await caches.open(CACHE), hit = await cache.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok) await cache.put(request, res.clone());
  return res;
}
async function page(request, url) {
  const shell = await (await caches.open(CACHE)).match(SHELL);
  try {
    if (!shell) return await fetch(request);
    let timer;
    const slow = new Promise((_, no) => { timer = setTimeout(() => no(new Error("slow")), 10_000); });
    return await Promise.race([fetch(request), slow]).finally(() => clearTimeout(timer));
  } catch (error) {
    if (!shell) throw error;
    if (url.pathname === SHELL) return shell;
    const play = url.pathname.match(/^\/play\/([\w-]+)$/);
    return Response.redirect(SHELL + (play ? "?play=" + play[1] : ""), 302);
  }
}
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/_next/static/")) e.respondWith(asset(e.request));
  else if (e.request.mode === "navigate" && STUDENT.test(url.pathname)) e.respondWith(page(e.request, url));
});
