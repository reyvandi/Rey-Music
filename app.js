/* =========================================================
   MyMusic — semua fungsi aplikasi ada di file ini.
   Tampilan tiap tema ada di folder tema/ (pulse, orbit, grid).
   ========================================================= */

const APP_VERSION = 'v3'; // naikkan setiap update, samakan angkanya dengan sw.js
/* ---------- 1. ALAT BANTU ---------- */

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const monthKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const UNKNOWN = 'Artis tidak diketahui';

function fmtTime(s) {
  s = Math.max(0, Math.floor(s || 0));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), d = s % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(d).padStart(2, '0')}` : `${m}:${String(d).padStart(2, '0')}`;
}
function fmtLong(s) {
  const h = Math.floor(s / 3600), m = Math.round((s % 3600) / 60);
  if (h) return `${h} jam${m ? ' ' + m + ' mnt' : ''}`;
  return `${m} mnt`;
}
function fmtHours(s) {
  const h = s / 3600;
  if (h < 1) return `${Math.round(s / 60)} mnt`;
  return `${h < 10 ? h.toFixed(1).replace('.', ',') : Math.round(h)} jam`;
}
function fmtSize(b) {
  if (b > 1e9) return (b / 1e9).toFixed(2).replace('.', ',') + ' GB';
  if (b > 1e6) return (b / 1e6).toFixed(1).replace('.', ',') + ' MB';
  return Math.round(b / 1e3) + ' KB';
}
function fmtDate(t) {
  const d = new Date(t);
  return `${d.getDate()} ${BULAN[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`;
}
function hueOf(str) {
  let h = 0;
  for (const c of String(str)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % 360;
}
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove('show'), 2200);
}
const sortText = (a, b) => a.localeCompare(b, 'id', { sensitivity: 'base', numeric: true });

const ICON = {
  play: '<svg viewBox="0 0 24 24" class="fill"><path d="M7.5 4.8v14.4c0 .8.9 1.3 1.6.8l11-7.2a1 1 0 0 0 0-1.6l-11-7.2c-.7-.5-1.6 0-1.6.8Z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" class="fill"><rect x="5.5" y="4" width="4.6" height="16" rx="1.6"/><rect x="13.9" y="4" width="4.6" height="16" rx="1.6"/></svg>',
  next: '<svg viewBox="0 0 24 24" class="fill"><path d="M4.5 5.6v12.8c0 .8.9 1.2 1.5.8l9.3-6.4a1 1 0 0 0 0-1.6L6 4.8c-.6-.4-1.5 0-1.5.8Z"/><rect x="16.8" y="4.5" width="2.8" height="15" rx="1.4"/></svg>',
  prev: '<svg viewBox="0 0 24 24" class="fill"><path d="M19.5 5.6v12.8c0 .8-.9 1.2-1.5.8l-9.3-6.4a1 1 0 0 1 0-1.6L18 4.8c.6-.4 1.5 0 1.5.8Z"/><rect x="4.4" y="4.5" width="2.8" height="15" rx="1.4"/></svg>',
  shuffle: '<svg viewBox="0 0 24 24"><path d="M3 7h3.5c2 0 3.3 1 4.4 2.6l2.2 3.3c1.1 1.6 2.4 2.6 4.4 2.6H21"/><path d="M3 17h3.5c1.4 0 2.4-.5 3.3-1.4M14 8.4c.9-.9 1.9-1.4 3.4-1.4H21"/><path d="m18 4 3 3-3 3M18 12.5l3 3-3 3"/></svg>',
  repeat: '<svg viewBox="0 0 24 24"><path d="M4 11V9.5A3.5 3.5 0 0 1 7.5 6H20"/><path d="m17 3 3 3-3 3"/><path d="M20 13v1.5a3.5 3.5 0 0 1-3.5 3.5H4"/><path d="m7 21-3-3 3-3"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7.2-4.4-9.2-8.7C1.3 8 3.3 4.5 6.8 4.5c2.1 0 3.6 1.2 5.2 3.1 1.6-1.9 3.1-3.1 5.2-3.1 3.5 0 5.5 3.5 4 6.8C19.2 15.6 12 20 12 20Z"/></svg>',
  more: '<svg viewBox="0 0 24 24" class="fill"><circle cx="5.5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="18.5" cy="12" r="1.9"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  down: '<svg viewBox="0 0 24 24"><path d="m6 9.5 6 6 6-6"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M15 5.5 8.5 12l6.5 6.5"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
  queue: '<svg viewBox="0 0 24 24"><path d="M4 6h11M4 11h11M4 16h6"/><path d="M15 14.5v6l4.5-3-4.5-3Z" class="fillp"/></svg>',
  moon: '<svg viewBox="0 0 24 24"><path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1Z"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M4.5 7h15M10 11v6M14 11v6M6.5 7l.9 11.2A2 2 0 0 0 9.4 20h5.2a2 2 0 0 0 2-1.8L17.5 7M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7"/></svg>',
  edit: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/></svg>',
  info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.6v.2"/></svg>',
  mic: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4.5 20c1.2-3.5 4-5.5 7.5-5.5s6.3 2 7.5 5.5"/></svg>',
  list: '<svg viewBox="0 0 24 24"><path d="M4 6h12M4 11.5h12M4 17h7"/><path d="M18 14v7m-3.5-3.5h7"/></svg>',
  playNext: '<svg viewBox="0 0 24 24"><path d="M4 6.5h9M4 11.5h9M4 16.5h5"/><path d="M15 9.5v8l6-4-6-4Z"/></svg>',
  addQueue: '<svg viewBox="0 0 24 24"><path d="M4 6.5h12M4 11.5h12M4 16.5h7"/><path d="M18 13.5v7M14.5 17h7"/></svg>',
  sort: '<svg viewBox="0 0 24 24"><path d="M7 4v16M3.5 16.5 7 20l3.5-3.5M17 20V4M13.5 7.5 17 4l3.5 3.5"/></svg>',
  select: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="m8.2 12.2 2.6 2.6 5-5.3"/></svg>',
  music: '<svg viewBox="0 0 24 24"><path d="M9 18V5.5l11-2.5v12.5"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="15.5" r="3"/></svg>',
  upload: '<svg viewBox="0 0 24 24"><path d="M12 15.5V4M7.5 8.5 12 4l4.5 4.5"/><path d="M4.5 14.5v3A2.5 2.5 0 0 0 7 20h10a2.5 2.5 0 0 0 2.5-2.5v-3"/></svg>',
  fire: '<svg viewBox="0 0 24 24"><path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.7 3-5.6 3.6-9.3 2.2 1.3 3.4 3.4 3.5 5.6 1-1 1.6-2.4 1.6-3.8 2.6 1.8 4.3 4.6 4.3 7.5 0 3.6-2.6 6.2-6.5 6.2Z"/></svg>',
  spark: '<svg viewBox="0 0 24 24"><path d="M12 3.5c.6 4.3 2.8 6.5 7 7-4.2.6-6.4 2.8-7 7-.6-4.2-2.8-6.4-7-7 4.2-.5 6.4-2.7 7-7Z"/></svg>',
  history: '<svg viewBox="0 0 24 24"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4.5 9"/><path d="M4.5 4.5V9H9M12 8v4.3l3 1.8"/></svg>',
  dice: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="9" cy="9" r="1.2" class="fillp"/><circle cx="15" cy="15" r="1.2" class="fillp"/><circle cx="15" cy="9" r="1.2" class="fillp"/><circle cx="9" cy="15" r="1.2" class="fillp"/></svg>',
  grip: '<svg viewBox="0 0 24 24"><path d="M5 9h14M5 15h14"/></svg>',
  phone: '<svg viewBox="0 0 24 24"><rect x="6.5" y="2.8" width="11" height="18.4" rx="3"/><path d="M10.5 18h3"/></svg>',
  palette: '<svg viewBox="0 0 24 24"><path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.3 0 1.8-1 1.4-2-.5-1.1.3-2.3 1.5-2.3h1.8a3.8 3.8 0 0 0 3.8-3.8c0-4.9-3.8-8.9-8.5-8.9Z"/><circle cx="8" cy="11" r="1.2" class="fillp"/><circle cx="11.5" cy="7.6" r="1.2" class="fillp"/><circle cx="15.8" cy="9" r="1.2" class="fillp"/></svg>',
  disk: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="6.5" rx="7.5" ry="3"/><path d="M4.5 6.5v11c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-11M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"/></svg>',
  user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="4"/><path d="M4.5 20c1.2-3.5 4-5.5 7.5-5.5s6.3 2 7.5 5.5"/></svg>',
};

/* ---------- 2. DATABASE (IndexedDB: lagu, file audio, cover) ---------- */
const DB = {
  db: null,
  open() {
    return new Promise((res, rej) => {
      const r = indexedDB.open('mymusic', 1);
      r.onupgradeneeded = () => {
        const db = r.result;
        db.createObjectStore('songs', { keyPath: 'id' });
        db.createObjectStore('files');
        db.createObjectStore('covers');
      };
      r.onsuccess = () => { DB.db = r.result; res(); };
      r.onerror = () => rej(r.error);
    });
  },
  req(store, mode, fn) {
    return new Promise((res, rej) => {
      const tx = DB.db.transaction(store, mode);
      const r = fn(tx.objectStore(store));
      tx.oncomplete = () => res(r && r.result);
      tx.onerror = () => rej(tx.error);
      tx.onabort = () => rej(tx.error);
    });
  },
  get: (s, k) => DB.req(s, 'readonly', (o) => o.get(k)),
  all: (s) => DB.req(s, 'readonly', (o) => o.getAll()),
  put: (s, v, k) => DB.req(s, 'readwrite', (o) => (k === undefined ? o.put(v) : o.put(v, k))),
  del: (s, k) => DB.req(s, 'readwrite', (o) => o.delete(k)),
  clear: (s) => DB.req(s, 'readwrite', (o) => o.clear()),
};

/* ---------- 3. DATA (lagu di memori + pengaturan di localStorage) ---------- */
const KEY = 'mymusic-v1';
let songs = [];                 // daftar metadata lagu
const songMap = new Map();      // id -> lagu
const coverCache = new Map();   // id -> objectURL cover

function defaults() {
  return {
    name: 'Rey',
    favs: [],
    playlists: [],
    settings: { theme: 'pulse', accent: {}, sort: 'title', installSkip: false },
    play: { base: [], queue: [], index: 0, pos: 0, shuffle: false, repeat: 'off', src: 'Pustaka' },
    stats: { songs: {}, months: {}, hours: Array(24).fill(0), total: 0 },
  };
}
let S = defaults();
function loadState() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (raw) {
      const d = defaults();
      S = { ...d, ...raw, settings: { ...d.settings, ...raw.settings }, play: { ...d.play, ...raw.play }, stats: { ...d.stats, ...raw.stats } };
    }
  } catch { S = defaults(); }
}
function save() {
  clearTimeout(save.t);
  save.t = setTimeout(saveNow, 300);
}
function saveNow() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { toast('Gagal menyimpan pengaturan'); }
}
function indexSongs() {
  songMap.clear();
  songs.forEach((s) => songMap.set(s.id, s));
}
const isFav = (id) => S.favs.includes(id);
const plays = (id) => S.stats.songs[id]?.n || 0;
const lastPlayed = (id) => S.stats.songs[id]?.last || 0;

function sortedSongs(list = songs, mode = S.settings.sort) {
  const l = [...list];
  if (mode === 'artist') l.sort((a, b) => sortText(a.artist, b.artist) || sortText(a.title, b.title));
  else if (mode === 'added') l.sort((a, b) => b.addedAt - a.addedAt);
  else l.sort((a, b) => sortText(a.title, b.title));
  return l;
}
function autoList(kind) {
  const now = Date.now();
  if (kind === 'top') return songs.filter((s) => plays(s.id)).sort((a, b) => plays(b.id) - plays(a.id)).slice(0, 25);
  if (kind === 'new') return [...songs].sort((a, b) => b.addedAt - a.addedAt).slice(0, 25);
  if (kind === 'old') {
    return songs
      .map((s) => ({ s, t: lastPlayed(s.id) || s.addedAt }))
      .filter((x) => now - x.t > 30 * 864e5)
      .sort((a, b) => a.t - b.t)
      .map((x) => x.s);
  }
  return [];
}
const PL_AUTO = {
  'auto-top': { name: 'Sering diputar', icon: 'fire', kind: 'top', note: 'Lagu yang paling sering kamu putar' },
  'auto-new': { name: 'Baru ditambah', icon: 'spark', kind: 'new', note: '25 lagu terakhir yang kamu masukkan' },
  'auto-old': { name: 'Lama tak diputar', icon: 'history', kind: 'old', note: 'Tidak diputar lebih dari 30 hari' },
};
function playlistById(id) {
  if (id === 'fav') return { id, name: 'Favorit', fixed: true, songs: S.favs.filter((x) => songMap.has(x)) };
  if (PL_AUTO[id]) return { id, ...PL_AUTO[id], auto: true, songs: autoList(PL_AUTO[id].kind).map((s) => s.id) };
  const p = S.playlists.find((x) => x.id === id);
  return p ? { ...p, songs: p.songs.filter((x) => songMap.has(x)) } : null;
}

/* ---------- 4. MEMBACA FILE MP3 (judul, artis, album, cover) ---------- */
const syncsafe = (b, i) => ((b[i] & 0x7f) << 21) | ((b[i + 1] & 0x7f) << 14) | ((b[i + 2] & 0x7f) << 7) | (b[i + 3] & 0x7f);
const be32 = (b, i) => ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]) >>> 0;
const be24 = (b, i) => (b[i] << 16) | (b[i + 1] << 8) | b[i + 2];

function decodeText(bytes, enc) {
  try {
    let label = 'latin1';
    if (enc === 1) label = 'utf-16';
    else if (enc === 2) label = 'utf-16be';
    else if (enc === 3) label = 'utf-8';
    return new TextDecoder(label).decode(bytes).replace(/\0+$/g, '').split('\0')[0].trim();
  } catch { return ''; }
}
function readPicture(data, v22) {
  const enc = data[0];
  let p = 1, mime = 'image/jpeg';
  if (v22) {
    const fmt = String.fromCharCode(data[1], data[2], data[3]).toLowerCase();
    if (fmt === 'png') mime = 'image/png';
    p = 4;
  } else {
    let e = p;
    while (e < data.length && data[e] !== 0) e++;
    const m = new TextDecoder('latin1').decode(data.subarray(p, e)).toLowerCase();
    if (m.includes('png')) mime = 'image/png';
    p = e + 1;
  }
  p++; // jenis gambar
  if (enc === 1 || enc === 2) {
    while (p + 1 < data.length && !(data[p] === 0 && data[p + 1] === 0)) p += 2;
    p += 2;
  } else {
    while (p < data.length && data[p] !== 0) p++;
    p++;
  }
  return new Blob([data.subarray(p)], { type: mime });
}
async function readTags(file) {
  const t = {};
  try {
    const head = new Uint8Array(await file.slice(0, 10).arrayBuffer());
    if (head[0] === 0x49 && head[1] === 0x44 && head[2] === 0x33) {
      const ver = head[3], flags = head[5], size = syncsafe(head, 6);
      const buf = new Uint8Array(await file.slice(10, 10 + size).arrayBuffer());
      const v22 = ver === 2;
      let p = 0;
      if (flags & 0x40 && !v22) p = ver === 4 ? syncsafe(buf, 0) : be32(buf, 0) + 4;
      const hl = v22 ? 6 : 10;
      while (p + hl <= buf.length) {
        const id = String.fromCharCode(...buf.subarray(p, p + (v22 ? 3 : 4)));
        if (!/^[A-Z0-9]{3,4}$/.test(id)) break;
        const fs = v22 ? be24(buf, p + 3) : ver === 4 ? syncsafe(buf, p + 4) : be32(buf, p + 4);
        if (!fs || p + hl + fs > buf.length) break;
        const data = buf.subarray(p + hl, p + hl + fs);
        const txt = () => decodeText(data.subarray(1), data[0]);
        if (id === 'TIT2' || id === 'TT2') t.title = txt();
        else if (id === 'TPE1' || id === 'TP1') t.artist = txt();
        else if (id === 'TALB' || id === 'TAL') t.album = txt();
        else if (id === 'TXXX') { const [d, v] = readTxxx(data); if (d === 'MYMUSIC') { try { t.mm = JSON.parse(v); } catch {} } }
        else if ((id === 'APIC' || id === 'PIC') && !t.cover) t.cover = readPicture(data, v22);
        p += hl + fs;
      }
    }
    if (!t.title && file.size > 128) {
      const tail = new Uint8Array(await file.slice(file.size - 128).arrayBuffer());
      if (tail[0] === 0x54 && tail[1] === 0x41 && tail[2] === 0x47) {
        const d = (a, b) => new TextDecoder('latin1').decode(tail.subarray(a, b)).replace(/\0.*$/, '').trim();
        t.title = d(3, 33); t.artist = t.artist || d(33, 63); t.album = t.album || d(63, 93);
      }
    }
  } catch (e) { console.warn('tag', e); }
  return t;
}
function fromFileName(name) {
  const base = name.replace(/\.[^.]+$/, '').replace(/_/g, ' ').replace(/^\d{1,3}[\s.\-]+/, '').trim();
  const m = base.split(/\s+[-–—]\s+/);
  return m.length >= 2 ? { artist: m[0].trim(), title: m.slice(1).join(' - ').trim() } : { title: base };
}
function readDuration(file) {
  return new Promise((res) => {
    const a = new Audio();
    const url = URL.createObjectURL(file);
    const done = (v) => { clearTimeout(to); URL.revokeObjectURL(url); a.removeAttribute('src'); res(v); };
    const to = setTimeout(() => done(0), 8000);
    a.preload = 'metadata';
    a.onloadedmetadata = () => done(isFinite(a.duration) ? a.duration : 0);
    a.onerror = () => done(0);
    a.src = url;
  });
}
// cover diperkecil (maks 640px) supaya ringan + ambil warna dominannya
async function processCover(blob) {
  try {
    const img = await createImageBitmap(blob);
    const max = 640, k = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0, c.width, c.height);
    const s = document.createElement('canvas'); s.width = s.height = 24;
    const sg = s.getContext('2d', { willReadFrequently: true });
    sg.drawImage(img, 0, 0, 24, 24);
    const px = sg.getImageData(0, 0, 24, 24).data;
    let r = 0, gg = 0, b = 0, w = 0;
    for (let i = 0; i < px.length; i += 4) {
      const mx = Math.max(px[i], px[i + 1], px[i + 2]), mn = Math.min(px[i], px[i + 1], px[i + 2]);
      const sat = mx ? (mx - mn) / mx : 0, lum = mx / 255;
      const wt = 0.15 + sat * 2 * (lum > 0.15 && lum < 0.95 ? 1 : 0.2);
      r += px[i] * wt; gg += px[i + 1] * wt; b += px[i + 2] * wt; w += wt;
    }
    const color = [r / w, gg / w, b / w].map((v) => Math.round(v));
    const out = await new Promise((res) => c.toBlob(res, 'image/jpeg', 0.86));
    return { blob: out || blob, color };
  } catch { return null; }
}
function hslToRgb(h, s, l) {
  s /= 100; l /= 100;
  const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)].map((v) => Math.round(v * 255));
}

async function importFiles(input) {
  const picked = [...input];
  const items = [], jsons = [];
  for (const f of picked) {
    if (/\.zip$/i.test(f.name) || /zip/.test(f.type)) {
      try {
        const z = await unzipItems(f);
        items.push(...z.mp3);
        jsons.push(...z.json);
      } catch (e) { console.error(e); toast(`Zip tidak bisa dibaca: ${f.name}`); }
    } else if (/\.json$/i.test(f.name)) jsons.push({ name: f.name, get: async () => f });
    else if (/\.mp3$/i.test(f.name) || f.type === 'audio/mpeg') items.push({ name: f.name, size: f.size, get: async () => f });
  }
  if (!items.length && !jsons.length) return toast('Pilih file MP3 atau zip cadangan ya');
  const known = new Map(songs.map((s) => [songKey(s), s.id]));
  const restore = {};
  let added = 0, skipped = 0;
  const prog = openProgress(items.length || 1);
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    prog(i, it.name);
    const fk = `${it.name}|${it.size}`;
    if (known.has(fk)) { skipped++; continue; }
    try {
      const f = await it.get();
      const tags = await readTags(f);
      const mm = tags.mm;
      const key = mm?.key || fk;
      if (known.has(key)) { skipped++; applyMeta(known.get(key), mm, restore); continue; }
      const duration = await readDuration(f);
      const fn = fromFileName(it.name);
      const id = uid();
      const title = tags.title || fn.title || 'Tanpa judul';
      const artist = tags.artist || fn.artist || UNKNOWN;
      const song = { id, key, title, artist, album: tags.album || '', duration, size: f.size, fileName: mm?.file || it.name, addedAt: mm?.addedAt || Date.now() + i, hasCover: false, hue: hueOf(title + artist) };
      song.color = hslToRgb(song.hue, 85, 62);
      if (tags.cover) {
        const c = await processCover(tags.cover);
        if (c) { await DB.put('covers', c.blob, id); song.hasCover = true; song.color = c.color; }
      }
      await DB.put('files', f, id);
      await DB.put('songs', song);
      songs.push(song);
      songMap.set(id, song);
      known.set(key, id); known.set(fk, id);
      applyMeta(id, mm, restore);
      added++;
    } catch (e) {
      console.error(e);
      toast(`Gagal: ${it.name}`);
    }
  }
  finishRestore(restore);
  let restored = false;
  for (const j of jsons) restored = (await importData(j, known)) || restored;
  prog(items.length);
  saveNow();
  closeSheet();
  requestPersist();
  render(); renderMini();
  if (added) toast(`${added} lagu ditambahkan${skipped ? `, ${skipped} dobel dilewati` : ''}`);
  else if (skipped) toast(`Semua lagu sudah ada (${skipped} dobel)${restored ? ', data dipulihkan' : ''}`);
  else toast(restored ? 'Data playlist & statistik dipulihkan' : 'Tidak ada lagu baru');
}
async function requestPersist() {
  try { if (navigator.storage?.persist && !(await navigator.storage.persisted())) await navigator.storage.persist(); } catch {}
}

/* ---------- 5. COVER (dimuat saat terlihat) ---------- */
function coverHTML(song, cls = '') {
  if (!song) return `<div class="cv cv-gen ${cls}" style="--h:220"><b>♪</b></div>`;
  const st = `--h:${song.hue};--c:${song.color ? song.color.join(',') : '120,120,160'}`;
  if (song.hasCover) return `<div class="cv ${cls}" style="${st}"><img data-cover="${song.id}" alt=""></div>`;
  return `<div class="cv cv-gen ${cls}" style="${st}"><b>${esc((song.title[0] || '♪').toUpperCase())}</b></div>`;
}
function collageHTML(ids, cls = '') {
  const list = ids.slice(0, 4).map((id) => songMap.get(id)).filter(Boolean);
  if (list.length < 4) return coverHTML(list[0], cls);
  return `<div class="collage ${cls}">${list.map((s) => coverHTML(s)).join('')}</div>`;
}
async function coverURL(id) {
  if (coverCache.has(id)) return coverCache.get(id);
  const b = await DB.get('covers', id);
  if (!b) return '';
  const u = URL.createObjectURL(b);
  coverCache.set(id, u);
  return u;
}
const coverIO = 'IntersectionObserver' in window ? new IntersectionObserver((ents) => {
  ents.forEach((e) => {
    if (!e.isIntersecting) return;
    coverIO.unobserve(e.target);
    loadCoverImg(e.target);
  });
}, { rootMargin: '300px' }) : null;
async function loadCoverImg(img) {
  const u = await coverURL(img.dataset.cover);
  if (u) { img.src = u; img.onload = () => img.classList.add('in'); }
}
function hydrateCovers(root = document) {
  $$('img[data-cover]:not([src])', root).forEach((img) => (coverCache.has(img.dataset.cover) || !coverIO ? loadCoverImg(img) : coverIO.observe(img)));
}

/* ---------- 6. TEMA ---------- */
const THEMES = {};
const MM = {
  theme(def) { THEMES[def.id] = def; },
  get song() { return currentSong(); },
  get playing() { return !audio.paused; },
  cover: coverHTML, esc, fmtTime, ICON,
  isFav: (id) => isFav(id),
  plays: (id) => plays(id),
  queueInfo: () => ({ pos: S.play.index + 1, total: S.play.queue.length }),
};
window.MM = MM;
const theme = () => THEMES[S.settings.theme] || THEMES.pulse || Object.values(THEMES)[0];

function applyAccent() {
  const t = theme();
  if (!t) return;
  const id = S.settings.accent[t.id] || t.accents[0].id;
  const a = t.accents.find((x) => x.id === id) || t.accents[0];
  const root = document.documentElement.style;
  let a1 = a.a1, a2 = a.a2;
  if (a.dynamic) {
    const c = currentSong()?.color || [0, 229, 255];
    a1 = `rgb(${c.join(',')})`;
    a2 = `rgb(${c.map((v) => Math.round(v * 0.6)).join(',')})`;
  }
  root.setProperty('--a1', a1);
  root.setProperty('--a2', a2);
  root.setProperty('--a-ink', a.ink || '#06070A');
}
function setSongColor() {
  const c = currentSong()?.color || [90, 80, 200];
  document.documentElement.style.setProperty('--song', c.join(','));
}
function setTheme(id) {
  S.settings.theme = id;
  document.documentElement.dataset.theme = id;
  $('meta[name="theme-color"]').setAttribute('content', theme().bg || '#050608');
  applyAccent();
  save();
  render();
  renderMini();
  renderPlayer();
}
function switchTheme(id, ev) {
  if (id === S.settings.theme) return;
  const x = ev?.clientX ?? innerWidth / 2, y = ev?.clientY ?? innerHeight / 2;
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const done = () => {
    document.documentElement.classList.add('theme-enter');
    setTimeout(() => document.documentElement.classList.remove('theme-enter'), 1200);
    theme().onEnter?.();
  };
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setTheme(id); done(); return;
  }
  document.documentElement.classList.add('vt-theme');
  const vt = document.startViewTransition(() => setTheme(id));
  vt.ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 950, easing: 'cubic-bezier(.76,0,.24,1)', pseudoElement: '::view-transition-new(root)' }
    );
    document.documentElement.animate(
      { transform: ['scale(1)', 'scale(.94)'], filter: ['blur(0)', 'blur(6px)'], opacity: [1, 0.4] },
      { duration: 950, easing: 'cubic-bezier(.76,0,.24,1)', pseudoElement: '::view-transition-old(root)' }
    );
  }).catch(() => {});
  vt.finished.finally(() => { document.documentElement.classList.remove('vt-theme'); done(); });
}

/* ---------- 7. PEMUTAR ---------- */
const audio = document.getElementById('audio');
const P = { url: null, token: 0, loadedId: null, counted: false, listened: 0, lastT: 0, pre: null, timer: null, timerIv: null };

const currentId = () => S.play.queue[S.play.index];
const currentSong = () => songMap.get(currentId());

async function blobFor(id) {
  if (P.pre && P.pre.id === id) return P.pre.blob;
  return DB.get('files', id);
}
async function prefetchNext() {
  const q = S.play.queue;
  const nid = q[S.play.index + 1] ?? (S.play.repeat === 'all' ? q[0] : null);
  if (!nid || (P.pre && P.pre.id === nid)) return;
  try { P.pre = { id: nid, blob: await DB.get('files', nid) }; } catch {}
}
async function loadIndex(i, { play = true, pos = 0 } = {}) {
  const q = S.play.queue;
  if (!q.length) return;
  S.play.index = clamp(i, 0, q.length - 1);
  const id = currentId();
  const token = ++P.token;
  const blob = await blobFor(id);
  if (token !== P.token) return;
  if (!blob) {
    q.splice(S.play.index, 1);
    S.play.base = S.play.base.filter((x) => x !== id);
    if (q.length) return loadIndex(S.play.index, { play, pos: 0 });
    return stopAll();
  }
  if (P.url) URL.revokeObjectURL(P.url);
  P.url = URL.createObjectURL(blob);
  P.loadedId = id;
  P.counted = false; P.listened = 0; P.lastT = pos;
  audio.src = P.url;
  if (pos) audio.addEventListener('loadedmetadata', () => { audio.currentTime = pos; }, { once: true });
  if (play) audio.play().catch(() => {});
  S.play.pos = pos;
  save();
  onTrackChange();
  prefetchNext();
}
function onTrackChange() {
  setSongColor();
  applyAccent();
  renderMini();
  renderPlayer();
  updateMediaSession();
  markPlayingRows();
  theme()?.onTrack?.(currentSong());
}
function togglePlay() {
  if (!S.play.queue.length) return;
  if (P.loadedId !== currentId()) return loadIndex(S.play.index, { play: true, pos: S.play.pos });
  if (audio.paused) audio.play().catch(() => {});
  else audio.pause();
}
function next(auto = false) {
  const q = S.play.queue;
  if (!q.length) return;
  if (auto && P.timer?.mode === 'track') { clearTimer(); audio.pause(); toast('Timer tidur: musik dihentikan'); return; }
  if (auto && S.play.repeat === 'one') { audio.currentTime = 0; audio.play().catch(() => {}); return; }
  if (S.play.index < q.length - 1) return loadIndex(S.play.index + 1);
  if (S.play.repeat === 'all') return loadIndex(0);
  if (auto) { audio.pause(); audio.currentTime = 0; S.play.pos = 0; save(); toast('Antrean selesai'); renderPlayState(); return; }
  loadIndex(0, { play: false });
  toast('Kembali ke awal antrean');
}
function prev() {
  if (!S.play.queue.length) return;
  if (audio.currentTime > 3 || S.play.index === 0) { audio.currentTime = 0; return; }
  loadIndex(S.play.index - 1, { play: true });
}
function seekTo(sec) {
  if (P.loadedId !== currentId()) { S.play.pos = sec; return loadIndex(S.play.index, { play: false, pos: sec }); }
  audio.currentTime = clamp(sec, 0, audio.duration || currentSong()?.duration || 0);
  updateProgress(true);
}
function stopAll() {
  audio.pause();
  audio.removeAttribute('src');
  P.loadedId = null;
  S.play = { ...S.play, base: [], queue: [], index: 0, pos: 0 };
  save();
  renderMini(); renderPlayer(); closePlayer();
}

// cara memutar daftar lagu
function playList(ids, start = 0, src = 'Pustaka', { shuffle } = {}) {
  ids = ids.filter((id) => songMap.has(id));
  if (!ids.length) return toast('Belum ada lagu di sini');
  if (shuffle !== undefined) S.play.shuffle = shuffle;
  S.play.base = [...ids];
  S.play.src = src;
  if (S.play.shuffle) {
    const first = shuffle ? null : ids[start];
    const rest = smartShuffle(ids.filter((x) => x !== first));
    S.play.queue = first ? [first, ...rest] : rest;
    loadIndex(0);
  } else {
    S.play.queue = [...ids];
    loadIndex(start);
  }
}
function artistOf(id) { const a = songMap.get(id)?.artist; return a && a !== UNKNOWN ? a : id; }
// acak pintar: lagu yang baru diputar ditaruh belakang, artis sama tidak berurutan
function smartShuffle(ids) {
  const now = Date.now();
  const out = ids.map((id) => {
    const last = lastPlayed(id);
    const pen = last ? Math.max(0, 1 - (now - last) / (48 * 36e5)) : 0;
    return { id, k: Math.random() + pen * 1.3 };
  }).sort((a, b) => a.k - b.k).map((x) => x.id);
  for (let i = 1; i < out.length; i++) {
    if (artistOf(out[i]) === artistOf(out[i - 1])) {
      const j = out.findIndex((x, k) => k > i && artistOf(x) !== artistOf(out[i - 1]));
      if (j > 0) [out[i], out[j]] = [out[j], out[i]];
    }
  }
  return out;
}
function toggleShuffle() {
  const cur = currentId();
  S.play.shuffle = !S.play.shuffle;
  if (cur) {
    if (S.play.shuffle) {
      S.play.queue = [cur, ...smartShuffle(S.play.base.filter((x) => x !== cur))];
      S.play.index = 0;
    } else {
      S.play.queue = [...S.play.base];
      S.play.index = Math.max(0, S.play.queue.indexOf(cur));
    }
    P.pre = null; prefetchNext();
  }
  save(); renderPlayer();
  toast(S.play.shuffle ? 'Acak aktif' : 'Acak mati');
}
function cycleRepeat() {
  S.play.repeat = { off: 'all', all: 'one', one: 'off' }[S.play.repeat];
  save(); renderPlayer();
  toast({ off: 'Ulang mati', all: 'Ulang semua lagu', one: 'Ulang lagu ini' }[S.play.repeat]);
}
function syncBase() { if (!S.play.shuffle) S.play.base = [...S.play.queue]; }
function playNextIds(ids) {
  ids = ids.filter((id) => songMap.has(id));
  if (!S.play.queue.length) return playList(ids, 0, 'Antrean');
  const cur = currentId();
  S.play.queue = S.play.queue.filter((x, i) => i <= S.play.index || !ids.includes(x));
  S.play.queue.splice(S.play.index + 1, 0, ...ids.filter((x) => x !== cur));
  if (S.play.shuffle) S.play.base.push(...ids.filter((x) => !S.play.base.includes(x)));
  syncBase(); P.pre = null; prefetchNext(); save();
  toast(ids.length > 1 ? `${ids.length} lagu diputar berikutnya` : 'Diputar berikutnya');
}
function playNow(id) {
  if (!S.play.queue.length) return playList([id], 0, 'Antrean');
  S.play.queue = S.play.queue.filter((x, i) => i <= S.play.index || x !== id);
  S.play.queue.splice(S.play.index + 1, 0, id);
  if (S.play.shuffle && !S.play.base.includes(id)) S.play.base.push(id);
  syncBase();
  loadIndex(S.play.index + 1);
}
function enqueueIds(ids) {
  ids = ids.filter((id) => songMap.has(id));
  if (!S.play.queue.length) return playList(ids, 0, 'Antrean');
  S.play.queue.push(...ids);
  if (S.play.shuffle) S.play.base.push(...ids);
  syncBase(); prefetchNext(); save();
  toast(ids.length > 1 ? `${ids.length} lagu masuk antrean` : 'Masuk antrean');
}

// timer tidur
function setTimer(mode, min) {
  clearTimer();
  if (mode === 'min') P.timer = { mode, end: Date.now() + min * 60000 };
  else if (mode === 'track') P.timer = { mode };
  if (P.timer?.mode === 'min') P.timerIv = setInterval(checkTimer, 1000);
  renderPlayer();
  toast(mode === 'min' ? `Musik berhenti dalam ${min} menit` : mode === 'track' ? 'Berhenti setelah lagu ini' : 'Timer tidur mati');
}
function clearTimer() { clearInterval(P.timerIv); P.timer = null; }
function checkTimer() {
  if (P.timer?.mode !== 'min') return;
  const left = P.timer.end - Date.now();
  const el = $('#timerLeft');
  if (el) el.textContent = fmtTime(left / 1000);
  if (left <= 0) { clearTimer(); audio.pause(); renderPlayer(); toast('Timer tidur: musik dihentikan'); }
}

// statistik
function trackStats() {
  const t = audio.currentTime, d = t - P.lastT;
  P.lastT = t;
  if (audio.paused || d <= 0 || d > 2) return;
  const st = S.stats, mk = monthKey();
  const m = (st.months[mk] ||= { secs: 0, plays: 0, songs: {}, artists: {}, hours: Array(24).fill(0) });
  m.secs += d; st.total += d;
  const h = new Date().getHours();
  m.hours[h] += d; st.hours[h] += d;
  P.listened += d;
  const song = currentSong();
  const dur = audio.duration || song?.duration || 0;
  if (!P.counted && song && (P.listened >= 30 || (dur && P.listened >= dur * 0.5))) {
    P.counted = true;
    const s = (st.songs[song.id] ||= { n: 0, last: 0 });
    s.n++; s.last = Date.now();
    m.plays++;
    m.songs[song.id] = (m.songs[song.id] || 0) + 1;
    if (song.artist !== UNKNOWN) m.artists[song.artist] = (m.artists[song.artist] || 0) + 1;
  }
}

// iPhone: "buka kunci" pemutar di sentuhan pertama supaya lagu bisa diputar
// setelah memuat file (dan lanjut otomatis ke lagu berikutnya di latar belakang)
let unlocked = false;
function silentWav() {
  const n = 4000, b = new ArrayBuffer(44 + n), v = new DataView(b);
  const w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVE'); w(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
  w(36, 'data'); v.setUint32(40, n, true); new Uint8Array(b, 44).fill(128);
  return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
}
function unlockAudio() {
  if (unlocked) return;
  unlocked = true;
  if (audio.src) return;
  audio.src = silentWav();
  audio.play().then(() => { if (!P.loadedId) audio.pause(); }).catch(() => {});
}
document.addEventListener('touchend', unlockAudio, true);
document.addEventListener('click', unlockAudio, true);
const isSong = () => !!P.url && audio.src === P.url;

// event audio
let lastSave = 0, lastPos = 0;
audio.addEventListener('timeupdate', () => {
  if (!isSong()) return;
  trackStats();
  S.play.pos = audio.currentTime;
  if (Date.now() - lastSave > 4000) { lastSave = Date.now(); saveNow(); }
  updateProgress();
  checkTimer();
  if (Date.now() - lastPos > 5000) { lastPos = Date.now(); setPositionState(); }
});
audio.addEventListener('play', () => { if (isSong()) renderPlayState(); });
audio.addEventListener('pause', () => { renderPlayState(); if (isSong()) saveNow(); });
audio.addEventListener('ended', () => { if (isSong()) next(true); });
audio.addEventListener('loadedmetadata', () => { if (isSong()) { updateProgress(true); setPositionState(); } });
audio.addEventListener('error', () => { if (isSong()) toast('Lagu ini tidak bisa diputar'); });
window.addEventListener('pagehide', saveNow);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });

/* ---------- 8. KONTROL LAYAR KUNCI (Media Session) ---------- */
let artCache = { id: null, src: '' };
async function artworkFor(song) {
  if (artCache.id === song.id) return artCache.src;
  let src = '';
  if (song.hasCover) {
    const b = await DB.get('covers', song.id);
    if (b) src = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
  }
  if (!src) {
    const c = document.createElement('canvas'); c.width = c.height = 512;
    const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 512, 512);
    gr.addColorStop(0, `hsl(${song.hue},90%,62%)`); gr.addColorStop(1, `hsl(${(song.hue + 70) % 360},80%,35%)`);
    g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    g.fillStyle = 'rgba(255,255,255,.9)'; g.font = '700 220px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText((song.title[0] || '♪').toUpperCase(), 256, 270);
    src = c.toDataURL('image/jpeg', 0.85);
  }
  artCache = { id: song.id, src };
  return src;
}
async function updateMediaSession() {
  if (!('mediaSession' in navigator)) return;
  const s = currentSong();
  if (!s) { navigator.mediaSession.metadata = null; return; }
  const meta = { title: s.title, artist: s.artist === UNKNOWN ? '' : s.artist, album: s.album || 'MyMusic' };
  navigator.mediaSession.metadata = new MediaMetadata(meta);
  const src = await artworkFor(s);
  if (currentSong() === s) navigator.mediaSession.metadata = new MediaMetadata({ ...meta, artwork: [{ src, sizes: '512x512', type: 'image/jpeg' }] });
}
function setPositionState() {
  try {
    if (navigator.mediaSession?.setPositionState && audio.duration && isFinite(audio.duration)) {
      navigator.mediaSession.setPositionState({ duration: audio.duration, position: Math.min(audio.currentTime, audio.duration), playbackRate: 1 });
    }
  } catch {}
}
function setupMediaSession() {
  if (!('mediaSession' in navigator)) return;
  const ms = navigator.mediaSession;
  const h = (a, f) => { try { ms.setActionHandler(a, f); } catch {} };
  h('play', () => togglePlay());
  h('pause', () => audio.pause());
  h('previoustrack', () => prev());
  h('nexttrack', () => next());
  h('seekto', (e) => seekTo(e.seekTime));
  h('seekbackward', (e) => seekTo(audio.currentTime - (e.seekOffset || 10)));
  h('seekforward', (e) => seekTo(audio.currentTime + (e.seekOffset || 10)));
}

/* ---------- 9. HALAMAN ---------- */
let route = 'beranda', routeArg = '';
let libFilter = 'all', libQuery = '';
let selectMode = false;
const selected = new Set();
const scrollMem = {};

function parseHash() {
  const h = decodeURIComponent(location.hash.slice(1) || 'beranda');
  const [r, ...rest] = h.split('/');
  return [r || 'beranda', rest.join('/')];
}
const PAGES = {
  beranda: { tab: 'beranda', render: pageHome },
  pustaka: { tab: 'pustaka', render: pageLibrary },
  artis: { tab: 'pustaka', render: pageArtist, back: '#pustaka' },
  playlist: { tab: 'playlist', render: (arg) => (arg ? pagePlaylist(arg) : pagePlaylists()), backIfArg: '#playlist' },
  menu: { tab: 'menu', render: pageMenu },
};

function render() {
  const view = $('#view');
  const key = route + '/' + routeArg;
  const [r, arg] = parseHash();
  if (r + '/' + arg !== key) scrollMem[key] = view.scrollTop;
  route = PAGES[r] ? r : 'beranda'; routeArg = arg;
  if (route !== 'pustaka') { selectMode = false; selected.clear(); }
  const page = PAGES[route];
  const out = page.render(routeArg);
  const back = page.back || (page.backIfArg && routeArg ? page.backIfArg : '');
  $('#top').innerHTML = `
    ${back ? `<a class="top-back" href="${back}" aria-label="Kembali">${ICON.back}</a>` : ''}
    <h1 class="top-title" data-text="${esc(out.title)}">${esc(out.title)}</h1>
    <div class="top-actions">${out.actions || ''}</div>`;
  document.documentElement.dataset.route = route;
  document.documentElement.dataset.hero = out.html.includes('class="pl-head"') || route === 'beranda' ? '1' : '';
  view.innerHTML = out.html;
  view.scrollTop = scrollMem[route + '/' + routeArg] || 0;
  document.documentElement.classList.toggle('scrolled', view.scrollTop > (route === 'beranda' ? 90 : 300));
  $$('.nav a').forEach((a) => a.classList.toggle('on', a.dataset.tab === page.tab));
  moveNavBlob();
  setTimeout(moveNavBlob, 480);
  hydrateCovers(view);
  markPlayingRows();
  renderSelectBar();
  out.after?.();
}
function moveNavBlob() {
  const on = $('.nav a.on'), blob = $('.nav-blob');
  if (!on || !blob) return;
  const nr = $('#nav').getBoundingClientRect(), r = on.getBoundingClientRect();
  blob.style.setProperty('--x', `${r.left - nr.left}px`);
  blob.style.setProperty('--w', `${r.width}px`);
}

// baris lagu
function songRow(s, i, ctx = '') {
  const sel = selectMode && selected.has(s.id);
  return `<div class="row ${sel ? 'sel' : ''}" data-act="row" data-i="${i}" data-id="${s.id}" ${ctx ? `data-ctx="${ctx}"` : ''}>
    ${selectMode ? `<span class="row-check">${ICON.check}</span>` : `<span class="row-n">${i + 1}</span>`}
    ${coverHTML(s, 'row-cv')}
    <div class="row-t"><b>${esc(s.title)}</b><span>${isFav(s.id) ? '<i class="row-fav">♥</i>' : ''}${esc(s.artist)}</span></div>
    <span class="row-d">${fmtTime(s.duration)}</span>
    <span class="row-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
    ${selectMode ? '' : `<button class="row-more" data-act="more" data-id="${s.id}" ${ctx ? `data-ctx="${ctx}"` : ''} aria-label="Pilihan">${ICON.more}</button>`}
  </div>`;
}
function markPlayingRows() {
  const id = currentId();
  $$('.row, .tile').forEach((r) => r.classList.toggle('playing', !!id && r.dataset.id === id));
}
const listHTML = (list, ctx) => (list.length ? `<div class="rows">${list.map((s, i) => songRow(s, i, ctx)).join('')}</div>` : '');

// --- Beranda ---
function greeting() {
  const h = new Date().getHours();
  if (h >= 4 && h < 10) return ['Selamat pagi', 'Mulai hari dengan lagu yang bikin semangat.'];
  if (h >= 10 && h < 15) return ['Selamat siang', 'Siang-siang gini, enaknya yang santai.'];
  if (h >= 15 && h < 18) return ['Selamat sore', 'Waktunya rehat sebentar dari tugas.'];
  if (h >= 18 && h < 22) return ['Selamat malam', 'Malam di kos, playlist mode on.'];
  return ['Masih melek', 'Teman begadang siap menemani.'];
}
function shelf(title, list, src, icon) {
  if (!list.length) return '';
  const ids = list.map((s) => s.id);
  return `<section class="shelf">
    <h2 class="sec-title">${ICON[icon] || ''}<span>${title}</span></h2>
    <div class="shelf-scroll">${list.slice(0, 15).map((s, i) => `
      <button class="tile" data-act="play-ids" data-ids="${ids.join(',')}" data-i="${i}" data-src="${esc(src)}" data-id="${s.id}">
        ${coverHTML(s, 'tile-cv')}<b>${esc(s.title)}</b><span>${esc(s.artist)}</span>
      </button>`).join('')}</div>
  </section>`;
}
function installCard() {
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (!ios || standalone || S.settings.installSkip) return '';
  return `<section class="install">
    <div class="install-ic">${ICON.phone}</div>
    <div><b>Pasang MyMusic ke Home Screen</b>
    <p>Supaya lagumu tidak terhapus otomatis oleh Safari. Ketuk tombol <b>Bagikan</b> di Safari, lalu pilih <b>Tambah ke Layar Utama</b>.</p>
    <button class="btn ghost sm" data-act="install-skip">Lewati</button></div>
  </section>`;
}
function pageHome() {
  const [g, note] = greeting();
  if (!songs.length) {
    return {
      title: 'Beranda',
      html: `<section class="hello"><p class="hello-sub">${g}, ${esc(S.name)}</p><h2 class="hello-title">Ayo isi musikmu</h2></section>
      ${installCard()}
      <section class="empty">
        <div class="empty-orb">${ICON.music}</div>
        <h3>Belum ada lagu</h3>
        <p>Pilih banyak lagu sekaligus dari folder <b>Musik</b> di aplikasi Files. Lagu dobel otomatis dilewati.</p>
        <button class="btn primary big" data-act="add">${ICON.upload}<span>Tambah lagu pertamamu</span></button>
      </section>`,
    };
  }
  const cur = currentSong();
  const pos = S.play.pos || 0;
  const m = S.stats.months[monthKey()] || { secs: 0, plays: 0, songs: {}, artists: {}, hours: Array(24).fill(0) };
  const topSongId = Object.entries(m.songs).sort((a, b) => b[1] - a[1])[0];
  const topArtist = Object.entries(m.artists).sort((a, b) => b[1] - a[1])[0];
  const hours = S.stats.hours;
  const maxH = Math.max(...hours);
  const peak = hours.indexOf(maxH);
  const top = autoList('top'), fresh = autoList('new'), old = autoList('old');
  return {
    title: 'Beranda',
    actions: `<button class="ic-btn" data-act="add" aria-label="Tambah lagu">${ICON.plus}</button>`,
    html: `
    <section class="hello"><p class="hello-sub">${g}, ${esc(S.name)}</p><h2 class="hello-title">Mau dengar apa?</h2><p class="hello-note">${note}</p></section>
    ${installCard()}
    ${cur ? `<section class="resume" data-act="resume" data-id="${cur.id}">
      ${coverHTML(cur, 'resume-cv')}
      <div class="resume-t"><small>Lanjutkan</small><b>${esc(cur.title)}</b><span>${esc(cur.artist)}</span>
        <div class="resume-bar"><i style="width:${cur.duration ? clamp((pos / cur.duration) * 100, 0, 100) : 0}%"></i></div>
        <em>${fmtTime(pos)} / ${fmtTime(cur.duration)}</em></div>
      <span class="resume-play">${!audio.paused && P.loadedId === cur.id ? ICON.pause : ICON.play}</span>
    </section>` : ''}
    <section class="mix">
      <button class="mix-btn" data-act="mix" data-mix="all">${ICON.shuffle}<span>Acak semua</span><small>${songs.length} lagu</small></button>
      <button class="mix-btn" data-act="mix" data-mix="fav">${ICON.heart}<span>Acak favorit</span><small>${S.favs.length} lagu</small></button>
      <button class="mix-btn" data-act="mix" data-mix="rare">${ICON.dice}<span>Jarang diputar</span><small>temukan lagi</small></button>
    </section>
    ${shelf('Sering kamu putar', top, 'Sering diputar', 'fire')}
    ${shelf('Baru ditambah', fresh, 'Baru ditambah', 'spark')}
    ${shelf('Lama tak didengar', old, 'Lama tak diputar', 'history')}
    <section class="recap">
      <h2 class="sec-title">${ICON.spark}<span>Ringkasan ${BULAN[new Date().getMonth()]}</span></h2>
      <div class="recap-grid">
        <div class="stat"><small>Waktu dengar</small><b>${fmtHours(m.secs)}</b></div>
        <div class="stat"><small>Lagu diputar</small><b>${m.plays}×</b></div>
        <div class="stat wide"><small>Lagu teratas</small><b>${topSongId && songMap.get(topSongId[0]) ? esc(songMap.get(topSongId[0]).title) + ` <em>${topSongId[1]}×</em>` : '<em>Belum ada</em>'}</b></div>
        <div class="stat wide"><small>Artis teratas</small><b>${topArtist ? esc(topArtist[0]) + ` <em>${topArtist[1]}×</em>` : '<em>Belum ada</em>'}</b></div>
      </div>
    </section>
    <section class="hours">
      <h2 class="sec-title">${ICON.history}<span>Jam favoritmu</span></h2>
      <p class="hours-note">${maxH > 60 ? `Kamu paling sering dengar musik jam <b>${String(peak).padStart(2, '0')}.00–${String((peak + 1) % 24).padStart(2, '0')}.00</b>` : 'Grafik ini terisi setelah kamu sering memutar lagu.'}</p>
      <div class="hours-bars">${hours.map((v, i) => `<i class="${i === peak && maxH > 60 ? 'peak' : ''}" style="--v:${maxH ? Math.max(0.06, v / maxH) : 0.06}"></i>`).join('')}</div>
      <div class="hours-axis"><span>00</span><span>06</span><span>12</span><span>18</span><span>23</span></div>
    </section>`,
  };
}

// --- Pustaka ---
function libList() {
  let list = libFilter === 'fav' ? songs.filter((s) => isFav(s.id)) : songs;
  const q = libQuery.trim().toLowerCase();
  if (q) list = list.filter((s) => (s.title + ' ' + s.artist + ' ' + s.album).toLowerCase().includes(q));
  return sortedSongs(list);
}
const SORT_LABEL = { title: 'Judul A–Z', artist: 'Artis A–Z', added: 'Baru ditambah' };
function pageLibrary() {
  const list = libList();
  return {
    title: 'Pustaka',
    actions: songs.length ? `<button class="ic-btn ${selectMode ? 'on' : ''}" data-act="select" aria-label="Pilih">${ICON.select}</button><button class="ic-btn" data-act="add" aria-label="Tambah lagu">${ICON.plus}</button>` : `<button class="ic-btn" data-act="add" aria-label="Tambah lagu">${ICON.plus}</button>`,
    html: songs.length ? `
      <label class="search">${ICON.search}<input id="libSearch" type="search" placeholder="Cari lagu, artis, album" value="${esc(libQuery)}" autocomplete="off"></label>
      <div class="chips">
        <button class="chip ${libFilter === 'all' ? 'on' : ''}" data-act="filter" data-f="all">Semua · ${songs.length}</button>
        <button class="chip ${libFilter === 'fav' ? 'on' : ''}" data-act="filter" data-f="fav">♥ Favorit · ${S.favs.filter((x) => songMap.has(x)).length}</button>
      </div>
      <div class="list-bar">
        <button class="link" data-act="sort">${ICON.sort}<span>${SORT_LABEL[S.settings.sort]}</span></button>
        <button class="link" data-act="lib-shuffle">${ICON.shuffle}<span>Acak</span></button>
      </div>
      <div id="libList">${list.length ? listHTML(list, 'lib') : '<p class="muted center pad">Tidak ada lagu yang cocok.</p>'}</div>`
      : `<section class="empty"><div class="empty-orb">${ICON.music}</div><h3>Pustaka masih kosong</h3><p>Masukkan lagu MP3 dari aplikasi Files.</p><button class="btn primary big" data-act="add">${ICON.upload}<span>Tambah lagu</span></button></section>`,
    after() {
      const inp = $('#libSearch');
      if (!inp) return;
      inp.oninput = () => {
        libQuery = inp.value;
        const l = libList();
        $('#libList').innerHTML = l.length ? listHTML(l, 'lib') : '<p class="muted center pad">Tidak ada lagu yang cocok.</p>';
        hydrateCovers($('#libList')); markPlayingRows();
      };
    },
  };
}
function renderSelectBar() {
  let bar = $('#selbar');
  if (!selectMode) { bar?.remove(); document.documentElement.classList.remove('selecting'); return; }
  document.documentElement.classList.add('selecting');
  if (!bar) { bar = document.createElement('div'); bar.id = 'selbar'; bar.className = 'selbar'; document.body.appendChild(bar); }
  const n = selected.size;
  bar.innerHTML = `<span class="selbar-n">${n} dipilih</span>
    <button data-act="sel-all">Semua</button>
    <button data-act="sel-queue" ${n ? '' : 'disabled'}>${ICON.addQueue}<span>Antrean</span></button>
    <button data-act="sel-pl" ${n ? '' : 'disabled'}>${ICON.list}<span>Playlist</span></button>
    <button data-act="sel-swap" ${n ? '' : 'disabled'}>${ICON.swap}<span>Tukar</span></button>
    <button data-act="sel-del" class="danger" ${n ? '' : 'disabled'}>${ICON.trash}<span>Hapus</span></button>`;
}

// --- Artis ---
function pageArtist(name) {
  const list = sortedSongs(songs.filter((s) => s.artist === name), 'title');
  const total = list.reduce((a, s) => a + s.duration, 0);
  return {
    title: name,
    html: `<section class="pl-head">
        ${collageHTML(list.map((s) => s.id), 'pl-art round')}
        <div class="pl-info"><small>Artis</small><h2>${esc(name)}</h2><p>${list.length} lagu · ${fmtLong(total)}</p></div>
        <div class="pl-btns">
          <button class="btn primary" data-act="pl-play" data-ids="${list.map((s) => s.id).join(',')}" data-src="${esc(name)}">${ICON.play}<span>Putar</span></button>
          <button class="btn ghost" data-act="pl-shuffle" data-ids="${list.map((s) => s.id).join(',')}" data-src="${esc(name)}">${ICON.shuffle}<span>Acak</span></button>
        </div>
      </section>${listHTML(list, 'artist')}`,
  };
}

// --- Playlist ---
function pagePlaylists() {
  const fav = playlistById('fav');
  return {
    title: 'Playlist',
    actions: `<button class="ic-btn" data-act="pl-new" aria-label="Playlist baru">${ICON.plus}</button>`,
    html: `
      <h2 class="sec-title">${ICON.spark}<span>Otomatis</span></h2>
      <div class="auto-row">${Object.entries(PL_AUTO).map(([id, p]) => `
        <a class="auto" href="#playlist/${id}" data-kind="${p.kind}"><span class="auto-ic">${ICON[p.icon]}</span><b>${p.name}</b><small>${autoList(p.kind).length} lagu</small></a>`).join('')}</div>
      <h2 class="sec-title">${ICON.list}<span>Buatanmu</span></h2>
      <div class="pl-grid">
        <a class="pl-card fav" href="#playlist/fav"><div class="pl-cv fav-cv">${ICON.heart}</div><b>Favorit</b><small>${fav.songs.length} lagu</small></a>
        ${S.playlists.map((p) => {
          const ids = p.songs.filter((x) => songMap.has(x));
          return `<a class="pl-card" href="#playlist/${p.id}">${ids.length ? collageHTML(ids, 'pl-cv') : `<div class="pl-cv empty-cv">${ICON.music}</div>`}<b>${esc(p.name)}</b><small>${ids.length} lagu</small></a>`;
        }).join('')}
        <button class="pl-card new" data-act="pl-new"><div class="pl-cv new-cv">${ICON.plus}</div><b>Playlist baru</b><small>Buat sendiri</small></button>
      </div>`,
  };
}
function pagePlaylist(id) {
  const p = playlistById(id);
  if (!p) return { title: 'Playlist', html: '<p class="muted center pad">Playlist tidak ditemukan.</p>' };
  const list = p.songs.map((x) => songMap.get(x)).filter(Boolean);
  const total = list.reduce((a, s) => a + s.duration, 0);
  const user = !p.auto && !p.fixed;
  const ids = list.map((s) => s.id).join(',');
  return {
    title: p.name,
    actions: user ? `<button class="ic-btn" data-act="pl-menu" data-pl="${id}" aria-label="Pilihan playlist">${ICON.more}</button>` : '',
    html: `<section class="pl-head">
        ${id === 'fav' ? `<div class="pl-art fav-cv">${ICON.heart}</div>` : p.auto ? `<div class="pl-art auto-art" data-kind="${p.kind}">${ICON[p.icon]}</div>` : list.length ? collageHTML(list.map((s) => s.id), 'pl-art') : `<div class="pl-art empty-cv">${ICON.music}</div>`}
        <div class="pl-info"><small>${p.auto ? 'Playlist otomatis' : 'Playlist'}</small><h2>${esc(p.name)}</h2><p>${list.length} lagu${total ? ' · ' + fmtLong(total) : ''}${p.note ? `<br><span class="muted">${p.note}</span>` : ''}</p></div>
        <div class="pl-btns">
          <button class="btn primary" data-act="pl-play" data-ids="${ids}" data-src="${esc(p.name)}" ${list.length ? '' : 'disabled'}>${ICON.play}<span>Putar</span></button>
          <button class="btn ghost" data-act="pl-shuffle" data-ids="${ids}" data-src="${esc(p.name)}" ${list.length ? '' : 'disabled'}>${ICON.shuffle}<span>Acak</span></button>
          ${user ? `<button class="btn ghost icon-only" data-act="pl-add" data-pl="${id}" aria-label="Tambah lagu">${ICON.plus}</button>` : ''}
        </div>
      </section>
      ${list.length ? listHTML(list, user ? 'pl:' + id : 'pls:' + id) : `<section class="empty small"><p>${user ? 'Playlist ini masih kosong.' : id === 'fav' ? 'Ketuk ♥ di lagu untuk menambah Favorit.' : 'Belum ada lagu yang cocok.'}</p>${user ? `<button class="btn primary" data-act="pl-add" data-pl="${id}">${ICON.plus}<span>Tambah lagu</span></button>` : ''}</section>`}`,
  };
}

// --- Menu ---
function pageMenu() {
  const t = theme();
  const used = songs.reduce((a, s) => a + s.size, 0);
  const allSecs = S.stats.total || 0;
  const totalPlays = Object.values(S.stats.songs).reduce((a, s) => a + s.n, 0);
  const curAcc = S.settings.accent[t.id] || t.accents[0].id;
  return {
    title: 'Menu',
    html: `
      <section class="card me">
        <div class="me-av">${esc((S.name[0] || 'R').toUpperCase())}</div>
        <div class="me-t"><small>Nama panggilan</small><b>${esc(S.name)}</b></div>
        <button class="btn ghost sm" data-act="rename-me">${ICON.edit}<span>Ubah</span></button>
      </section>
      <h2 class="sec-title">${ICON.palette}<span>Tema</span></h2>
      <div class="themes">${Object.values(THEMES).map((th) => `
        <button class="theme-card ${th.id === t.id ? 'on' : ''}" data-act="theme" data-theme-id="${th.id}">
          <div class="theme-prev">${th.preview()}</div>
          <b>${th.name}</b><small>${th.tagline}</small>
        </button>`).join('')}</div>
      <section class="card">
        <div class="card-h"><b>Warna ${t.name}</b><small>${t.accents.find((a) => a.id === curAcc)?.name || ''}</small></div>
        <div class="swatches">${t.accents.map((a) => `<button class="sw ${a.id === curAcc ? 'on' : ''} ${a.dynamic ? 'dyn' : ''}" data-act="accent" data-acc="${a.id}" style="--s1:${a.a1};--s2:${a.a2}" aria-label="${a.name}"></button>`).join('')}</div>
      </section>
      <h2 class="sec-title">${ICON.disk}<span>Penyimpanan</span></h2>
      <section class="card storage">
        <div class="big-num"><b>${fmtSize(used)}</b><small id="quota">dipakai ${songs.length} lagu</small></div>
        <div class="meter"><i id="meter" style="width:2%"></i></div>
        <p class="muted sm" id="persist">Memeriksa penyimpanan…</p>
        <div class="btn-row">
          <button class="btn primary" data-act="add">${ICON.upload}<span>Tambah lagu</span></button>
          ${songs.length ? `<button class="btn ghost danger" data-act="wipe">${ICON.trash}<span>Hapus semua</span></button>` : ''}
        </div>
      </section>
      ${backupCard()}
      <h2 class="sec-title">${ICON.history}<span>Statistik</span></h2>
      <section class="recap-grid">
        <div class="stat"><small>Total waktu dengar</small><b>${fmtHours(allSecs)}</b></div>
        <div class="stat"><small>Total diputar</small><b>${totalPlays}×</b></div>
        <div class="stat"><small>Lagu</small><b>${songs.length}</b></div>
        <div class="stat"><small>Playlist</small><b>${S.playlists.length}</b></div>
      </section>
      <h2 class="sec-title">${ICON.phone}<span>Pasang ke Home Screen</span></h2>
      <section class="card steps">
        <p><i>1</i>Buka MyMusic di <b>Safari</b>.</p>
        <p><i>2</i>Ketuk tombol <b>Bagikan</b> (kotak dengan panah ke atas).</p>
        <p><i>3</i>Pilih <b>Tambah ke Layar Utama</b>, lalu <b>Tambah</b>.</p>
        <p class="muted sm">Selalu buka dari ikon di home screen supaya lagu tidak terhapus otomatis oleh Safari.</p>
      </section>
      <p class="foot">MyMusic ${APP_VERSION} · lagu tersimpan hanya di HP ini</p>`,
    async after() {
      try {
        const est = await navigator.storage?.estimate?.();
        const per = await navigator.storage?.persisted?.();
        if (est?.quota) {
          $('#quota').textContent = `dipakai ${songs.length} lagu · ± ${fmtSize(est.quota)} tersedia`;
          $('#meter').style.width = `${clamp((est.usage / est.quota) * 100, 2, 100)}%`;
        }
        $('#persist').innerHTML = per ? '✓ Penyimpanan permanen aktif' : 'Penyimpanan permanen belum aktif. Pasang ke home screen agar lebih aman.';
      } catch { $('#persist').textContent = ''; }
    },
  };
}

/* ---------- 10. MINI PLAYER & PEMUTAR PENUH ---------- */
function renderMini() {
  const m = $('#mini'), s = currentSong();
  m.hidden = !s;
  document.documentElement.classList.toggle('has-mini', !!s);
  if (!s) return;
  m.innerHTML = `
    <div class="mini-in" data-act="open-player">
      ${coverHTML(s, 'mini-cv')}
      <div class="mini-t"><b>${esc(s.title)}</b><span>${esc(s.artist)}</span></div>
      <button class="mini-btn play" data-act="toggle" aria-label="Putar/jeda">${audio.paused ? ICON.play : ICON.pause}</button>
      <button class="mini-btn" data-act="next" aria-label="Berikutnya">${ICON.next}</button>
      <div class="mini-pg"><i id="miniFill"></i></div>
    </div>`;
  hydrateCovers(m);
  updateProgress(true);
}
function renderPlayer() {
  const el = $('#player'), s = currentSong();
  if (!s) { el.innerHTML = ''; return; }
  const t = theme();
  const timerTxt = P.timer?.mode === 'min' ? `<span id="timerLeft">${fmtTime((P.timer.end - Date.now()) / 1000)}</span>` : P.timer?.mode === 'track' ? 'Akhir lagu' : 'Timer tidur';
  const upNext = S.play.queue.length - S.play.index - 1;
  el.innerHTML = `
    <div class="p-bg" aria-hidden="true"></div>
    <div class="p-in">
      <header class="p-top" data-drag="close">
        <button class="p-ic" data-act="close-player" aria-label="Tutup">${ICON.down}</button>
        <div class="p-src"><small>Diputar dari</small><b>${esc(S.play.src || 'Pustaka')}</b></div>
        <button class="p-ic" data-act="more" data-id="${s.id}" aria-label="Pilihan">${ICON.more}</button>
      </header>
      <div class="p-art" data-drag="art">${t.playerArt(s)}</div>
      <div class="p-meta">
        <div class="p-title"><b>${esc(s.title)}</b><a href="#artis/${encodeURIComponent(s.artist)}" data-act="close-player">${esc(s.artist)}</a></div>
        <button class="p-fav ${isFav(s.id) ? 'on' : ''}" data-act="fav" data-id="${s.id}" aria-label="Favorit">${ICON.heart}</button>
      </div>
      <div class="p-seek">
        <div class="seek" id="seek"><i class="seek-fill" id="seekFill"></i><i class="seek-knob" id="seekKnob"></i></div>
        <div class="p-times"><span id="tCur">0:00</span><span id="tLeft">-${fmtTime(s.duration)}</span></div>
      </div>
      <div class="p-ctl">
        <button class="p-sm ${S.play.shuffle ? 'on' : ''}" data-act="shuffle" aria-label="Acak">${ICON.shuffle}</button>
        <button class="p-md" data-act="prev" aria-label="Sebelumnya">${ICON.prev}</button>
        <button class="p-play" data-act="toggle" id="pPlay" aria-label="Putar/jeda">${audio.paused ? ICON.play : ICON.pause}</button>
        <button class="p-md" data-act="next" aria-label="Berikutnya">${ICON.next}</button>
        <button class="p-sm ${S.play.repeat !== 'off' ? 'on' : ''} ${S.play.repeat === 'one' ? 'one' : ''}" data-act="repeat" aria-label="Ulang">${ICON.repeat}</button>
      </div>
      <div class="p-extra">
        <button class="${P.timer ? 'on' : ''}" data-act="timer">${ICON.moon}<span>${timerTxt}</span></button>
        <button data-act="queue">${ICON.queue}<span>Antrean${upNext > 0 ? ' · ' + upNext : ''}</span></button>
      </div>
    </div>`;
  hydrateCovers(el);
  bindSeek();
  updateProgress(true);
  renderPlayState();
}
function renderPlayState() {
  const playing = !audio.paused;
  document.documentElement.classList.toggle('is-playing', playing);
  $$('[data-act="toggle"]').forEach((b) => (b.innerHTML = playing ? ICON.pause : ICON.play));
  const rp = $('.resume-play');
  if (rp) rp.innerHTML = playing && P.loadedId === currentId() ? ICON.pause : ICON.play;
  if ('mediaSession' in navigator) navigator.mediaSession.playbackState = playing ? 'playing' : 'paused';
}
let seeking = false, raf = 0;
function updateProgress(force) {
  if (raf && !force) return;
  raf = requestAnimationFrame(() => {
    raf = 0;
    if (seeking) return;
    const s = currentSong();
    const dur = (P.loadedId === currentId() && audio.duration && isFinite(audio.duration)) ? audio.duration : s?.duration || 0;
    const cur = P.loadedId === currentId() ? audio.currentTime : S.play.pos || 0;
    const pct = dur ? clamp(cur / dur, 0, 1) : 0;
    paintSeek(pct, cur, dur);
    const mf = $('#miniFill');
    if (mf) mf.style.transform = `scaleX(${pct})`;
    theme()?.onProgress?.(pct, cur, dur);
  });
}
function paintSeek(pct, cur, dur) {
  const f = $('#seekFill'), k = $('#seekKnob');
  if (f) f.style.transform = `scaleX(${pct})`;
  if (k) k.style.left = `${pct * 100}%`;
  const tc = $('#tCur'), tl = $('#tLeft');
  if (tc) tc.textContent = fmtTime(cur);
  if (tl) tl.textContent = '-' + fmtTime(Math.max(0, dur - cur));
}
function bindSeek() {
  const bar = $('#seek');
  if (!bar) return;
  const pctAt = (e) => { const r = bar.getBoundingClientRect(); return clamp((e.clientX - r.left) / r.width, 0, 1); };
  const dur = () => (audio.duration && isFinite(audio.duration) ? audio.duration : currentSong()?.duration || 0);
  bar.onpointerdown = (e) => {
    seeking = true; bar.classList.add('drag');
    bar.setPointerCapture(e.pointerId);
    paintSeek(pctAt(e), pctAt(e) * dur(), dur());
  };
  bar.onpointermove = (e) => { if (seeking) paintSeek(pctAt(e), pctAt(e) * dur(), dur()); };
  bar.onpointerup = bar.onpointercancel = (e) => {
    if (!seeking) return;
    seeking = false; bar.classList.remove('drag');
    seekTo(pctAt(e) * dur());
  };
}
function openPlayer() {
  if (!currentSong()) return;
  const p = $('#player');
  p.classList.add('open');
  p.setAttribute('aria-hidden', 'false');
  document.documentElement.classList.add('player-open');
  p.style.transform = '';
}
function closePlayer() {
  const p = $('#player');
  p.classList.remove('open');
  p.setAttribute('aria-hidden', 'true');
  document.documentElement.classList.remove('player-open');
  p.style.transform = '';
}

/* ---------- 11. LEMBAR BAWAH (menu, antrean, form) ---------- */
function openSheet(html, cls = '') {
  const w = $('#sheet');
  w.hidden = false;
  w.innerHTML = `<div class="sheet-bg" data-act="close-sheet"></div><div class="sheet ${cls}"><span class="sheet-handle" data-drag="sheet"></span>${html}</div>`;
  void w.offsetWidth;
  w.classList.add('open');
  hydrateCovers(w);
  return $('.sheet', w);
}
function closeSheet() {
  const w = $('#sheet');
  if (w.hidden) return;
  w.classList.remove('open');
  setTimeout(() => { if (!w.classList.contains('open')) { w.hidden = true; w.innerHTML = ''; } }, 320);
}
function openProgress(total) {
  openSheet(`<div class="prog"><div class="prog-orb">${ICON.music}</div><h3>Memasukkan lagu…</h3><p id="progName" class="muted sm"></p><div class="meter"><i id="progBar"></i></div><p id="progN" class="muted sm"></p></div>`, 'locked');
  return (i, name) => {
    const b = $('#progBar'), n = $('#progN'), nm = $('#progName');
    if (b) b.style.width = `${(i / total) * 100}%`;
    if (n) n.textContent = `${Math.min(i + 1, total)} dari ${total}`;
    if (nm && name) nm.textContent = name;
  };
}
function sheetHead(s) {
  return `<div class="sh-song">${coverHTML(s, 'sh-cv')}<div><b>${esc(s.title)}</b><span>${esc(s.artist)}${s.album ? ' · ' + esc(s.album) : ''}</span></div></div>`;
}
const act = (a, icon, label, extra = '', cls = '') => `<button class="sh-act ${cls}" data-act="${a}" ${extra}>${ICON[icon]}<span>${label}</span></button>`;
function songMenu(id, ctx = '') {
  const s = songMap.get(id);
  if (!s) return;
  const inPl = ctx.startsWith('pl:') ? ctx.slice(3) : '';
  const isCur = id === currentId();
  openSheet(`${sheetHead(s)}
    <div class="sh-list">
      ${isCur ? '' : act('m-playnow', 'play', 'Putar sekarang', `data-id="${id}"`)}
      ${isCur ? '' : act('m-next', 'playNext', 'Putar berikutnya', `data-id="${id}"`)}
      ${act('m-queue', 'addQueue', 'Tambah ke antrean', `data-id="${id}"`)}
      ${act('m-pl', 'list', 'Tambah ke playlist', `data-id="${id}"`)}
      ${act('fav', 'heart', isFav(id) ? 'Hapus dari Favorit' : 'Tambah ke Favorit', `data-id="${id}" data-close="1"`, isFav(id) ? 'on' : '')}
      ${s.artist !== UNKNOWN ? act('m-artist', 'mic', 'Lagu lain dari ' + esc(s.artist), `data-id="${id}"`) : ''}
      ${act('m-info', 'info', 'Info lagu', `data-id="${id}"`)}
      ${act('m-edit', 'edit', 'Edit judul, artis, cover', `data-id="${id}"`)}
      ${s.artist !== UNKNOWN ? act('m-swap', 'swap', 'Tukar judul ↔ artis', `data-id="${id}"`) : ''}
      ${inPl ? act('m-plremove', 'close', 'Hapus dari playlist ini', `data-id="${id}" data-pl="${inPl}"`) : ''}
      ${act('m-delete', 'trash', 'Hapus dari MyMusic', `data-id="${id}"`, 'danger')}
    </div>`);
}
function infoSheet(id) {
  const s = songMap.get(id);
  const st = S.stats.songs[id];
  const kbps = s.duration ? Math.round((s.size * 8) / s.duration / 1000) : 0;
  openSheet(`${sheetHead(s)}
    <div class="info-list">
      <p><span>Durasi</span><b>${fmtTime(s.duration)}</b></p>
      <p><span>Ukuran file</span><b>${fmtSize(s.size)}</b></p>
      <p><span>Kualitas</span><b>MP3${kbps ? ` · ± ${kbps} kbps` : ''}</b></p>
      <p><span>Album</span><b>${esc(s.album || '–')}</b></p>
      <p><span>Nama file</span><b class="break">${esc(s.fileName)}</b></p>
      <p><span>Ditambahkan</span><b>${fmtDate(s.addedAt)}</b></p>
      <p><span>Diputar</span><b>${st?.n || 0}×</b></p>
      <p><span>Terakhir diputar</span><b>${st?.last ? fmtDate(st.last) : 'Belum pernah'}</b></p>
    </div>`);
}
let editCover = null;
function editSheet(id) {
  const s = songMap.get(id);
  editCover = null;
  openSheet(`<h3 class="sh-title">Edit lagu</h3>
    <div class="edit-cover"><div id="editCv">${coverHTML(s, 'edit-cv')}</div>
      <div class="edit-cover-btns"><button class="btn ghost sm" data-act="cover-pick">Ganti cover</button>${s.hasCover ? '<button class="btn ghost sm danger" data-act="cover-del">Hapus cover</button>' : ''}</div></div>
    <label class="field"><span>Judul</span><input id="eTitle" value="${esc(s.title)}"></label>
    <button class="swap-btn" data-act="edit-swap" type="button">${ICON.swap}<span>Tukar judul ↔ artis</span></button>
    <label class="field"><span>Artis</span><input id="eArtist" value="${esc(s.artist === UNKNOWN ? '' : s.artist)}" placeholder="${UNKNOWN}"></label>
    <label class="field"><span>Album</span><input id="eAlbum" value="${esc(s.album)}" placeholder="Opsional"></label>
    <button class="btn primary wide" data-act="edit-save" data-id="${id}">Simpan</button>`);
}
async function saveEdit(id) {
  const s = songMap.get(id);
  s.title = $('#eTitle').value.trim() || s.title;
  s.artist = $('#eArtist').value.trim() || UNKNOWN;
  s.album = $('#eAlbum').value.trim();
  if (editCover === 'del') {
    await DB.del('covers', id); s.hasCover = false; s.color = hslToRgb(s.hue, 85, 62);
    coverCache.delete(id);
  } else if (editCover) {
    await DB.put('covers', editCover.blob, id); s.hasCover = true; s.color = editCover.color;
    coverCache.delete(id);
  }
  await DB.put('songs', s);
  artCache.id = null;
  closeSheet();
  render(); renderMini(); renderPlayer();
  if (id === currentId()) { updateMediaSession(); setSongColor(); applyAccent(); }
  toast('Tersimpan');
}
function queueSheet() {
  const q = S.play.queue, i0 = S.play.index;
  const cur = currentSong();
  const rows = q.slice(i0 + 1).map((id, k) => {
    const s = songMap.get(id);
    if (!s) return '';
    return `<div class="q-row" data-qi="${i0 + 1 + k}">
      ${coverHTML(s, 'q-cv')}<div class="row-t" data-act="q-jump" data-qi="${i0 + 1 + k}"><b>${esc(s.title)}</b><span>${esc(s.artist)}</span></div>
      <button class="q-x" data-act="q-remove" data-qi="${i0 + 1 + k}" aria-label="Hapus">${ICON.close}</button>
      <span class="q-grip" data-grip aria-label="Geser">${ICON.grip}</span></div>`;
  }).join('');
  openSheet(`<h3 class="sh-title">Antrean</h3>
    ${cur ? `<p class="q-label">Sedang diputar</p><div class="q-now">${coverHTML(cur, 'q-cv')}<div class="row-t"><b>${esc(cur.title)}</b><span>${esc(cur.artist)}</span></div><span class="row-eq"><i></i><i></i><i></i><i></i></span></div>` : ''}
    <div class="q-label-row"><p class="q-label">Berikutnya · dari ${esc(S.play.src || 'Pustaka')}</p>${rows ? '<button class="link sm" data-act="q-clear">Bersihkan</button>' : ''}</div>
    <div class="q-list" id="qList">${rows || '<p class="muted sm pad">Tidak ada lagu berikutnya.</p>'}</div>
    <p class="muted xs center">Tahan ≡ lalu geser untuk mengubah urutan</p>`, 'tall');
  bindQueueDrag();
}
function bindQueueDrag() {
  const list = $('#qList');
  if (!list) return;
  let drag = null;
  list.addEventListener('pointerdown', (e) => {
    const g = e.target.closest('[data-grip]');
    if (!g) return;
    e.preventDefault();
    const row = g.closest('.q-row');
    const rows = $$('.q-row', list);
    drag = { row, startY: e.clientY, h: row.offsetHeight, from: rows.indexOf(row), to: rows.indexOf(row), rows };
    row.classList.add('dragging');
    list.setPointerCapture(e.pointerId);
  });
  list.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dy = e.clientY - drag.startY;
    drag.row.style.transform = `translateY(${dy}px)`;
    const to = clamp(drag.from + Math.round(dy / drag.h), 0, drag.rows.length - 1);
    drag.to = to;
    drag.rows.forEach((r, k) => {
      if (r === drag.row) return;
      let shift = 0;
      if (drag.from < to && k > drag.from && k <= to) shift = -drag.h;
      if (drag.from > to && k < drag.from && k >= to) shift = drag.h;
      r.style.transform = shift ? `translateY(${shift}px)` : '';
    });
  });
  const end = () => {
    if (!drag) return;
    const { from, to } = drag;
    drag = null;
    if (from !== to) {
      const base = S.play.index + 1;
      const [id] = S.play.queue.splice(base + from, 1);
      S.play.queue.splice(base + to, 0, id);
      syncBase(); P.pre = null; prefetchNext(); save();
    }
    queueSheet();
  };
  list.addEventListener('pointerup', end);
  list.addEventListener('pointercancel', end);
}
function timerSheet() {
  const on = P.timer;
  openSheet(`<h3 class="sh-title">Timer tidur</h3>
    ${on ? `<p class="muted center sm">${on.mode === 'min' ? `Musik berhenti dalam <b id="timerLeft">${fmtTime((on.end - Date.now()) / 1000)}</b>` : 'Musik berhenti setelah lagu ini selesai'}</p>` : '<p class="muted center sm">Musik berhenti otomatis setelah waktu yang dipilih.</p>'}
    <div class="timer-grid">
      ${[15, 30, 45, 60].map((m) => `<button class="timer-opt" data-act="timer-set" data-min="${m}"><b>${m}</b><small>menit</small></button>`).join('')}
      <button class="timer-opt wide" data-act="timer-track">${ICON.music}<span>Setelah lagu ini</span></button>
      ${on ? `<button class="timer-opt wide danger" data-act="timer-off">${ICON.close}<span>Matikan timer</span></button>` : ''}
    </div>`);
}
let plTarget = [];
function toPlaylistSheet(ids) {
  plTarget = ids;
  openSheet(`<h3 class="sh-title">Tambah ${ids.length > 1 ? ids.length + ' lagu ' : ''}ke playlist</h3>
    <div class="sh-list">
      ${act('pl-new-add', 'plus', 'Playlist baru', '', 'accent')}
      ${act('pl-to', 'heart', 'Favorit', 'data-pl="fav"')}
      ${S.playlists.map((p) => {
        const has = ids.every((id) => p.songs.includes(id));
        return `<button class="sh-act ${has ? 'on' : ''}" data-act="pl-to" data-pl="${p.id}">${ICON.list}<span>${esc(p.name)}</span><small>${has ? 'sudah ada' : p.songs.length + ' lagu'}</small></button>`;
      }).join('')}
    </div>`);
}
function addToPlaylist(plId, ids) {
  if (plId === 'fav') {
    ids.forEach((id) => { if (!S.favs.includes(id)) S.favs.push(id); });
    save(); closeSheet(); toast('Masuk Favorit'); render(); renderPlayer();
    return;
  }
  const p = S.playlists.find((x) => x.id === plId);
  const fresh = ids.filter((id) => !p.songs.includes(id));
  p.songs.push(...fresh);
  save(); closeSheet(); render();
  toast(fresh.length ? `${fresh.length} lagu masuk "${p.name}"` : 'Sudah ada di playlist');
}
function promptSheet(title, value, onOk, okLabel = 'Simpan') {
  openSheet(`<h3 class="sh-title">${title}</h3>
    <label class="field"><input id="promptIn" value="${esc(value)}" maxlength="40" placeholder="Tulis di sini"></label>
    <button class="btn primary wide" data-act="prompt-ok">${okLabel}</button>`);
  promptSheet.ok = onOk;
  setTimeout(() => $('#promptIn')?.focus(), 350);
}
function confirmSheet(msg, okLabel, onOk) {
  openSheet(`<p class="confirm-msg">${msg}</p>
    <div class="btn-row"><button class="btn ghost" data-act="close-sheet">Batal</button><button class="btn danger-fill" data-act="confirm-ok">${okLabel}</button></div>`);
  confirmSheet.ok = onOk;
}
function pickSongsSheet(plId) {
  const p = S.playlists.find((x) => x.id === plId);
  const list = sortedSongs(songs, 'title');
  const chosen = new Set();
  openSheet(`<h3 class="sh-title">Tambah ke "${esc(p.name)}"</h3>
    <label class="search">${ICON.search}<input id="pickSearch" type="search" placeholder="Cari lagu"></label>
    <div class="pick-list" id="pickList">${list.map((s) => `<button class="pick ${p.songs.includes(s.id) ? 'has' : ''}" data-pick="${s.id}" data-q="${esc((s.title + ' ' + s.artist).toLowerCase())}">
      ${coverHTML(s, 'q-cv')}<div class="row-t"><b>${esc(s.title)}</b><span>${esc(s.artist)}</span></div><span class="row-check">${ICON.check}</span></button>`).join('')}</div>
    <button class="btn primary wide" id="pickOk" disabled>Pilih lagu</button>`, 'tall');
  const ok = $('#pickOk');
  $('#pickList').onclick = (e) => {
    const b = e.target.closest('[data-pick]');
    if (!b || b.classList.contains('has')) return;
    const id = b.dataset.pick;
    chosen.has(id) ? chosen.delete(id) : chosen.add(id);
    b.classList.toggle('sel', chosen.has(id));
    ok.disabled = !chosen.size;
    ok.textContent = chosen.size ? `Tambahkan ${chosen.size} lagu` : 'Pilih lagu';
  };
  $('#pickSearch').oninput = (e) => {
    const q = e.target.value.toLowerCase();
    $$('[data-pick]').forEach((b) => (b.style.display = b.dataset.q.includes(q) ? '' : 'none'));
  };
  ok.onclick = () => addToPlaylist(plId, [...chosen]);
}

/* ---------- 12. HAPUS LAGU ---------- */
async function deleteSongs(ids) {
  const wasCur = ids.includes(currentId());
  const curId = currentId();
  for (const id of ids) {
    await DB.del('songs', id); await DB.del('files', id); await DB.del('covers', id);
    songMap.delete(id);
    if (coverCache.has(id)) { URL.revokeObjectURL(coverCache.get(id)); coverCache.delete(id); }
  }
  const gone = new Set(ids);
  songs = songs.filter((s) => !gone.has(s.id));
  S.favs = S.favs.filter((x) => !gone.has(x));
  S.playlists.forEach((p) => (p.songs = p.songs.filter((x) => !gone.has(x))));
  const q = S.play.queue;
  const before = q.slice(0, S.play.index).filter((x) => gone.has(x)).length;
  S.play.queue = q.filter((x) => !gone.has(x));
  S.play.base = S.play.base.filter((x) => !gone.has(x));
  if (P.pre && gone.has(P.pre.id)) P.pre = null;
  if (!S.play.queue.length) stopAll();
  else if (wasCur) {
    const playing = !audio.paused;
    audio.pause(); P.loadedId = null;
    loadIndex(Math.min(S.play.index - before, S.play.queue.length - 1), { play: playing });
  } else S.play.index = Math.max(0, S.play.queue.indexOf(curId));
  save(); render(); renderMini(); renderPlayer();
  toast(ids.length > 1 ? `${ids.length} lagu dihapus` : 'Lagu dihapus');
}
async function wipeAll() {
  stopAll();
  await DB.clear('songs'); await DB.clear('files'); await DB.clear('covers');
  coverCache.forEach((u) => URL.revokeObjectURL(u)); coverCache.clear();
  songs = []; songMap.clear();
  S.favs = []; S.playlists.forEach((p) => (p.songs = []));
  save(); render();
  toast('Semua lagu dihapus');
}

/* ---------- 13. KLIK ---------- */
let longPress = null, lpFired = false, suppressUntil = 0;
document.addEventListener('click', async (e) => {
  if (Date.now() < suppressUntil) { e.preventDefault(); return; }
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const a = el.dataset.act, id = el.dataset.id;
  switch (a) {
    case 'add': $('#fileInput').click(); break;
    case 'row': {
      if (selectMode) {
        selected.has(id) ? selected.delete(id) : selected.add(id);
        el.classList.toggle('sel', selected.has(id));
        renderSelectBar();
        break;
      }
      const ctx = el.dataset.ctx || 'lib';
      const ids = $$('.row', el.parentElement).map((r) => r.dataset.id);
      const src = ctx === 'lib' ? (libFilter === 'fav' ? 'Favorit' : 'Pustaka') : ctx === 'artist' ? routeArg : (playlistById(ctx.split(':')[1])?.name || 'Playlist');
      playList(ids, +el.dataset.i, src);
      break;
    }
    case 'play-ids': playList(el.dataset.ids.split(','), +el.dataset.i, el.dataset.src); break;
    case 'pl-play': playList(el.dataset.ids.split(','), 0, el.dataset.src, { shuffle: false }); break;
    case 'pl-shuffle': playList(el.dataset.ids.split(','), 0, el.dataset.src, { shuffle: true }); break;
    case 'lib-shuffle': playList(libList().map((s) => s.id), 0, libFilter === 'fav' ? 'Favorit' : 'Pustaka', { shuffle: true }); break;
    case 'mix': {
      const m = el.dataset.mix;
      if (m === 'all') playList(songs.map((s) => s.id), 0, 'Acak semua', { shuffle: true });
      if (m === 'fav') S.favs.length ? playList([...S.favs], 0, 'Favorit', { shuffle: true }) : toast('Favorit masih kosong');
      if (m === 'rare') {
        const rare = [...songs].sort((x, y) => plays(x.id) - plays(y.id) || lastPlayed(x.id) - lastPlayed(y.id)).slice(0, Math.max(20, Math.ceil(songs.length / 3)));
        playList(rare.map((s) => s.id), 0, 'Jarang diputar', { shuffle: true });
      }
      break;
    }
    case 'resume': togglePlay(); break;
    case 'toggle': e.stopPropagation(); togglePlay(); break;
    case 'next': e.stopPropagation(); next(); break;
    case 'prev': prev(); break;
    case 'shuffle': toggleShuffle(); break;
    case 'repeat': cycleRepeat(); break;
    case 'open-player': openPlayer(); break;
    case 'close-player': closePlayer(); break;
    case 'fav': {
      const i = S.favs.indexOf(id);
      i >= 0 ? S.favs.splice(i, 1) : S.favs.push(id);
      save();
      toast(i >= 0 ? 'Dihapus dari Favorit' : 'Masuk Favorit ♥');
      $$(`.p-fav[data-id="${id}"]`).forEach((b) => { b.classList.toggle('on', i < 0); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); });
      if (el.dataset.close) closeSheet();
      if (route !== 'pustaka' || libFilter === 'fav') render();
      else $$(`.row[data-id="${id}"] .row-t span`).forEach((sp) => (sp.innerHTML = `${i < 0 ? '<i class="row-fav">♥</i>' : ''}${esc(songMap.get(id).artist)}`));
      break;
    }
    case 'more': e.stopPropagation(); songMenu(id, el.dataset.ctx || ''); break;
    case 'm-playnow': closeSheet(); playNow(id); break;
    case 'm-next': closeSheet(); playNextIds([id]); break;
    case 'm-queue': closeSheet(); enqueueIds([id]); break;
    case 'm-pl': toPlaylistSheet([id]); break;
    case 'm-artist': closeSheet(); closePlayer(); location.hash = '#artis/' + encodeURIComponent(songMap.get(id).artist); break;
    case 'm-info': infoSheet(id); break;
    case 'm-edit': editSheet(id); break;
    case 'm-plremove': {
      const p = S.playlists.find((x) => x.id === el.dataset.pl);
      p.songs = p.songs.filter((x) => x !== id);
      save(); closeSheet(); render(); toast('Dihapus dari playlist');
      break;
    }
    case 'm-delete': confirmSheet(`Hapus <b>${esc(songMap.get(id).title)}</b> dari MyMusic?<br><span class="muted sm">File asli di Files tetap aman.</span>`, 'Hapus', () => deleteSongs([id])); break;
    case 'cover-pick': $('#coverInput').click(); break;
    case 'cover-del': editCover = 'del'; $('#editCv').innerHTML = coverHTML({ ...songMap.get($('[data-act="edit-save"]').dataset.id), hasCover: false }, 'edit-cv'); break;
    case 'edit-save': saveEdit(id); break;
    case 'edit-swap': {
      const t = $('#eTitle'), ar = $('#eArtist');
      [t.value, ar.value] = [ar.value, t.value];
      const r = (+el.dataset.r || 90) + 180;
      el.dataset.r = r;
      el.querySelector('svg').style.transform = `rotate(${r}deg)`;
      break;
    }
    case 'm-swap': closeSheet(); swapSongs([id]); break;
    case 'sel-swap': { const ids = [...selected]; selectMode = false; selected.clear(); swapSongs(ids); break; }
    case 'close-sheet': closeSheet(); break;
    case 'queue': queueSheet(); break;
    case 'q-jump': closeSheet(); loadIndex(+el.dataset.qi); break;
    case 'q-remove': {
      const qi = +el.dataset.qi;
      const [rid] = S.play.queue.splice(qi, 1);
      if (S.play.shuffle) { const bi = S.play.base.indexOf(rid); if (bi >= 0) S.play.base.splice(bi, 1); }
      syncBase(); P.pre = null; prefetchNext(); save(); queueSheet(); renderPlayer();
      break;
    }
    case 'q-clear':
      S.play.queue = S.play.queue.slice(0, S.play.index + 1);
      if (S.play.shuffle) S.play.base = [...S.play.queue];
      syncBase(); save(); queueSheet(); renderPlayer();
      break;
    case 'timer': timerSheet(); break;
    case 'timer-set': closeSheet(); setTimer('min', +el.dataset.min); break;
    case 'timer-track': closeSheet(); setTimer('track'); break;
    case 'timer-off': closeSheet(); setTimer('off'); break;
    case 'filter': libFilter = el.dataset.f; render(); break;
    case 'sort': {
      const order = ['title', 'artist', 'added'];
      S.settings.sort = order[(order.indexOf(S.settings.sort) + 1) % 3];
      save(); render(); toast('Urut: ' + SORT_LABEL[S.settings.sort]);
      break;
    }
    case 'select': selectMode = !selectMode; selected.clear(); render(); break;
    case 'sel-all': {
      const ids = libList().map((s) => s.id);
      const all = ids.every((x) => selected.has(x));
      ids.forEach((x) => (all ? selected.delete(x) : selected.add(x)));
      render();
      break;
    }
    case 'sel-queue': enqueueIds(sortedSongs(songs.filter((s) => selected.has(s.id))).map((s) => s.id)); selectMode = false; selected.clear(); render(); break;
    case 'sel-pl': toPlaylistSheet(sortedSongs(songs.filter((s) => selected.has(s.id))).map((s) => s.id)); break;
    case 'sel-del': {
      const ids = [...selected];
      confirmSheet(`Hapus <b>${ids.length} lagu</b> dari MyMusic?<br><span class="muted sm">File asli di Files tetap aman.</span>`, 'Hapus', () => { selectMode = false; selected.clear(); deleteSongs(ids); });
      break;
    }
    case 'pl-new': promptSheet('Playlist baru', '', (name) => { const p = { id: uid(), name, songs: [], createdAt: Date.now() }; S.playlists.push(p); save(); location.hash = '#playlist/' + p.id; }, 'Buat'); break;
    case 'pl-new-add': {
      const ids = plTarget;
      promptSheet('Playlist baru', '', (name) => { const p = { id: uid(), name, songs: [...ids], createdAt: Date.now() }; S.playlists.push(p); save(); render(); toast(`Playlist "${name}" dibuat`); if (selectMode) { selectMode = false; selected.clear(); render(); } }, 'Buat');
      break;
    }
    case 'pl-to': addToPlaylist(el.dataset.pl, plTarget); if (selectMode) { selectMode = false; selected.clear(); render(); } break;
    case 'pl-add': pickSongsSheet(el.dataset.pl); break;
    case 'pl-menu': {
      const pid = el.dataset.pl;
      openSheet(`<h3 class="sh-title">${esc(S.playlists.find((x) => x.id === pid).name)}</h3><div class="sh-list">
        ${act('pl-add', 'plus', 'Tambah lagu', `data-pl="${pid}"`)}
        ${act('pl-rename', 'edit', 'Ganti nama', `data-pl="${pid}"`)}
        ${act('pl-del', 'trash', 'Hapus playlist', `data-pl="${pid}"`, 'danger')}</div>`);
      break;
    }
    case 'pl-rename': {
      const p = S.playlists.find((x) => x.id === el.dataset.pl);
      promptSheet('Ganti nama playlist', p.name, (name) => { p.name = name; save(); render(); });
      break;
    }
    case 'pl-del': {
      const p = S.playlists.find((x) => x.id === el.dataset.pl);
      confirmSheet(`Hapus playlist <b>${esc(p.name)}</b>?<br><span class="muted sm">Lagunya tetap ada di Pustaka.</span>`, 'Hapus', () => { S.playlists = S.playlists.filter((x) => x !== p); save(); location.hash = '#playlist'; toast('Playlist dihapus'); });
      break;
    }
    case 'prompt-ok': {
      const v = $('#promptIn').value.trim();
      if (!v) return toast('Tulis namanya dulu');
      closeSheet(); promptSheet.ok(v);
      break;
    }
    case 'confirm-ok': closeSheet(); confirmSheet.ok(); break;
    case 'theme': switchTheme(el.dataset.themeId, e); break;
    case 'accent': S.settings.accent[theme().id] = el.dataset.acc; applyAccent(); save(); render(); break;
    case 'rename-me': promptSheet('Nama panggilan', S.name, (v) => { S.name = v; save(); render(); }); break;
    case 'wipe': confirmSheet('Hapus <b>semua lagu</b> dari MyMusic?<br><span class="muted sm">Playlist tetap ada tapi kosong. File asli di Files tetap aman.</span>', 'Hapus semua', wipeAll); break;
    case 'install-skip': S.settings.installSkip = true; save(); render(); break;
  }
});
$('#fileInput').addEventListener('change', (e) => { const f = e.target.files; if (f?.length) importFiles(f); e.target.value = ''; });
$('#coverInput').addEventListener('change', async (e) => {
  const f = e.target.files?.[0];
  e.target.value = '';
  if (!f) return;
  const c = await processCover(f);
  if (!c) return toast('Gambar tidak bisa dibaca');
  editCover = c;
  $('#editCv').innerHTML = `<div class="cv edit-cv"><img class="in" src="${URL.createObjectURL(c.blob)}" alt=""></div>`;
});

// tahan lama di baris lagu = mode pilih
document.addEventListener('pointerdown', (e) => {
  const row = e.target.closest('.row[data-ctx="lib"]');
  if (!row || selectMode || e.target.closest('.row-more')) return;
  const sx = e.clientX, sy = e.clientY;
  longPress = { t: setTimeout(() => {
    selectMode = true; selected.clear(); selected.add(row.dataset.id);
    lpFired = true; render();
    if (navigator.vibrate) navigator.vibrate(15);
  }, 520), sx, sy };
});
document.addEventListener('pointermove', (e) => { if (longPress && Math.hypot(e.clientX - longPress.sx, e.clientY - longPress.sy) > 10) { clearTimeout(longPress.t); longPress = null; } });
document.addEventListener('pointerup', () => {
  if (longPress) { clearTimeout(longPress.t); longPress = null; }
  if (lpFired) { lpFired = false; suppressUntil = Date.now() + 350; }
});

/* ---------- 14. GESTUR GESER ---------- */
function setupGestures() {
  const player = $('#player');
  let g = null;
  player.addEventListener('touchstart', (e) => {
    const zone = e.target.closest('[data-drag]');
    if (!zone || e.target.closest('.seek')) return;
    const t = e.touches[0];
    g = { zone: zone.dataset.drag, x: t.clientX, y: t.clientY, dx: 0, dy: 0, axis: null };
  }, { passive: true });
  player.addEventListener('touchmove', (e) => {
    if (!g) return;
    const t = e.touches[0];
    g.dx = t.clientX - g.x; g.dy = t.clientY - g.y;
    if (!g.axis && Math.hypot(g.dx, g.dy) > 8) g.axis = Math.abs(g.dx) > Math.abs(g.dy) ? 'x' : 'y';
    if (g.axis === 'y' && g.dy > 0) { player.style.transition = 'none'; player.style.transform = `translateY(${g.dy}px)`; }
    if (g.axis === 'x' && g.zone === 'art') { const art = $('.p-art', player); art.style.transition = 'none'; art.style.transform = `translateX(${g.dx * 0.6}px) rotate(${g.dx * 0.02}deg)`; art.style.opacity = 1 - Math.min(0.5, Math.abs(g.dx) / 400); }
  }, { passive: true });
  player.addEventListener('touchend', () => {
    if (!g) return;
    player.style.transition = '';
    const art = $('.p-art', player);
    if (art) { art.style.transition = ''; art.style.transform = ''; art.style.opacity = ''; }
    if (g.axis === 'y' && g.dy > 110) closePlayer();
    else player.style.transform = '';
    if (g.axis === 'x' && g.zone === 'art' && Math.abs(g.dx) > 70) { g.dx < 0 ? next() : loadIndex(Math.max(0, S.play.index - 1)); }
    g = null;
  });
  // mini player: geser ke atas = buka
  const mini = $('#mini');
  let my = null;
  mini.addEventListener('touchstart', (e) => { my = e.touches[0].clientY; }, { passive: true });
  mini.addEventListener('touchend', (e) => { if (my !== null && my - e.changedTouches[0].clientY > 40) openPlayer(); my = null; });
  // lembar bawah: geser ke bawah = tutup
  const sw = $('#sheet');
  let sy = null;
  sw.addEventListener('touchstart', (e) => { if (e.target.closest('[data-drag="sheet"], .sh-title, .sh-song')) sy = e.touches[0].clientY; }, { passive: true });
  sw.addEventListener('touchmove', (e) => { if (sy === null) return; const d = e.touches[0].clientY - sy; const sh = $('.sheet', sw); if (sh && d > 0) { sh.style.transition = 'none'; sh.style.transform = `translateY(${d}px)`; } }, { passive: true });
  sw.addEventListener('touchend', (e) => { if (sy === null) return; const d = e.changedTouches[0].clientY - sy; const sh = $('.sheet', sw); if (sh) { sh.style.transition = ''; sh.style.transform = ''; } if (d > 90 && !sh?.classList.contains('locked')) closeSheet(); sy = null; });
}

/* ---------- 15. MULAI ---------- */
async function boot() {
  loadState();
  document.documentElement.dataset.theme = THEMES[S.settings.theme] ? S.settings.theme : 'pulse';
  S.settings.theme = document.documentElement.dataset.theme;
  $('meta[name="theme-color"]').setAttribute('content', theme().bg || '#050608');
  try {
    await DB.open();
    songs = await DB.all('songs');
  } catch (e) {
    console.error(e);
    toast('Penyimpanan tidak tersedia di browser ini');
  }
  indexSongs();
  S.play.queue = S.play.queue.filter((id) => songMap.has(id));
  S.play.base = S.play.base.filter((id) => songMap.has(id));
  S.play.index = clamp(S.play.index, 0, Math.max(0, S.play.queue.length - 1));
  setSongColor();
  applyAccent();
  render();
  renderMini();
  renderPlayer();
  updateMediaSession();
  setupMediaSession();
  setupGestures();
  window.addEventListener('hashchange', render);
  const view = $('#view');
  view.addEventListener('scroll', () => {
    const lim = route === 'beranda' ? 90 : 300;
    document.documentElement.classList.toggle('scrolled', view.scrollTop > lim);
  }, { passive: true });
  window.addEventListener('resize', moveNavBlob);
  requestAnimationFrame(() => document.documentElement.classList.add('ready'));
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
document.addEventListener('DOMContentLoaded', boot);

/* ---------- 16. TUKAR JUDUL ↔ ARTIS ---------- */
ICON.swap = '<svg viewBox="0 0 24 24"><path d="M7 4 3.5 7.5 7 11"/><path d="M3.5 7.5h13"/><path d="m17 13 3.5 3.5L17 20"/><path d="M20.5 16.5h-13"/></svg>';
async function swapSongs(ids) {
  let done = 0, skip = 0;
  for (const id of ids) {
    const s = songMap.get(id);
    if (!s) continue;
    if (s.artist === UNKNOWN || !s.artist.trim()) { skip++; continue; }
    [s.title, s.artist] = [s.artist, s.title];
    await DB.put('songs', s);
    done++;
  }
  if (ids.includes(currentId())) { artCache.id = null; updateMediaSession(); }
  render(); renderMini(); renderPlayer();
  if (!done) return toast('Artisnya kosong, tidak ada yang ditukar');
  toast(`${done > 1 ? done + ' lagu: ' : ''}judul & artis ditukar${skip ? ` · ${skip} dilewati` : ''}`);
}


/* ---------- 17. EKSPOR & IMPOR (pindah HP / cadangan) ---------- */
ICON.download = '<svg viewBox="0 0 24 24"><path d="M12 4v11.5M7.5 11 12 15.5l4.5-4.5"/><path d="M4.5 14.5v3A2.5 2.5 0 0 0 7 20h10a2.5 2.5 0 0 0 2.5-2.5v-3"/></svg>';
ICON.share = '<svg viewBox="0 0 24 24"><path d="M12 15V3.5M8 7.5l4-4 4 4"/><path d="M8 10.5H6.5A1.5 1.5 0 0 0 5 12v7a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-7a1.5 1.5 0 0 0-1.5-1.5H16"/></svg>';
const songKey = (s) => s.key || `${s.fileName}|${s.size}`;
let EXP = [];

function backupCard() {
  return `<h2 class="sec-title">${ICON.swap}<span>Pindah HP & cadangan</span></h2>
    <section class="card backup">
      <p class="muted sm">Semua lagu dijadikan file zip. Judul, artis, cover, Favorit, playlist, dan statistik ikut tersimpan di dalamnya. Di HP lain, pilih <b>Impor</b> lalu pilih file zip-nya, tidak perlu diekstrak.</p>
      <div class="btn-row">
        <button class="btn primary" data-act="export" ${songs.length ? '' : 'disabled'}>${ICON.upload}<span>Ekspor</span></button>
        <button class="btn ghost" data-act="import">${ICON.download}<span>Impor</span></button>
      </div>
    </section>`;
}

// --- baca data MyMusic dari tag TXXX ---
function readTxxx(data) {
  const enc = data[0];
  let p = 1;
  if (enc === 1 || enc === 2) {
    while (p + 1 < data.length && !(data[p] === 0 && data[p + 1] === 0)) p += 2;
    return [decodeText(data.subarray(1, p), enc), decodeText(data.subarray(p + 2), enc)];
  }
  while (p < data.length && data[p] !== 0) p++;
  return [decodeText(data.subarray(1, p), enc), decodeText(data.subarray(p + 1), enc)];
}
function applyMeta(id, mm, restore) {
  if (!mm || !id) return;
  if (mm.fav && !S.favs.includes(id)) S.favs.push(id);
  if (mm.n || mm.last) {
    const st = (S.stats.songs[id] ||= { n: 0, last: 0 });
    st.n = Math.max(st.n, mm.n || 0);
    st.last = Math.max(st.last, mm.last || 0);
  }
  (mm.pl || []).forEach((x) => (restore[x.n] ||= []).push({ id, p: x.p }));
}
function finishRestore(restore) {
  for (const [name, list] of Object.entries(restore)) {
    let p = S.playlists.find((x) => x.name === name);
    if (!p) { p = { id: uid(), name, songs: [], createdAt: Date.now() }; S.playlists.push(p); }
    list.sort((a, b) => a.p - b.p).forEach((x) => { if (!p.songs.includes(x.id)) p.songs.push(x.id); });
  }
}
async function importData(item, known) {
  try {
    const d = JSON.parse(await (await item.get()).text());
    if (d.app !== 'MyMusic') return false;
    const id = (k) => known.get(k);
    (d.favs || []).map(id).forEach((x) => { if (x && !S.favs.includes(x)) S.favs.push(x); });
    (d.playlists || []).forEach((pl) => {
      let p = S.playlists.find((x) => x.name === pl.name);
      if (!p) { p = { id: uid(), name: pl.name, songs: [], createdAt: pl.createdAt || Date.now() }; S.playlists.push(p); }
      pl.songs.map(id).forEach((x) => { if (x && !p.songs.includes(x)) p.songs.push(x); });
    });
    Object.entries(d.songs || {}).forEach(([k, v]) => {
      const x = id(k);
      if (!x) return;
      const st = (S.stats.songs[x] ||= { n: 0, last: 0 });
      st.n = Math.max(st.n, v.n || 0); st.last = Math.max(st.last, v.last || 0);
    });
    const st = d.stats || {};
    Object.entries(st.months || {}).forEach(([mk, m]) => {
      const cur = S.stats.months[mk];
      if (cur && cur.secs >= m.secs) return;
      const songsMap = {};
      Object.entries(m.songs || {}).forEach(([k, n]) => { const x = id(k); if (x) songsMap[x] = n; });
      S.stats.months[mk] = { ...m, songs: songsMap };
    });
    if (st.hours) S.stats.hours = S.stats.hours.map((v, i) => Math.max(v, st.hours[i] || 0));
    S.stats.total = Math.max(S.stats.total || 0, st.total || 0);
    return true;
  } catch (e) { console.error(e); return false; }
}

// --- baca file zip (tanpa ekstrak) ---
async function unzipItems(file) {
  const tailLen = Math.min(file.size, 65557);
  const tail = new Uint8Array(await file.slice(file.size - tailLen).arrayBuffer());
  let e = -1;
  for (let i = tail.length - 22; i >= 0; i--) {
    if (tail[i] === 0x50 && tail[i + 1] === 0x4b && tail[i + 2] === 5 && tail[i + 3] === 6) { e = i; break; }
  }
  if (e < 0) throw new Error('bukan zip');
  const ev = new DataView(tail.buffer, e);
  const count = ev.getUint16(10, true), cdSize = ev.getUint32(12, true), cdOff = ev.getUint32(16, true);
  const cd = new Uint8Array(await file.slice(cdOff, cdOff + cdSize).arrayBuffer());
  const cv = new DataView(cd.buffer);
  const out = { mp3: [], json: [] };
  let p = 0;
  for (let k = 0; k < count && p + 46 <= cd.length; k++) {
    if (cv.getUint32(p, true) !== 0x02014b50) break;
    const method = cv.getUint16(p + 10, true), csize = cv.getUint32(p + 20, true), usize = cv.getUint32(p + 24, true);
    const nlen = cv.getUint16(p + 28, true), xlen = cv.getUint16(p + 30, true), clen = cv.getUint16(p + 32, true), off = cv.getUint32(p + 42, true);
    const name = new TextDecoder().decode(cd.subarray(p + 46, p + 46 + nlen));
    p += 46 + nlen + xlen + clen;
    const base = name.split('/').pop();
    if (!base || name.includes('__MACOSX') || base.startsWith('.')) continue;
    const isMp3 = /\.mp3$/i.test(base), isJson = /\.json$/i.test(base);
    if ((!isMp3 && !isJson) || (method !== 0 && method !== 8)) continue;
    const get = async () => {
      const lh = new DataView(await file.slice(off, off + 30).arrayBuffer());
      const start = off + 30 + lh.getUint16(26, true) + lh.getUint16(28, true);
      let blob = file.slice(start, start + csize);
      if (method === 8) blob = await new Response(blob.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob();
      return new File([blob], base, { type: isMp3 ? 'audio/mpeg' : 'application/json' });
    };
    (isMp3 ? out.mp3 : out.json).push({ name: base, size: usize, get });
  }
  return out;
}

// --- tulis tag ID3 (judul, artis, cover, data MyMusic) ---
function id3Frame(id, body) {
  const f = new Uint8Array(10 + body.length);
  for (let i = 0; i < 4; i++) f[i] = id.charCodeAt(i);
  new DataView(f.buffer).setUint32(4, body.length);
  f.set(body, 10);
  return f;
}
function utf16(str, term) {
  const a = new Uint8Array(2 + str.length * 2 + (term ? 2 : 0));
  a[0] = 0xff; a[1] = 0xfe;
  for (let i = 0; i < str.length; i++) { const c = str.charCodeAt(i); a[2 + i * 2] = c & 255; a[3 + i * 2] = c >> 8; }
  return a;
}
function textFrame(id, str) {
  const t = utf16(str, false), b = new Uint8Array(1 + t.length);
  b[0] = 1; b.set(t, 1);
  return id3Frame(id, b);
}
function txxxFrame(desc, value) {
  const d = utf16(desc, true), v = utf16(value, false), b = new Uint8Array(1 + d.length + v.length);
  b[0] = 1; b.set(d, 1); b.set(v, 1 + d.length);
  return id3Frame('TXXX', b);
}
function apicFrame(img, mime) {
  const m = new TextEncoder().encode(mime), b = new Uint8Array(m.length + 4 + img.length);
  b.set(m, 1); b[m.length + 2] = 3; b.set(img, m.length + 4);
  return id3Frame('APIC', b);
}
function buildTag(frames) {
  const size = frames.reduce((a, f) => a + f.length, 0);
  const t = new Uint8Array(10 + size);
  t.set([0x49, 0x44, 0x33, 3, 0, 0, (size >> 21) & 127, (size >> 14) & 127, (size >> 7) & 127, size & 127]);
  let p = 10;
  frames.forEach((f) => { t.set(f, p); p += f.length; });
  return t;
}
async function audioStart(file) {
  const h = new Uint8Array(await file.slice(0, 10).arrayBuffer());
  if (h[0] === 0x49 && h[1] === 0x44 && h[2] === 0x33) return 10 + syncsafe(h, 6) + (h[5] & 0x10 ? 10 : 0);
  return 0;
}

// --- buat file zip ---
const CRC_T = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
  return t;
})();
function crc32(buf, crc = 0xffffffff) {
  for (let i = 0; i < buf.length; i++) crc = CRC_T[(crc ^ buf[i]) & 255] ^ (crc >>> 8);
  return crc;
}
function zipBuilder() {
  const parts = [], central = [], enc = new TextEncoder(), d = new Date();
  const time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
  const date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  let offset = 0, count = 0;
  return {
    get size() { return offset; },
    get count() { return count; },
    add(name, data, size, crc) {
      const nb = enc.encode(name);
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true);
      h.setUint16(10, time, true); h.setUint16(12, date, true); h.setUint32(14, crc, true);
      h.setUint32(18, size, true); h.setUint32(22, size, true); h.setUint16(26, nb.length, true);
      parts.push(h.buffer, nb, ...data);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true);
      c.setUint16(12, time, true); c.setUint16(14, date, true); c.setUint32(16, crc, true);
      c.setUint32(20, size, true); c.setUint32(24, size, true); c.setUint16(28, nb.length, true); c.setUint32(42, offset, true);
      central.push(c.buffer, nb);
      offset += 30 + nb.length + size;
      count++;
    },
    finish() {
      const cdSize = central.reduce((a, b) => a + b.byteLength, 0);
      const e = new DataView(new ArrayBuffer(22));
      e.setUint32(0, 0x06054b50, true); e.setUint16(8, count, true); e.setUint16(10, count, true);
      e.setUint32(12, cdSize, true); e.setUint32(16, offset, true);
      return new Blob([...parts, ...central, e.buffer], { type: 'application/zip' });
    },
  };
}
function backupData() {
  const k = (id) => (songMap.has(id) ? songKey(songMap.get(id)) : null);
  const months = {};
  Object.entries(S.stats.months).forEach(([mk, m]) => {
    months[mk] = { ...m, songs: Object.fromEntries(Object.entries(m.songs || {}).map(([id, n]) => [k(id), n]).filter(([x]) => x)) };
  });
  return {
    app: 'MyMusic', v: 1, exportedAt: Date.now(),
    favs: S.favs.map(k).filter(Boolean),
    playlists: S.playlists.map((p) => ({ name: p.name, createdAt: p.createdAt, songs: p.songs.map(k).filter(Boolean) })),
    songs: Object.fromEntries(Object.entries(S.stats.songs).map(([id, v]) => [k(id), v]).filter(([x]) => x)),
    stats: { months, hours: S.stats.hours, total: S.stats.total },
  };
}
function addJson(z) {
  const b = new TextEncoder().encode(JSON.stringify(backupData()));
  z.add('mymusic-data.json', [b], b.length, (crc32(b) ^ 0xffffffff) >>> 0);
}
function zipName(s, used) {
  const clean = (x) => x.replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, ' ').trim();
  let base = clean(s.artist !== UNKNOWN ? `${s.artist} - ${s.title}` : s.title).slice(0, 110) || 'Lagu';
  let name = `${base}.mp3`, n = 2;
  while (used.has(name.toLowerCase())) name = `${base} (${n++}).mp3`;
  used.add(name.toLowerCase());
  return name;
}

async function exportAll() {
  if (!songs.length) return toast('Belum ada lagu untuk diekspor');
  const LIMIT = 1.5e9;
  const list = sortedSongs(songs, 'title');
  const plOf = {};
  S.playlists.forEach((p) => p.songs.forEach((id, i) => (plOf[id] ||= []).push({ n: p.name, p: i })));
  openSheet(`<div class="prog"><div class="prog-orb">${ICON.upload}</div><h3>Menyiapkan cadangan…</h3><p id="expName" class="muted sm"></p><div class="meter"><i id="expBar"></i></div><p id="expN" class="muted sm"></p></div>`, 'locked');
  const zips = [];
  let z = zipBuilder(), used = new Set(), total = 0;
  for (let i = 0; i < list.length; i++) {
    const s = list[i];
    $('#expName') && ($('#expName').textContent = s.title);
    $('#expN') && ($('#expN').textContent = `${i + 1} dari ${list.length}`);
    $('#expBar') && ($('#expBar').style.width = `${(i / list.length) * 100}%`);
    try {
      const file = await DB.get('files', s.id);
      if (!file) continue;
      const meta = { v: 1, key: songKey(s), file: s.fileName, addedAt: s.addedAt };
      if (isFav(s.id)) meta.fav = 1;
      if (plays(s.id)) meta.n = plays(s.id);
      if (lastPlayed(s.id)) meta.last = lastPlayed(s.id);
      if (plOf[s.id]) meta.pl = plOf[s.id];
      const frames = [textFrame('TIT2', s.title)];
      if (s.artist !== UNKNOWN) frames.push(textFrame('TPE1', s.artist));
      if (s.album) frames.push(textFrame('TALB', s.album));
      if (s.hasCover) {
        const cv = await DB.get('covers', s.id);
        if (cv) frames.push(apicFrame(new Uint8Array(await cv.arrayBuffer()), cv.type || 'image/jpeg'));
      }
      frames.push(txxxFrame('MYMUSIC', JSON.stringify(meta)));
      const tag = buildTag(frames);
      const audio = file.slice(await audioStart(file));
      let crc = crc32(tag);
      crc = (crc32(new Uint8Array(await audio.arrayBuffer()), crc) ^ 0xffffffff) >>> 0;
      const size = tag.length + audio.size;
      if (z.count && z.size + size > LIMIT) { addJson(z); zips.push(z.finish()); z = zipBuilder(); used = new Set(); }
      z.add(zipName(s, used), [tag, audio], size, crc);
      total += size;
    } catch (e) { console.error(e); }
  }
  addJson(z);
  zips.push(z.finish());
  const d = new Date(), stamp = `${d.getDate()}-${BULAN[d.getMonth()].slice(0, 3)}-${d.getFullYear()}`;
  EXP = zips.map((blob, i) => ({ blob, name: zips.length > 1 ? `MyMusic-backup-${stamp}-bagian-${i + 1}.zip` : `MyMusic-backup-${stamp}.zip` }));
  openSheet(`<div class="prog"><div class="prog-orb">${ICON.check}</div><h3>Cadangan siap</h3>
      <p class="muted sm">${list.length} lagu · ${fmtSize(total)}${EXP.length > 1 ? ` · ${EXP.length} bagian` : ''}</p></div>
    <div class="exp-list">${EXP.map((x, i) => `<div class="exp-row"><div class="exp-t"><b>${x.name}</b><span>${fmtSize(x.blob.size)}</span></div>
      <button class="btn primary sm" data-act="exp-share" data-i="${i}">${ICON.share}<span>Bagikan</span></button>
      <button class="btn ghost sm icon-only" data-act="exp-dl" data-i="${i}" aria-label="Unduh">${ICON.download}</button></div>`).join('')}</div>
    <p class="muted xs center">Pilih <b>AirDrop</b> untuk kirim ke HP lain, atau <b>Simpan ke File</b> sebagai cadangan.${EXP.length > 1 ? ' Impor semua bagian di HP tujuan.' : ''}</p>`);
}
function downloadPart(i) {
  const x = EXP[i];
  const a = document.createElement('a');
  a.href = URL.createObjectURL(x.blob);
  a.download = x.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 120000);
}
async function sharePart(i) {
  const x = EXP[i];
  const f = new File([x.blob], x.name, { type: 'application/zip' });
  if (navigator.canShare?.({ files: [f] })) {
    try { await navigator.share({ files: [f], title: x.name }); } catch (e) { if (e.name !== 'AbortError') downloadPart(i); }
  } else downloadPart(i);
}
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const a = el.dataset.act;
  if (a === 'export') exportAll();
  else if (a === 'import') $('#fileInput').click();
  else if (a === 'exp-share') sharePart(+el.dataset.i);
  else if (a === 'exp-dl') downloadPart(+el.dataset.i);
});