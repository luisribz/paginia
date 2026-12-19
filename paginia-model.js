/* ═══════════════════════════════════════════════════════════════════════════
   PAGINIA · MODEL — the rules, without the screen
   ═══════════════════════════════════════════════════════════════════════════
   Split out of index.html on 23-09-2026. Nothing here touches the page: dates,
   text, CSV, backups, stats, filters and matching. That is why it can be
   tested in Node without a browser (see tests/).

   Loads BEFORE paginia-app.js. Everything here is global, as it was inline.

   A rule lives here ONCE. The app and the tests use the same function, so a
   number on screen and a number in a test cannot drift apart. */
"use strict";

/* ── Statuses, sorts, sizes ───────────────────────────────────────────────── */
const STATUSES = {
  reading: {label:"Reading"},
  read:    {label:"Read"},
  to_read: {label:"To read"},
  dnf:     {label:"Unfinished"},
};
const FORMAT_TAGS = ["audiobook","ebook","physical"];
const SORTS = {title:"Title A→Z", author:"Author A→Z", recent:"Recently read", rating:"My rating", pages:"Longest first", short:"Shortest first"};
const SIZES = {s:["Short · under 200p", b=>b.pages && b.pages < 200],
               m:["Medium · 200–400p",  b=>b.pages && b.pages >= 200 && b.pages <= 400],
               l:["Long · over 400p",   b=>b.pages && b.pages > 400]};

/* ── Escaping ─────────────────────────────────────────────────────────────── */
/* Text into HTML. */
const esc = s => String(s==null?"":s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
/* A value passed as an argument inside an onclick="…" attribute.
   esc() alone is not enough there: the browser decodes &#39; back to ' BEFORE
   the handler runs, so a tag like "author's pick" broke the JavaScript and the
   tag could never be removed. JSON gives a valid JS string; esc() then makes
   it safe inside the attribute. */
const ja = s => esc(JSON.stringify(String(s==null?"":s)));
/* A cover URL inside style="background-image:…". Same problem as above, in CSS. */
const cssUrl = u => esc("url(" + JSON.stringify(String(u||"")) + ")");

/* ── Dates (always local time — never toISOString, which is UTC) ──────────── */
const pad2 = n => String(n).padStart(2,"0");
const ymd = d => d.getFullYear()+"-"+pad2(d.getMonth()+1)+"-"+pad2(d.getDate());
function todayStr(){ return ymd(new Date()); }
function validYmd(s){
  if(typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s+"T12:00:00");
  return !isNaN(d) && ymd(d) === s;                       // rejects 2026-02-31
}
/* Old data and friends' feeds are not always clean. A bad date becomes null
   (shown as "no date") instead of "Invalid Date" on screen. */
function toYmd(s){
  if(s == null || s === "") return null;
  s = String(s).trim();
  if(validYmd(s)) return s;
  const m = s.match(/^(\d{4})[\/.-](\d{1,2})[\/.-](\d{1,2})$/);
  if(m){ const t = m[1]+"-"+pad2(m[2])+"-"+pad2(m[3]); if(validYmd(t)) return t; }
  return null;
}
function fmtDate(a){
  if(!validYmd(a)) return "—";
  const d = new Date(a+"T12:00:00");
  return d.toLocaleDateString(undefined,{day:"numeric",month:"short",year: d.getFullYear()!==new Date().getFullYear()?"numeric":undefined});
}
function agoStr(ts, now){
  ts = +ts; now = now || Date.now();
  if(!ts) return "";
  const d = now-ts;
  if(d<60000) return "just now";
  if(d<3600000) return Math.floor(d/60000)+"m ago";
  if(d<86400000) return Math.floor(d/3600000)+"h ago";
  if(d<7*86400000) return Math.floor(d/86400000)+"d ago";
  return fmtDate(ymd(new Date(ts)));
}

/* ── Small coercions ──────────────────────────────────────────────────────── */
function toInt(v, min, max){
  const n = typeof v === "number" ? Math.round(v) : parseInt(v, 10);
  if(!isFinite(n)) return null;
  if(min != null && n < min) return null;
  if(max != null && n > max) return null;
  return n;
}
const httpUrl = u => (typeof u === "string" && /^https?:\/\/\S+$/i.test(u.trim())) ? u.trim() : null;
/* A cover photo taken on the phone (v1.13.1): a small JPEG kept inside the book as a data link.
   Only plain base64 images under ~90 KB pass, so nothing odd or huge gets into the library. */
const PHOTO_MAX = 90000;
const photoUrl = u => (typeof u === "string" && u.length <= PHOTO_MAX && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/]+=*$/.test(u)) ? u : null;
const isPhoto = u => !!photoUrl(u);
const coverUrl = u => httpUrl(u) || photoUrl(u);
const cleanStr = (s, max) => String(s==null?"":s).slice(0, max||500);

