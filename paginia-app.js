/* ═══════════════════════════════════════════════════════════════════════════
   PAGINIA · APP — the screen: views, sheets, modals, sync, boot
   ═══════════════════════════════════════════════════════════════════════════
   Loads AFTER paginia-model.js (the rules). APP_VERSION lives in index.html,
   because the update check reads it from there.

   Values that go into onclick="…" pass through ja(), never esc() alone:
   the browser decodes esc()'s &#39; back to ' before the handler runs. */
"use strict";

const WHATS_NEW = "Search can use your own Google Books key (Settings → Google Books key), so it works even when Open Library is blocked or slow. Also: a warmer look, a sidebar on wide screens, and importing a backup now asks first and can be undone.";
const LS_KEY = "paginia.v1";
const SAFETY_KEY = "paginia.v1.safety";
const GIST_FILE = "paginia-sync.json";
const OL = "https://openlibrary.org";
const ASSETS = ["paginia.css","paginia-model.js","paginia-app.js"];
const svg = p => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const I = {
  book:svg('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>'),
  books:svg('<path d="M2 4.5A2.5 2.5 0 0 1 4.5 2H9a3 3 0 0 1 3 3v14a2.4 2.4 0 0 0-2.4-2.4H2z"/><path d="M22 4.5A2.5 2.5 0 0 0 19.5 2H15a3 3 0 0 0-3 3v14a2.4 2.4 0 0 1 2.4-2.4H22z"/>'),
  check:svg('<path d="M20 6 9 17l-5-5"/>'),
  x:svg('<path d="M18 6 6 18M6 6l12 12"/>'),
  star:'<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.8 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/></svg>',
  back:svg('<path d="M15 18l-6-6 6-6"/>'),
  down:svg('<path d="M12 3v12m0 0 5-5m-5 5-5-5M4 21h16"/>'),
  up:svg('<path d="M12 21V9m0 0 5 5m-5-5-5 5M4 3h16"/>'),
  trash:svg('<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>'),
  search:svg('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>'),
  filter:svg('<path d="M3 5h18M7 12h10M11 19h2"/>'),
  cloud:svg('<path d="M17.5 19a4.5 4.5 0 0 0 .42-8.98 7 7 0 0 0-13.36 1.9A4 4 0 0 0 6 19z"/>'),
  moon:svg('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'),
  chat:svg('<path d="M21 11.5a8.4 8.4 0 0 1-8.5 8.3 8.9 8.9 0 0 1-3.8-.8L3 20l1.1-5A8 8 0 0 1 3.5 11.5 8.4 8.4 0 0 1 12 3.2a8.4 8.4 0 0 1 9 8.3z"/>'),
  edit:svg('<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>'),
  play:svg('<polygon points="6 4 20 12 6 20 6 4"/>'),
  link:svg('<path d="M7 17 17 7M8 7h9v9"/>'),
  image:svg('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>'),
  calendar:svg('<rect x="3" y="4.5" width="18" height="16.5" rx="2"/><path d="M16 2.5v4M8 2.5v4M3 10h18"/>'),
  chart:svg('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  offline:svg('<path d="M2 8.8a15 15 0 0 1 4.2-2.6M22 8.8A15 15 0 0 0 10.7 5M5 12.6a10 10 0 0 1 5.2-2.6M19 12.6a10 10 0 0 0-2-1.4M8.5 16.4a5 5 0 0 1 7 0M12 20h.01M2 2l20 20"/>'),
  users:svg('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>'),
  inbox:svg('<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z"/>'),
  spark:svg('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>'),
  arrowup:svg('<path d="M12 19V5M5 12l7-7 7 7"/>'),
  plus:svg('<path d="M12 5v14M5 12h14"/>'),
  restore:svg('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'),
  user:svg('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
};
let state = null;
let tab = "reading";
let searchResults = [];
let lastSearchQ = "";
let currentSheetKey = null;
let loadWarning = "";

/* ---------- utils ---------- */
const $ = s => document.querySelector(s);
const allBooks = () => Object.values(state.books);
const plural = (n, w) => n + " " + w + (n===1 ? "" : "s");
function toast(msg, ms=2600, action=null){
  document.querySelectorAll(".toast").forEach(t=>t.remove());
  const t = document.createElement("div");
  t.className = "toast";
  t.setAttribute("role","status");
  const span = document.createElement("span");
  span.className = "tmsg"; span.textContent = msg;
  t.appendChild(span);
  if(action){
    const b = document.createElement("button");
    b.textContent = action.label;
    b.onclick = () => { t.remove(); action.fn(); };
    t.appendChild(b);
  }
  document.body.appendChild(t);
  setTimeout(()=>t.remove(), ms);
}
let saveFailed = false;
function save(){
  state.updatedAt = Date.now();
  try{ localStorage.setItem(LS_KEY, JSON.stringify(state)); saveFailed = false; }
  catch(e){
    // the change is still in memory; say so plainly and say what to do
    if(!saveFailed) toast("Couldn't save on this device (storage full). Export a backup from Settings now.", 7000);
    saveFailed = true;
  }
  scheduleGistPush();
}
function persistQuiet(){ try{ localStorage.setItem(LS_KEY, JSON.stringify(state)); }catch(e){} }
function renderKeepFocus(id){
  const el = document.getElementById(id);
  const pos = el ? el.selectionStart : 0;
  render();
  const el2 = document.getElementById(id);
  if(el2){ el2.focus(); el2.setSelectionRange(pos,pos); }
}
/* A cover, or a cloth-bound placeholder with the title when there is none or it fails to load. */
function phHtml(title, author, cls, hidden){
  return `<div class="${cls} bookph"${hidden?" hidden":""} style="--h:${titleHue(title)}"><span class="pt">${esc(title)}</span>${author?`<span class="pa">${esc(author)}</span>`:""}</div>`;
}
function coverHtml(src, title, author, cls){
  if(!src) return phHtml(title, author, cls);
  return `<img class="${cls}" src="${esc(src)}" loading="lazy" alt="" onerror="this.hidden=true;this.nextElementSibling.hidden=false">${phHtml(title, author, cls, true)}`;
}
const coverOf = (b, cls) => coverHtml(b.cover, b.title, b.author, cls);
const starsMini = b => b.rating ? `<span class="starmini">★${b.rating}</span>` : "";
const empty = (icon, html, extra) => `<div class="empty"><div class="eic">${icon}</div>${html}${extra||""}</div>`;
const pressable = onclick => `role="button" tabindex="0" onclick="${onclick}"`;

/* ---------- modal ---------- */
/* Focus moves into a sheet or dialog only for keyboard users: on a phone, a ring
   around the Back button after a tap looks like a glitch. */
let usingKeyboard = false;
let modalReturn = null;
function openModal(titleHtml, bodyHtml, back){
  const m = $("#modal");
  if(m.classList.contains("hidden")) modalReturn = document.activeElement;
  m.innerHTML = `<div class="mbox" role="dialog" aria-modal="true" aria-labelledby="mhd" onclick="event.stopPropagation()">
    <div class="mhead">${back?`<button class="icon-btn" onclick="${back}" aria-label="Back">${I.back}</button>`:""}<h3 id="mhd">${titleHtml}</h3><button class="icon-btn" onclick="closeModal()" aria-label="Close">${I.x}</button></div>
    ${bodyHtml}</div>`;
  m.classList.remove("hidden");
  m.onclick = closeModal;
  const f = m.querySelector("[autofocus]");
  if(f){ f.focus(); if(f.select && f.type !== "date") f.select(); }
  else if(usingKeyboard){ const c = m.querySelector(".mhead .icon-btn:last-child"); if(c) c.focus({preventScroll:true}); }
}
function closeModal(){
  const m = $("#modal");
  if(m.classList.contains("hidden")) return;
  m.classList.add("hidden");
  m.innerHTML = "";
  if(modalReturn && document.body.contains(modalReturn) && modalReturn.focus) modalReturn.focus({preventScroll:true});
  modalReturn = null;
}
const showErr = (id, msg) => { const e = document.getElementById(id); if(e){ e.textContent = msg; e.hidden = !msg; } };

/* ---------- theme ---------- */
const mqLight = (typeof window!=="undefined" && window.matchMedia) ? window.matchMedia("(prefers-color-scheme: light)") : null;
function resolveTheme(){
  const pref = (state && state.settings && state.settings.theme) || "system";
  if(pref==="system") return (mqLight && mqLight.matches) ? "light" : "dark";
  return pref;
}
function applyTheme(){
  const mode = resolveTheme();
  document.documentElement.setAttribute("data-theme", mode);
  const mc = document.querySelector('meta[name="theme-color"]');
  if(mc) mc.content = mode==="light" ? "#f6f3ee" : "#0f0d0b";
}
function openThemePicker(){
  const cur = state.settings.theme;
  const opts = [["system","System","Follows your phone"],["dark","Dark","Always dark"],["light","Light","Always light"]];
  openModal("Theme", opts.map(([k,label,desc])=>`<button class="mrow" onclick="setTheme(${ja(k)})" aria-pressed="${cur===k}">${cur===k?I.check:I.moon}${label}<span class="md">${desc}</span></button>`).join(""), "openSettings()");
}
function setTheme(k){
  state.settings.theme = k;
  save(); applyTheme(); openSettings();
}
if(mqLight && mqLight.addEventListener) mqLight.addEventListener("change", () => {
  if(state && state.settings.theme==="system") applyTheme();
});

/* ---------- app self-update check ---------- */
let updateAvailable = null;
async function checkAppUpdate(){
  if(typeof location==="undefined" || !/^https?:$/.test(location.protocol)) return;
  try{
    const page = location.href.split(/[?#]/)[0];
    const t = await (await fetch(page, {cache:"no-store"})).text();
    const m = t.match(/APP_VERSION = "([\d.]+)"/);
    // integrity: never offer a truncated deploy — the page AND every file it loads must be whole
    if(!m || m[1] === APP_VERSION || updateAvailable || !t.trim().endsWith("<!--PAGINIA-EOF-->")) return;
    const base = page.replace(/[^/]*$/, "");
    for(const f of ASSETS){
      const r = await fetch(base + f + "?v=" + m[1], {cache:"no-store"});
      if(!r.ok || !/PAGINIA-EOF\s*(\*\/)?\s*$/.test(await r.text())) return;
    }
    updateAvailable = m[1]; render();
  }catch(e){}
}
function reloadApp(){ location.replace(location.pathname + "?u=" + Date.now()); }

/* ---------- version ---------- */
function versionCheck(){
  if(state.appVersion !== APP_VERSION){
    const firstRun = !state.appVersion && !bookCount(state);
    state.appVersion = APP_VERSION;
    if(!firstRun) state.showWhatsNew = APP_VERSION;
    save();
  }
}
function dismissWhatsNew(){ state.showWhatsNew = null; save(); render(); }

/* ---------- state ---------- */
function load(){
  const raw = localStorage.getItem(LS_KEY);
  let s = null;
  if(raw){
    try{ s = normalizeState(JSON.parse(raw)); }catch(e){ s = null; }
    if(!s){
      // Unreadable library. Before, the next save() silently wrote an empty one
      // over it. Now the raw text is kept aside, so nothing is lost for good.
      try{ localStorage.setItem(LS_KEY+".unreadable-"+Date.now(), raw); }catch(e){}
      loadWarning = "Your saved library couldn't be read. A copy of it was kept on this device. Import your latest backup from Settings.";
    }
  }
  state = s || normalizeState({books:{}, createdAt:Date.now()});
}
/* One slot, on this device only: the library as it was before the last
   import, cloud replace or restore. Settings can bring it back. */
function stashSafety(reason){
  try{ localStorage.setItem(SAFETY_KEY, JSON.stringify({ts:Date.now(), reason, n:bookCount(state), state:withoutToken(state)})); }catch(e){}
}
function readSafety(){
  try{ const j = JSON.parse(localStorage.getItem(SAFETY_KEY)||"null"); return (j && j.state && j.state.books) ? j : null; }catch(e){ return null; }
}
/* Every whole-library swap goes through here: keeps this device's sync token,
   normalises, and refreshes whatever is on screen. */
function replaceState(next, reason){
  if(reason) stashSafety(reason);
  const gist = state && state.gist;
  next = normalizeState(next);
  if(gist) next.gist = gist; else delete next.gist;
  state = next;
  applyTheme();
  refreshAfterChange();
}
function refreshAfterChange(){
  if(currentSheetKey){ if(state.books[currentSheetKey]) renderSheet(currentSheetKey); else closeSheet(); }
  render();
}
function restoreSafety(){
  const s = readSafety();
  if(!s) return;
  if(!confirm(`Bring back the copy from ${agoStr(s.ts)} (${s.reason}, ${plural(s.n,"book")})?\n\nYour current library (${plural(bookCount(state),"book")}) becomes the new safety copy.`)) return;
  replaceState(s.state, "before restoring the safety copy");
  save(); closeModal();
  toast(`Restored · ${plural(bookCount(state),"book")}`);
}

/* ---------- cloud sync (private GitHub gist) ---------- */
let gistPushTimer = null, applyingRemote = false;
async function gistApi(method, path, body){
  const r = await fetch("https://api.github.com"+path, {
    method,
    headers: { "Authorization":"Bearer "+state.gist.token, "Accept":"application/vnd.github+json" },
    body: body ? JSON.stringify(body) : undefined
  });
  if(r.status===401 || r.status===403) throw new Error("auth");
  if(!r.ok) throw new Error("http"+r.status);
  return r.status===204 ? null : r.json();
}
function scheduleGistPush(){
  if(!state || !state.gist || !state.gist.token || applyingRemote) return;
  clearTimeout(gistPushTimer);
  gistPushTimer = setTimeout(gistPush, 3000);
}
async function gistPush(){
  if(!state.gist || !state.gist.token || !state.gist.id) return;
  try{
    await gistApi("PATCH", "/gists/"+state.gist.id, { files: { [GIST_FILE]: { content: JSON.stringify(withoutToken(state)) } } });
    state.gist.lastPush = Date.now();
    persistQuiet();   // lastPush only — no new updatedAt, no new push
    feedPush();
  }catch(e){
    if(e.message==="auth") toast("Cloud sync stopped: the token was rejected. Reconnect in Settings.", 5000);
  }
}
async function gistFileContent(g){
  // The gist API truncates file content over ~1MB in JSON responses;
  // large libraries must be fetched via raw_url instead.
  const f = g && g.files && g.files[GIST_FILE];
  if(!f) return null;
  if(f.content && !f.truncated) return f.content;
  if(f.raw_url){
    // no Authorization header here: raw gist URLs are unguessable AND the header breaks CORS preflight in browsers
    const r = await fetch(f.raw_url);
    if(r.ok) return r.text();
  }
  return f.content || null;
}
async function gistPull(){
  if(!state.gist || !state.gist.token || !state.gist.id) return;
  try{
    const content = await gistFileContent(await gistApi("GET", "/gists/"+state.gist.id));
    if(!content) return;
    let remote = null;
    try{ remote = normalizeState(JSON.parse(content)); }
    catch(e){ toast("Cloud sync: the cloud copy couldn't be read. Nothing was changed here.", 5000); return; }
    if(!remote) return;
    const rn = bookCount(remote), ln = bookCount(state);
    // an empty side never wins over one with books, whatever the clocks say
    if(!rn && ln){ scheduleGistPush(); return; }
    if((remote.updatedAt||0) > (state.updatedAt||0) || (rn && !ln)){
      applyingRemote = true;
      replaceState(remote, "before a cloud sync replaced it");
      persistQuiet();
      applyingRemote = false;
      toast("Synced from the cloud", 2200);
    } else if((state.updatedAt||0) > (remote.updatedAt||0)){
      scheduleGistPush();
    }
  }catch(e){
    applyingRemote = false;
    if(e.message==="auth") toast("Cloud sync stopped: the token was rejected. Reconnect in Settings.", 5000);
  }
}
function openSyncSetup(){
  openModal("Cloud sync (via GitHub)", `
    <div class="note">Saves your library to a <b>private gist</b> in your own GitHub account and keeps your devices in sync. One-time setup:
    <ol><li>Create a free account at <b>github.com</b> (if you don't have one).</li>
    <li>Open <b>github.com/settings/personal-access-tokens</b> → Generate new token.</li>
    <li>Any name, expiration <b>No expiration</b>. Under <b>Account permissions → Gists</b> choose <b>Read and write</b>. Generate and copy.</li>
    <li>Paste the token below. On your other devices, repeat only this step.</li></ol></div>
    <label class="mlabel" for="gtoken">Token</label>
    <input id="gtoken" class="minput" placeholder="github_pat_… or ghp_…" autocomplete="off" autocapitalize="none" spellcheck="false" autofocus onkeydown="if(event.key==='Enter')connectGist()">
    <div class="merr" id="gerr" hidden></div>
    <button class="abtn primary block" onclick="connectGist()">Connect</button>`, "openSettings()");
}
async function connectGist(){
  const token = $("#gtoken").value.trim();
  if(!token){ showErr("gerr", "Paste your token first."); return; }
  state.gist = {token, id:null};
  toast("Connecting…", 8000);
  try{
    const list = await gistApi("GET","/gists?per_page=100");
    const mine = (list||[]).find(g => g.files && g.files[GIST_FILE]);
    if(mine){
      state.gist.id = mine.id;
      const content = await gistFileContent(await gistApi("GET","/gists/"+mine.id));
      let remote = null;
      if(content){
        try{ remote = normalizeState(JSON.parse(content)); }
        catch(e){ // cloud data exists but is unreadable — do NOT connect (a later push would overwrite it)
          state.gist = null; save();
          toast("Your cloud data couldn't be read, so sync was not connected. Try again later.", 5000);
          return;
        }
      }
      if(remote){
        const rn = bookCount(remote), ln = bookCount(state);
        if(!ln || confirm(`Found cloud data (${plural(rn,"book")}). Load it on this device?\n\nOK = use the cloud data here\nCancel = replace the cloud with this device (${plural(ln,"book")})`)){
          applyingRemote = true;
          replaceState(remote, "before loading the cloud copy");
          applyingRemote = false;
        }
      }
    } else {
      const g = await gistApi("POST","/gists",{ description:"Paginia sync data", public:false, files:{ [GIST_FILE]:{ content: JSON.stringify(withoutToken(state)) } } });
      state.gist.id = g.id;
    }
    save();
    closeModal(); render();
    toast("Cloud sync connected", 3000);
  }catch(e){
    applyingRemote = false;
    state.gist = null; save();
    toast(e.message==="auth" ? "Token rejected. Check it has Gists: Read and write." : "Couldn't reach GitHub. Check your connection and try again.", 5000);
  }
}
function disconnectGist(){
  if(!confirm("Turn off cloud sync on this device?\n\nYour library stays here, and the gist stays in your GitHub account.")) return;
  state.gist = null; save(); openSettings();
}

/* ---------- actions ---------- */
function afterEdit(key){ if(currentSheetKey === key) renderSheet(key); render(); }
function startReading(key){
  const b = state.books[key];
  if(!b) return;
  const prev = {status:b.status, cur:b.cur};
  b.status = "reading";
  if(!b.cur) b.cur = {page:0, start:todayStr(), updatedAt:Date.now()};
  save(); afterEdit(key);
  toast(`Started “${b.title}”`, 5000, {label:"Undo", fn:()=>{ b.status = prev.status; b.cur = prev.cur; save(); afterEdit(key); }});
}
function openProgress(key){
  const b = state.books[key];
  if(!b) return;
  openModal("Update progress", `
    <label class="mlabel" for="ppage">Current page</label>
    <input id="ppage" class="minput" type="number" inputmode="numeric" min="0" value="${b.cur ? b.cur.page : 0}" oninput="updPct()" onkeydown="if(event.key==='Enter')saveProgress(${ja(key)})" autofocus>
    <label class="mlabel" for="ptotal">Total pages <span class="opt">· this edition</span></label>
    <input id="ptotal" class="minput" type="number" inputmode="numeric" min="1" value="${b.pages || ""}" placeholder="e.g. 320" oninput="updPct()" onkeydown="if(event.key==='Enter')saveProgress(${ja(key)})">
    <div class="pctline" id="ppct" aria-live="polite"></div>
    <button class="abtn primary block" onclick="saveProgress(${ja(key)})">Save</button>`);
  updPct();
}
function updPct(){
  const el = $("#ppct");
  if(!el) return;
  const p = parseInt($("#ppage").value, 10), t = parseInt($("#ptotal").value, 10);
  if(!isNaN(p) && !isNaN(t) && t > 0){
    const v = Math.max(0, Math.min(100, Math.round(p/t*100)));
    el.innerHTML = `<b>${v}%</b> · <span class="pgnum">${Math.max(0, t-p)} pages left</span>`;
  } else el.textContent = "";
}
function saveProgress(key){
  const b = state.books[key];
  if(!b) return;
  const p = parseInt($("#ppage").value, 10), t = parseInt($("#ptotal").value, 10);
  if(!isNaN(t) && t > 0) b.pages = t;
  if(!isNaN(p) && p >= 0){
    if(!b.cur) b.cur = {page:0, start:todayStr(), updatedAt:Date.now()};
    b.cur.page = Math.min(p, b.pages || p);
    b.cur.updatedAt = Date.now();
    logProgress(b, b.cur.page, todayStr());
  }
  save(); closeModal(); afterEdit(key);
}
let finishRating = 0;
function openFinish(key){
  const b = state.books[key];
  if(!b) return;
  finishRating = b.rating || 0;
  openModal(`Finished “${esc(b.title)}”?`, `
    <label class="mlabel" for="fdate">Date finished</label>
    <input id="fdate" class="minput" type="date" value="${todayStr()}" max="${todayStr()}">
    <div class="mlabel">Your rating <span class="opt">· optional</span></div>
    <div class="stars" id="fstars" role="group" aria-label="Rating">${[1,2,3,4,5].map(n=>`<button onclick="setFinishStar(${n})" aria-label="${n} star${n>1?"s":""}">${I.star}</button>`).join("")}</div>
    <div class="merr" id="ferr" hidden></div>
    <button class="abtn primary block" style="margin-top:16px" onclick="finishBook(${ja(key)})">${I.check}Mark as read</button>`);
  paintFinishStars();
}
function setFinishStar(n){ finishRating = (finishRating===n) ? 0 : n; paintFinishStars(); }
function paintFinishStars(){
  document.querySelectorAll("#fstars button").forEach((b,i)=>{ b.classList.toggle("on", i < finishRating); b.setAttribute("aria-pressed", i < finishRating); });
}
function finishBook(key){
  const b = state.books[key];
  if(!b) return;
  const end = $("#fdate").value || null;
  const start = b.cur ? b.cur.start : null;
  const err = readError(start, end);
  if(err){ showErr("ferr", err + " You started on " + fmtDate(start) + "."); return; }
  b.reads = b.reads || [];
  b.reads.push({start, end});
  sortReads(b.reads);
  b.status = "read";
  b.cur = null;
  if(finishRating) b.rating = finishRating;
  save(); closeModal(); afterEdit(key);
  toast(`“${b.title}” finished`);
}
/* Removing a read is one tap and can be undone — the same on the History list and on the book page. */
function unmarkRead(key, idx){
  const b = state.books[key];
  if(!b || !b.reads || !b.reads[idx]) return;
  const removed = b.reads.splice(idx, 1)[0];
  const prevStatus = b.status;
  if(!b.reads.length && b.status === "read") b.status = "to_read";
  save(); afterEdit(key);
  toast("Read removed", 6000, {label:"Undo", fn:()=>{
    const bb = state.books[key]; if(!bb) return;
    bb.reads.splice(idx, 0, removed); bb.status = prevStatus; save(); afterEdit(key);
  }});
}
function setRating(key, n){
  const b = state.books[key];
  if(!b) return;
  b.rating = (b.rating===n) ? 0 : n;
  save(); afterEdit(key);
}
function setStatusUi(key, st){
  const b = state.books[key];
  if(!b || b.status === st) return;
  if(st === "read"){ openFinish(key); return; }
  if(st === "reading"){ startReading(key); return; }
  const prev = {status:b.status, cur:b.cur};
  b.status = st;   // to_read | dnf
  b.cur = null;
  save(); afterEdit(key);
  if(prev.cur && prev.cur.page) toast(`Moved to ${STATUSES[st].label} — your page ${prev.cur.page} was cleared`, 6000,
    {label:"Undo", fn:()=>{ b.status = prev.status; b.cur = prev.cur; save(); afterEdit(key); }});
}
function removeBook(key){
  const b = state.books[key];
  if(!b) return;
  if(!confirm(`Remove “${b.title}” from your library?`)) return;
  delete state.books[key];
  save(); closeSheet();
  toast(`“${b.title}” removed`, 6000, {label:"Undo", fn:()=>{ state.books[key] = b; save(); render(); }});
}

/* ---------- render ---------- */
function render(){
  document.querySelectorAll("nav .tab").forEach(b => { const on = b.dataset.tab===tab; b.classList.toggle("act", on); if(on) b.setAttribute("aria-current","page"); else b.removeAttribute("aria-current"); });
  const m = $("#main");
  if(tab==="reading") m.innerHTML = viewReading();
  else if(tab==="library") m.innerHTML = viewLibrary();
  else if(tab==="stats") m.innerHTML = viewStats();
  else if(tab==="search") m.innerHTML = viewSearch();
  document.querySelectorAll("#main .chips").forEach(row => {
    const act = row.querySelector && row.querySelector(".chip.act");
    if(act && row.scrollTo) row.scrollTo({left: act.offsetLeft - (row.clientWidth - act.offsetWidth)/2, behavior:"smooth"});
  });
}
function goTab(t, lib){
  tab = t;
  if(lib) libFilter = lib;
  if(typeof window !== "undefined" && window.scrollTo) window.scrollTo(0,0);
  render();
}
function banners(){
  let h = "";
  if(loadWarning) h += `<div class="note banner" role="alert">${I.restore}<span class="bt">${esc(loadWarning)}</span><button class="abtn sm" onclick="loadWarning='';openSettings()">Settings</button></div>`;
  if(updateAvailable) h += `<div class="note banner up">${I.arrowup}<span class="bt"><b>Version ${esc(updateAvailable)}</b> is ready.</span><button class="abtn primary sm" onclick="reloadApp()">Update now</button></div>`;
  if(state.showWhatsNew) h += `<div class="note banner">${I.spark}<span class="bt"><b>New in ${esc(state.showWhatsNew)}:</b> ${esc(WHATS_NEW)}</span><button class="abtn sm" onclick="dismissWhatsNew()">OK</button></div>`;
  return h;
}

/* ---------- Reading tab ---------- */
function viewReading(){
  let h = banners();
  const reading = allBooks().filter(b=>b.status==="reading")
    .sort((a,b)=>((b.cur&&b.cur.updatedAt)||0)-((a.cur&&a.cur.updatedAt)||0));
  if(reading.length){
    h += `<h2 class="sec">Currently reading <span class="n">${reading.length}</span></h2>`;
    h += `<div class="cards2">${reading.map(readingCard).join("")}</div>`;
  }
  const toRead = allBooks().filter(b=>b.status==="to_read");
  const next = toRead.slice().sort((a,b)=>(b.dateAdded||"").localeCompare(a.dateAdded||"")).slice(0,5);
  if(next.length){
    h += `<h2 class="sec">Up next <span class="n">${toRead.length}</span></h2>`;
    h += `<div class="cards2">` + next.map(b=>`
      <div class="card" ${pressable(`openBook(${ja(b.key)})`)} aria-label="${esc(b.title)}">
        ${coverOf(b,"poster xs")}
        <div class="info">
          <div class="title">${esc(b.title)}</div>
          <div class="sub">${esc(b.author||"")}</div>
          <div class="meta">${[b.year, b.pages?`<span class="pgnum">${b.pages} p.</span>`:""].filter(Boolean).join(" · ")} ${starsMini(b)}</div>
        </div>
        <button class="abtn primary sm" onclick="event.stopPropagation();startReading(${ja(b.key)})">Start</button>
      </div>`).join("") + `</div>`;
    if(toRead.length > next.length) h += `<button class="abtn block" onclick="goTab('library','to_read')">See all ${toRead.length} to read</button>`;
  }
  if(!reading.length && !next.length){
    h += empty(I.books, "<b>Nothing on the go.</b><br>Find your next book, or bring your Goodreads library in.",
      `<div class="btnrow" style="justify-content:center;gap:8px"><button class="abtn primary" onclick="goTab('search')">${I.search}Search books</button><button class="abtn" onclick="openSettings()">Import</button></div>`);
  }
  return h;
}
function readingCard(b){
  const p = pct(b);
  const page = b.cur ? b.cur.page : 0;
  const left = b.pages ? Math.max(0, b.pages - page) : null;
  return `
  <div class="card" ${pressable(`openBook(${ja(b.key)})`)} aria-label="${esc(b.title)}">
    ${coverOf(b,"poster xs")}
    <div class="info">
      <div class="title">${esc(b.title)}</div>
      <div class="sub">${esc(b.author||"")}</div>
      <div class="progress big" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p||0}"><i style="width:${p||0}%" ${p===100?'class="full"':''}></i></div>
      <div class="meta"><span class="pgnum">p. ${page}</span>${b.pages?` of <span class="pgnum">${b.pages}</span>`:""}${p!=null?` · ${p}%`:""}${left!=null?` · ${left} left`:""}</div>
      <button class="abtn sm" style="margin-top:10px" onclick="event.stopPropagation();openProgress(${ja(b.key)})">${I.edit}Update page</button>
    </div>
    <div class="side">
      <button class="check-btn" aria-label="Finished “${esc(b.title)}”" onclick="event.stopPropagation();openFinish(${ja(b.key)})">${I.check}</button>
      <div class="left-num">Done</div>
    </div>
  </div>`;
}

/* ---------- Library tab ---------- */
let libFilter = "all", libTag = null, libQ = "";
const lf = {year:null, sort:"title", rating:null, size:null};   // filter panel — session only, never synced
function clearFilters(){ lf.year = null; lf.rating = null; lf.size = null; lf.sort = "title"; closeModal(); render(); }
function setFilter(k, v){
  if(k==="sort") lf.sort = v;
  else lf[k] = (lf[k]===v ? null : v);
  openFilters();                                  // keep the panel open so several can be set
  render();
}
function openFilters(){
  const books = allBooks();
  const years = readYears(books);
  const row = (label, on, onclick) => `<button class="chip ${on?"act":""}" aria-pressed="${on}" onclick="${onclick}">${label}</button>`;
  const sec = (label, chips) => `<div class="fsec"><div class="mlabel">${label}</div><div class="chips">${chips}</div></div>`;
  openModal("Filters", `
    ${years.length ? sec("Read in year", years.map(y=>row(`${y} <span class="n">${books.filter(b=>readInYear(b,y)).length}</span>`, lf.year===y, `setFilter('year',${ja(y)})`)).join("")) : ""}
    ${sec("Sort by", Object.entries(SORTS).map(([k,l])=>row(l, lf.sort===k, `setFilter('sort',${ja(k)})`)).join(""))}
    ${sec("My rating", [["5","★5"],["4","★4+"],["3","★3+"],["0","Unrated"]].map(([k,l])=>row(l, lf.rating===k, `setFilter('rating',${ja(k)})`)).join(""))}
    ${sec("Length", Object.entries(SIZES).map(([k,[l]])=>row(l, lf.size===k, `setFilter('size',${ja(k)})`)).join(""))}
    <div class="actions" style="margin-top:8px;margin-bottom:0">
      <button class="abtn" onclick="clearFilters()">Clear all</button>
      <button class="abtn primary" onclick="closeModal()">Show ${plural(libraryList().length,"book")}</button>
    </div>`);
}
function libraryList(){
  let list = allBooks();
  if(libFilter!=="all" && STATUSES[libFilter]) list = list.filter(b=>b.status===libFilter);
  if(libTag) list = list.filter(b=>(b.tags||[]).includes(libTag));
  if(libQ.trim()) list = list.filter(b=>bookMatches(b, libQ));
  return applyFilters(list, lf);
}
function setLib(k){ libFilter = k; render(); }
function setLibTag(t){ libTag = (libTag===t ? null : t); render(); }
function viewLibrary(){
  const nf = activeFilterCount(lf);
  let h = `<div class="searchbar" role="search">
    <div class="inputwrap">${I.search}
      <input id="libq" type="search" aria-label="Filter your library" placeholder="Filter your library…" value="${esc(libQ)}" oninput="libQ=this.value;renderKeepFocus('libq')" autocomplete="off">
      ${libQ?`<button class="clearbtn" onclick="libQ='';render()" aria-label="Clear filter">${I.x}</button>`:""}
    </div>
    <button class="icon-btn fbtn ${nf?"on":""}" onclick="openFilters()" aria-label="Filters${nf?` (${nf} on)`:""}">${I.filter}${nf?`<span class="fbadge">${nf}</span>`:""}</button>
  </div>`;
  const books = allBooks();
  const cnt = k => books.filter(b=>b.status===k).length;
  const filters = [["all","All",books.length],["reading","Reading",cnt("reading")],["read","Read",cnt("read")],["to_read","To read",cnt("to_read")],["dnf","Unfinished",cnt("dnf")]];
  const showFriends = (state.feed&&state.feed.on)||(state.friends&&state.friends.length);
  h += `<div class="chips" role="tablist">${filters.map(([k,l,n])=>
      `<button class="chip ${libFilter===k?"act":""}" aria-pressed="${libFilter===k}" onclick="setLib(${ja(k)})">${l} <span class="n">${n}</span></button>`).join("")}
    <button class="chip gold ${libFilter==="history"?"act":""}" aria-pressed="${libFilter==="history"}" onclick="setLib('history')">${I.calendar}History</button>${showFriends?`<button class="chip gold ${libFilter==="friends"?"act":""}" aria-pressed="${libFilter==="friends"}" onclick="setLib('friends')">${I.users}Friends</button>`:""}</div>`;
  if(libFilter === "history") return h + viewHistory(libQ);
  if(libFilter === "friends") return h + viewFriends();
  // tag chips by count
  const tagCount = {};
  for(const b of books) for(const t of (b.tags||[])) tagCount[t] = (tagCount[t]||0)+1;
  if(libTag && !tagCount[libTag]) libTag = null;          // the tag no longer exists — don't filter by a ghost
  const tags = Object.entries(tagCount).sort((a,b)=>b[1]-a[1]);
  if(tags.length) h += `<div class="chips" style="padding-top:0">${tags.map(([t,n])=>
    `<button class="chip ${libTag===t?"act":""}" aria-pressed="${libTag===t}" onclick="setLibTag(${ja(t)})">${esc(t)} <span class="n">${n}</span></button>`).join("")}</div>`;
  const list = libraryList();
  if(nf) h += `<div class="fsum">${[
      lf.year?`Read in <b>${esc(lf.year)}</b>`:"",
      lf.rating?(lf.rating==="0"?"Unrated":`★${esc(lf.rating)}${lf.rating==="5"?"":"+"}`):"",
      lf.size&&SIZES[lf.size]?SIZES[lf.size][0]:"",
      lf.sort!=="title"?SORTS[lf.sort]:"",
    ].filter(Boolean).join(" · ")} · <b>${list.length}</b> book${list.length===1?"":"s"}
    <button onclick="clearFilters()">${I.x}Clear</button></div>`;
  if(!books.length) return h + empty(I.books, "<b>Your library is empty.</b><br>Add books from Search, or import your Goodreads export.",
    `<div class="btnrow" style="justify-content:center;gap:8px"><button class="abtn primary" onclick="goTab('search')">${I.search}Search books</button><button class="abtn" onclick="openSettings()">Import</button></div>`);
  if(!list.length) return h + empty(I.search, `No books match${libQ.trim()?` “${esc(libQ)}”`:" these filters"}.`,
    `<button class="abtn" onclick="libQ='';libTag=null;libFilter='all';clearFilters()">Show all books</button>`);
  if(!nf) h += `<div class="count">${plural(list.length,"book")}</div>`;
  h += `<div class="grid">${list.map(gcell).join("")}</div>`;
  return h;
}
function gcell(b){
  const p = b.status==="reading" ? pct(b) : null;
  return `<div class="gcell" ${pressable(`openBook(${ja(b.key)})`)} aria-label="${esc(b.title)}${b.author?", "+esc(b.author):""}">
    <div class="gcov">${coverOf(b,"gimg")}
      ${b.rating?`<span class="rt" aria-label="${b.rating} stars">★${b.rating}</span>`:""}
      ${p!=null?`<div class="gbar"><i style="width:${p}%"></i></div>`:""}
    </div>
    <div class="gt">${esc(b.title)}</div>
    <div class="ga">${esc(b.author||"")}</div>
  </div>`;
}
function viewHistory(q){
  let rows = [];
  let undated = 0;
  for(const b of allBooks()){
    for(let i=0;i<(b.reads||[]).length;i++){
      const r = b.reads[i];
      if(!r.end){ undated++; continue; }
      rows.push({b, i, end:r.end});
    }
  }
  if(q && q.trim()) rows = rows.filter(r=>bookMatches(r.b, q));
  rows.sort((a,b)=>b.end.localeCompare(a.end));
  if(!rows.length) return empty(I.calendar, "No dated reads yet.<br>Finish a book and its date shows up here.");
  let h = rows.map(r=>`
    <div class="hrow" ${pressable(`openBook(${ja(r.b.key)})`)}>
      ${coverHtml(r.b.cover, r.b.title, "", "hposter xs")}
      <div class="hinfo">
        <div class="ht">${esc(r.b.title)} ${starsMini(r.b)}</div>
        <div class="hs">${esc(r.b.author||"")}</div>
      </div>
      <div class="hd">${fmtDate(r.end)}</div>
      <button class="unmark" aria-label="Remove this read of “${esc(r.b.title)}”" onclick="event.stopPropagation();unmarkRead(${ja(r.b.key)},${r.i})">${I.x}</button>
    </div>`).join("");
  if(undated) h += `<div class="smallmeta center">+ ${plural(undated,"finished read")} without a date</div>`;
  return h;
}

/* ---------- Stats tab ---------- */
function viewStats(){
  const books = allBooks();
  if(!books.length) return empty(I.chart, "Stats appear once you add books.",
    `<button class="abtn primary" onclick="goTab('search')">${I.search}Search books</button>`);
  const s = computeStats(books);
  const year = new Date().getFullYear();
  let h = `<div class="statgrid">
    <div class="stat-card"><div class="v">${s.booksRead.toLocaleString()}</div><div class="l">Books read</div>${s.reads!==s.booksRead?`<div class="d">${plural(s.reads,"read")} incl. rereads</div>`:""}</div>
    <div class="stat-card"><div class="v">${s.pagesRead.toLocaleString()}</div><div class="l">Pages read</div></div>
    <div class="stat-card"><div class="v">${s.thisYear}</div><div class="l">Read in ${year}</div></div>
    <div class="stat-card"><div class="v">${s.avg==null?"—":s.avg.toFixed(1)}<small>/5</small></div><div class="l">Avg rating</div><div class="d">${s.rated} rated</div></div>
  </div>`;
  const barSec = (title, pairs, opt) => {
    opt = opt || {};
    if(!pairs.length) return "";
    const max = Math.max(...pairs.map(p=>p[1])) || 1;
    return `<section><h2 class="sec">${title}</h2><div class="panel">` + pairs.map(([l,v,act])=>`
      <div class="bar-row"${act?` ${pressable(act)}`:""}><span class="bl${opt.stars?" stars":""}" title="${esc(l)}">${esc(String(l))}</span>
        <span class="bt"><i style="width:${Math.round(v/max*100)}%"></i></span>
        <span class="bv">${opt.fmt?opt.fmt(v):v.toLocaleString()}</span></div>`).join("") + `</div></section>`;
  };
  h += `<div class="stgrid">`;
  h += barSec("Books per year", s.years.map(y=>[y, s.byYear[y], `lf.year=${ja(y)};goTab('library','all')`]));
  h += barSec("Pages per year", s.years.map(y=>[y, s.pgYear[y]]));
  if(s.dist.some(d=>d[1])) h += barSec("Your ratings", s.dist.map(([n,c])=>["★".repeat(n), c, `lf.rating=${ja(String(n))};goTab('library','all')`]), {stars:true});
  h += barSec("Top authors", s.authors.map(([a,n])=>[a, n, `openAuthor(${ja(a)})`]));
  h += barSec("Formats & tags (read)", s.tags.map(([t,n])=>[t, n, `libTag=${ja(t)};goTab('library','read')`]));
  h += barSec("Longest books read", s.longest.map(([t,p,k])=>[t, p, `openBook(${ja(k)})`]), {fmt:v=>v.toLocaleString()+" p."});
  h += `</div>`;
  if(s.undated) h += `<div class="smallmeta center">${plural(s.undated,"finished read")} without a date ${s.undated>1?"aren't":"isn't"} in the per-year bars.</div>`;
  return h;
}

/* ---------- Search tab (Open Library + Google Books) ---------- */
let searching = false;
function viewSearch(){
  let h = `<div class="searchbar" role="search">
    <div class="inputwrap">${I.search}
      <input id="q" type="search" aria-label="Search any book" placeholder="Title, author or ISBN…" value="${esc(lastSearchQ)}" oninput="qLive()" onkeydown="if(event.key==='Enter'){this.blur();doSearch()}" autocomplete="off" enterkeyhint="search">
      ${lastSearchQ?`<button class="clearbtn" onclick="lastSearchQ='';searchResults=[];offlineQ=null;searchErr=false;render()" aria-label="Clear search">${I.x}</button>`:""}
    </div>
  </div>`;
  h += `<div id="sres" aria-live="polite">${searchResultsHtml()}</div>`;
  h += `<button class="abtn block" style="margin-top:16px" onclick="openManualAdd()">${I.plus}Can't find it? Add it by hand</button>`;
  return h;
}
function libMatches(q){
  // offline search: books already in the library, accent-insensitive, title or author
  const k = searchKey(q);
  if(!k) return [];
  return allBooks()
    .filter(b => searchKey(b.title).indexOf(k) !== -1 || searchKey(b.author).indexOf(k) !== -1)
    .sort((a,b)=>a.title.localeCompare(b.title)).slice(0,10);
}
const inLibBadge = `<span class="inlib">${I.check}In library</span>`;
function searchResultsHtml(){
  let h = "";
  if(searching) h += `<div class="empty">Searching…</div>`;
  else if(searchResults.length){
    h += searchResults.map((d,i)=>{
      const inLib = findInLibrary(state.books, d);
      return `<div class="card" ${pressable(`openSearchPreview(${i})`)} aria-label="${esc(d.title)}">
        ${coverHtml(d.cover, d.title, d.author, "poster xs")}
        <div class="info">
          <div class="title">${esc(d.title)}</div>
          <div class="sub">${esc(d.author||"")}</div>
          <div class="meta">${[d.year?esc(d.year):"", d.pages?`<span class="pgnum">${esc(d.pages)} p.</span>`:""].filter(Boolean).join(" · ")}</div>
        </div>
        ${inLib ? inLibBadge
          : `<button class="abtn primary sm" onclick="event.stopPropagation();openAddModal(${i})" aria-label="Add “${esc(d.title)}”">${I.plus}Add</button>`}
      </div>`;
    }).join("");
  } else if(offlineQ || searchErr){
    const hits = libMatches(offlineQ || lastSearchQ);
    h += offlineQ
      ? empty(I.offline, `<b>You're offline.</b> Search needs a connection.${hits.length?"<br>Meanwhile, from your library:":""}`)
      : empty(I.search, `<b>The book sites didn't answer.</b><br>Open Library is sometimes slow or down for a few minutes.<br><span class="smallmeta">${esc(searchErr)}</span>${hits.length?"<br>Meanwhile, from your library:":""}`)
        + `<button class="abtn block" style="margin:0 0 12px" onclick="doSearch()">Try again</button>`
        + (gbKey() ? "" : `<button class="abtn block primary" style="margin:0 0 12px" onclick="openGbKey()">Add your own Google Books key</button>`);
    h += hits.map(b=>`
      <div class="card" ${pressable(`openBook(${ja(b.key)})`)}>
        ${coverOf(b, "poster xs")}
        <div class="info">
          <div class="title">${esc(b.title)}</div>
          <div class="sub">${esc(b.author||"")}</div>
          <div class="meta">${b.year||""}</div>
        </div>
        ${inLibBadge}
      </div>`).join("");
  } else if(lastSearchQ) h += empty(I.search, `Nothing found for “${esc(lastSearchQ)}”.<br>Try fewer words, or add it by hand below.`);
  else h += empty(I.book, "Search millions of books<br>on Open Library and Google Books.");
  return h;
}
let sugTimer = null, searchToken = 0, offlineQ = null;
function qLive(){
  // live suggestions: debounced so we only search once you pause typing
  clearTimeout(sugTimer);
  const q = $("#q") ? $("#q").value.trim() : "";
  if(q.length < 3) return;
  sugTimer = setTimeout(()=>{ const el = $("#q"); if(el && el.value.trim()===q) doSearch(true); }, 450);
}
/* Every book-data read goes through here: a time limit, and a non-200 answer is an error.
   🔴 Why (v1.12.0): fetch has no limit of its own. When Open Library was slow, "Searching…"
   stayed on screen for good, and Google Books' "quota exceeded" page was read as "no results". */
async function getJson(url, ms){
  const ac = typeof AbortController !== "undefined" ? new AbortController() : null;
  const t = ac ? setTimeout(()=>ac.abort(), ms || 9000) : 0;
  try{
    const r = await fetch(url, ac ? {signal: ac.signal} : undefined);
    if(!r.ok){ const e = new Error("HTTP "+r.status); e.status = r.status; throw e; }
    return await r.json();
  } finally { clearTimeout(t); }
}
/* Google Books without a key shares one daily quota with every other keyless app, and it runs
   out most days (429). After a 429 we stop asking for a few hours: each try only cost time. */
let gbOffUntil = 0;
const GB_PAUSE = 6*3600*1000;
/* Your own Google Books key (v1.13.0): 1000 searches a day that nobody else uses up.
   🔴 Why: on the iPhone, Safari stopped the app's requests to Open Library ("Load failed")
   while Google Books' shared quota was full, so search had no site left.
   The key lives in its own storage entry, outside the library state, so it never goes into
   a backup, the cloud gist, the safety copy or a friend's feed. Only this device has it. */
const GB_KEY_LS = "paginia.gbkey";
function gbKey(){ try{ return (localStorage.getItem(GB_KEY_LS) || "").trim(); }catch(e){ return ""; } }
function gbUrl(params){ const k = gbKey(); return "https://www.googleapis.com/books/v1/volumes?"+params+(k ? "&key="+encodeURIComponent(k) : ""); }
let searchErr = false;                               // why no source answered (and we're online), or false
/* Plain words for why a site failed, shown small under the error so a phone screenshot says the cause. */
function whyFailed(e){
  if(!e) return "no answer";
  if(e.name === "AbortError") return "too slow (timed out)";
  if(e.status === 429) return "busy, too many requests (429)";
  if(e.status) return "refused (HTTP "+e.status+")";
  if(/quota/i.test(e.message||"")) return "paused, daily quota used up";
  return "couldn't connect ("+String(e.message||e).slice(0,60)+")";
}
function paintSearch(live){
  if(live){
    // update only the results list — never re-render the input while the user is typing
    const box = document.getElementById("sres");
    if(box) box.innerHTML = searchResultsHtml(); else render();
  } else render();
}
async function doSearch(live){
  const el = $("#q");
  const q = el ? el.value.trim() : "";
  if(!q) return;
  lastSearchQ = q;
  const token = ++searchToken;
  const mine = () => token === searchToken;          // false once a newer search started
  if(!live){ searching = true; searchErr = false; render(); }
  // Both sources start together. Open Library comes first in the list (its books carry the key
  // that gives descriptions and matching), so we wait for it; Google Books joins when it lands.
  let gbR = null, gbDone = false, gbWhy = "", olWhy = "";
  const gbP = gbSearch(q).then(r => { gbR = r; }, e => { gbWhy = whyFailed(e); }).then(() => { gbDone = true; });
  let olR = null;
  try{ olR = await olSearch(q); }catch(e){ olR = null; olWhy = whyFailed(e); }
  if(!mine()) return;
  if(!olR || !olR.length) await gbP;                 // nothing from Open Library: Google Books is all we have
  if(!mine()) return;
  searching = false;
  if(!olR && !gbR){
    searchResults = [];
    offlineQ = (typeof navigator !== "undefined" && navigator.onLine === false) ? q : null;
    searchErr = offlineQ ? false : "Open Library: "+(olWhy||"no answer")+" · Google Books: "+(gbWhy||"no answer");
  } else { searchResults = mergeResults(olR||[], gbR||[], q); offlineQ = null; searchErr = false; }
  paintSearch(live);
  if(!gbDone) gbP.then(() => {
    if(mine() && gbR && gbR.length){ searchResults = mergeResults(olR||[], gbR, q); paintSearch(true); }
  });
}
/* Some catalogue titles carry invisible control or private-use characters that show as boxes
   ("□O □principezinho"). Drop them and squeeze the spaces. */
const cleanText = v => String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff\ue000-\uf8ff\ufff0-\uffff]/g, "").replace(/\s+/g, " ").trim();
async function olSearch(q){
  const url = OL+"/search.json?q="+encodeURIComponent(q)+"&limit=20&fields=key,title,author_name,first_publish_year,cover_i,number_of_pages_median";
  let j;
  try{ j = await getJson(url, 8000); }
  catch(e){ j = await getJson(url, 12000); }         // Open Library often fails once and answers the second time

  return (j.docs||[]).map(d=>({
    olk: (d.key||"").split("/").pop() || null,     // "OL45804W"
    title: cleanText(d.title) || "Untitled",
    author: String((d.author_name||[])[0] || ""),
    year: toInt(d.first_publish_year),
    pages: toInt(d.number_of_pages_median, 1),
    isbn: null,
    cover: toInt(d.cover_i, 1) ? cvId(toInt(d.cover_i, 1)) : null,
  }));
}
async function gbSearch(q){
  if(Date.now() < gbOffUntil) throw new Error("Google Books quota used up");
  let j;
  try{ j = await getJson(gbUrl("maxResults=40&printType=books&q="+encodeURIComponent(q)), 8000); }
  catch(e){ if(e.status === 429) gbOffUntil = Date.now() + GB_PAUSE; throw e; }
  return (j.items||[]).map(it=>{
    const v = it.volumeInfo||{};
    const il = v.imageLinks||{};
    const tn = il.thumbnail || il.smallThumbnail;
    const ids = v.industryIdentifiers||[];
    const isbn = (ids.find(x=>x.type==="ISBN_13")||ids.find(x=>x.type==="ISBN_10")||{}).identifier || null;
    return {
      olk: null,
      title: cleanText(v.title) || "Untitled",
      author: String((v.authors||[])[0] || ""),
      year: v.publishedDate ? toInt(String(v.publishedDate).slice(0,4)) : null,
      pages: toInt(v.pageCount, 1),
      isbn,
      // No Google cover? Try Open Library's by ISBN. "?default=false" makes a missing one fail
      // instead of a blank image, so the app's own placeholder shows.
      cover: tn ? httpUrl(tn.replace(/^http:/,"https:").replace("&edge=curl",""))
                : (/^\d{10}(\d{3})?$/.test(isbn||"") ? `https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg?default=false` : null),
    };
  });
}
function openAddModal(i){
  const d = searchResults[i];
  if(!d) return;
  openModal(`Add “${esc(d.title)}”`, `
    <button class="mrow" onclick="addFromSearch(${i},'to_read')">${I.book}To read<span class="md">Save it for later</span></button>
    <button class="mrow" onclick="addFromSearch(${i},'reading')">${I.play}Reading<span class="md">I'm reading it now</span></button>
    <button class="mrow" onclick="addFromSearch(${i},'read')">${I.check}Read<span class="md">I've finished it</span></button>`);
}
function addFromSearch(i, st, open){ addDoc(searchResults[i], st, open); }
function addFromPreview(st){ addDoc(previewDoc, st, true); }
function addDoc(d, st, open){
  if(!d) return;
  const have = findInLibrary(state.books, d);
  if(have){ closeModal(); previewDoc = null; openBook(have.key); toast("Already in your library"); return; }
  const key = d.olk ? "ol"+d.olk : "m"+Date.now();
  const b = normalizeBook({
    key, olKey:d.olk, title:d.title, author:d.author, cover:d.cover, isbn:d.isbn||null,
    year:d.year, pages:d.pages, status:st, rating:0, tags:[],
    dateAdded:todayStr(), reads:[], cur:null, log:[],
  }, key);
  if(st==="reading") b.cur = {page:0, start:todayStr(), updatedAt:Date.now()};
  state.books[key] = b;
  save(); closeModal(); render();
  if(open){ previewDoc = null; openBook(key); if(st==="read") openFinish(key); }
  else if(st==="read"){ openBook(key); openFinish(key); }
  else toast(`“${b.title}” added`, 4000, {label:"Open", fn:()=>openBook(key)});
}
let manualPhoto = null;
async function setManualPhoto(file){
  const ok = document.getElementById("mphotook");
  try{ manualPhoto = await photoToCover(file); if(ok) ok.textContent = "Photo ready. It will be the cover."; }
  catch(e){ manualPhoto = null; showErr("merr", "That photo couldn't be read. Try another one."); }
}
function openManualAdd(){
  manualPhoto = null;
  openModal("Add a book by hand", `
    <label class="mlabel" for="mtitle">Title</label>
    <input id="mtitle" class="minput" placeholder="Book title" autofocus>
    <label class="mlabel" for="mauthor">Author</label>
    <input id="mauthor" class="minput" placeholder="Author">
    <label class="mlabel" for="mpages">Pages <span class="opt">· optional</span></label>
    <input id="mpages" class="minput" type="number" inputmode="numeric" min="1" placeholder="e.g. 320">
    <label class="mlabel" for="misbn">ISBN <span class="opt">· optional, finds the cover</span></label>
    <input id="misbn" class="minput" inputmode="numeric" placeholder="e.g. 9789897400520">
    <label class="mlabel" for="mcover">Cover image link <span class="opt">· optional, e.g. from Wook or Goodreads</span></label>
    <input id="mcover" class="minput" type="url" inputmode="url" placeholder="https://…/cover.jpg" autocapitalize="none">
    <div style="margin-top:8px">${photoBtn("mphoto", "setManualPhoto(this.files[0]);this.value=''")}</div>
    <div class="smallmeta" id="mphotook" style="margin:6px 2px 0"></div>
    <div class="merr" id="merr" hidden></div>
    <button class="abtn primary block" onclick="addManual()">Add to library</button>`);
}
function addManual(){
  const title = $("#mtitle").value.trim();
  if(!title){ showErr("merr", "Give the book a title."); $("#mtitle").focus(); return; }
  const isbn = (($("#misbn")&&$("#misbn").value)||"").replace(/[^0-9Xx]/g,"") || null;
  const coverUrl = (($("#mcover")&&$("#mcover").value)||"").trim();
  if(coverUrl && !httpUrl(coverUrl)){ showErr("merr", "The cover link must start with http:// or https://."); return; }
  const key = "m"+Date.now();
  state.books[key] = normalizeBook({
    key, olKey:null, title, author:$("#mauthor").value.trim(), cover:httpUrl(coverUrl) || manualPhoto, isbn,
    year:null, pages:parseInt($("#mpages").value,10)||null, status:"to_read",
    rating:0, tags:[], dateAdded:todayStr(), reads:[], cur:null, log:[],
  }, key);
  save(); closeModal(); render();
  toast(`“${title}” added`, 4000, {label:"Open", fn:()=>openBook(key)});
  // try to fetch cover + metadata in the background (ISBN makes this precise);
  // applyMatch never overwrites an existing cover, so a pasted cover URL is safe
  matchOne(state.books[key]).then(m=>{ const b = state.books[key]; if(b && applyMatch(b, m)){ save(); afterEdit(key); } }).catch(()=>{});
}
function olAssist(key){
  // OL has no key-based write API (cookie sessions only — CORS-blocked for client-side apps),
  // so this is the next best thing: copy the book's data and open their add-book form.
  const b = state.books[key];
  if(!b) return;
  const txt = [b.title, b.author, b.isbn].filter(Boolean).join("\n");
  try{ if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt); }catch(e){}
  toast("Title, author and ISBN copied. Paste them into the form (needs a free Open Library account), then use “Match on Open Library” here.", 7000);
  window.open("https://openlibrary.org/books/add", "_blank", "noopener");
}
/* Turn a photo from the phone into a small cover (v1.13.1): at most 300×400 px, JPEG,
   squeezed until it fits PHOTO_MAX. Why: Portuguese books are often in no catalogue, or come
   without a cover. A photo of the book on the shelf is the one cover that always exists. */
function photoToCover(file){
  return new Promise((res, rej) => {
    if(!file) return rej(new Error("no file"));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try{
        const W = img.naturalWidth, H = img.naturalHeight;
        const k = Math.min(1, 300 / W, 400 / H);
        const c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(W * k)); c.height = Math.max(1, Math.round(H * k));
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        let q = 0.78, out = c.toDataURL("image/jpeg", q);
        while(out.length > PHOTO_MAX && q > 0.3){ q -= 0.1; out = c.toDataURL("image/jpeg", q); }
        URL.revokeObjectURL(url);
        photoUrl(out) ? res(out) : rej(new Error("photo too big"));
      }catch(e){ URL.revokeObjectURL(url); rej(e); }
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("not an image")); };
    img.src = url;
  });
}
/* Two buttons, one tap less (v1.13.2): capture="environment" opens the back camera straight
   away on a phone; the other input has no capture, so it opens the photo library. */
