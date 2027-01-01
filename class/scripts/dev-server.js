/* 로컬 개발 서버 — 정적 파일 + /api (Vercel 함수와 같은 코드)를 한 번에 띄운다.
 *
 *   CLASS_SQLITE=/tmp/class.db MASTER_PASSWORD=test node scripts/dev-server.js 4400
 *
 * CLASS_SQLITE 파일(node:sqlite)에 저장한다 (없으면 임시 폴더의 파일). DB_DRIVER=supabase + SUPABASE_DB_URL 이면 그 Supabase 에. */
"use strict";
const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const PORT = Number(process.argv[2] || process.env.PORT || 4400);
if (!/^(supabase|postgres)$/i.test(process.env.DB_DRIVER || "") && !process.env.CLASS_SQLITE) process.env.CLASS_SQLITE = path.join(require("os").tmpdir(), "doogo-class-dev.db");

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".ico": "image/x-icon", ".txt": "text/plain; charset=utf-8" };
const handlers = {};
const api = (name) => {
  if (!/^[a-z-]+$/.test(name) || !fs.existsSync(path.join(ROOT, "api", name + ".js"))) return null;
  return (handlers[name] = handlers[name] || require(path.join(ROOT, "api", name + ".js")));
};

http.createServer(async (req, res) => {
  const u = new URL(req.url, "http://localhost");
  const m = u.pathname.match(/^\/api\/([a-z-]+)$/);
  if (m) {
    const h = api(m[1]);
    if (!h) { res.statusCode = 404; return res.end("not found"); }
    req.query = Object.fromEntries(u.searchParams.entries());
    return h(req, res);
  }
  // 사이트맵: 배포(app/sitemap.xml/route.js)처럼 고정 주소 + 보이는 클래스 · 공개한 강사 소개 · 무료강의 (3단계)
  if (u.pathname === "/sitemap.xml") return require("../api/_lib/pagemeta").sitemap().then((x) => { res.setHeader("Content-Type", "application/xml; charset=utf-8"); res.end(x); });
  // 짧은 링크 /s/<코드>: 배포(app/s/[code]/route.js)처럼 302 · 캐시 안 함 · 사람이 누른 GET 만 셈(같은 곳 1분 안 다시 누름은 한 번) · 없는 코드는 스토어 첫 화면
  const sm = u.pathname.match(/^\/s\/([^/]+)\/?$/);
  if (sm) {
    const SL = require("../api/_lib/shortlink");
    const go = (dest) => { res.writeHead(302, { Location: /^\/(?![/\\])/.test(String(dest || "")) ? String(dest) : "/", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" }); res.end(); };
    return Promise.resolve().then(() => SL.get(decodeURIComponent(sm[1]))).then((link) => {
      if (!link) return go("/");
      if (req.method === "GET" && SL.counts(req.headers["user-agent"]) && SL.fresh(link.code, SL.ipOf((n) => req.headers[n]) || (req.socket && req.socket.remoteAddress) || "")) SL.hit(link.code).catch(() => {});
      go(SL.target(link.to, u.searchParams));
    }, () => go("/"));
  }
  let p = decodeURIComponent(u.pathname);
  // 끝 빗금 주소(/vod/c/all/)도 배포처럼 같은 화면으로 — 그 폴더에 index.html 이 있을 때만 그 파일 (2027-01)
  if (p.endsWith("/")) p = fs.existsSync(path.join(ROOT, p, "index.html")) ? p + "index.html" : "/index.html";
  // vercel.json 처럼: 점(.)이 없는 경로(/vod/p/v5 · /doinggo · /terms)는 화면(index.html)으로 — 깨끗한 주소 시험용
  else if (!/\.[^/]*$/.test(p) && !fs.existsSync(path.join(ROOT, p))) p = "/index.html";
  const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT) || /[\\/](api|scripts)[\\/]|[\\/]\./.test(path.relative(ROOT, file) ? "/" + path.relative(ROOT, file) : "")) { res.statusCode = 404; return res.end("not found"); }
  fs.readFile(file, (err, buf) => {
    if (err) { res.statusCode = 404; return res.end("not found"); }
    if (p === "/index.html") buf = Buffer.from(require("./index-abs")(buf.toString("utf8"))); // 배포(site.js)와 같게
    res.setHeader("Content-Type", TYPES[path.extname(file)] || "application/octet-stream");
    // 클래스 상세 /vod/p/<클래스> · 강사 소개 /p/<강사> · 무료강의 /free/<강사> · 스토어 홈 / · /doinggo · 약관: 배포(Next.js app/…/route.js)처럼 미리보기 정보를 넣어요 (3단계)
    //  + 스토어 화면 /vod · /vod/<화면> (2027-01 리브랜딩 · 배포 app/vod/[...x]) — 없는 주소는 404 · 검색 제외 (배포 nextlib/page-route.js 와 같게)
    if (p === "/index.html" && /^\/((vod\/p|p|free)\/|vod(\/|$)|(doinggo|terms|privacy|refund|delete-account)?\/?$)/.test(u.pathname)) {
      const out = {};
      return require("../api/_lib/pagemeta").render(u.pathname, buf.toString("utf8"), out).then((h) => { if (out.status === 404) { res.statusCode = 404; res.setHeader("X-Robots-Tag", "noindex"); } res.end(h); });
    }
    res.end(buf);
  });
}).listen(PORT, () => console.log("doogo class dev server → http://localhost:" + PORT + " (" + (process.env.CLASS_SQLITE ? "SQLite " + process.env.CLASS_SQLITE : "Supabase") + ")"));