/* ── Text keys ────────────────────────────────────────────────────────────── */
/* Accent-insensitive: "Eça" and "Eca" are the same book. */
const searchKey = s => (s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g," ").trim();
function normT(s){ return String(s||"").toLowerCase().replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim(); }
/* One rule for "does this book match what I typed", used by the Library filter,
   History and offline search. The Library used plain lowercase before, so
   "eca" found nothing while offline search found Eça. */
const bookMatches = (b, q) => { const k = searchKey(q); return !k || searchKey(b.title+" "+(b.author||"")).indexOf(k) !== -1; };

/* ── Covers ───────────────────────────────────────────────────────────────── */
const cvId = i => `https://covers.openlibrary.org/b/id/${i}-M.jpg`;
const isbnCover = u => !!u && u.indexOf("/b/isbn/") !== -1;
/* ISBN covers need ?default=false, or a missing cover comes back as a blank
   1×1 image and the placeholder never shows. */
function fixIsbnCover(u){
  if(u && u.indexOf("covers.openlibrary.org/b/isbn/") !== -1 && u.indexOf("default=false") === -1)
    return u + (u.indexOf("?") !== -1 ? "&" : "?") + "default=false";
  return u;
}
/* A stable hue per title, so a book without a cover still looks like itself. */
function titleHue(t){ let h = 0; for(const c of String(t||"")) h = (h*31 + c.charCodeAt(0)) % 360; return h; }

/* ── State: one normaliser for every way data comes in ───────────────────────
   load(), backup import, cloud pull and cloud connect all pass through here.
   Before, only load() migrated old data, so a backup imported from an older
   version kept its old shape until the next restart.
   It never drops a valid book and keeps fields it does not know. */
