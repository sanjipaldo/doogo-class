/* 전자 계약 화면 조각 (2026-12) — admin.js 가 필요할 때만 불러요 (contract-forms.js 다음 · 처음 화면 스크립트 목록에는 없어요)
 *  ESIGN.docHtml(doc, opt)  : 계약서 한 장 → HTML (서명 창 미리보기 · 계약서 보기 창)
 *  ESIGN.pad(canvas, onEnd) : 손가락 · 마우스 서명 패드 { clear, empty, png, restore }
 *  ESIGN.pdf(rec, opt)      : 서명한 계약서 → PDF Blob — 글을 캔버스에 그려 A4 쪽 그림(JPEG)으로 넣어요 (한글 글꼴을 PDF 에 넣지 않아도 돼요)
 *                             계약서 2종 + 마지막 쪽 ‘전자 서명 확인서’(문서 번호 · 서명 시각 · 서명한 사람 · 문서 지문)
 *  ESIGN.save(blob, name)   : 파일로 내려받기
 * 글 형식은 contract-forms.js 와 같아요: "## 제목" 소제목 · "- " 점 목록 · 빈 줄 문단 */
(function (root) {
  "use strict";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const BLANK = "__________";

  /* ---------------- HTML ---------------- */
  /** 계약서 한 장 — opt.mark(html) 로 입력 칸 자리(\u0001name\u0001 등)를 바꿀 수 있어요 · opt.sig = 서명 그림 · opt.date = 계약일 글 */
  function docHtml(doc, opt) {
    opt = opt || {};
    const m = opt.mark || ((h) => h), e = (t) => m(esc(t)), out = [];
    let ul = null;
    const flush = () => { if (ul) { out.push("<ul>" + ul.join("") + "</ul>"); ul = null; } };
    String(doc.body || "").split("\n").forEach((l) => {
      const t = l.trim();
      if (!t) { flush(); return; }
      if (t.indexOf("## ") === 0) { flush(); out.push("<h4>" + e(t.slice(3)) + "</h4>"); }
      else if (t.indexOf("- ") === 0) (ul = ul || []).push("<li>" + e(t.slice(2)) + "</li>");
      else { flush(); out.push("<p>" + e(t) + "</p>"); }
    });
    flush();
    const party = (p, i) => '<div class="es-pt"><b class="es-pt-h">' + esc(p[0]) + "</b>" + p[1].map((r) => "<p><span>" + esc(r[0]) + "</span><em>" + (r[1] && r[1] !== BLANK ? e(r[1]) : "-") + "</em></p>").join("") +
      '<p class="es-pt-sg"><span>' + (i === 0 ? "서명 · 날인" : "서명") + "</span><em>" + (i === 0 ? "전자 계약으로 체결" : opt.sig ? '<img src="' + esc(opt.sig) + '" alt="강사 서명">' : '<i class="es-sig-wait">아래에 서명해 주세요</i>') + "</em></p></div>";
    return '<article class="es-doc"><h3 class="es-doc-t">' + esc(doc.title) + '</h3><p class="es-doc-lead">' + e(doc.lead) + "</p>" + out.join("") +
      '<p class="es-doc-close">' + esc(doc.close || "") + "</p>" + (opt.date ? '<p class="es-doc-date">계약일 ' + esc(opt.date) + "</p>" : "") +
      '<div class="es-pts">' + (doc.parties || []).map(party).join("") + "</div></article>";
  }

  /* ---------------- 서명 패드 ---------------- */
  /** canvas 에 손가락 · 마우스로 서명 — onEnd(): 한 획을 끝낼 때마다 (임시 저장용) */
  function pad(cv, onEnd) {
    const ctx = cv.getContext("2d");
    let drawing = false, last = null, ink = 0, bb = null; // bb = 서명한 곳 테두리 (화면 px) — png() 가 그만큼만 잘라 비율 그대로 넣어요
    const grow = (p, r) => { r = r || 3; bb = bb ? { x0: Math.min(bb.x0, p.x - r), y0: Math.min(bb.y0, p.y - r), x1: Math.max(bb.x1, p.x + r), y1: Math.max(bb.y1, p.y + r) } : { x0: p.x - r, y0: p.y - r, x1: p.x + r, y1: p.y + r }; };
    const fit = () => {
      const r = cv.getBoundingClientRect(), dpr = Math.min(3, window.devicePixelRatio || 1), keep = ink ? cv.toDataURL("image/png") : "";
      cv.width = Math.max(1, Math.round(r.width * dpr)); cv.height = Math.max(1, Math.round(r.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = "#111827"; ctx.lineWidth = 2.6;
      if (keep) restore(keep, true);
    };
    const pt = (ev) => { const r = cv.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; };
    const down = (ev) => { if (ev.button != null && ev.button > 0) return; ev.preventDefault(); drawing = true; last = pt(ev); try { cv.setPointerCapture(ev.pointerId); } catch (x) {} ctx.beginPath(); ctx.arc(last.x, last.y, 1.2, 0, Math.PI * 2); ctx.fillStyle = "#111827"; ctx.fill(); ink += 2; grow(last); };
    const move = (ev) => {
      if (!drawing) return; ev.preventDefault();
      const p = pt(ev), mx = (last.x + p.x) / 2, my = (last.y + p.y) / 2;
      ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.quadraticCurveTo(last.x, last.y, mx, my); ctx.lineTo(p.x, p.y); ctx.stroke();
      ink += Math.hypot(p.x - last.x, p.y - last.y); grow(p); last = p;
    };
    const up = () => { if (!drawing) return; drawing = false; last = null; cv.classList.toggle("has-ink", ink > 0); if (onEnd) onEnd(); };
    cv.addEventListener("pointerdown", down); cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); cv.addEventListener("pointerleave", up);
    function clear() { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.restore(); ink = 0; bb = null; cv.classList.remove("has-ink"); }
    function restore(url, quiet) {
      const im = new Image();
      im.onload = () => { const r = cv.getBoundingClientRect(), k = Math.min(r.width / im.width, r.height / im.height), w = im.width * k, h = im.height * k, x = (r.width - w) / 2, y = (r.height - h) / 2; clear(); ctx.drawImage(im, x, y, w, h); bb = { x0: x, y0: y, x1: x + w, y1: y + h }; ink = Math.max(ink, 80); cv.classList.add("has-ink"); if (!quiet && onEnd) onEnd(); };
      im.src = url;
    }
    /** 서명 그림 — 600×200 PNG (휴대폰 · PC 화면 크기와 상관없이 같은 크기 · 투명 바탕) — 서명한 곳만 잘라 비율 그대로 가운데에 (찌그러지지 않게) */
    function png() {
      const o = document.createElement("canvas"); o.width = 600; o.height = 200;
      const r = cv.getBoundingClientRect(), sx = r.width ? cv.width / r.width : 1, sy = r.height ? cv.height / r.height : 1, pd = 8;
      const b = bb || { x0: 0, y0: 0, x1: r.width, y1: r.height };
      const x0 = Math.max(0, b.x0 - pd) * sx, y0 = Math.max(0, b.y0 - pd) * sy, w = Math.max(1, Math.min(cv.width, (b.x1 + pd) * sx) - x0), h = Math.max(1, Math.min(cv.height, (b.y1 + pd) * sy) - y0);
      const k = Math.min(o.width / w, o.height / h), dw = w * k, dh = h * k;
      o.getContext("2d").drawImage(cv, x0, y0, w, h, (o.width - dw) / 2, (o.height - dh) / 2, dw, dh);
      return o.toDataURL("image/png");
    }
    fit();
    let rt = 0; const onR = () => { clearTimeout(rt); rt = setTimeout(fit, 120); };
    window.addEventListener("resize", onR);
    return { clear, restore, png, empty: () => ink < 40, destroy: () => window.removeEventListener("resize", onR) };
  }

  /* ---------------- PDF ---------------- */
  const PW = 595.28, PH = 841.89, SC = 2; // A4 (pt) · 그림은 2배로 그려요 (약 144dpi)
  const M = { l: 54, r: 54, t: 58, b: 64 };
  const FONT = () => {
    const f = (root.getComputedStyle && document.body && root.getComputedStyle(document.body).fontFamily) || "";
    return (f && /pretendard|noto|gothic|malgun|apple sd/i.test(f) ? f + ", " : "") + '"Pretendard Variable", Pretendard, "Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
  };
  function loadImg(src) { return new Promise((ok) => { if (!src) return ok(null); const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; }); }
  /** 한 줄 너비에 맞게 자르기 — 띄어쓰기 단위로 (한 낱말이 너무 길면 글자 단위로) */
  function wrap(ctx, text, max) {
    const out = []; let line = "";
    String(text).split(/(\s+)/).forEach((w) => {
      if (!w) return;
      if (ctx.measureText(line + w).width <= max) { line += w; return; }
      if (line.trim()) out.push(line.replace(/\s+$/, ""));
      line = "";
      const ws = w.replace(/^\s+/, "");
      if (!ws) return;
      if (ctx.measureText(ws).width <= max) { line = ws; return; }
      for (const ch of ws) { if (line && ctx.measureText(line + ch).width > max) { out.push(line); line = ch; } else line += ch; }
    });
    if (line.trim()) out.push(line.replace(/\s+$/, ""));
    return out.length ? out : [""];
  }
  /** 쪽 만들기 도우미 — 글을 위에서 아래로 쌓고, 자리가 모자라면 새 쪽 */
  function Pager(foot) {
    const pages = [], fam = FONT();
    let cv, ctx, y;
    const font = (sz, w) => { ctx.font = (w || 400) + " " + sz + "px " + fam; };
    function add() {
      cv = document.createElement("canvas"); cv.width = Math.round(PW * SC); cv.height = Math.round(PH * SC);
      ctx = cv.getContext("2d"); ctx.scale(SC, SC); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, PW, PH); ctx.textBaseline = "alphabetic";
      pages.push(cv); y = M.t;
    }
    const need = (h) => { if (y + h > PH - M.b) add(); };
    /** 문단: sz 글자 크기 · 굵기 w · 들여쓰기 ind · 가운데 center · 글머리 bullet · 색 color · 줄 간격 lh */
    function text(t, o) {
      o = o || {};
      const sz = o.sz || 10, lh = sz * (o.lh || 1.72), ind = o.ind || 0, max = PW - M.l - M.r - ind - (o.bullet ? 10 : 0);
      font(sz, o.w); const lines = wrap(ctx, t, max);
      lines.forEach((ln, i) => {
        need(lh);
        font(sz, o.w); ctx.fillStyle = o.color || "#111";
        const x = M.l + ind + (o.bullet ? 10 : 0);
        if (o.bullet && i === 0) ctx.fillText("•", M.l + ind + 1, y + sz);
        if (o.center) { ctx.textAlign = "center"; ctx.fillText(ln, PW / 2, y + sz); ctx.textAlign = "left"; } else ctx.fillText(ln, x, y + sz);
        y += lh;
      });
      y += o.after || 0;
    }
    const gap = (h) => { y += h; };
    function rule(color) { need(8); ctx.strokeStyle = color || "#222"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(M.l, y); ctx.lineTo(PW - M.r, y); ctx.stroke(); y += 8; }
    /** 표 한 줄: 이름 | 값 (값은 여러 줄) */
    function row(k, v, o) {
      o = o || {};
      const kw = o.kw || 96, sz = o.sz || 9.6, lh = sz * 1.62, max = PW - M.l - M.r - kw - 6;
      font(sz, 400); const lines = wrap(ctx, v == null || v === "" ? "-" : String(v), max);
      need(lh * Math.min(lines.length, 3) + 4);
      font(sz, 400); ctx.fillStyle = "#6b7280"; ctx.fillText(k, M.l, y + sz);
      lines.forEach((ln, i) => { if (i) need(lh); font(sz, o.w || 500); ctx.fillStyle = "#111"; ctx.fillText(ln, M.l + kw, y + sz); y += lh; });
      y += 3;
    }
    /** 계약 당사자 두 칸 (회사 · 강사) — 강사 칸 끝에 서명 그림 */
    function parties(list, sigImg, no) {
      const colW = (PW - M.l - M.r - 24) / 2, sz = 9.4, lh = sz * 1.6, kw = 70;
      font(sz, 400);
      const h = Math.max.apply(null, list.map((p) => p[1].reduce((a, r) => a + wrap(ctx, String(r[1] || "-"), colW - kw).length * lh + 3, 0))) + 30 + 74;
      need(h);
      const y0 = y;
      list.forEach((p, i) => {
        const x = M.l + i * (colW + 24); let yy = y0;
        ctx.strokeStyle = "#222"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + colW, yy); ctx.stroke(); yy += 8;
        font(11, 700); ctx.fillStyle = "#111"; ctx.fillText(p[0], x, yy + 11); yy += 22;
        p[1].forEach((r) => {
          font(sz, 400); ctx.fillStyle = "#6b7280"; ctx.fillText(r[0], x, yy + sz);
          wrap(ctx, String(r[1] && r[1] !== BLANK ? r[1] : "-"), colW - kw).forEach((ln) => { font(sz, 500); ctx.fillStyle = "#111"; ctx.fillText(ln, x + kw, yy + sz); yy += lh; });
          yy += 3;
        });
        yy += 6;
        font(sz, 400); ctx.fillStyle = "#6b7280"; ctx.fillText(i === 0 ? "서명 · 날인" : "서명", x, yy + sz + 18);
        if (i === 0) { font(sz, 500); ctx.fillStyle = "#111"; ctx.fillText("전자 계약으로 체결", x + kw, yy + sz + 18); font(8, 400); ctx.fillStyle = "#6b7280"; ctx.fillText("문서 번호 " + (no || ""), x + kw, yy + sz + 32); }
        else if (sigImg) { const w = 150, hh = 50; ctx.drawImage(sigImg, x + kw, yy, w, hh); ctx.strokeStyle = "#d1d5db"; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(x + kw, yy + hh + 2); ctx.lineTo(x + kw + w, yy + hh + 2); ctx.stroke(); }
      });
      y = y0 + h;
    }
    function done() {
      pages.forEach((p, i) => {
        const c = p.getContext("2d");
        c.save(); c.setTransform(SC, 0, 0, SC, 0, 0); c.font = "400 7.6px " + fam; c.fillStyle = "#9ca3af"; c.textAlign = "center";
        c.fillText(foot + "  ·  " + (i + 1) + " / " + pages.length, PW / 2, PH - 30); c.restore();
      });
      return pages;
    }
    add();
    return { text, gap, rule, row, parties, done, need, get y() { return y; } };
  }
  const kstStamp = (ms) => { const d = new Date(Number(ms) + 9 * 3600e3).toISOString(); return d.slice(0, 10) + " " + d.slice(11, 19) + " (한국 시간)"; };
  const koDate = (d) => { const m = String(d || "").match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? m[1] + "년 " + Number(m[2]) + "월 " + Number(m[3]) + "일" : String(d || ""); };
  /** 계약서 그리기 → 쪽 캔버스들 */
  async function draw(rec) {
    try { if (document.fonts && document.fonts.load) await Promise.race([Promise.all([document.fonts.load('400 16px "Pretendard Variable"'), document.fonts.load('700 16px "Pretendard Variable"')]), new Promise((ok) => setTimeout(ok, 1500))]); } catch (x) {}
    const sig = await loadImg(rec.sig), P = Pager("두고클래스 전자 계약  ·  문서 번호 " + rec.no);
    (rec.docs || []).forEach((d, i) => {
      if (i) P.need(1e4); // 문서마다 새 쪽
      P.text(d.title, { sz: 19, w: 800, center: true, lh: 1.4, after: 2 });
      P.text("두고클래스 · www.doogoclass.com", { sz: 8.6, center: true, color: "#9ca3af", after: 14 });
      P.text(d.lead, { sz: 10, after: 8 });
      let afterHead = false;
      String(d.body || "").split("\n").forEach((l) => {
        const t = l.trim();
        if (!t) { if (!afterHead) P.gap(3); return; }
        afterHead = false;
        if (t.indexOf("## ") === 0) { P.need(44); P.gap(6); P.text(t.slice(3), { sz: 11, w: 700, lh: 1.5, after: 2 }); afterHead = true; }
        else if (t.indexOf("- ") === 0) P.text(t.slice(2), { sz: 9.8, bullet: true, ind: 4 });
        else P.text(t, { sz: 9.8, after: 2 });
      });
      P.gap(10); P.text(d.close || "위 내용을 확인하고 동의하여 전자 서명합니다.", { sz: 10 });
      P.gap(6); P.text("계약일 " + koDate(rec.date), { sz: 12, w: 700, center: true, after: 14 });
      P.parties(d.parties || [], sig, rec.no);
    });
    // 전자 서명 확인서 (감사 기록)
    P.need(1e4);
    P.text("전자 서명 확인서", { sz: 19, w: 800, center: true, lh: 1.4, after: 2 });
    P.text("두고클래스 전자 계약 시스템이 서명할 때 자동으로 남긴 기록이에요", { sz: 8.6, center: true, color: "#9ca3af", after: 16 });
    P.rule();
    const s = rec.signer || {};
    [["문서 번호", rec.no], ["계약서", (rec.docs || []).map((d) => d.title).join(" · ")], ["계약 방식", rec.planName || rec.plan], ["대상 강의", rec.course], ["계약일", koDate(rec.date)], ["서명한 시각", kstStamp(rec.signedAt)],
      ["서명한 사람", s.name], ["휴대폰 번호", s.phone], ["주민등록번호", s.rrnMask], ["주소", s.addr], ["본인 확인", rec.how], ["접속 IP", rec.ip], ["기기 · 브라우저", rec.ua], ["동의", "‘나는 위 계약서 내용을 모두 읽고 동의합니다’에 체크하고 직접 서명함"]]
      .forEach((r) => P.row(r[0], r[1]));
    P.gap(4); P.rule("#e5e7eb");
    P.row("문서 지문 (SHA-256)", rec.hash, { kw: 112, sz: 8.6, w: 400 });
    P.row("서명 그림 지문", rec.sigHash, { kw: 112, sz: 8.6, w: 400 });
    P.gap(8);
    P.text("문서 지문은 계약서 글 · 서명한 사람 정보 · 서명 그림으로 만든 값이에요. 두고클래스가 보관한 원본과 지문이 같으면 계약 내용이 바뀌지 않은 것이에요. 주민등록번호는 원천징수 신고에만 쓰고 암호화해 보관하며, 이 문서에는 뒷자리를 가려서 적어요.", { sz: 8.6, color: "#6b7280" });
    if (sig) { P.gap(10); P.need(70); P.text("서명", { sz: 9, color: "#6b7280", after: 2 }); }
    const pages = P.done();
    if (sig) { const last = pages[pages.length - 1].getContext("2d"); last.save(); last.setTransform(SC, 0, 0, SC, 0, 0); last.drawImage(sig, M.l, P.y, 150, 50); last.restore(); }
    return pages;
  }
  /* PDF 파일 쓰기 (쪽마다 JPEG 그림 한 장) */
  const enc = (s) => new TextEncoder().encode(s);
  function utf16hex(s) { let h = "FEFF"; for (let i = 0; i < s.length; i++) h += s.charCodeAt(i).toString(16).toUpperCase().padStart(4, "0"); return "<" + h + ">"; }
  async function jpegOf(cv) {
    const b = await new Promise((ok) => (cv.toBlob ? cv.toBlob(ok, "image/jpeg", 0.86) : ok(null)));
    if (b) return new Uint8Array(await b.arrayBuffer());
    const bin = atob(cv.toDataURL("image/jpeg", 0.86).split(",")[1]), u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return u;
  }
  async function writePdf(pages, title, ms) {
    const chunks = [], offs = []; let len = 0;
    const push = (u) => { chunks.push(u); len += u.length; };
    const obj = (n, body, stream) => { offs[n] = len; push(enc(n + " 0 obj\n" + body + (stream ? "\nstream\n" : "\nendobj\n"))); if (stream) { push(stream); push(enc("\nendstream\nendobj\n")); } };
    push(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a, 0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a])); // %PDF-1.4 + 이진 표시
    const n = pages.length, kid = (i) => 3 + i * 3, info = 3 + n * 3;
    obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
    obj(2, "<< /Type /Pages /Kids [" + pages.map((p, i) => kid(i) + " 0 R").join(" ") + "] /Count " + n + " >>");
    for (let i = 0; i < n; i++) {
      const cv = pages[i], jp = await jpegOf(cv), k = kid(i), draw = enc("q " + PW + " 0 0 " + PH + " 0 0 cm /Im0 Do Q");
      obj(k, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + PW + " " + PH + "] /Resources << /XObject << /Im0 " + (k + 2) + " 0 R >> /ProcSet [/PDF /ImageC] >> /Contents " + (k + 1) + " 0 R >>");
      obj(k + 1, "<< /Length " + draw.length + " >>", draw);
      obj(k + 2, "<< /Type /XObject /Subtype /Image /Width " + cv.width + " /Height " + cv.height + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + jp.length + " >>", jp);
    }
    const d = new Date(Number(ms || Date.now()) + 9 * 3600e3).toISOString().replace(/[-:T]/g, "").slice(0, 14);
    obj(info, "<< /Title " + utf16hex(title) + " /Producer (DOOGO CLASS e-contract) /CreationDate (D:" + d + "+09'00') >>");
    const xref = len;
    let x = "xref\n0 " + (info + 1) + "\n0000000000 65535 f \n";
    for (let i = 1; i <= info; i++) x += String(offs[i]).padStart(10, "0") + " 00000 n \n";
    push(enc(x + "trailer\n<< /Size " + (info + 1) + " /Root 1 0 R /Info " + info + " 0 R >>\nstartxref\n" + xref + "\n%%EOF\n"));
    return new Blob(chunks, { type: "application/pdf" });
  }
  /** 서명한 계약서 → PDF Blob */
  async function pdf(rec, opt) {
    opt = opt || {};
    const pages = await draw(rec);
    return writePdf(pages, opt.title || ((rec.docs && rec.docs[0] && rec.docs[0].title) || "두고클래스 강의 계약서") + " · " + rec.no, rec.signedAt);
  }
  function save(blob, name) {
    const nm = String(name || "계약서.pdf").replace(/[\\/:*?"<>|]+/g, " ");
    if (root.DGFILE && root.DGFILE.save) return root.DGFILE.save(nm, blob); // 사이트 공통 내려받기 (files.js — claude.ai 미리보기 안에서도)
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = nm;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  }

  /* ---------------- 입력 검사 (서버 api/_lib/esign.js 와 같은 규칙) ---------------- */
  function rrnOk(d) {
    if (!/^\d{13}$/.test(d)) return false;
    const mo = Number(d.slice(2, 4)), da = Number(d.slice(4, 6)), g = Number(d[6]);
    return mo >= 1 && mo <= 12 && da >= 1 && da <= 31 && g >= 1 && g <= 8;
  }
  const phoneOk = (d) => /^01[016789]\d{7,8}$/.test(d);
  const fmtPhone = (d) => (d.length === 11 ? d.replace(/^(\d{3})(\d{4})(\d{4})$/, "$1-$2-$3") : d.length === 10 ? d.replace(/^(\d{3})(\d{3})(\d{4})$/, "$1-$2-$3") : d);

  root.ESIGN = { docHtml, pad, pdf, save, draw, writePdf, wrap, rrnOk, phoneOk, fmtPhone, koDate, kstStamp, BLANK };
})(typeof window !== "undefined" ? window : globalThis);
