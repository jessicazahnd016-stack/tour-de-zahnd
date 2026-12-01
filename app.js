'use strict';
(() => {
const CARDS = window.CARDS, GIFT = window.GIFT || {};
const app = document.getElementById('app');
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const fmtDate = t => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

// ---------- state ----------
const S = { cards: {}, photos: [], meta: {} };
const urls = new Map();
const photoURL = p => { if (!urls.has(p.id)) urls.set(p.id, URL.createObjectURL(p.blob)); return urls.get(p.id); };
const cs = n => S.cards[n] || (S.cards[n] = { n, note: '', links: [], startedAt: null, completedAt: null });
const saveCard = n => DB.put('cards', S.cards[n], n);
const setMeta = (k, v) => { S.meta[k] = v; return DB.put('meta', v, k); };
const photosFor = (n, slot) => S.photos.filter(p => p.card === n && (slot === undefined || p.slot === slot)).sort((a, b) => a.added - b.added);
function status(n) {
  const c = cs(n);
  if (c.completedAt) return 'done';
  if (c.startedAt || c.note || c.links.length || photosFor(n).length) return 'active';
  return 'open';
}
const proofFilled = c => c.slots.every(s => photosFor(c.n, s.id).length > 0);

async function load() {
  const [cards, photos, mk, mv] = await Promise.all([DB.all('cards'), DB.all('photos'), DB.keys('meta'), DB.all('meta')]);
  cards.forEach(c => { S.cards[c.n] = c; });
  S.photos = photos;
  mk.forEach((k, i) => { S.meta[k] = mv[i]; });
}

// ---------- little pieces ----------
function wheel(cls = '') {
  let sp = '';
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8, c = Math.cos(a), s = Math.sin(a);
    sp += `<line x1="${(20 + 3 * c).toFixed(2)}" y1="${(20 + 3 * s).toFixed(2)}" x2="${(20 + 15.5 * c).toFixed(2)}" y2="${(20 + 15.5 * s).toFixed(2)}"/>`;
  }
  return `<svg class="wheel ${cls}" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width=".9" aria-hidden="true"><circle cx="20" cy="20" r="18.6" stroke-width="1.6"/><circle cx="20" cy="20" r="15.6"/>${sp}<circle cx="20" cy="20" r="3" stroke-width="1.2"/><polyline points="7.5,25 13.5,16 17.5,21 23,11.5 32.5,25" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}
const ICON = {
  cards: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="7" y="3" width="13" height="17" rx="2"/><path d="M4 7v12a2 2 0 0 0 2 2h10"/></svg>',
  gallery: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/></svg>',
  backup: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>',
  camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.8"/></svg>',
  share: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px"><path d="M12 3v12"/><path d="m8 7 4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>',
};

function cardFace(c, { stamp = null, fresh = false } = {}) {
  return `<div class="cardface"><div class="cf-in">
    <div class="cf-art"><img src="${c.img}" alt="">
      <span class="cf-num">${pad(c.n)}</span><span class="cf-wheel">${wheel()}</span>
      <span class="cf-cat">${esc(c.cat)}</span></div>
    <div class="cf-title"><h2>${esc(c.title).replace(/\n/g, '<br>')}</h2></div>
    <div class="cf-body">
      <div class="cf-label">The challenge</div><p>${esc(c.challenge)}</p>
      <div class="cf-label cf-proofl">Picture proof</div><p class="cf-proof">${esc(c.proof)}</p>
    </div>
    <div class="cf-tag">${esc(c.tag)}</div>
    <div class="cf-foot">ZAHND &nbsp;/&nbsp; CYCLING QUESTS &nbsp;/&nbsp; ${pad(c.n)} OF 11</div>
    ${stamp ? `<div class="cf-stamp${fresh ? ' fresh' : ''}"><b>Completed</b><span>${fmtDate(stamp)}</span></div>` : ''}
  </div></div>`;
}
const cardBack = () => `<div class="cardback"><div class="cb-in">
  <div class="cb-kick">The completely unofficial</div>
  <div class="cb-title">Tour de<br>Zahnd</div>
  ${wheel('cb-wheel')}
  <div class="cb-motto">Shuffle. Draw. Ride.</div>
  <div class="cb-sub">Eleven challenges.</div>
  <div class="cb-foot">Your next adventure is in the cards</div>
</div></div>`;

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2200);
}
function confetti() {
  const cols = ['#d4b47a', '#b0603a', '#2f5a4b', '#fbf4e2', '#e6c98f'];
  const box = document.createElement('div'); box.className = 'confetti';
  for (let i = 0; i < 70; i++) {
    const s = document.createElement('span');
    s.style.left = Math.random() * 100 + 'vw';
    s.style.background = cols[i % cols.length];
    s.style.animationDuration = 1.8 + Math.random() * 1.6 + 's';
    s.style.animationDelay = Math.random() * .4 + 's';
    s.style.setProperty('--r', (Math.random() * 1080 - 540) + 'deg');
    s.style.setProperty('--x', (Math.random() * 120 - 60) + 'px');
    box.appendChild(s);
  }
  document.body.appendChild(box); setTimeout(() => box.remove(), 4000);
}

// ---------- views ----------
function tabbar(active) {
  const t = (id, href, label) => `<a href="${href}" class="${active === id ? 'on' : ''}">${ICON[id]}<span>${label}</span></a>`;
  return `<nav class="tabbar">${t('cards', '#/', 'Cards')}${t('gallery', '#/gallery', 'Gallery')}${t('backup', '#/backup', 'Backup')}</nav>`;
}

function tile(c) {
  const st = status(c.n), np = photosFor(c.n).length;
  return `<a class="tile s-${st}" href="#/card/${c.n}">
    <div class="t-art"><img src="${c.img}" loading="lazy" alt=""><span class="t-num">${pad(c.n)}</span>
      ${st === 'done' ? '<span class="t-done">✓</span>' : ''}<span class="t-cat">${esc(c.cat)}</span></div>
    <div class="t-info"><span class="t-title">${esc(c.title.replace('\n', ' '))}</span>
      <span class="t-st">${st === 'done' ? 'Completed' : st === 'active' ? `In progress${np ? ` · ${np} 📷` : ''}` : 'Not started'}</span></div>
  </a>`;
}

function vHome() {
  const done = CARDS.filter(c => status(c.n) === 'done').length;
  const active = CARDS.filter(c => status(c.n) === 'active');
  const unsaved = S.photos.filter(p => p.added > (S.meta.lastBackup || 0)).length;
  const backupDue = unsaved >= 3 && Date.now() - (S.meta.lastBackup || 0) > 21 * 864e5;
  return `
  <header class="hero">
    <div class="kicker">The completely unofficial</div>
    <h1>Tour de Zahnd</h1>
    <div class="stages">${CARDS.map(c => `<a href="#/card/${c.n}" class="stage s-${status(c.n)}">${pad(c.n)}</a>`).join('')}</div>
    <div class="prog">${done === 11 ? '🏆 All eleven conquered!' : `<b>${done}</b> of 11 completed`}</div>
  </header>
  ${!standalone ? `<div class="note-box"><b>Install the app first.</b> ${isIOS ? `In Safari, tap ${ICON.share} <b>Share</b>, then <b>Add to Home Screen</b>.` : 'Use your browser menu and choose <b>Install app</b> / <b>Add to Home Screen</b>.'} Open it from the home screen icon so your proof photos are kept in the app.</div>` : ''}
  ${backupDue ? `<a class="note-box warn" href="#/backup"><b>${unsaved} photos aren't backed up yet.</b> Tap here to save a backup file.</a>` : ''}
  <button class="btn gold big draw" data-act="draw">${wheel('spin')}<span>Shuffle. Draw. Ride.</span></button>
  ${active.length ? `<h3 class="sec">On the road</h3><div class="rows">${active.map(c => `<a class="row" href="#/card/${c.n}"><img src="${c.img}" alt=""><span><small>${pad(c.n)} · ${esc(c.cat)}</small>${esc(c.title.replace('\n', ' '))}</span><em>${photosFor(c.n).length}/${c.slots.length + (c.slots.some(s => s.multi) ? '+' : '')} 📷</em></a>`).join('')}</div>` : ''}
  <h3 class="sec">All challenges</h3>
  <div class="grid">${CARDS.map(tile).join('')}</div>
  ${tabbar('cards')}`;
}

function slotHTML(c, s) {
  const ps = photosFor(c.n, s.id);
  const add = `data-act="add" data-card="${c.n}" data-slot="${s.id}"`;
  if (s.multi) {
    return `<div class="slot multi"><div class="slot-label">${esc(s.label)} <small>${ps.length ? `(${ps.length})` : ''}</small></div>
      <div class="multi-row">${ps.map(p => `<button class="thumb" data-act="view" data-id="${p.id}" style="background-image:url('${photoURL(p)}')" aria-label="View photo"></button>`).join('')}
      <button class="thumb add" ${add} aria-label="Add photo">+</button></div></div>`;
  }
  if (ps.length) {
    return `<button class="slot filled" data-act="view" data-id="${ps[ps.length - 1].id}"><img src="${photoURL(ps[ps.length - 1])}" alt=""><span class="slot-label">✓ ${esc(s.label)}</span></button>`;
  }
  return `<button class="slot empty" ${add}>${s.big ? `<span class="slot-big">${s.big}</span>` : ICON.camera}<span class="slot-label">${esc(s.label)}</span></button>`;
}

function linkLabel(u) {
  try {
    const h = new URL(u).hostname.replace(/^www\./, '');
    if (/strava/.test(h)) return ['Strava', 'strava'];
    if (/komoot/.test(h)) return ['Komoot', 'komoot'];
    if (/garmin/.test(h)) return ['Garmin', 'garmin'];
    return [h, 'other'];
  } catch { return [u, 'other']; }
}

function vCard(n, fresh) {
  const c = CARDS[n - 1]; if (!c) return vHome();
  const st = cs(n), filled = proofFilled(c);
  const prev = n > 1 ? n - 1 : 11, next = n < 11 ? n + 1 : 1;
  return `
  <div class="topbar"><a href="#/" class="back">‹ All cards</a>
    <span class="pager"><a href="#/card/${prev}" aria-label="Previous card">‹</a>${pad(n)} / 11<a href="#/card/${next}" aria-label="Next card">›</a></span></div>
  <div class="face-wrap">${cardFace(c, { stamp: st.completedAt, fresh })}</div>
  ${!st.startedAt && !st.completedAt && status(n) === 'open' ? `<button class="btn ghost wide" data-act="accept" data-card="${n}">Accept this challenge</button>` : ''}
  <section class="panel">
    <h3>Picture proof</h3><p class="hint">${esc(c.proof)}</p>
    <div class="slots">${c.slots.map(s => slotHTML(c, s)).join('')}</div>
  </section>
  <section class="panel ${c.gps ? 'gps' : ''}">
    <h3>${c.gps ? 'GPS proof' : 'Ride links'}</h3>
    <p class="hint">${c.gps ? 'Paste the link to your Strava or Komoot activity.' : 'Optional: add the ride from Strava or Komoot.'}</p>
    ${st.links.length ? `<ul class="links">${st.links.map((u, i) => { const [l, k] = linkLabel(u); return `<li><a class="lk lk-${k}" href="${esc(u)}" target="_blank" rel="noopener">${esc(l)} <small>${esc(u.replace(/^https?:\/\/(www\.)?/, '').slice(0, 42))}</small></a><button data-act="unlink" data-card="${n}" data-i="${i}" aria-label="Remove link">✕</button></li>`; }).join('')}</ul>` : ''}
    <form class="linkform" data-card="${n}"><input type="url" name="url" placeholder="https://www.strava.com/activities/…" inputmode="url" autocomplete="off" autocapitalize="off"><button class="btn small gold">Add</button></form>
  </section>
  <section class="panel"><h3>Notes</h3>
    <textarea data-note="${n}" placeholder="${esc(c.notePh)}" rows="3">${esc(st.note)}</textarea>
  </section>
  <div class="actions">
    ${st.completedAt
      ? `<div class="done-line">🏅 Completed on ${fmtDate(st.completedAt)}</div><button class="btn ghost" data-act="reopen" data-card="${n}">Reopen challenge</button>`
      : `<button class="btn gold big" data-act="complete" data-card="${n}">Mark as completed</button>
         ${filled ? '' : '<p class="hint center">All proof slots filled = maximum bragging rights.</p>'}`}
  </div>
  ${tabbar('cards')}`;
}

function vGallery() {
  const withPhotos = CARDS.filter(c => photosFor(c.n).length);
  return `<header class="hero small"><div class="kicker">Evidence locker</div><h1>Gallery</h1>
    <div class="prog"><b>${S.photos.length}</b> proof photo${S.photos.length === 1 ? '' : 's'}</div></header>
  ${withPhotos.length ? withPhotos.map(c => `<section class="gsec"><a class="gsec-h" href="#/card/${c.n}"><span>${pad(c.n)}</span>${esc(c.title.replace('\n', ' '))}${status(c.n) === 'done' ? ' <i>✓</i>' : ''}</a>
    <div class="ggrid">${photosFor(c.n).map(p => `<button class="thumb" data-act="view" data-id="${p.id}" style="background-image:url('${photoURL(p)}')" aria-label="View photo"></button>`).join('')}</div></section>`).join('')
    : `<div class="empty">${wheel()}<p>No proof yet.<br>Draw a card and go ride!</p></div>`}
  ${tabbar('gallery')}`;
}

function vBackup() {
  const last = S.meta.lastBackup;
  return `<header class="hero small"><div class="kicker">Keep it safe</div><h1>Backup</h1></header>
  <section class="panel">
    <h3>Your proof lives on this phone</h3>
    <p class="hint">Photos and progress are stored inside the app, not in the cloud. Save a backup file now and then (to Files / iCloud Drive) so nothing is lost if the phone is replaced or the app is removed.</p>
    <p class="stat">${S.photos.length} photos · ${CARDS.filter(c => status(c.n) === 'done').length}/11 completed<br>Last backup: <b>${last ? fmtDate(last) : 'never'}</b></p>
    <div id="bk-area"><button class="btn gold wide" data-act="prep-backup">Create backup file</button></div>
  </section>
  <section class="panel">
    <h3>Restore</h3>
    <p class="hint">Load a backup file. This replaces everything currently in the app.</p>
    <label class="btn ghost wide">Choose backup file…<input type="file" accept=".json,application/json" id="restore-in" hidden></label>
  </section>
  ${!standalone ? `<section class="panel"><h3>Install on your iPhone</h3><ol class="hint steps"><li>Open this page in <b>Safari</b>.</li><li>Tap ${ICON.share} <b>Share</b>.</li><li>Choose <b>Add to Home Screen</b>, then <b>Add</b>.</li><li>Always open the Tour from the new icon.</li></ol></section>` : ''}
  <section class="panel">
    <h3>Other</h3>
    <button class="btn ghost wide" data-act="show-welcome">Show the Christmas message again</button>
    <button class="btn danger wide" data-act="reset">Erase everything</button>
  </section>
  <p class="colophon">Tour de Zahnd · made with love${GIFT.from ? ` by ${esc(GIFT.from)}` : ''} · Christmas 2026</p>
  ${tabbar('backup')}`;
}

// ---------- overlays ----------
function overlay(html, cls = '') {
  closeOverlay();
  const o = document.createElement('div');
  o.className = 'overlay ' + cls; o.innerHTML = html;
  document.body.appendChild(o); document.body.classList.add('locked');
  return o;
}
function closeOverlay() { document.querySelectorAll('.overlay').forEach(o => o.remove()); document.body.classList.remove('locked'); }

function welcome() {
  const o = overlay(`
    <div class="w-top">🎄 A Christmas present${GIFT.to ? ` for <b>${esc(GIFT.to)}</b>` : ''} 🎄</div>
    <div class="flip" data-act="flip">
      <div class="flip-in">${cardBack()}
        <div class="flip-front giftcard"><div class="gc-in">
          <div class="gc-kick">${GIFT.to ? `For ${esc(GIFT.to)}` : 'For you'}</div>
          <div class="gc-msg">${esc(GIFT.message).replace(/\n/g, '<br>')}</div>
          ${GIFT.from ? `<div class="gc-from">— ${esc(GIFT.from)}</div>` : ''}
          ${wheel('gc-wheel')}
        </div></div>
      </div>
    </div>
    <p class="w-hint">Tap the card to open it</p>
    <button class="btn gold big w-go" data-act="welcome-done">Start the Tour</button>`, 'welcome');
  return o;
}

let drawn = null;
function pickCard() {
  const notDone = CARDS.filter(c => status(c.n) !== 'done');
  let pool = notDone.filter(c => status(c.n) === 'open');
  if (!pool.length) pool = notDone;
  if (pool.length > 1 && drawn) pool = pool.filter(c => c.n !== drawn.n);
  return pool[Math.floor(Math.random() * pool.length)] || null;
}
function openDraw() {
  drawn = null;
  const c = pickCard();
  if (!c) { overlay(`<div class="champ">🏆<h2>Tour de Zahnd champion</h2><p>All eleven challenges completed. Legendary.</p><button class="btn gold big" data-act="close">Admire the trophies</button></div>`); confetti(); return; }
  drawn = c;
  overlay(`
    <div class="flip shuffle" data-act="flip"><div class="flip-in">${cardBack()}<div class="flip-front">${cardFace(c)}</div></div></div>
    <p class="w-hint">Tap to reveal your challenge</p>
    <div class="draw-btns"><button class="btn ghost" data-act="redraw">Shuffle again</button><button class="btn gold" data-act="accept-drawn">Accept challenge</button></div>
    <button class="x" data-act="close" aria-label="Close">✕</button>`, 'draw-ov');
}
function redraw() {
  const f = $('.overlay .flip'); if (!f) return;
  f.classList.remove('flipped'); $('.overlay').classList.remove('revealed');
  setTimeout(() => {
    const c = pickCard(); if (!c) return; drawn = c;
    $('.overlay .flip-front').innerHTML = cardFace(c);
    f.classList.remove('shuffle'); void f.offsetWidth; f.classList.add('shuffle');
  }, 450);
}

function viewer(id) {
  const p = S.photos.find(x => x.id === id); if (!p) return;
  const c = CARDS[p.card - 1], s = c.slots.find(x => x.id === p.slot) || { label: '' };
  overlay(`<img class="v-img" src="${photoURL(p)}" alt="">
    <div class="v-cap"><b>${pad(c.n)} · ${esc(c.title.replace('\n', ' '))}</b><span>${esc(s.label)} · added ${fmtDate(p.added)}</span><small>Press and hold the photo to save or share it.</small></div>
    <div class="v-btns">${s.multi ? '' : `<button class="btn ghost small" data-act="add" data-card="${c.n}" data-slot="${s.id}">Replace</button>`}
      <button class="btn danger small" data-act="del-photo" data-id="${p.id}">Delete</button>
      <button class="btn gold small" data-act="close">Close</button></div>`, 'viewer');
}

// ---------- photos ----------
const fileIn = document.createElement('input');
fileIn.type = 'file'; fileIn.accept = 'image/*'; fileIn.hidden = true;
document.body.appendChild(fileIn);
let pending = null;

function shrink(file, max = 2048) {
  return new Promise(resolve => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      try {
        const sc = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.round(img.naturalWidth * sc), h = Math.round(img.naturalHeight * sc);
        const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
        cv.getContext('2d').drawImage(img, 0, 0, w, h);
        cv.toBlob(b => { URL.revokeObjectURL(url); resolve(b || file); }, 'image/jpeg', 0.85);
      } catch { URL.revokeObjectURL(url); resolve(file); }
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
    img.src = url;
  });
}
async function removePhoto(id) {
  await DB.del('photos', id);
  S.photos = S.photos.filter(p => p.id !== id);
  if (urls.has(id)) { URL.revokeObjectURL(urls.get(id)); urls.delete(id); }
}
fileIn.addEventListener('change', async () => {
  const files = [...fileIn.files]; fileIn.value = '';
  if (!files.length || !pending) return;
  const { card, slot } = pending, c = CARDS[card - 1], s = c.slots.find(x => x.id === slot);
  toast('Saving proof…');
  try {
    if (!s.multi) for (const p of photosFor(card, slot)) await removePhoto(p.id);
    for (const f of (s.multi ? files : files.slice(0, 1))) {
      const blob = await shrink(f);
      const p = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), card, slot, blob, added: Date.now() };
      await DB.put('photos', p); S.photos.push(p);
    }
    const st = cs(card); if (!st.startedAt) { st.startedAt = Date.now(); await saveCard(card); }
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    closeOverlay(); render();
    toast(proofFilled(c) && !cs(card).completedAt ? 'All proof collected! Ready to complete 🎉' : 'Proof saved 📸');
  } catch (e) { console.error(e); toast('Could not save that photo, please try again.'); }
});

// ---------- backup ----------
let backupFile = null;
const toDataURL = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); });
async function prepBackup() {
  const area = $('#bk-area'); area.innerHTML = '<p class="hint">Packing up your photos…</p>';
  const photos = [];
  for (const p of S.photos) photos.push({ id: p.id, card: p.card, slot: p.slot, added: p.added, data: await toDataURL(p.blob) });
  const data = { app: 'tour-de-zahnd', version: 1, exported: Date.now(), cards: Object.values(S.cards), meta: { welcomeSeen: true }, photos };
  const name = `tour-de-zahnd-backup-${new Date().toISOString().slice(0, 10)}.json`;
  backupFile = new File([JSON.stringify(data)], name, { type: 'application/json' });
  const mb = (backupFile.size / 1048576).toFixed(1);
  area.innerHTML = `<p class="hint">Backup ready (${mb} MB). ${isIOS ? 'Tap below, then choose <b>Save to Files</b>.' : ''}</p><button class="btn gold wide" data-act="save-backup">Save backup file</button>`;
}
async function saveBackup() {
  if (!backupFile) return;
  try {
    if (navigator.canShare && navigator.canShare({ files: [backupFile] })) {
      await navigator.share({ files: [backupFile], title: 'Tour de Zahnd backup' });
    } else {
      const a = document.createElement('a'); a.href = URL.createObjectURL(backupFile); a.download = backupFile.name;
      document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    }
    await setMeta('lastBackup', Date.now()); backupFile = null; render(); toast('Backup saved ✓');
  } catch (e) { if (e.name !== 'AbortError') toast('Backup was not saved.'); }
}
async function restore(file) {
  let data;
  try { data = JSON.parse(await file.text()); } catch { return toast('That file is not a Tour de Zahnd backup.'); }
  if (data.app !== 'tour-de-zahnd') return toast('That file is not a Tour de Zahnd backup.');
  if (!confirm(`Restore this backup (${data.photos.length} photos)? Everything currently in the app will be replaced.`)) return;
  toast('Restoring…');
  await DB.clear('photos'); await DB.clear('cards');
  urls.forEach(u => URL.revokeObjectURL(u)); urls.clear();
  S.cards = {}; S.photos = [];
  for (const c of data.cards) { S.cards[c.n] = c; await DB.put('cards', c, c.n); }
  for (const p of data.photos) {
    const blob = await (await fetch(p.data)).blob();
    const rec = { id: p.id, card: p.card, slot: p.slot, added: p.added, blob };
    await DB.put('photos', rec); S.photos.push(rec);
  }
  await setMeta('welcomeSeen', true); await setMeta('lastBackup', data.exported);
  render(); toast('Backup restored ✓');
}

// ---------- events ----------
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const act = el.dataset.act, n = +el.dataset.card;
  switch (act) {
    case 'flip': {
      if (el.classList.contains('flipped')) return;
      el.classList.add('flipped'); el.closest('.overlay').classList.add('revealed'); break;
    }
    case 'welcome-done': await setMeta('welcomeSeen', true); closeOverlay(); break;
    case 'show-welcome': welcome(); break;
    case 'draw': openDraw(); break;
    case 'redraw': redraw(); break;
    case 'close': closeOverlay(); break;
    case 'accept-drawn': {
      if (!drawn) return;
      const st = cs(drawn.n); if (!st.startedAt) { st.startedAt = Date.now(); await saveCard(drawn.n); }
      closeOverlay(); location.hash = '#/card/' + drawn.n; toast('Challenge accepted. Go ride! 🚴'); break;
    }
    case 'accept': cs(n).startedAt = Date.now(); await saveCard(n); render(); toast('Challenge accepted. Go ride! 🚴'); break;
    case 'add': pending = { card: n, slot: el.dataset.slot }; fileIn.multiple = !!CARDS[n - 1].slots.find(s => s.id === el.dataset.slot).multi; fileIn.click(); break;
    case 'view': viewer(el.dataset.id); break;
    case 'del-photo': if (confirm('Delete this proof photo?')) { await removePhoto(el.dataset.id); closeOverlay(); render(); toast('Photo deleted'); } break;
    case 'unlink': cs(n).links.splice(+el.dataset.i, 1); await saveCard(n); render(); break;
    case 'complete': {
      const st = cs(n); st.completedAt = Date.now(); if (!st.startedAt) st.startedAt = st.completedAt;
      await saveCard(n); render(true); scrollTo({ top: 0, behavior: 'smooth' }); confetti();
      const done = CARDS.filter(c => status(c.n) === 'done').length;
      toast(done === 11 ? '🏆 ALL ELEVEN! Tour de Zahnd champion!' : `Challenge complete! ${done} of 11 🏅`);
      break;
    }
    case 'reopen': if (confirm('Reopen this challenge? Your photos stay.')) { cs(n).completedAt = null; await saveCard(n); render(); } break;
    case 'prep-backup': prepBackup(); break;
    case 'save-backup': saveBackup(); break;
    case 'reset':
      if (confirm('Erase ALL progress and photos? This cannot be undone.') && confirm('Really erase everything?')) {
        await DB.clear('photos'); await DB.clear('cards');
        S.cards = {}; S.photos = []; urls.forEach(u => URL.revokeObjectURL(u)); urls.clear();
        location.hash = '#/'; render(); toast('Everything erased');
      }
      break;
  }
});
document.addEventListener('click', e => { const o = e.target.classList && e.target.classList.contains('viewer') && e.target; if (o) closeOverlay(); });
document.addEventListener('submit', async e => {
  const f = e.target.closest('.linkform'); if (!f) return;
  e.preventDefault();
  let u = f.url.value.trim(); if (!u) return;
  if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
  try { new URL(u); } catch { return toast("That doesn't look like a link."); }
  const n = +f.dataset.card, st = cs(n);
  st.links.push(u); if (!st.startedAt) st.startedAt = Date.now();
  await saveCard(n); render(); toast('Link added 🔗');
});
let noteT;
document.addEventListener('input', e => {
  const t = e.target.closest('[data-note]'); if (!t) return;
  const n = +t.dataset.note; cs(n).note = t.value;
  clearTimeout(noteT); noteT = setTimeout(() => saveCard(n), 400);
});
document.addEventListener('change', e => { if (e.target.id === 'restore-in' && e.target.files[0]) { restore(e.target.files[0]); e.target.value = ''; } });

// ---------- router ----------
let lastRoute = '', homeScroll = 0;
function render(fresh = false) {
  const h = location.hash.replace(/^#/, '') || '/';
  const m = h.match(/^\/card\/(\d+)/);
  if (lastRoute === '/' && h !== '/') homeScroll = scrollY;
  app.innerHTML = m ? vCard(+m[1], fresh) : h === '/gallery' ? vGallery() : h === '/backup' ? vBackup() : vHome();
  if (h !== lastRoute) scrollTo(0, h === '/' ? homeScroll : 0);
  lastRoute = h;
}
addEventListener('hashchange', () => { closeOverlay(); render(); });

(async () => {
  try { await load(); } catch (e) { console.error(e); }
  render();
  if (!S.meta.welcomeSeen) welcome();
})();

if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