function normalizeBook(b, key){
  b.key = key;
  b.title = cleanStr(b.title || "Untitled", 500).trim() || "Untitled";
  b.author = cleanStr(b.author || "", 300).trim();
  b.olKey = (typeof b.olKey === "string" && /^[A-Za-z0-9]+$/.test(b.olKey)) ? b.olKey : null;
  b.cover = isPhoto(b.cover) ? b.cover : fixIsbnCover(httpUrl(b.cover));
  b.isbn = b.isbn ? (String(b.isbn).replace(/[^0-9Xx]/g,"") || null) : null;
  b.year = toInt(b.year, -3000, 3000);
  b.pages = toInt(b.pages, 1, 100000);
  if(!STATUSES[b.status]) b.status = "to_read";
  b.rating = toInt(b.rating, 0, 5) || 0;
  const tags = [];
  for(const t of (Array.isArray(b.tags) ? b.tags : [])){
    const v = String(t==null?"":t).trim().toLowerCase().slice(0,40);
    if(v && !tags.includes(v)) tags.push(v);
  }
  b.tags = tags;
  b.dateAdded = toYmd(b.dateAdded);
  b.reads = (Array.isArray(b.reads) ? b.reads : []).filter(r => r && typeof r === "object")
    .map(r => ({start:toYmd(r.start), end:toYmd(r.end)}));
  if(b.cur && typeof b.cur === "object"){
    b.cur = {page: toInt(b.cur.page, 0) || 0, start: toYmd(b.cur.start), updatedAt: +b.cur.updatedAt || 0};
  } else b.cur = null;
  if(b.status === "reading" && !b.cur) b.cur = {page:0, start:null, updatedAt:0};
  b.log = (Array.isArray(b.log) ? b.log : []).filter(e => e && validYmd(e.d)).map(e => ({d:e.d, p:toInt(e.p,0)||0}));
  if(b.cr && typeof b.cr === "object"){
    b.cr = {a: Math.round((+b.cr.a||0)*10)/10, n: toInt(b.cr.n,0)||0, s: (b.cr.s==="ol"||b.cr.s==="gb") ? b.cr.s : null, ts: +b.cr.ts||0};
  } else if(b.cr !== undefined) b.cr = null;
  return b;
}
function normalizeState(s, now){
  now = now || Date.now();
  if(!s || typeof s !== "object" || !s.books || typeof s.books !== "object" || Array.isArray(s.books)) return null;
  for(const k of Object.keys(s.books)){
    const b = s.books[k];
    if(!b || typeof b !== "object"){ delete s.books[k]; continue; }
    normalizeBook(b, k);
  }
  s.settings = (s.settings && typeof s.settings === "object") ? s.settings : {};
  if(!["system","dark","light"].includes(s.settings.theme)) s.settings.theme = "system";
  s.comments = (Array.isArray(s.comments) ? s.comments : []).map(cleanComment).filter(Boolean);
  s.friends = (Array.isArray(s.friends) ? s.friends : [])
    .filter(f => f && typeof f.id === "string" && /^[A-Za-z0-9]+$/.test(f.id))
    .map(f => ({u: cleanStr(f.u, 60), id: f.id}));
  s.createdAt = +s.createdAt || now;
  s.updatedAt = +s.updatedAt || now;
  return s;
}
/* Reads a backup file. Accepts the export wrapper {app,state} and a raw state.
   Throws a message the person can act on. */
function parseBackup(text){
  text = String(text||"").replace(/^﻿/, "");
  let s;
  try{ s = JSON.parse(text); }catch(e){ throw new Error("This file isn't a Paginia backup (it isn't valid JSON)."); }
  if(s && s.app === "paginia" && s.state) s = s.state;
  const out = normalizeState(s);
  if(!out) throw new Error("This file isn't a Paginia backup (no books inside).");
  return out;
}
/* What the cloud and backups carry: everything except the device's token. */
function withoutToken(state){
  const c = JSON.parse(JSON.stringify(state));
  delete c.gist;
  return c;
}
const bookCount = s => (s && s.books) ? Object.keys(s.books).length : 0;

/* ── Goodreads CSV ────────────────────────────────────────────────────────── */
/* RFC 4180: quoted fields with commas, newlines and "" escapes. Header-keyed,
   so a column moving in a future Goodreads export changes nothing. */