const photoBtn = (id, onchange) => `<div class="photobtns">
      <button type="button" class="abtn" onclick="document.getElementById('${id}cam').click()">${I.image}Take photo</button>
      <button type="button" class="abtn" onclick="document.getElementById('${id}').click()">${I.image}From library</button>
    </div>
    <input type="file" id="${id}cam" accept="image/*" capture="environment" class="hidden" onchange="${onchange}">
    <input type="file" id="${id}" accept="image/*" class="hidden" onchange="${onchange}">`;
async function setCoverPhoto(key, file){
  const b = state.books[key];
  if(!b || !file) return;
  let pic;
  try{ pic = await photoToCover(file); }
  catch(e){ showErr("cerr", "That photo couldn't be read. Try another one."); return; }
  const prev = b.cover;
  b.cover = pic;
  save(); closeModal(); afterEdit(key);
  toast("Cover set from your photo", 5000, {label:"Undo", fn:()=>{ b.cover = prev; save(); afterEdit(key); }});
}
function setCoverUrl(key){
  const b = state.books[key];
  if(!b) return;
  openModal("Cover image", `
    ${photoBtn("cphoto", `setCoverPhoto(${ja(key)}, this.files[0]);this.value=''`)}
    ${isPhoto(b.cover)?`<div class="smallmeta" style="margin:6px 2px 0">This book's cover is your photo.</div>`:""}
    <label class="mlabel" for="curl">Or an image link <span class="opt">· e.g. copy the image address from Wook or Goodreads</span></label>
    <input id="curl" class="minput" type="url" inputmode="url" autocapitalize="none" value="${esc(httpUrl(b.cover)||"")}" placeholder="https://…/cover.jpg" autofocus onkeydown="if(event.key==='Enter')saveCoverUrl(${ja(key)})">
    <div class="merr" id="cerr" hidden></div>
    <div class="actions" style="margin-bottom:0">
      ${b.cover?`<button class="abtn danger" onclick="saveCoverUrl(${ja(key)},true)">Remove cover</button>`:""}
      <button class="abtn primary" onclick="saveCoverUrl(${ja(key)})">Save</button>
    </div>`);
}
function saveCoverUrl(key, remove){
  const b = state.books[key];
  if(!b) return;
  const v = remove ? "" : $("#curl").value.trim();
  if(v && !httpUrl(v)){ showErr("cerr", "The link must start with http:// or https://."); return; }
  const prev = b.cover;
  b.cover = httpUrl(v);
  save(); closeModal(); afterEdit(key);
  toast(v ? "Cover set" : "Cover removed", 5000, {label:"Undo", fn:()=>{ b.cover = prev; save(); afterEdit(key); }});
}

/* ---------- search preview sheet ---------- */
let previewDoc = null;
function openSearchPreview(i){ openPreviewDoc(searchResults[i]); }
function openPreviewDoc(d){
  if(!d) return;
  const inLib = findInLibrary(state.books, d);
  if(inLib){ openBook(inLib.key); return; }
  const fromList = currentSheetKey === null && authorName === null && $("#sheet").classList.contains("hidden");
  if(fromList) listScroll = window.scrollY || 0;
  previewDoc = d;
  descOpen = false;
  currentSheetKey = null;
  renderPreview();
  showSheet();
  if(d.olk) fetchDesc(d.olk).then(()=>{ if(previewDoc === d) renderPreview(); });
  loadPreviewRating(d);
}
function heroHtml(cover, h){
  return `<div class="hero"${h?` style="height:${h}px"`:""}>
    ${cover?`<div class="hbg" style="background-image:${cssUrl(cover)}"></div>`:`<div class="hbg plain"></div>`}
    <div class="hgrad"></div>
    <button class="icon-btn hback" onclick="closeSheet()" aria-label="Back">${I.back}</button>
  </div>`;
}
function descBlock(text, limit, toggle){
  const long = text.length > limit;
  const shown = (long && !descOpen) ? text.slice(0,limit).replace(/\s+\S*$/,"")+"…" : text;
  return `<p class="desc" id="bdesc">${esc(shown)}${long?`<button class="linkbtn" onclick="${toggle}">${descOpen?"Less":"More"}</button>`:""}</p>`;
}
function renderPreview(){
  const d = previewDoc;
  if(!d){ closeSheet(); return; }
  let descPart = "";
  if(d.olk){
    const dd = descCache[d.olk];
    if(dd === undefined || dd === null) descPart = `<div class="smallmeta" style="margin:16px 2px 0">Loading description…</div>`;
    else if(!dd) descPart = `<div class="smallmeta" style="margin:16px 2px 0">No description on Open Library.</div>`;
    else descPart = descBlock(dd, 460, "descOpen=!descOpen;renderPreview()");
  }
  $("#sheet").innerHTML = `
  ${heroHtml(d.cover)}
  <div class="dwrap">
    <div class="dtop">
      ${coverHtml(d.cover, d.title, d.author, "dcov")}
      <div class="dhead">
        <h1 class="dtitle">${esc(d.title)}</h1>
        <div class="dmeta">${d.author?`<button class="lnk" onclick="openAuthor(previewDoc.author)">${esc(d.author)}</button>`:""}
          <span>${[d.year?esc(d.year):"", d.pages?`<span class="pgnum">${esc(d.pages)} pages</span>`:""].filter(Boolean).join(" · ")}</span>
          ${crHtml(crCache[crKeyOf(d)],"pcr")}</div>
      </div>
    </div>
    ${descPart}
    <h2 class="sec">Add to library</h2>
    <div class="actions">
      <button class="abtn" onclick="addFromPreview('to_read')">To read</button>
      <button class="abtn" onclick="addFromPreview('reading')">Reading</button>
      <button class="abtn primary" onclick="addFromPreview('read')">${I.check}Read</button>
    </div>
    ${d.olk?`<a class="abtn block link" href="${OL}/works/${esc(d.olk)}" target="_blank" rel="noopener">Open Library page ${I.link}</a>`:""}
  </div>`;
}

/* ---------- author page ---------- */
let authorName = null, authorDocs = null;
function openAuthorOf(key){ const b = state.books[key]; if(b && b.author) openAuthor(b.author); }
function openAuthor(name){
  if(!name) return;
  if(currentSheetKey === null && previewDoc === null && authorName === null) listScroll = window.scrollY || 0;
  authorName = name; authorDocs = null;
  currentSheetKey = null; previewDoc = null;
  renderAuthor();
  showSheet();
  loadAuthorBooks(name);
}
async function loadAuthorBooks(name){
  try{
    const docs = (await getJson(OL+"/search.json?author="+encodeURIComponent(name)+"&limit=24&fields="+OL_FIELDS, 12000)).docs || [];
    if(authorName === name){ authorDocs = docs; renderAuthor(); }
  }catch(e){ if(authorName === name){ authorDocs = []; renderAuthor(); } }
}
function openAuthorBook(i){
  const d = (authorDocs||[])[i];
  if(!d) return;
  openPreviewDoc({olk:(d.key||"").split("/").pop()||null, title:String(d.title||"Untitled"),
    author:String((d.author_name||[])[0]||authorName), year:toInt(d.first_publish_year),
    pages:toInt(d.number_of_pages_median,1), cover:toInt(d.cover_i,1)?cvId(toInt(d.cover_i,1)):null});
}
function renderAuthor(){
  const name = authorName;
  const mine = allBooks().filter(b=>normT(b.author)===normT(name)).sort((a,b)=>a.title.localeCompare(b.title));
  const mineOl = new Set(mine.map(b=>b.olKey).filter(Boolean));
  const mineT = new Set(mine.map(b=>normT(b.title.split(/[:(]/)[0])));
  const rows = [];
  (authorDocs||[]).forEach((d,i)=>{
    const k = (d.key||"").split("/").pop();
    const dt = normT(d.title||"");
    if(mineOl.has(k) || mineT.has(dt) || BAD_TITLE.test(dt)) return;
    rows.push([d,i]);
  });
  $("#sheet").innerHTML = `
  ${heroHtml(null, 130)}
  <div class="dwrap" style="margin-top:-44px;position:relative;z-index:2">
    <h1 class="dtitle" style="font-size:26px">${esc(name)}</h1>
    <h2 class="sec">In your library <span class="n">${mine.length}</span></h2>
    ${mine.length?`<div class="grid">${mine.map(gcell).join("")}</div>`:`<div class="smallmeta">No books by ${esc(name)} in your library yet.</div>`}
    <h2 class="sec">More on Open Library</h2>
    ${authorDocs===null?`<div class="smallmeta">Loading…</div>`
      : rows.length? rows.slice(0,20).map(([d,i])=>{
        const cid = toInt(d.cover_i,1);
        return `<div class="card" ${pressable(`openAuthorBook(${i})`)}>
        ${coverHtml(cid?cvId(cid):null, String(d.title||""), "", "poster xs")}
        <div class="info">
          <div class="title">${esc(d.title)}</div>
          <div class="meta">${[toInt(d.first_publish_year)||"", toInt(d.edition_count)?plural(toInt(d.edition_count),"edition"):""].filter(Boolean).join(" · ")}</div>
        </div>
      </div>`;}).join("")
      : `<div class="smallmeta">Nothing else found on Open Library.</div>`}
  </div>`;
}

/* ---------- book sheet ---------- */
let listScroll = 0;
function showSheet(){
  const sh = $("#sheet");
  const wasHidden = sh.classList.contains("hidden");
  sh.classList.remove("hidden");
  sh.scrollTop = 0;
  if(wasHidden && usingKeyboard){ const bk = sh.querySelector(".hback"); if(bk) bk.focus({preventScroll:true}); }
}
function openBook(key){
  const b = state.books[key];
  if(!b) return;
  if(authorName === null && previewDoc === null && $("#sheet").classList.contains("hidden")) listScroll = window.scrollY || 0;
  previewDoc = null;
  currentSheetKey = key;
  descOpen = false;
  if(b.olKey){ loadDesc(key); loadRating(key); }
  else autoMatch(key).then(()=>loadRating(key));   // rating after the match settles (needs olKey for OL)
  loadFriendFeeds().then(ref=>{ if(ref && currentSheetKey===key) renderSheet(key); });
  renderSheet(key);
  showSheet();
}
function closeSheet(){
  if(authorName && (currentSheetKey || previewDoc)){
    currentSheetKey = null; previewDoc = null;
    renderAuthor(); $("#sheet").scrollTop = 0; return;   // back to the author page we came from
  }
  $("#sheet").classList.add("hidden");
  $("#sheet").innerHTML = "";
  currentSheetKey = null; previewDoc = null; authorName = null;
  render(); window.scrollTo(0, listScroll);
}
function renderSheet(key){
  const b = state.books[key];
  if(!b){ closeSheet(); return; }
  const p = pct(b);
  const scroll = $("#sheet").scrollTop;
  const readsHtml = (b.reads||[]).map((r,i)=>`
    <div class="readrow">
      <span class="rn">#${i+1}</span>
      <span class="rd">${r.start?`${fmtDate(r.start)} → `:""}${r.end?`<b>${fmtDate(r.end)}</b>`:"<b>no date</b>"}</span>
      <button class="unmark edit" aria-label="Edit read ${i+1}" onclick="openEditRead(${ja(key)},${i})">${I.edit}</button>
      <button class="unmark" aria-label="Delete read ${i+1}" onclick="unmarkRead(${ja(key)},${i})">${I.x}</button>
    </div>`).join("");
  $("#sheet").innerHTML = `
  ${heroHtml(b.cover)}
  <div class="dwrap">
    <div class="dtop">
      ${coverOf(b, "dcov")}
      <div class="dhead">
        <h1 class="dtitle">${esc(b.title)}</h1>
        <div class="dmeta">${b.author?`<button class="lnk" onclick="openAuthorOf(${ja(key)})">${esc(b.author)}</button>`:""}
          <button class="lnk soft" onclick="openEditMeta(${ja(key)})" aria-label="Edit year and pages">${b.year||"Year?"} · ${b.pages?b.pages+" pages":"Pages?"}</button>
          ${crHtml(b.cr,"bcr")}</div>
      </div>
    </div>
    ${descHtml(b)}
    ${b.status==="reading"?`
    <div class="dprog">
      <div class="dpr"><span>Progress</span><b>p. ${b.cur?b.cur.page:0}${b.pages?" / "+b.pages:""}</b><span class="pc">${p!=null?p+"%":""}</span></div>
      <div class="progress big" style="margin-top:10px"><i style="width:${p||0}%"></i></div>
      ${b.cur&&b.cur.start?`<div class="smallmeta" style="margin:8px 0 0">Started ${fmtDate(b.cur.start)}</div>`:""}
    </div>
    <div class="actions" style="margin-top:10px">
      <button class="abtn primary" onclick="openProgress(${ja(key)})">${I.edit}Update page</button>
      <button class="abtn" onclick="openFinish(${ja(key)})">${I.check}Finished</button>
    </div>`:""}
    <div class="statusrow" role="group" aria-label="Status">
      ${Object.entries(STATUSES).map(([k,v])=>
        `<button class="chip ${b.status===k?"act":""}" aria-pressed="${b.status===k}" onclick="setStatusUi(${ja(key)},${ja(k)})">${v.label}</button>`).join("")}
    </div>
    <h2 class="sec">Your rating</h2>
    <div class="stars" role="group" aria-label="Your rating">${[1,2,3,4,5].map(n=>
      `<button class="${b.rating>=n?"on":""}" aria-pressed="${b.rating>=n}" onclick="setRating(${ja(key)},${n})" aria-label="${n} star${n>1?"s":""}">${I.star}</button>`).join("")}</div>
    <h2 class="sec">Tags</h2>
    <div class="tagrow">
      ${(b.tags||[]).map(t=>`<button class="tagchip" onclick="removeTag(${ja(key)},${ja(t)})" aria-label="Remove tag ${esc(t)}">${esc(t)} ${I.x}</button>`).join("")}
      <button class="tagchip add" onclick="openAddTag(${ja(key)})">${I.plus}Tag</button>
    </div>
    <h2 class="sec">Reading history</h2>
    ${(b.reads||[]).length?`<div class="readbox">${readsHtml}</div>`:`<div class="smallmeta">No finished reads yet.</div>`}
    <button class="abtn block" style="margin-bottom:18px" onclick="openEditRead(${ja(key)},-1)">${I.plus}Add a read</button>
    ${bookCommentsHtml(b)}
    <h2 class="sec">More</h2>
    <button class="abtn block" onclick="openMatch(${ja(key)})">${I.search}${b.olKey?"Re-match":"Match"} on Open Library</button>
    <button class="abtn block" onclick="setCoverUrl(${ja(key)})">${I.image}Change cover (photo or link)</button>
    ${b.olKey?"":`<button class="abtn block" onclick="olAssist(${ja(key)})">Add it to Open Library ${I.link}</button>`}
    ${b.olKey?`<a class="abtn block link" href="${OL}/works/${esc(b.olKey)}" target="_blank" rel="noopener">Open Library page ${I.link}</a>`:""}
    <button class="abtn block danger" onclick="removeBook(${ja(key)})">${I.trash}Remove from library</button>
    <div class="added">Added ${fmtDate(b.dateAdded)}</div>
  </div>`;
  $("#sheet").scrollTop = scroll;
}
function openEditRead(key, idx){
  const b = state.books[key];
  if(!b) return;
  const r = idx>=0 ? b.reads[idx] : {start:null, end:todayStr()};
  if(!r) return;
  openModal(idx>=0?"Edit read":"Add a read", `
    <label class="mlabel" for="rstart">Started <span class="opt">· optional</span></label>
    <input id="rstart" class="minput" type="date" value="${esc(r.start||"")}">
    <label class="mlabel" for="rend">Finished <span class="opt">· leave empty if you don't remember</span></label>
    <input id="rend" class="minput" type="date" value="${esc(r.end||"")}">
    <div class="merr" id="rerr" hidden></div>
    <button class="abtn primary block" onclick="saveRead(${ja(key)},${idx})">Save</button>`);
}
function saveRead(key, idx){
  const b = state.books[key];
  if(!b) return;
  const entry = {start:$("#rstart").value||null, end:$("#rend").value||null};
  const err = readError(entry.start, entry.end);
  if(err){ showErr("rerr", err); return; }
  b.reads = b.reads || [];
  if(idx>=0) b.reads[idx] = entry; else b.reads.push(entry);
  sortReads(b.reads);
  if(b.status==="to_read" && b.reads.length) b.status = "read";
  save(); closeModal(); afterEdit(key);
}
function openEditMeta(key){
  const b = state.books[key];
  if(!b) return;
  openModal("Edit details", `
    <label class="mlabel" for="epages">Total pages <span class="opt">· this edition</span></label>
    <input id="epages" class="minput" type="number" inputmode="numeric" min="1" value="${b.pages||""}" placeholder="e.g. 320" autofocus>
    <label class="mlabel" for="eyear">First published <span class="opt">· year</span></label>
    <input id="eyear" class="minput" type="number" inputmode="numeric" value="${b.year||""}" placeholder="e.g. 1997">
    <button class="abtn primary block" onclick="saveMeta(${ja(key)})">Save</button>`);
}
function saveMeta(key){
  const b = state.books[key];
  if(!b) return;
  b.pages = toInt($("#epages").value, 1, 100000);
  b.year = toInt($("#eyear").value, -3000, 3000);
  if(b.cur && b.pages && b.cur.page > b.pages) b.cur.page = b.pages;
  save(); closeModal(); afterEdit(key);
}
function removeTag(key, t){
  const b = state.books[key];
  if(!b) return;
  const idx = (b.tags||[]).indexOf(t);
  if(idx < 0) return;
  b.tags.splice(idx, 1);
  save(); afterEdit(key);
  toast(`Tag “${t}” removed`, 5000, {label:"Undo", fn:()=>{ if(!b.tags.includes(t)) b.tags.splice(idx, 0, t); save(); afterEdit(key); }});
}
function openAddTag(key){
  const b = state.books[key];
  if(!b) return;
  const all = {};
  for(const x of allBooks()) for(const t of (x.tags||[])) all[t] = (all[t]||0)+1;
  const sug = Object.entries(all).sort((a,c)=>c[1]-a[1]).map(e=>e[0])
    .filter(t=>!(b.tags||[]).includes(t)).slice(0,10);
  const base = FORMAT_TAGS.filter(t=>!sug.includes(t)&&!(b.tags||[]).includes(t));
  openModal("Add a tag", `
    <label class="sr" for="ntag">New tag</label>
    <div class="inrow" style="margin:0 0 12px"><input id="ntag" class="minput" placeholder="e.g. non-fiction, gift…" maxlength="40" autofocus onkeydown="if(event.key==='Enter')addTag(${ja(key)})">
    <button class="abtn primary sm" onclick="addTag(${ja(key)})">Add</button></div>
    ${sug.concat(base).length?`<div class="mlabel">Or pick one</div><div class="tagrow">${sug.concat(base).map(t=>`<button class="tagchip" onclick="addTagVal(${ja(key)},${ja(t)})">${esc(t)}</button>`).join("")}</div>`:""}`);
}
function addTag(key){ addTagVal(key, $("#ntag").value); }
function addTagVal(key, t){
  const b = state.books[key];
  t = String(t||"").trim().toLowerCase().slice(0,40);
  if(!b || !t) return;
  b.tags = b.tags || [];
  if(!b.tags.includes(t)) b.tags.push(t);
  save(); closeModal(); afterEdit(key);
}

/* ---------- match on Open Library (searchable) ---------- */
let matchDocs = [], matchKey = null;
function openMatch(key){
  const b = state.books[key];
  if(!b) return;
  matchKey = key;
  matchDocs = [];
  const q = b.title.split(/[:(]/)[0].trim() + " " + (b.author||"").split(",")[0].trim();
  renderMatch(q.trim(), true);
  runMatchSearch();
}
function renderMatch(q, busy){
  openModal("Match on Open Library", `
    <div class="inrow" style="margin:0 0 8px">
      <input id="mq" class="minput" type="search" aria-label="Search Open Library" value="${esc(q)}" placeholder="Search Open Library…" autocomplete="off" onkeydown="if(event.key==='Enter'){this.blur();runMatchSearch()}">
      <button class="abtn primary sm" onclick="runMatchSearch()" aria-label="Search">${I.search}</button>
    </div>
    ${busy ? `<div class="smallmeta" style="padding:14px 2px">Searching…</div>`
      : matchDocs.length ? matchDocs.map((d,i)=>{
        const cid = toInt(d.cover_i,1);
        return `<button class="mrow" onclick="pickMatch(${ja(matchKey)},${i})">
          ${cid?`<img src="https://covers.openlibrary.org/b/id/${cid}-S.jpg" alt="">`:I.book}
          <span class="mt"><span>${esc(d.title)}</span>
          <span class="md">${esc((d.author_name||[])[0]||"")}${toInt(d.first_publish_year)?" · "+toInt(d.first_publish_year):""}${toInt(d.edition_count)?" · "+plural(toInt(d.edition_count),"edition"):""}</span></span>
        </button>`;}).join("")
      : `<div class="smallmeta" style="padding:10px 2px">No results. Try fewer words (drop the subtitle) or another spelling.</div>`}`);
}
async function runMatchSearch(){
  const el = document.getElementById("mq");
  const q = ((el && el.value) || "").trim();
  if(!q) return;
  renderMatch(q, true);
  try{
    matchDocs = (await getJson(OL+"/search.json?q="+encodeURIComponent(q)+"&limit=10&fields="+OL_FIELDS, 12000)).docs || [];
  }catch(e){ matchDocs = []; toast("Open Library didn't answer. Try again in a minute.", 4000); }
  if(!$("#modal").classList.contains("hidden")) renderMatch(q, false);
}
function pickMatch(key, i){
  const b = state.books[key], d = matchDocs[i];
  if(!b || !d) return;
  b.olKey = (d.key||"").split("/").pop() || b.olKey;
  const cid = toInt(d.cover_i,1);
  if(cid) b.cover = cvId(cid);                       // manual pick is authoritative — always take this cover
  if(!b.pages && toInt(d.number_of_pages_median,1)) b.pages = toInt(d.number_of_pages_median,1);
  if(!b.year && toInt(d.first_publish_year)) b.year = toInt(d.first_publish_year);
  b.cr = null;                                      // manual match — re-fetch the community rating
  save(); closeModal(); afterEdit(key);
  loadDesc(key); loadRating(key);
  toast("Matched");
}

/* ---------- settings / backup / import ---------- */
function openSettings(){
  let kb = 0; try{ kb = Math.round((localStorage.getItem(LS_KEY)||"").length/1024); }catch(e){}
  const themeLabel = {system:"System", dark:"Dark", light:"Light"}[state.settings.theme] || "System";
  const gistOn = state.gist && state.gist.token;
  const safety = readSafety();
  const n = bookCount(state);
  openModal("Settings", `
    <button class="mrow" onclick="openThemePicker()">${I.moon}Theme<span class="md">${themeLabel} ›</span></button>
    ${gistOn
      ? `<button class="mrow" onclick="disconnectGist()">${I.cloud}Cloud sync is on<span class="md">${state.gist.lastPush?"Saved "+agoStr(state.gist.lastPush):"Tap to turn off"}</span></button>`
      : `<button class="mrow" onclick="openSyncSetup()">${I.cloud}Set up cloud sync<span class="md">Recommended ›</span></button>`}
    <button class="mrow" onclick="openFriends()">${I.users}Friends &amp; sharing<span class="md">${(state.friends&&state.friends.length)?plural(state.friends.length,"friend"):((state.feed&&state.feed.on)?"Sharing on":"Off")} ›</span></button>
    <button class="mrow" onclick="matchAllCovers()">${I.image}Improve covers &amp; matches<span class="md">${improvable().length} to check</span></button>
    <button class="mrow" onclick="fetchAllRatings()">${I.star.replace("<svg","<svg class=\"ic\"")}Community ratings<span class="md">${ratable().length} to fetch</span></button>
    <button class="mrow" onclick="openGbKey()">${I.search}Google Books key<span class="md">${gbKey()?"On · this device":"Off"} ›</span></button>
    <button class="mrow" onclick="exportBackup()">${I.down}Export backup<span class="md">${plural(n,"book")} · ${kb} KB</span></button>
    <button class="mrow" onclick="document.getElementById('imp').click()">${I.up}Import backup or Goodreads CSV<span class="md">.json · .csv</span></button>
    ${safety?`<button class="mrow" onclick="restoreSafety()">${I.restore}Bring back the safety copy<span class="md">${esc(agoStr(safety.ts))} · ${plural(safety.n,"book")}</span></button>`:""}
    <button class="mrow danger" onclick="resetAll()">${I.trash}Delete all data on this device</button>
    <div class="note" style="margin-top:14px">${gistOn?"Cloud sync is on: your library saves to your private gist and follows you across devices.":"Your library lives only in this browser, on this device. Set up cloud sync, or export a backup now and then, so you never lose it."} Import takes a Paginia backup (<b>.json</b>) or your <b>Goodreads export</b> (goodreads.com → My Books → Import/Export → Export).
      <div class="sign">Paginia v${APP_VERSION}<br>by ribz with love. And a lot of tokens.</div></div>
    <input type="file" id="imp" accept=".json,.csv,application/json,text/csv" class="hidden" onchange="importFile(this.files[0]);this.value=''">`);
}
function openGbKey(){
  const has = !!gbKey();
  openModal("Google Books key", `
    <div class="note">Search uses Open Library and Google Books. Without a key, Google Books shares one daily limit with every other app, and it is often full. Your own key gives you 1000 searches a day. It's free.</div>
    <ol class="smallmeta" style="padding-left:18px;line-height:1.6">
      <li>Open <b>console.cloud.google.com</b> and sign in.</li>
      <li>Make a project, then turn on <b>Books API</b> (APIs &amp; Services → Library).</li>
      <li>Credentials → Create credentials → <b>API key</b>.</li>
      <li>Restrict it: Websites → <b>luisribz.github.io/*</b>, and API → Books API.</li>
      <li>Copy the key and paste it here.</li>
    </ol>
    <input id="gbk" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${has?"Key saved. Paste a new one to replace it":"Paste the key here"}" style="width:100%;margin:8px 0">
    <div id="gbkerr" class="smallmeta" style="min-height:1.2em"></div>
    <button class="abtn primary block" onclick="saveGbKey()">Save and test</button>
    ${has?`<button class="abtn block" style="margin-top:8px" onclick="removeGbKey()">Remove the key</button>`:""}
    <div class="smallmeta" style="margin-top:10px">The key stays on this device only. It is never in a backup, the cloud copy or a friend's feed.</div>`);
}
async function saveGbKey(){
  const el = document.getElementById("gbk"), err = document.getElementById("gbkerr");
  const k = ((el && el.value) || "").trim();
  if(!/^[A-Za-z0-9_\-]{20,60}$/.test(k)){ if(err) err.textContent = "That doesn't look like a Google key (they start with AIza…)."; return; }
  if(err) err.textContent = "Testing…";
  try{
    await getJson("https://www.googleapis.com/books/v1/volumes?maxResults=1&q=dune&key="+encodeURIComponent(k), 10000);
  }catch(e){
    if(err) err.textContent = "Google didn't accept it: "+whyFailed(e)+". Check the Books API is on and the website restriction is luisribz.github.io/*.";
    return;
  }
  try{ localStorage.setItem(GB_KEY_LS, k); }catch(e){}
  gbOffUntil = 0;                                    // the shared-quota pause doesn't apply to your own key
  closeModal(); toast("Key works. Search uses it from now on.");
  if(lastSearchQ && tab === "search") render();
}
function removeGbKey(){
  try{ localStorage.removeItem(GB_KEY_LS); }catch(e){}
  closeModal(); toast("Key removed from this device");
}
function exportBackup(){
  const blob = new Blob([JSON.stringify({app:"paginia", version:APP_VERSION, exportedAt:new Date().toISOString(), state:withoutToken(state)})], {type:"application/json"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "paginia-backup-"+todayStr()+".json";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href), 5000);
  toast(`Backup saved · ${plural(bookCount(state),"book")}`);
}
function importFile(file){
  if(!file) return;
  const fr = new FileReader();
  fr.onload = () => importText(String(fr.result||""));
  fr.onerror = () => toast("Couldn't read that file. Try again.", 4000);
  fr.readAsText(file);
}
function importText(txt){
  if(isGoodreadsCSV(txt)){ importGoodreadsCSV(txt); return; }
  importBackupText(txt);
}
/* Importing a backup replaces the whole library. It used to do that on one tap,
   with no question and no way back — and cloud sync then pushed it over the
   cloud copy 3 seconds later. Now: a question with both counts, and an Undo. */
function importBackupText(txt){
  let s;
  try{ s = parseBackup(txt); }catch(e){ toast(e.message + " Pick a Paginia .json backup or a Goodreads .csv.", 6000); return; }
  const n = bookCount(s), cur = bookCount(state);
  if(cur && !confirm(`Replace your library (${plural(cur,"book")}) with this backup (${plural(n,"book")})?\n\nEverything on this device is replaced. You can undo right after.`)) return;
  const prev = state;
  s.appVersion = APP_VERSION; s.showWhatsNew = null;
  replaceState(s, "before importing a backup");
  save(); closeModal(); render();
  toast(`Backup imported · ${plural(n,"book")}`, 9000, {label:"Undo", fn:()=>{
    replaceState(withoutToken(prev)); save(); render(); toast("Import undone");
  }});
}
function importGoodreadsCSV(txt){
  const before = new Set(Object.keys(state.books));
  const res = importGoodreadsInto(state.books, txt, todayStr());
  if(!res){ toast("That file doesn't look like a Goodreads export. On goodreads.com: My Books → Import/Export → Export library.", 7000); return; }
  const added = Object.keys(state.books).filter(k=>!before.has(k));
  save(); closeModal(); render();
  toast(`${plural(res.added,"book")} imported${res.skipped?` · ${res.skipped} already here`:""}`, 9000, res.added ? {label:"Undo", fn:()=>{
    for(const k of added) delete state.books[k];
    save(); render(); toast("Import undone");
  }} : null);
}
function resetAll(){
  const n = bookCount(state);
  if(!confirm(`Delete ALL data on this device (${plural(n,"book")})?\n\nThis can't be undone. Export a backup first if you might want it back.`)) return;
  try{ localStorage.removeItem(LS_KEY); localStorage.removeItem(SAFETY_KEY); }catch(e){}
  location.reload();
}

/* ---------- book description (Open Library, fetched live, never stored) ---------- */
let descCache = {}, descOpen = false;
function descHtml(b){
  if(!b.olKey) return `<div id="bdesc" class="smallmeta" style="margin:16px 2px 0">${b.olTried?"No Open Library match found. “Match on Open Library” below fixes the cover and description.":""}</div>`;
  const d = descCache[b.olKey];
  if(d === undefined || d === null) return `<div id="bdesc" class="smallmeta" style="margin:16px 2px 0">Loading description…</div>`;
  if(!d) return `<div id="bdesc" class="smallmeta" style="margin:16px 2px 0">No description on Open Library.</div>`;
  return descBlock(d, 320, `descOpen=!descOpen;renderSheet(${ja(b.key)})`);
}
async function fetchDesc(olk){
  if(descCache[olk] !== undefined) return;
  descCache[olk] = null; // in flight
  try{
    const r = await fetch(OL+"/works/"+olk+".json");
    const j = await r.json();
    let d = j.description || "";
    if(d && typeof d === "object") d = d.value || "";
    d = String(d).replace(/\[([^\]]*)\]\([^)]*\)/g,"$1").replace(/\r?\n+/g," ").replace(/\s+/g," ").trim();
    descCache[olk] = d;
  }catch(e){ descCache[olk] = ""; }
}
async function loadDesc(key){
  const b = state.books[key];
  if(!b || !b.olKey) return;
  await fetchDesc(b.olKey);
  if(currentSheetKey === key){
    const el = document.getElementById("bdesc");
    if(el) el.outerHTML = descHtml(b);
  }
}
/* ---------- community ratings (Open Library first, Google Books fallback) ---------- */
const CR_TTL = 30*864e5;                       // re-fetch after ~30 days
const crFresh = b => !!(b.cr && b.cr.ts && Date.now() - b.cr.ts < CR_TTL);
let crCache = {};                              // preview-only, in-memory
function crKeyOf(d){ return d.olk || d.isbn || searchKey(d.title)+"|"+searchKey(d.author); }
function crHtml(cr, id){
  if(!cr || !cr.n) return `<span id="${id}"></span>`;
  const src = cr.s === "gb" ? "Google Books" : "Open Library";
  return `<span id="${id}"><span class="starmini">★ ${esc(Number(cr.a).toFixed(1))}</span> · ${esc(Number(cr.n).toLocaleString())} rating${cr.n===1?"":"s"} on ${src}</span>`;
}
async function olRating(olk){
  if(!olk) return null;
  try{
    const s = ((await (await fetch(OL+"/works/"+olk+"/ratings.json")).json()).summary) || {};
    if(s.count && s.average) return {a:Math.round(s.average*10)/10, n:toInt(s.count,0)||0, s:"ol", ts:Date.now()};
  }catch(e){}
  return null;
}
async function gbRating(isbn, title, author){
  try{
    if(isbn){
      const r = await fetch(gbUrl("q=isbn:"+isbn));
      const hit = gbPickRating(((await r.json()).items)||[], title);
      if(hit) return hit;
    }
    if(title){
      const q = 'intitle:"'+String(title).split(/[:(]/)[0].trim()+'"'+(author?' inauthor:"'+String(author).split(",")[0].trim()+'"':"");
      const r = await fetch(gbUrl("maxResults=10&printType=books&q="+encodeURIComponent(q)));
      return gbPickRating(((await r.json()).items)||[], title);
    }
  }catch(e){}
  return null;
}
async function fetchRating(o){                 // o: {olKey?, isbn?, title, author}
  return (await olRating(o.olKey)) || (await gbRating(o.isbn, o.title, o.author)) || {a:0, n:0, s:null, ts:Date.now()};
}
async function loadRating(key){
  const b = state.books[key];
  if(!b || crFresh(b)) return;
  const cr = await fetchRating({olKey:b.olKey, isbn:b.isbn, title:b.title, author:b.author});
  const bb = state.books[key];                 // the library may have been replaced while we waited
  if(!bb) return;
  bb.cr = cr;
  save();
  if(currentSheetKey === key){
    const el = document.getElementById("bcr");
    if(el) el.outerHTML = crHtml(bb.cr, "bcr");
  }
}
async function loadPreviewRating(d){
  const k = crKeyOf(d);
  if(crCache[k] !== undefined) return;
  crCache[k] = null;                           // in flight
  crCache[k] = await fetchRating({olKey:d.olk, isbn:d.isbn, title:d.title, author:d.author});
  if(previewDoc === d){
    const el = document.getElementById("pcr");
    if(el) el.outerHTML = crHtml(crCache[k], "pcr");
  }
}
function ratable(){ return allBooks().filter(b=>!crFresh(b)); }
let ratingAll = false;
async function fetchAllRatings(){
  if(ratingAll) return;
  const todo = ratable();
  if(!todo.length){ toast("Community ratings are up to date"); return; }
  if(!confirm(`Fetch community ratings for ${plural(todo.length,"book")}?\n\nTakes about ${Math.max(1,Math.ceil(todo.length*0.45/60))} min. Keep the app open.`)) return;
  ratingAll = true; closeModal();
  let done = 0, hit = 0;
  for(const b of todo){
    done++;
    if(done===1 || done % 10 === 0 || done === todo.length) toast(`Fetching ratings… ${done}/${todo.length} · ${hit} found`, 60000);
    try{
      b.cr = await fetchRating({olKey:b.olKey, isbn:b.isbn, title:b.title, author:b.author});
      if(b.cr.n) hit++;
    }catch(e){ /* keep going */ }
    await new Promise(res=>setTimeout(res, 450));
  }
  ratingAll = false;
  save(); render();
  toast(`Found ratings for ${hit} of ${plural(todo.length,"book")}`, 6000);
}

/* quiet one-shot auto-match when a book page opens without an OL match */
async function autoMatch(key){
  const b = state.books[key];
  if(!b || b.olKey || b.olTried) return;
  b.olTried = 1;
  try{
    applyMatch(b, await matchOne(b));
    if(b.olKey && b.cr && b.cr.s !== "ol") b.cr = null;   // matched now — the caller re-fetches from OL
    if(state.books[key] !== b) return;                     // library replaced meanwhile — don't write a stale book
    save();
    if(currentSheetKey === key){ renderSheet(key); if(b.olKey) loadDesc(key); }
  }catch(e){ b.olTried = 0; }
}

/* ---------- bulk cover / metadata matcher (Open Library) ---------- */
let matchingAll = false;
async function gbooksCover(isbn){
  if(!isbn) return null;
  try{
    const r = await fetch(gbUrl("q=isbn:"+isbn));
    const it = (((await r.json()).items)||[])[0];
    const il = it && it.volumeInfo && it.volumeInfo.imageLinks;
    const tn = il && (il.thumbnail || il.smallThumbnail);
    return tn ? httpUrl(tn.replace(/^http:/,"https:").replace("&edge=curl","")) : null;
  }catch(e){ return null; }
}
async function gbooksCoverByTitle(title, author){
  // last-resort cover: Google Books by title+author, result verified against the title
  if(!title) return null;
  try{
    const q = 'intitle:"'+title.split(/[:(]/)[0].trim()+'"'+(author?' inauthor:"'+String(author).split(",")[0].trim()+'"':"");
    const r = await fetch(gbUrl("maxResults=5&printType=books&q="+encodeURIComponent(q)));
    const items = ((await r.json()).items)||[];
    const bt = normT(title.split(/[:(]/)[0]);
    for(const it of items){
      const v = it.volumeInfo||{};
      const dt = normT(v.title||"");
      if(!(dt===bt || dt.indexOf(bt)===0 || bt.indexOf(dt)===0)) continue;
      const il = v.imageLinks, tn = il && (il.thumbnail||il.smallThumbnail);
      if(tn) return httpUrl(tn.replace(/^http:/,"https:").replace("&edge=curl",""));
    }
  }catch(e){}
  return null;
}
async function workCover(olk){
  try{
    const r = await fetch(OL+"/works/"+olk+".json");
    const c = ((await r.json()).covers||[]).find(x=>x>0);
    return c ? cvId(toInt(c,1)) : null;
  }catch(e){ return null; }
}
async function matchOne(b){
  const olk = d => ((d.key||"").split("/").pop() || "").replace(/[^A-Za-z0-9]/g,"") || null;
  // 1) exact edition by ISBN — precise when Open Library knows this edition
  if(b.isbn){
    try{
      const r = await fetch(OL+"/search.json?q=isbn:"+b.isbn+"&limit=1&fields="+OL_FIELDS);
      const d = ((await r.json()).docs||[])[0];
      if(d && d.key){
        const cid = toInt(d.cover_i,1);
        const cover = cid ? cvId(cid) : (await gbooksCover(b.isbn) || await gbooksCoverByTitle(b.title, b.author));
        return {olKey:olk(d), cover, pages:toInt(d.number_of_pages_median,1), year:toInt(d.first_publish_year)};
      }
    }catch(e){}
  }
  // 2) scored title+author search
  try{
    const q = b.title.split(/[:(]/)[0].trim() + " " + (b.author||"").split(",")[0];
    const r = await fetch(OL+"/search.json?q="+encodeURIComponent(q)+"&limit=10&fields="+OL_FIELDS);
    const d = pickBest(b, (await r.json()).docs);
    if(d){
      const cid = toInt(d.cover_i,1);
      const cover = cid ? cvId(cid) : (await gbooksCover(b.isbn) || await gbooksCoverByTitle(b.title, b.author));
      return {olKey:olk(d), cover, pages:toInt(d.number_of_pages_median,1), year:toInt(d.first_publish_year)};
    }
  }catch(e){}
  // 3) no confident match — at least get a cover from Google Books
  const gc = (await gbooksCover(b.isbn)) || (await gbooksCoverByTitle(b.title, b.author));
  if(gc) return {olKey:null, cover:gc, pages:null, year:null};
  return null;
}
function improvable(){ return allBooks().filter(b=>!b.olKey || !b.cover || isbnCover(b.cover)); }
async function matchAllCovers(){
  if(matchingAll) return;
  const todo = improvable();
  if(!todo.length){ toast("All books are matched with verified covers"); return; }
  if(!confirm(`Check ${plural(todo.length,"book")} against Open Library (and Google Books for stubborn covers)?\n\nTakes about ${Math.max(1,Math.ceil(todo.length/60))} min. Keep the app open.`)) return;
  matchingAll = true; closeModal();
  let done = 0, hit = 0;
  for(const b of todo){
    done++;
    if(done===1 || done % 10 === 0 || done === todo.length) toast(`Matching… ${done}/${todo.length} · ${hit} improved`, 60000);
    try{
      if(b.olKey && (!b.cover || isbnCover(b.cover))){
        // already matched but cover missing or unreliable — use the work's own cover, else Google Books
        const c = (await workCover(b.olKey)) || (await gbooksCover(b.isbn)) || (await gbooksCoverByTitle(b.title, b.author));
        if(c){ b.cover = c; hit++; }
      } else {
        if(applyMatch(b, await matchOne(b))) hit++;
        b.olTried = 1;
      }
    }catch(e){ /* keep going */ }
    await new Promise(res=>setTimeout(res, 550));
  }
  matchingAll = false;
  save(); render();
  toast(`Improved ${hit} of ${plural(todo.length,"book")}. Anything still wrong: “Match on Open Library” on that book's page.`, 7000);
}

/* ---------- friends feed (opt-in public gist) ---------- */
const FEED_FILE = "paginia-feed.json";
let friendsCache = {loaded:0, rows:[], comments:[]};
async function feedPush(){
  if(!state.feed || !state.feed.on || !state.gist || !state.gist.token) return;
  const payload = {name: state.feed.name || "A reader", updatedAt: Date.now(),
    items: feedItems(allBooks()), comments: (state.comments||[]).slice(-30)};
  try{
    if(state.feed.id){
      await gistApi("PATCH","/gists/"+state.feed.id,{files:{[FEED_FILE]:{content: JSON.stringify(payload)}}});
    } else {
      const g = await gistApi("POST","/gists",{description:"Paginia reading feed", public:true, files:{[FEED_FILE]:{content: JSON.stringify(payload)}}});
      state.feed.id = g.id;
      persistQuiet();
    }
  }catch(e){}
}
function toggleShare(){
  if(!state.gist || !state.gist.token){ toast("Set up cloud sync first. Sharing uses the same GitHub account.", 4500); return; }
  state.feed = state.feed || {on:false, name:"", id:null};
  if(state.feed.on){
    state.feed.on = false;
    if(state.feed.id) gistApi("PATCH","/gists/"+state.feed.id,{files:{[FEED_FILE]:{content: JSON.stringify({name:state.feed.name, updatedAt:Date.now(), items:[], comments:[]})}}}).catch(()=>{});
    save(); openFriends(); return;
  }
  const name = prompt("Display name your friends will see:", state.feed.name || "");
  if(name === null) return;
  state.feed.on = true; state.feed.name = (name||"A reader").trim().slice(0,30) || "A reader";
  save(); feedPush(); openFriends();
  toast("Sharing is on. Friends add you by your GitHub username.", 4000);
}
async function addFriend(){
  const u = ((document.getElementById("fr-u")||{}).value||"").trim().replace(/^@/,"");
  if(!u) return;
  if(!/^[A-Za-z0-9-]{1,39}$/.test(u)){ toast("That isn't a GitHub username (letters, numbers and dashes only).", 4500); return; }
  toast("Looking up @"+u+"…", 6000);
  try{
    const r = await fetch("https://api.github.com/users/"+encodeURIComponent(u)+"/gists?per_page=100");
    if(!r.ok) throw 0;
    const g = ((await r.json())||[]).find(x=>x.files && x.files[FEED_FILE]);
    if(!g){ toast("@"+u+" isn't sharing a Paginia feed yet.", 4500); return; }
    state.friends = state.friends || [];
    if(!state.friends.find(f=>f.id===g.id)) state.friends.push({u, id:String(g.id)});
    friendsCache.loaded = 0;
    save(); openFriends();
    toast("@"+u+" added");
  }catch(e){ toast("Couldn't reach GitHub. Check your connection and try again.", 4000); }
}
function removeFriend(id){
  if(!confirm("Remove this friend?")) return;
  state.friends = (state.friends||[]).filter(f=>f.id!==id);
  friendsCache.loaded = 0;
  save(); openFriends();
}
function openFriends(){
  const on = state.feed && state.feed.on;
  const fr = state.friends || [];
  openModal("Friends &amp; sharing", `
    <div class="note">Friends see each other's recently <b>finished books</b> and comments under the <b>Friends</b> chip in Library. Each of you needs cloud sync on, sharing on, and the other's <b>GitHub username</b> added below.</div>
    <button class="mrow" onclick="toggleShare()" aria-pressed="${!!on}">${I.cloud}Share my reading<span class="md">${on?("On, as "+esc(state.feed.name)):"Off"}</span></button>
    ${fr.map(f=>`<button class="mrow" onclick="removeFriend(${ja(f.id)})">${I.user}@${esc(f.u)}<span class="md">Tap to remove</span></button>`).join("")}
    <label class="sr" for="fr-u">Friend's GitHub username</label>
    <div class="inrow" style="margin-top:12px">
      <input id="fr-u" class="minput" placeholder="Friend's GitHub username" autocapitalize="none" autocomplete="off" spellcheck="false" onkeydown="if(event.key==='Enter')addFriend()">
      <button class="abtn primary sm" onclick="addFriend()">Add</button>
    </div>`, "openSettings()");
}
async function loadFriendFeeds(force=false){
  const fr = state.friends || [];
  if(!fr.length){ friendsCache = {loaded:Date.now(), rows:[], comments:[]}; return false; }
  if(!force && Date.now() - friendsCache.loaded < 5*60000) return false;
  friendsCache.loaded = Date.now(); // set first so parallel calls don't double-fetch
  const rows = [], comments = [];
  await Promise.all(fr.map(async f => {
    try{
      const r = await fetch("https://api.github.com/gists/"+f.id);
      if(!r.ok) return;
      const g = await r.json();
      const file = g.files && g.files[FEED_FILE];
      if(!file) return;
      let content = file.content;
      if((!content || file.truncated) && file.raw_url){
        const rr = await fetch(file.raw_url);
        if(rr.ok) content = await rr.text();
      }
      const j = JSON.parse(content);
      const name = cleanStr(j.name, 40) || "@"+f.u;
      // a friend's feed is anyone's public gist — clean every field before it can reach the page
      for(const it of (Array.isArray(j.items) ? j.items : []).slice(0,50)){ const c = cleanFeedItem(it); if(c) rows.push(Object.assign({name}, c)); }
      for(const c0 of (Array.isArray(j.comments) ? j.comments : []).slice(-30)){ const c = cleanComment(c0); if(c) comments.push(Object.assign({name}, c)); }
    }catch(e){}
  }));
  rows.sort((a,b)=>String(b.d||"").localeCompare(String(a.d||"")));
  friendsCache.rows = rows; friendsCache.comments = comments;
  return true;
}
function viewFriends(){
  loadFriendFeeds().then(ref=>{ if(ref && tab==="library" && libFilter==="friends") render(); });
  const fr = state.friends || [];
  if(!fr.length) return empty(I.users, "Add friends in Settings → <b>Friends &amp; sharing</b>.<br>Their finished books show up here.",
    `<button class="abtn" onclick="openFriends()">Add a friend</button>`);
  if(!friendsCache.rows.length && Date.now()-friendsCache.loaded < 4000) return `<div class="empty">Loading your friends' reading…</div>`;
  if(!friendsCache.rows.length) return empty(I.inbox, "No activity from friends yet.");
  let h = friendsCache.rows.slice(0,60).map(r=>`
    <div class="hrow">
      ${coverHtml(r.c, r.t, "", "hposter xs")}
      <div class="hinfo">
        <div class="ht">${esc(r.t)} ${r.r?`<span class="starmini">★${r.r}</span>`:""}</div>
        <div class="hs"><b>${esc(r.name)}</b> finished${r.a?` · ${esc(r.a)}`:""}</div>
      </div>
      <div class="hd">${fmtDate(r.d)}</div>
    </div>`).join("");
  const cm = (friendsCache.comments||[]).slice().sort((a,b)=>(b.ts||0)-(a.ts||0)).slice(0,20);
  if(cm.length) h += `<h2 class="sec">Latest comments</h2>` + cm.map(c=>`
    <div class="hrow"><div class="hinfo"><div class="ht">${esc(c.t)}</div>
    <div class="hs"><b>${esc(c.name)}</b> · ${esc(c.x)}</div></div>
    <div class="hd">${esc(agoStr(c.ts))}</div></div>`).join("");
  return h;
}

/* ---------- per-book comments (shared via the feed gist) ---------- */
function addComment(key){
  const b = state.books[key];
  const el = document.getElementById("cmt-in");
  const text = ((el && el.value) || "").trim().slice(0,280);
  if(!b || !text) return;
  state.comments = state.comments || [];
  state.comments.push({k:b.olKey||null, t:b.title, ts:Date.now(), x:text});
  if(state.comments.length > 100) state.comments = state.comments.slice(-100);
  save(); renderSheet(key);
}
function removeComment(ts){
  if(!confirm("Delete this comment?")) return;
  state.comments = (state.comments||[]).filter(c=>c.ts!==ts);
  save(); if(currentSheetKey) renderSheet(currentSheetKey);
}
function bookCommentsHtml(b){
  const mine = (state.comments||[]).filter(c => cmtMatch(c, b)).map(c => ({who:"You", own:true, ts:c.ts, x:c.x}));
  const theirs = (friendsCache.comments||[]).filter(c => cmtMatch(c, b)).map(c => ({who:c.name||"Friend", ts:c.ts, x:c.x}));
  const all = mine.concat(theirs).sort((a,c)=>(c.ts||0)-(a.ts||0));
  let h = `<h2 class="sec">Comments</h2>`;
  h += all.map(c => `<div class="hrow" style="align-items:flex-start">
    <div class="hinfo cmt">
      <div class="who">${esc(c.who)} <span class="when">· ${esc(agoStr(c.ts))}</span></div>
      <div class="txt">${esc(c.x||"")}</div>
    </div>
    ${c.own?`<button class="unmark" onclick="removeComment(${+c.ts||0})" aria-label="Delete comment">${I.x}</button>`:""}
  </div>`).join("") || `<div class="smallmeta">No comments yet.</div>`;
  h += `<label class="sr" for="cmt-in">Write a comment</label><div class="inrow">
    <input id="cmt-in" class="minput" maxlength="280" placeholder="Write a comment…" onkeydown="if(event.key==='Enter')addComment(${ja(b.key)})">
    <button class="abtn primary sm" onclick="addComment(${ja(b.key)})">Post</button>
  </div>`;
  if(!(state.feed && state.feed.on)) h += `<div class="smallmeta" style="margin-top:8px">Friends only see your comments after you turn on sharing (Settings → Friends &amp; sharing).</div>`;
  return h;
}

/* ---------- boot ---------- */
function boot(){
  load();
  applyTheme();
  versionCheck();
  document.querySelectorAll("nav .tab").forEach(b => b.onclick = () => {
    if(document.activeElement && document.activeElement.blur) document.activeElement.blur();
    if(!$("#sheet").classList.contains("hidden")){ authorName = null; closeSheet(); }
    goTab(b.dataset.tab);
  });
  document.querySelectorAll(".js-settings").forEach(b => b.onclick = openSettings);
  document.addEventListener("pointerdown", () => { usingKeyboard = false; }, true);
  document.addEventListener("keydown", e => {
    if(e.key === "Tab") usingKeyboard = true;
    if(e.key === "Escape"){
      if(!$("#modal").classList.contains("hidden")){ closeModal(); e.preventDefault(); }
      else if(!$("#sheet").classList.contains("hidden")){ closeSheet(); e.preventDefault(); }
      return;
    }
    // cards and covers are divs with role="button": make Enter and Space work like a click
    const t = e.target;
    if((e.key === "Enter" || e.key === " ") && t && t.getAttribute && t.getAttribute("role") === "button" && t.tagName !== "BUTTON"){
      e.preventDefault(); t.click();
    }
  });
  render();
  if(state.gist && state.gist.token) gistPull();
  setTimeout(checkAppUpdate, 1500);
  if("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(()=>{});  // offline app shell
  window.addEventListener("online", () => {
    // back from offline: reconcile with the cloud, then check for app updates
    if(state && state.gist && state.gist.token) gistPull();
    setTimeout(checkAppUpdate, 1200);
  });
}
if(typeof PAGINIA_NO_BOOT === "undefined") boot();
// PAGINIA-EOF