function parseCSV(text){
  text = String(text||"");
  if(text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
  const rows = []; let i = 0, field = "", row = [], inq = false;
  while(i < text.length){
    const c = text[i];
    if(inq){
      if(c === '"'){ if(text[i+1] === '"'){ field += '"'; i += 2; continue; } inq = false; i++; continue; }
      field += c; i++; continue;
    }
    if(c === '"'){ inq = true; i++; continue; }
    if(c === ','){ row.push(field); field = ""; i++; continue; }
    if(c === '\r'){ if(text[i+1] !== '\n'){ row.push(field); rows.push(row); row = []; field = ""; } i++; continue; }  // lone CR = old Mac line end
    if(c === '\n'){ row.push(field); rows.push(row); row = []; field = ""; i++; continue; }
    field += c; i++;
  }
  if(field.length || row.length){ row.push(field); rows.push(row); }
  if(!rows.length) return [];
  const head = rows[0].map(h => h.trim());
  const out = [];
  for(let r = 1; r < rows.length; r++){
    if(rows[r].length === 1 && rows[r][0].trim() === "") continue;
    const o = {}; for(let c = 0; c < head.length; c++) o[head[c]] = rows[r][c] !== undefined ? rows[r][c] : "";
    out.push(o);
  }
  return out;
}
const isGoodreadsCSV = txt => /^﻿?"?Book Id"?,/.test(txt) || /(^|\n)"?Book Id"?,"?Title"?,"?Author"?/.test(String(txt).slice(0,400));
function grDate(s){ return toYmd(s); }
function grBook(r, today){
  const grId = (r["Book Id"]||"").trim();
  if(!/^\d+$/.test(grId)) return null;
  const shelf = (r["Exclusive Shelf"]||"").trim();
  // tags from Bookshelves (minus exclusive shelves); "audio" → "audiobook"; "unfinished" → status dnf
  const EXCL = {"read":1,"currently-reading":1,"to-read":1};
  let dnf = false;
  const tags = [];
  for(let t of (r["Bookshelves"]||"").split(",")){
    t = t.trim().toLowerCase();
    if(!t || EXCL[t]) continue;
    if(t==="audio") t = "audiobook";
    if(t==="unfinished"){ dnf = true; continue; }
    if(!tags.includes(t)) tags.push(t);
  }
  // format from Binding only if no format tag yet: his "audio" shelf is the real marker
  const hasFormat = tags.some(t=>FORMAT_TAGS.includes(t));
  const binding = (r["Binding"]||"").toLowerCase();
  if(!hasFormat && binding){
    if(binding.includes("audio")) tags.push("audiobook");
    else if(/kindle|ebook|digital/.test(binding)) tags.push("ebook");
    else tags.push("physical");
  }
  const status = dnf ? "dnf" : (shelf==="read" ? "read" : shelf==="currently-reading" ? "reading" : "to_read");
  // ISBN13 first; ISBN (10) still finds a cover when the 13 is missing
  const isbn = (r["ISBN13"]||"").replace(/\D/g,"") || (r["ISBN"]||"").replace(/[^0-9Xx]/g,"") || null;
  const pages = toInt(r["Number of Pages"], 1);
  const year = toInt(r["Original Publication Year"], -3000, 3000) || toInt(r["Year Published"], -3000, 3000) || null;
  const dateRead = grDate(r["Date Read"]);
  const reads = [];
  if(shelf==="read" && !dnf){
    const n = Math.min(50, Math.max(1, parseInt(r["Read Count"],10)||1));
    for(let i=0;i<n;i++) reads.push({start:null, end: i===n-1 ? dateRead : null});
  }
  return {
    key: "gr"+grId, grId, olKey:null,
    title: (r["Title"]||"Untitled").trim() || "Untitled",
    author: (r["Author"]||"").trim(),
    cover: isbn ? `https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg?default=false` : null,
    isbn, year, pages, status,
    rating: Math.max(0, Math.min(5, Math.round(parseFloat(r["My Rating"])||0))),
    tags, dateAdded: grDate(r["Date Added"]) || today || todayStr(),
    reads, cur: status==="reading" ? {page:0, start:null, updatedAt:Date.now()} : null,
    log: [],
  };
}
/* Adds new books only. A book already there (same Goodreads id) is left alone,
   so importing the same export twice changes nothing. */
function importGoodreadsInto(books, text, today){
  const rows = parseCSV(text);
  if(!rows.length || !("Book Id" in rows[0])) return null;
  let added = 0, skipped = 0, bad = 0;
  for(const r of rows){
    const b = grBook(r, today);
    if(!b){ bad++; continue; }
    if(books[b.key]){ skipped++; continue; }
    books[b.key] = b;
    added++;
  }
  return {added, skipped, bad};
}

/* ── Reading ──────────────────────────────────────────────────────────────── */
function pct(b){
  if(!b.cur || !b.pages) return null;
  return Math.max(0, Math.min(100, Math.round(b.cur.page / b.pages * 100)));
}
function logProgress(b, page, day){
  b.log = b.log || [];
  const same = b.log.find(e => e.d === day);
  if(same) same.p = page; else b.log.push({d:day, p:page});
}
/* A read whose start is after its finish is a typo; say so instead of saving it. */
function readError(start, end){
  if(start && !validYmd(start)) return "The start date isn't valid.";
  if(end && !validYmd(end)) return "The finish date isn't valid.";
  if(start && end && start > end) return "The start date is after the finish date.";
  return "";
}
const sortReads = reads => reads.sort((a,c)=>String(a.end||"9999").localeCompare(String(c.end||"9999")));

/* ── Library filters ─────────────────────────────────────────────────────── */
function readYears(books){
  const ys = new Set();
  for(const b of books) for(const r of (b.reads||[])) if(r.end) ys.add(r.end.slice(0,4));
  return [...ys].sort().reverse();
}
const readInYear = (b, y) => (b.reads||[]).some(r => r.end && r.end.slice(0,4) === y);
function lastRead(b){
  let m = "";
  for(const r of (b.reads||[])) if(r.end && r.end > m) m = r.end;
  return m;
}
/* f = {year, rating, size, sort}. Copies before sorting; every sort ends on title. */
function applyFilters(list, f){
  if(f.year)   list = list.filter(b=>readInYear(b, f.year));
  if(f.rating) list = f.rating==="0" ? list.filter(b=>!b.rating) : list.filter(b=>b.rating >= parseInt(f.rating,10));
  if(f.size && SIZES[f.size]) list = list.filter(SIZES[f.size][1]);
  const t = (a,b)=>a.title.localeCompare(b.title);
  const by = {
    title:  t,
    author: (a,b)=>(a.author||"").localeCompare(b.author||"") || t(a,b),
    recent: (a,b)=>lastRead(b).localeCompare(lastRead(a)) || t(a,b),
    rating: (a,b)=>(b.rating||0)-(a.rating||0) || t(a,b),
    pages:  (a,b)=>(b.pages||0)-(a.pages||0) || t(a,b),
    short:  (a,b)=>(a.pages||1e9)-(b.pages||1e9) || t(a,b),
  };
  return list.slice().sort(by[f.sort] || by.title);
}
const activeFilterCount = f => (f.year?1:0) + (f.rating?1:0) + (f.size?1:0) + (f.sort && f.sort!=="title"?1:0);

/* ── Stats: every number on the Stats tab comes from here ────────────────── */
function computeStats(books, yearNow){
  yearNow = String(yearNow || new Date().getFullYear());
  const read = books.filter(b=>b.status==="read");
  const reads = [];
  for(const b of books) for(const r of (b.reads||[])) reads.push({b, start:r.start||null, end:r.end||null});
  const rated = books.filter(b=>b.rating>0);
  const byYear = {}, pgYear = {};
  let undated = 0;
  for(const r of reads){
    if(!r.end){ undated++; continue; }
    const y = r.end.slice(0,4);
    byYear[y] = (byYear[y]||0)+1;
    pgYear[y] = (pgYear[y]||0)+(r.b.pages||0);
  }
  const auth = {}, tg = {};
  for(const b of read){
    if(b.author) auth[b.author] = (auth[b.author]||0)+1;
    for(const t of (b.tags||[])) tg[t] = (tg[t]||0)+1;
  }
  const years = Object.keys(byYear).sort().reverse();
  return {
    booksRead: read.length,
    reads: reads.length,
    pagesRead: reads.reduce((s,r)=>s+(r.b.pages||0), 0),
    thisYear: reads.filter(r=>r.end && r.end.startsWith(yearNow)).length,
    rated: rated.length,
    avg: rated.length ? Math.round(rated.reduce((s,b)=>s+b.rating,0)/rated.length*10)/10 : null,
    years, byYear, pgYear, undated,
    dist: [5,4,3,2,1].map(n=>[n, books.filter(b=>b.rating===n).length]),
    authors: Object.entries(auth).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).filter(a=>a[1]>1).slice(0,8),
    tags: Object.entries(tg).sort((a,b)=>b[1]-a[1]).slice(0,8),
    longest: read.filter(b=>b.pages).sort((a,b)=>b.pages-a.pages).slice(0,5).map(b=>[b.title, b.pages, b.key]),
  };
}

/* ── Search results ───────────────────────────────────────────────────────── */
function mergeResults(ol, gb, q){
  // OL results first (they carry olKey → descriptions, matching). Google Books
  // fills missing covers/pages/year/isbn on duplicates and appends books OL lacks.
  const seen = new Map();
  const kf = d => searchKey(d.title)+"|"+searchKey(d.author);
  const out = [];
  for(const d of ol){ out.push(d); if(!seen.has(kf(d))) seen.set(kf(d), d); }
  for(const g of gb){
    const m = seen.get(kf(g));
    if(m){
      if(!m.cover) m.cover = g.cover;
      if(!m.pages) m.pages = g.pages;
      if(!m.year)  m.year  = g.year;
      if(!m.isbn)  m.isbn  = g.isbn;
    }else{ out.push(g); seen.set(kf(g), g); }
  }
  // "Summary of …", workbooks and study guides crowd out the book itself (v1.12.0).
  // They go to the end of the list, unless that is what was searched for.
  if(BAD_TITLE.test(searchKey(q))) return out;
  const junk = d => BAD_TITLE.test(searchKey(d.title));
  return out.filter(d => !junk(d)).concat(out.filter(junk));
}
/* Is this search result already in the library? By Open Library key, then
   ISBN, then title + author. Before, only the key counted: a Google Books
   result (no key) could be added twice and became two books. */
function findInLibrary(books, d){
  if(!d) return null;
  const all = Object.values(books);
  if(d.olk){ const b = all.find(b=>b.olKey===d.olk); if(b) return b; }
  if(d.isbn){ const b = all.find(b=>b.isbn && b.isbn===d.isbn); if(b) return b; }
  const k = searchKey(d.title)+"|"+searchKey(d.author);
  return all.find(b=>searchKey(b.title)+"|"+searchKey(b.author) === k) || null;
}

/* ── Matching against Open Library ───────────────────────────────────────── */
const BAD_TITLE = /summary|workbook|study guide|analysis of|key takeaways|lessons from|conversation starters|trivia|quicklet|sidekick/;
const OL_FIELDS = "key,title,author_name,cover_i,number_of_pages_median,first_publish_year,edition_count";
function titleScore(bt, dt){
  if(!bt || !dt) return 0;
  if(bt === dt) return 3;
  const A = bt.split(" "), B = dt.split(" ");
  const sa = new Set(A), sb = new Set(B);
  let inter = 0; for(const w of sa) if(sb.has(w)) inter++;
  const uni = new Set(A.concat(B)).size;
  if(inter === sa.size && inter === sb.size) return 2.5;                      // same words, different order/punctuation
  const j = inter / uni;
  if(dt.indexOf(bt) === 0 && B.length - A.length <= 2 && j >= .5) return 1.6; // doc adds a short subtitle
  if(bt.indexOf(dt) === 0) return .8;                                          // doc is a PREFIX of the book — risky (Go-Giver vs Go-Giver Marriage)
  return j >= .65 ? 1.2 : 0;
}
function pickBest(b, docs){
  const bt = normT(b.title.split(/[:(]/)[0]);
  const full = normT(b.title);
  if(!bt) return null;
  const ba = normT((b.author||"").split(",")[0]).split(" ").pop();
  let best = null, bestS = 0;
  for(const d of docs || []){
    const dt = normT(d.title);
    if(!dt) continue;
    let s = Math.max(titleScore(bt, dt), titleScore(full, dt));
    if(!s) continue;
    if(ba && normT((d.author_name||[]).join(" ")).indexOf(ba) === -1) continue; // author must match when we know it
    if(BAD_TITLE.test(dt) && !BAD_TITLE.test(bt)) s -= 2;                       // "Summary of…" junk books
    if(d.cover_i) s += .5;
    if((d.edition_count||0) >= 5) s += .3;                                      // popular works over obscure homonyms
    if(b.year && d.first_publish_year && Math.abs(d.first_publish_year - b.year) <= 2) s += .4;
    if(s > bestS){ bestS = s; best = d; }
  }
  return bestS >= 2 ? best : null;                                              // confidence threshold
}
function applyMatch(b, m){
  if(!m) return false;
  if(m.olKey) b.olKey = m.olKey;
  if(m.cover && (!b.cover || isbnCover(b.cover))) b.cover = m.cover;   // never overwrite a verified cover
  if(!b.pages && m.pages) b.pages = m.pages;
  if(!b.year && m.year) b.year = m.year;
  return true;
}
function gbPickRating(items, title, now){
  const bt = normT(String(title||"").split(/[:(]/)[0]);
  let best = null;
  for(const it of items||[]){
    const v = it.volumeInfo || {};
    if(!v.averageRating || !v.ratingsCount) continue;
    const dt = normT(v.title||"");
    if(bt && !(dt===bt || dt.indexOf(bt)===0 || bt.indexOf(dt)===0)) continue;   // wrong book / "Summary of…" junk
    if(!best || v.ratingsCount > best.ratingsCount) best = v;
  }
  return best ? {a:Math.round(best.averageRating*10)/10, n:best.ratingsCount, s:"gb", ts:now||Date.now()} : null;
}

/* ── Friends feed ─────────────────────────────────────────────────────────── */
function feedItems(books){
  const items = [];
  for(const b of books)
    for(const r of (b.reads||[])){
      if(!r.end) continue;
      items.push({t:b.title, a:b.author||"", d:r.end, r:b.rating||0, c:httpUrl(b.cover), k:b.olKey||null});   // photos stay private: the feed is a public gist
    }
  items.sort((x,y)=>y.d.localeCompare(x.d));
  return items.slice(0,50);
}
/* A friend's feed is a public gist anyone can write. Every field is forced
   into the shape we expect before it reaches the page — the rating used to go
   into the HTML raw, so a crafted feed could run script in this app. */
function cleanFeedItem(it){
  if(!it || typeof it !== "object") return null;
  return {t: cleanStr(it.t, 300) || "Untitled", a: cleanStr(it.a, 200), d: toYmd(it.d),
          r: toInt(it.r, 0, 5) || 0, c: httpUrl(it.c), k: (typeof it.k==="string" && /^[A-Za-z0-9]+$/.test(it.k)) ? it.k : null};
}
function cleanComment(c){
  if(!c || typeof c !== "object" || typeof c.x !== "string" || !c.x.trim()) return null;
  return {k: (typeof c.k==="string" && /^[A-Za-z0-9]+$/.test(c.k)) ? c.k : null, t: cleanStr(c.t, 300), ts: +c.ts || 0, x: c.x.slice(0,280)};
}
function cmtMatch(c, b){ return (c.k && b.olKey) ? c.k === b.olKey : normT(c.t) === normT(b.title); }

if(typeof module !== "undefined" && module.exports) module.exports = {
  STATUSES, FORMAT_TAGS, SORTS, SIZES, esc, ja, cssUrl, ymd, todayStr, validYmd, toYmd, fmtDate, agoStr,
  toInt, httpUrl, photoUrl, isPhoto, coverUrl, PHOTO_MAX, searchKey, normT, bookMatches, cvId, isbnCover, fixIsbnCover, titleHue,
  normalizeBook, normalizeState, parseBackup, withoutToken, bookCount,
  parseCSV, isGoodreadsCSV, grDate, grBook, importGoodreadsInto,
  pct, logProgress, readError, sortReads, readYears, readInYear, lastRead, applyFilters, activeFilterCount,
  computeStats, mergeResults, findInLibrary, BAD_TITLE, titleScore, pickBest, applyMatch, gbPickRating,
  feedItems, cleanFeedItem, cleanComment, cmtMatch,
};
// PAGINIA-EOF
