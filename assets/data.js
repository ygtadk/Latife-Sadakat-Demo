/* Latife Sadakat — ortak demo verileri, ikonlar, çizimler, depolama ve canlı bağlantı (Bus) */
(function () {
  'use strict';

  /* ---------- Yardımcılar ---------- */
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (n) => Number(n || 0).toLocaleString('tr-TR');
  const tl = (n) => fmt(Math.round(n)) + ' ₺';
  const uid = (p) => (p || 'id') + '_' + Math.random().toString(36).slice(2, 8);
  const initials = (n) => String(n || '?').split(' ').filter(Boolean).slice(0, 2).map((x) => x[0]).join('').toUpperCase();
  function seeded(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  const pad = (n) => String(n).padStart(2, '0');
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  const trDate = (iso) => { if (!iso) return '—'; const [y, m, d] = iso.split('-').map(Number); return d + ' ' + ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'][m - 1] + ' ' + y; };

  /* ---------- Depolama (localStorage yoksa bellekte) ---------- */
  const mem = {};
  const Store = {
    get(k, def) {
      try { const v = localStorage.getItem('latife.' + k); if (v) return JSON.parse(v); } catch (e) { if (k in mem) return clone(mem[k]); }
      return def === undefined ? null : clone(def);
    },
    set(k, v) { mem[k] = clone(v); try { localStorage.setItem('latife.' + k, JSON.stringify(v)); } catch (e) {} },
    clearAll() { Object.keys(mem).forEach((k) => delete mem[k]); try { Object.keys(localStorage).filter((k) => k.startsWith('latife.')).forEach((k) => localStorage.removeItem(k)); } catch (e) {} }
  };

  /* Demo verisi sürümü: yapı değişince eski kayıtlar bir kez temizlenir */
  try { if (Store.get('v') !== 4) { Store.clearAll(); Store.set('v', 4); } } catch (e) {}

  /* ---------- Canlı bağlantı: BroadcastChannel + iframe postMessage ---------- */
  const Bus = (function () {
    const me = Math.random().toString(36).slice(2);
    const handlers = {}; const seen = new Set();
    let bc = null;
    try { bc = new BroadcastChannel('latife-demo'); bc.onmessage = (e) => recv(e.data); } catch (e) {}
    window.addEventListener('message', (e) => { if (e.data && e.data.__latife) recv(e.data); });
    function recv(m) {
      if (!m || !m.__latife || m.src === me || seen.has(m.mid)) return;
      seen.add(m.mid);
      (handlers[m.type] || []).forEach((f) => { try { f(m.payload, m); } catch (err) { console.error(err); } });
      (handlers['*'] || []).forEach((f) => { try { f(m.payload, m); } catch (err) {} });
    }
    function send(type, payload) {
      const m = { __latife: 1, type, payload, src: me, mid: me + '_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6) };
      seen.add(m.mid);
      try { bc && bc.postMessage(m); } catch (e) {}
      try { if (window.parent && window.parent !== window) window.parent.postMessage(m, '*'); } catch (e) {}
    }
    function on(type, f) { (handlers[type] = handlers[type] || []).push(f); }
    return { send, on };
  })();

  /* ---------- İkonlar (lucide tarzı, çizgi) ---------- */
  const ICONS = {
    home: '<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2h-4v-7H9v7H5a2 2 0 0 1-2-2z"/>',
    megaphone: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    ticket: '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2M13 17v2M13 11v2"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    chart: '<path d="M3 3v18h18"/><path d="M18 17V9M13 17V5M8 17v-3"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    scan: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 12h10"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>', check: '<path d="M20 6 9 17l-5-5"/>',
    chevR: '<path d="m9 18 6-6-6-6"/>', chevL: '<path d="m15 18-6-6 6-6"/>', chevD: '<path d="m6 9 6 6 6-6"/>',
    trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    more: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    sparkles: '<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/><path d="M19 3v4M17 5h4"/>',
    coffee: '<path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><path d="M6 2v2M10 2v2M14 2v2"/>',
    cake: '<path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1M2 21h20M7 8v3M12 8v3M17 8v3"/>',
    percent: '<path d="M19 5 5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
    heart: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/>',
    userPlus: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>',
    trend: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
    filter: '<path d="M22 3H2l8 9.46V19l4 2v-8.54z"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
    zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
    star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/>',
    store: '<path d="M3 9l1.5-5h15L21 9M3 9h18M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M5 12v9h14v-9"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
    eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7"/><circle cx="12" cy="12" r="3"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 17h4v4h-4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
    arrowL: '<path d="M19 12H5M12 19l-7-7 7-7"/>', arrowR: '<path d="M5 12h14M12 5l7 7-7 7"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l4 2"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M15.5 13 17 22l-5-3-5 3 1.5-9"/>',
    box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    wand: '<path d="m15 4 5 5L9 20H4v-5z"/><path d="M15 4l1-2M20 9l2-1M18 3l1 1"/>',
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3.4.3 1.3 1.2 2.4 2.5 2.9"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6"/>'
  };
  const ic = (n, s, extra) => '<svg class="ic ' + (extra || '') + '" width="' + (s || 18) + '" height="' + (s || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[n] || '') + '</svg>';

  /* ---------- Ürün çizimleri (SVG) ---------- */
  function art(kind, c, s) {
    s = s || 64; c = c || '#C89F7A';
    const st = '<path d="M27 14c-2 3 2 5 0 8M33 12c-2 3 2 5 0 8M39 14c-2 3 2 5 0 8" stroke="#ffffff" stroke-opacity=".85" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    const shapes = {
      hot: st + '<ellipse cx="32" cy="52" rx="22" ry="5" fill="#fff" opacity=".9"/><path d="M15 27h34l-3 18a8 8 0 0 1-8 7H26a8 8 0 0 1-8-7z" fill="#fff"/><path d="M49 31h3a5 5 0 0 1 0 10h-4" stroke="#fff" stroke-width="3.5" fill="none"/><ellipse cx="32" cy="27.5" rx="17" ry="3.6" fill="' + c + '"/><path d="M27 27c2-2 8-2 10 0-2 1.5-8 1.5-10 0z" fill="#fff" opacity=".7"/>',
      tk: st + '<ellipse cx="32" cy="50" rx="19" ry="4.6" fill="#fff" opacity=".9"/><path d="M20 30h24l-2 12a6 6 0 0 1-6 5h-8a6 6 0 0 1-6-5z" fill="#fff"/><path d="M44 33h2a4 4 0 0 1 0 8h-3" stroke="#fff" stroke-width="3" fill="none"/><ellipse cx="32" cy="30.5" rx="12" ry="2.8" fill="' + c + '"/><path d="M22 36h20" stroke="' + c + '" stroke-opacity=".35" stroke-width="2"/>',
      iced: '<path d="M38 6l-4 16" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M19 20h26l-3 30a5 5 0 0 1-5 4H27a5 5 0 0 1-5-4z" fill="#fff" opacity=".95"/><path d="M21 30h22l-2 20a4 4 0 0 1-4 3.5H27a4 4 0 0 1-4-3.5z" fill="' + c + '"/><rect x="25" y="32" width="7" height="7" rx="1.5" fill="#fff" opacity=".6" transform="rotate(-12 28 35)"/><rect x="33" y="38" width="6" height="6" rx="1.5" fill="#fff" opacity=".5" transform="rotate(14 36 41)"/>',
      brew: st + '<path d="M18 24h28l-9 13h-10z" fill="#fff"/><rect x="26" y="37" width="12" height="3" rx="1.5" fill="#fff"/><path d="M22 41h20l-2 10a4 4 0 0 1-4 3h-8a4 4 0 0 1-4-3z" fill="#fff" opacity=".9"/><path d="M24 46h16l-1 5a3 3 0 0 1-3 2h-8a3 3 0 0 1-3-2z" fill="' + c + '"/><path d="M32 40v4" stroke="' + c + '" stroke-width="2" stroke-linecap="round"/>',
      cake: '<path d="M12 44 50 30v16L12 52z" fill="#fff"/><path d="M12 44 50 30 38 22z" fill="' + c + '"/><path d="M12 44v8l38-6" fill="none" stroke="' + c + '" stroke-opacity=".5" stroke-width="2"/><path d="M14 47.5 50 37" stroke="' + c + '" stroke-opacity=".45" stroke-width="2.5"/><circle cx="38" cy="22" r="4" fill="#E2546A"/><path d="M38 18c1-3 3-4 5-4" stroke="#3E8E5A" stroke-width="2" fill="none" stroke-linecap="round"/>',
      pastry: '<path d="M10 40c4-14 16-22 22-22s18 8 22 22c-6 2-10-2-12-4-2 4-6 6-10 6s-8-2-10-6c-2 2-6 6-12 4z" fill="' + c + '"/><path d="M24 26c1 5 2 9 3 14M32 22v18M40 26c-1 5-2 9-3 14" stroke="#fff" stroke-opacity=".55" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
      brownie: '<path d="M12 30l20-9 20 9v14l-20 9-20-9z" fill="' + c + '"/><path d="M12 30l20 9 20-9" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/><path d="M32 39v14" stroke="#fff" stroke-opacity=".2" stroke-width="2"/><circle cx="26" cy="29" r="2" fill="#fff" opacity=".6"/><circle cx="35" cy="27" r="1.8" fill="#fff" opacity=".6"/><circle cx="31" cy="32" r="1.6" fill="#fff" opacity=".5"/>',
      cup2: '<path d="M18 22h28l-3 28a6 6 0 0 1-6 5H27a6 6 0 0 1-6-5z" fill="#fff"/><rect x="16" y="17" width="32" height="6" rx="3" fill="' + c + '"/><path d="M20 32h24l-1 9H21z" fill="' + c + '" opacity=".55"/>',
      lemon: '<path d="M19 20h26l-3 30a5 5 0 0 1-5 4H27a5 5 0 0 1-5-4z" fill="#fff" opacity=".95"/><path d="M21 28h22l-2 22a4 4 0 0 1-4 3.5H27a4 4 0 0 1-4-3.5z" fill="' + c + '"/><circle cx="44" cy="20" r="7" fill="#F5D34E"/><circle cx="44" cy="20" r="4.5" fill="#FBE98A"/><path d="M44 15.5v9M39.5 20h9" stroke="#F5D34E" stroke-width="1.2"/>'
    };
    return '<svg viewBox="0 0 64 64" width="' + s + '" height="' + s + '" aria-hidden="true">' + (shapes[kind] || shapes.hot) + '</svg>';
  }

  /* ---------- Menü ---------- */
  const CATS = [
    { id: 'sicak', name: 'Sıcak Kahveler' }, { id: 'soguk', name: 'Soğuk İçecekler' },
    { id: 'demleme', name: 'Demleme' }, { id: 'tatli', name: 'Tatlılar' }, { id: 'firin', name: 'Fırından' }
  ];
  const MENU = [
    { id: 'p1', name: 'Lâtife Special', cat: 'sicak', price: 210, art: 'hot', c: '#C08A5B', bg: '#F7EFE5', desc: 'Kavrulmuş fındık şurubu, çift shot espresso ve kadifemsi süt köpüğü. Evin imzası.', tag: 'İmza' },
    { id: 'p2', name: 'Latte', cat: 'sicak', price: 175, art: 'hot', c: '#D2A77D', bg: '#FDF6DD', desc: 'Tek köken espresso ve buharla ısıtılmış süt.' },
    { id: 'p3', name: 'Cappuccino', cat: 'sicak', price: 170, art: 'hot', c: '#B98258', bg: '#EAF7F6', desc: 'Eşit oranda espresso, süt ve yoğun köpük.' },
    { id: 'p4', name: 'Flat White', cat: 'sicak', price: 180, art: 'hot', c: '#A87148', bg: '#F1EEFB', desc: 'Ristretto ve ipeksi mikro köpük.' },
    { id: 'p5', name: 'Türk Kahvesi', cat: 'sicak', price: 110, art: 'tk', c: '#5A3A26', bg: '#FDEBE5', desc: 'Közde pişmiş, yanında lokum ile. Fincan Falı için ideal.', tag: 'Fal' },
    { id: 'p6', name: 'Caramel Macchiato', cat: 'sicak', price: 195, art: 'hot', c: '#D79A4E', bg: '#FDF6DD', desc: 'Vanilya, süt, espresso ve karamel sos.' },
    { id: 'p7', name: 'Salep', cat: 'sicak', price: 160, art: 'cup2', c: '#E9D7B8', bg: '#F7EFE5', desc: 'Tarçınlı, sıcacık kış klasiği.', tag: 'Kış' },
    { id: 'p8', name: 'Iced Latte', cat: 'soguk', price: 185, art: 'iced', c: '#D2A77D', bg: '#EAF7F6', desc: 'Buz, süt ve çift shot espresso.' },
    { id: 'p9', name: 'Cold Brew', cat: 'soguk', price: 190, art: 'iced', c: '#6B4329', bg: '#EBF5FC', desc: '18 saat soğuk demlenmiş, yumuşak içim.' },
    { id: 'p10', name: 'Karamel Frappe', cat: 'soguk', price: 210, art: 'iced', c: '#E0B17E', bg: '#FDF6DD', desc: 'Buzlu, kremalı ve karamelli.' },
    { id: 'p11', name: 'Naneli Limonata', cat: 'soguk', price: 140, art: 'lemon', c: '#F6E7A0', bg: '#EAF7F6', desc: 'Ev yapımı, taze nane ile.' },
    { id: 'p12', name: 'V60', cat: 'demleme', price: 200, art: 'brew', c: '#8A5A3B', bg: '#F1EEFB', desc: 'Etiyopya Yirgacheffe, çiçeksi ve narenciye notaları.' },
    { id: 'p13', name: 'Chemex (2 kişilik)', cat: 'demleme', price: 360, art: 'brew', c: '#7A4E33', bg: '#F7EFE5', desc: 'Kolombiya Huila, karamel ve kırmızı meyve.' },
    { id: 'p14', name: 'Filtre Kahve', cat: 'demleme', price: 140, art: 'cup2', c: '#6B4329', bg: '#EAF7F6', desc: 'Günün çekirdeği ile taze demlenmiş.' },
    { id: 'p15', name: 'San Sebastian', cat: 'tatli', price: 240, art: 'cake', c: '#E7B46A', bg: '#FDF6DD', desc: 'Yanık yüzeyli, akışkan cheesecake.', tag: 'Çok satan' },
    { id: 'p16', name: 'Tiramisu', cat: 'tatli', price: 220, art: 'cake', c: '#8B5E3C', bg: '#F7EFE5', desc: 'Espresso ile ıslatılmış kedi dili, mascarpone.' },
    { id: 'p17', name: 'Fıstıklı Magnolia', cat: 'tatli', price: 190, art: 'cake', c: '#A8C97F', bg: '#EAF7F6', desc: 'Antep fıstığı ve hafif krema.' },
    { id: 'p18', name: 'Brownie', cat: 'tatli', price: 160, art: 'brownie', c: '#5A3A26', bg: '#FDEBE5', desc: 'Bitter çikolatalı, içi yumuşak.' },
    { id: 'p19', name: 'Trileçe', cat: 'tatli', price: 180, art: 'cake', c: '#F0D9A8', bg: '#F1EEFB', desc: 'Üç sütlü, karamel soslu.' },
    { id: 'p20', name: 'Tereyağlı Kruvasan', cat: 'firin', price: 120, art: 'pastry', c: '#E2A75B', bg: '#FDF6DD', desc: 'Her sabah taze, katmer katmer.' },
    { id: 'p21', name: 'Çikolatalı Kruvasan', cat: 'firin', price: 140, art: 'pastry', c: '#B7773E', bg: '#F7EFE5', desc: 'İçi bol bitter çikolata.' },
    { id: 'p22', name: 'Avokado Tost', cat: 'firin', price: 260, art: 'brownie', c: '#9CC27A', bg: '#EAF7F6', desc: 'Ekşi maya ekmek, avokado, poşe yumurta.' }
  ];

  /* ---------- Ayarlar ---------- */
  const SETTINGS = {
    brand: 'Latife', branch: 'Gebze Şube',
    earnRate: 10, pointValue: 1, expiryMonths: 12, minRedeem: 50, freeDrinkAt: 200, welcomeBonus: 50,
    tiers: [
      { id: 'cekirdek', name: 'Çekirdek', min: 0, mult: 1, perk: 'Hoş geldin kahvesi, doğum günü tatlısı' },
      { id: 'kavrum', name: 'Kavrum', min: 1000, mult: 1.25, perk: '1,25× Çekirdek, ayda 1 ücretsiz boy yükseltme' },
      { id: 'telve', name: 'Telve', min: 3000, mult: 1.5, perk: '1,5× Çekirdek, özel tadım etkinlikleri, öncelikli sipariş' }
    ],
    fal: { enabled: true, rewards: [
      { label: '+25 Çekirdek', w: 40 }, { label: 'Tatlıda %20 indirim', w: 25 }, { label: 'Ücretsiz boy yükseltme', w: 20 }, { label: 'Ücretsiz Türk Kahvesi', w: 10 }, { label: '+100 Çekirdek', w: 5 }
    ] },
    invite: { enabled: true, inviterPoints: 100, inviteeGift: 'Ücretsiz Latte', monthlyLimit: 10, firstPurchase: true, sameDevice: true, phoneVerify: true }
  };

  /* ---------- Kampanyalar ---------- */
  const TYPES = {
    percent: { name: 'Yüzde İndirim', icon: 'percent', tone: 'peach', hint: 'Seçili ürün veya kategoride % indirim' },
    bogo: { name: 'X Al Y Öde', icon: 'gift', tone: 'lav', hint: '3 al 2 öde gibi adet kampanyaları' },
    multiplier: { name: 'Çekirdek Çarpanı', icon: 'sparkles', tone: 'butter', hint: 'Belirli koşullarda 2×, 3× Çekirdek' },
    happyhour: { name: 'Happy Hour', icon: 'clock', tone: 'sky', hint: 'Saat aralığına özel fiyat' },
    stamp: { name: 'Damga Kartı', icon: 'coffee', tone: 'mint', hint: '5 kahveye 1 bedava, dijital kart' },
    bundle: { name: 'Menü / Kombin', icon: 'layers', tone: 'latte', hint: 'Kahve + tatlı birlikte özel fiyat' },
    birthday: { name: 'Doğum Günü', icon: 'cake', tone: 'peach', hint: 'Doğum gününde otomatik hediye' },
    winback: { name: 'Geri Kazanım', icon: 'heart', tone: 'lav', hint: 'Bir süredir gelmeyenleri geri çağır' }
  };
  const SEGMENTS = {
    all: { name: 'Tüm üyeler', size: 2847 }, sadik: { name: 'Sadık', size: 612 }, yeni: { name: 'Yeni', size: 438 },
    risk: { name: 'Risk altında', size: 297 }, uyuyan: { name: 'Uyuyan', size: 521 }, dogum: { name: 'Bu ay doğum günü olanlar', size: 214 }
  };
  const CAMPAIGNS = [
    { id: 'c1', name: 'Sabah Kahvesi Saati', type: 'happyhour', status: 'active', desc: '08:00–10:00 arası tüm sıcak kahvelerde %20 indirim', segment: 'all', tiers: ['cekirdek', 'kavrum', 'telve'], rules: [{ f: 'cat', op: 'is', v: 'Sıcak Kahveler' }, { f: 'hour', op: 'between', v: '08:00–10:00' }], reward: { kind: 'percent', value: 20 }, start: addDays(-21), end: addDays(40), used: 1284, limit: 3000, revenue: 186400, perUser: 1, stack: false },
    { id: 'c2', name: '5 Kahveye 1 Bedava', type: 'stamp', status: 'active', desc: 'Her kahvede 1 damga, 5. damgada içecek bizden', segment: 'all', tiers: ['cekirdek', 'kavrum', 'telve'], rules: [{ f: 'cat', op: 'is', v: 'Tüm kahveler' }], reward: { kind: 'free', value: 'Herhangi bir içecek' }, start: addDays(-90), end: addDays(275), used: 842, limit: 0, revenue: 154300, perUser: 0, stack: true },
    { id: 'c3', name: 'Kahve + Tatlı Keyfi', type: 'bundle', status: 'active', desc: 'Latte + San Sebastian birlikte 349 ₺', segment: 'all', tiers: ['cekirdek', 'kavrum', 'telve'], rules: [{ f: 'product', op: 'has', v: 'Latte' }, { f: 'product', op: 'has', v: 'San Sebastian' }], reward: { kind: 'price', value: 349 }, start: addDays(-14), end: addDays(16), used: 396, limit: 800, revenue: 138200, perUser: 0, stack: false },
    { id: 'c4', name: 'Doğum Günün Kutlu Olsun', type: 'birthday', status: 'active', desc: 'Doğum gününde ücretsiz tatlı ve 2× Çekirdek', segment: 'dogum', tiers: ['cekirdek', 'kavrum', 'telve'], rules: [{ f: 'birthday', op: 'is', v: 'Doğum günü haftası' }], reward: { kind: 'free', value: 'Bir tatlı' }, start: addDays(-200), end: addDays(165), used: 187, limit: 0, revenue: 41200, perUser: 1, stack: true },
    { id: 'c5', name: 'Hafta Sonu 2× Çekirdek', type: 'multiplier', status: 'scheduled', desc: 'Cumartesi ve pazar tüm alışverişlerde 2× Çekirdek', segment: 'all', tiers: ['cekirdek', 'kavrum', 'telve'], rules: [{ f: 'day', op: 'in', v: 'Cmt, Paz' }], reward: { kind: 'mult', value: 2 }, start: addDays(4), end: addDays(32), used: 0, limit: 0, revenue: 0, perUser: 0, stack: true },
    { id: 'c6', name: 'Seni Özledik', type: 'winback', status: 'active', desc: '30 gündür uğramayanlara 75 ₺ hediye kupon', segment: 'uyuyan', tiers: ['cekirdek', 'kavrum', 'telve'], rules: [{ f: 'lastVisit', op: 'gt', v: '30 gün' }], reward: { kind: 'amount', value: 75 }, start: addDays(-10), end: addDays(20), used: 143, limit: 500, revenue: 52600, perUser: 1, stack: false },
    { id: 'c7', name: 'Kış Menüsü Lansmanı', type: 'percent', status: 'draft', desc: 'Salep ve Lâtife Special’da %15 indirim', segment: 'sadik', tiers: ['kavrum', 'telve'], rules: [{ f: 'product', op: 'in', v: 'Salep, Lâtife Special' }], reward: { kind: 'percent', value: 15 }, start: addDays(7), end: addDays(37), used: 0, limit: 1000, revenue: 0, perUser: 2, stack: false },
    { id: 'c8', name: 'Yaz Soğuk İçecek Festivali', type: 'bogo', status: 'ended', desc: 'Soğuk içeceklerde 2 al 1 öde', segment: 'all', tiers: ['cekirdek', 'kavrum', 'telve'], rules: [{ f: 'cat', op: 'is', v: 'Soğuk İçecekler' }], reward: { kind: 'bogo', value: '2 al 1 öde' }, start: '2026-07-01', end: '2026-08-31', used: 2214, limit: 2500, revenue: 301800, perUser: 0, stack: false }
  ];

  /* ---------- Kuponlar ---------- */
  const COUPONS = [
    { id: 'k1', code: 'HOSGELDIN', name: 'Hoş geldin kahvesi', kind: 'free', value: 'Filtre Kahve', total: 0, used: 411, days: 30, status: 'active', auto: 'Kayıtta otomatik' },
    { id: 'k2', code: 'OZLEDIK75', name: 'Seni özledik', kind: 'amount', value: 75, total: 500, used: 143, days: 14, status: 'active', auto: 'Geri kazanım kampanyası' },
    { id: 'k3', code: 'DOGUMGUNU', name: 'Doğum günü tatlısı', kind: 'free', value: 'Bir tatlı', total: 0, used: 187, days: 7, status: 'active', auto: 'Doğum gününde otomatik' },
    { id: 'k4', code: 'FAL20', name: 'Fincan Falı: tatlıda %20', kind: 'percent', value: 20, total: 0, used: 268, days: 7, status: 'active', auto: 'Fincan Falı ödülü' },
    { id: 'k5', code: 'DAVETLATTE', name: 'Davet hediyesi', kind: 'free', value: 'Latte', total: 0, used: 352, days: 30, status: 'active', auto: 'Davet programı' },
    { id: 'k6', code: 'KIS15', name: 'Kış menüsü %15', kind: 'percent', value: 15, total: 1000, used: 0, days: 30, status: 'paused', auto: 'Manuel' }
  ];

  /* ---------- Müşteriler ---------- */
  const NAMES = ['Ayşe Kaya', 'Mehmet Demir', 'Zeynep Yıldız', 'Can Arslan', 'Elif Şahin', 'Burak Çelik', 'Deniz Aydın', 'Selin Öztürk', 'Emre Koç', 'Ece Aksoy', 'Kerem Polat', 'İrem Erdem', 'Mert Kılıç', 'Defne Uçar', 'Onur Güneş', 'Nazlı Tekin', 'Barış Kurt', 'Gizem Acar', 'Tolga Bulut', 'Melis Doğan', 'Cem Karaca', 'Pınar Özkan', 'Arda Şimşek', 'Ceren Yalçın'];
  const FEM = new Set(['Ayşe', 'Zeynep', 'Elif', 'Deniz', 'Selin', 'Ece', 'İrem', 'Defne', 'Nazlı', 'Gizem', 'Melis', 'Pınar', 'Ceren']);
  function buildCustomers() {
    const r = seeded(42); const segs = ['sadik', 'yeni', 'risk', 'uyuyan', 'sadik', 'sadik'];
    return NAMES.map((n, i) => {
      const seg = i === 0 ? 'sadik' : segs[Math.floor(r() * segs.length)];
      const spend = Math.round((seg === 'sadik' ? 9000 + r() * 30000 : seg === 'yeni' ? 400 + r() * 2000 : 2000 + r() * 9000));
      const lifetime = Math.round(spend / 10);
      const tier = lifetime >= 3000 ? 'telve' : lifetime >= 1000 ? 'kavrum' : 'cekirdek';
      const last = seg === 'uyuyan' ? 30 + Math.floor(r() * 60) : seg === 'risk' ? 15 + Math.floor(r() * 14) : Math.floor(r() * 7);
      const first = n.split(' ')[0];
      return {
        id: 'u' + (i + 1), name: n, phone: '+90 5' + (30 + Math.floor(r() * 25)) + ' ••• ' + pad(Math.floor(r() * 99)) + ' ' + pad(Math.floor(r() * 99)),
        email: n.toLowerCase().replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ğ/g, 'g').replace(/i̇/g, 'i').replace(' ', '.') + '@mail.com',
        gender: FEM.has(first) ? 'Kadın' : 'Erkek', birth: (1975 + Math.floor(r() * 30)) + '-' + pad(1 + Math.floor(r() * 12)) + '-' + pad(1 + Math.floor(r() * 28)),
        tier, points: Math.round(lifetime * (0.15 + r() * 0.35)), lifetime, visits: Math.round(spend / 190), spend, last, seg,
        joined: addDays(-Math.floor(30 + r() * 700)), fav: MENU[Math.floor(r() * MENU.length)].name, invites: Math.floor(r() * (seg === 'sadik' ? 9 : 3)),
        coupons: i % 3 === 0 ? [{ code: 'FAL20', name: 'Fincan Falı: tatlıda %20', status: 'active' }] : i % 4 === 1 ? [{ code: 'OZLEDIK75', name: 'Seni özledik', status: 'used' }] : []
      };
    });
  }
  const STAFF = [
    { id: 's1', name: 'Selin Arıkan', email: 'selin@latife.cafe', role: 'Yönetici', status: 'Aktif', last: 'Şimdi' },
    { id: 's2', name: 'Okan Tuna', email: 'okan@latife.cafe', role: 'Şube Müdürü', status: 'Aktif', last: '12 dk önce' },
    { id: 's3', name: 'Derya Kaplan', email: 'derya@latife.cafe', role: 'Şube Müdürü', status: 'Aktif', last: '1 sa önce' },
    { id: 's4', name: 'Kaan Yurt', email: 'kaan@latife.cafe', role: 'Barista', status: 'Aktif', last: '3 dk önce' },
    { id: 's5', name: 'Lara Ateş', email: 'lara@latife.cafe', role: 'Barista', status: 'Davet edildi', last: '—' },
    { id: 's6', name: 'Umut Sezer', email: 'umut@latife.cafe', role: 'Pazarlama', status: 'Aktif', last: 'Dün' }
  ];
  const ROLES = ['Yönetici', 'Şube Müdürü', 'Pazarlama', 'Barista'];
  const PERMS = [
    { g: 'Kampanyalar', items: [['Görüntüle', [1, 1, 1, 1]], ['Oluştur ve düzenle', [1, 1, 1, 0]], ['Yayınla / durdur', [1, 1, 0, 0]]] },
    { g: 'Müşteriler', items: [['Listeyi görüntüle', [1, 1, 1, 0]], ['Çekirdek düzelt', [1, 1, 0, 0]], ['Kupon ata', [1, 1, 1, 0]], ['Veri dışa aktar', [1, 0, 0, 0]]] },
    { g: 'QR Okut', items: [['Müşteri QR’ı okut, Çekirdek yükle', [1, 1, 0, 1]], ['Kupon ve kampanya işaretle', [1, 1, 0, 1]]] },
    { g: 'Bildirimler', items: [['Bildirim gönder', [1, 0, 1, 0]]] },
    { g: 'Sistem', items: [['Raporlar', [1, 1, 1, 0]], ['Ayarlar ve izinler', [1, 0, 0, 0]]] }
  ];
  const NOTIFS = [
    { id: 'n1', title: 'Sabahın ilk yudumu bizden ☀️', body: '08:00–10:00 arası sıcak kahvelerde %20 indirim seni bekliyor.', segment: 'all', status: 'sent', date: addDays(-2), reach: 2611, open: 34 },
    { id: 'n2', title: 'Seni özledik, Lâtife de özledi', body: 'Hesabına 75 ₺ hediye tanımladık. 14 gün içinde kullanabilirsin.', segment: 'uyuyan', status: 'sent', date: addDays(-6), reach: 498, open: 41 },
    { id: 'n3', title: 'Hafta sonu Çekirdekler ikiye katlanıyor', body: 'Cumartesi ve pazar her alışverişte 2× Çekirdek.', segment: 'all', status: 'scheduled', date: addDays(4), reach: 2847, open: 0 }
  ];
  const JOKES = [
    'Kahve sormuş: “Beni neden hep sabah içiyorsun?” Demişler ki: “Öğlene kadar uyanık kalan tek arkadaşımız sensin.”',
    'Espresso kısa konuşur ama sözü geçer.',
    'Bugün fincanında güzel bir gün var. Telveyi biz okuduk, sen sadece keyfini sür.',
    'Latte sanatı yapmaya çalıştık, kalp yerine bulut çıktı. Bulut da aşktır.',
    'Bir fincan kahvenin kırk yıl hatırı varsa, damga kartının kırk yıl hatırası var.',
    'Kafeinsiz kahve, sonu olmayan bir fıkra gibidir.'
  ];
  /* Fincan Falı metinleri: telvede görülen semboller, fal yorumu ve kısa başlıklar */
  const FORTUNES = [
    { title: 'Kuşlu fal', sym: [['kus', 'Kuş', 'Yakında güzel bir haber'], ['yol', 'Yol', 'Kısa ama keyifli bir yolculuk'], ['kalp', 'Kalp', 'Gönlün ferah']],
      text: 'Fincanının kenarında kanatlarını açmış bir kuş var; beklediğin haber üç vakte kadar kapını çalacak. Dipte kısa bir yol görünüyor, uzun değil ama sana iyi gelecek. Telve temiz, niyetin de öyle.',
      love: 'Bir mesaj gelecek, cevabını bekletme.', work: 'Ertelediğin işi bu hafta bitirirsen içine su serpilecek.', luck: 'Şanslı saatin 15:00, şanslı içeceğin Latte.' },
    { title: 'Yıldızlı fal', sym: [['yildiz', 'Yıldız', 'Dileğin gerçekleşiyor'], ['anahtar', 'Anahtar', 'Kapalı bir kapı açılıyor'], ['ay', 'Hilal', 'Yeni bir başlangıç']],
      text: 'Fincanının dibinde parlayan bir yıldız var; tuttuğun dilek sandığından yakın. Yanında bir anahtar duruyor, uzun zamandır askıda kalan bir konu çözülecek. Hilal de yeni bir döneme adım attığını söylüyor.',
      love: 'Eski bir tanıdık seni güzel sözlerle anıyor.', work: 'Bir fikrin beklenmedik bir yerde karşılık bulacak.', luck: 'Şanslı günün cuma, şanslı rengin turkuaz.' },
    { title: 'Balıklı fal', sym: [['balik', 'Balık', 'Kısmet ve bereket'], ['agac', 'Ağaç', 'Sağlam kökler'], ['yol', 'Yol', 'Yeni bir rota']],
      text: 'Telvede iri bir balık var; kısmetin açık, beklemediğin bir yerden bereket geliyor. Yanında kökleri sağlam bir ağaç görünüyor, emeklerin karşılıksız kalmayacak. Kulpa yakın küçük bir yol, yakında planlarının değişeceğine işaret ediyor.',
      love: 'Sakin ve huzurlu bir dönem, tadını çıkar.', work: 'Küçük bir adım büyük bir kapı açacak.', luck: 'Şanslı sayın 7, şanslı tatlın San Sebastian.' },
    { title: 'Kalpli fal', sym: [['kalp', 'Kalp', 'Sevgi dolu günler'], ['kus', 'Kuş', 'Uzaktan bir selam'], ['yildiz', 'Yıldız', 'Parlak bir fikir']],
      text: 'Fincanının tam ortasında koca bir kalp çıktı; bu hafta etrafındaki herkes sana biraz daha yakın. Kenarda uçan bir kuş uzaklardan selam getiriyor. Bir de küçük bir yıldız var: aklına gelen o fikri bir kenara yazmayı unutma.',
      love: 'Sürpriz bir davet seni gülümsetecek.', work: 'Bir arkadaşından tam zamanında destek göreceksin.', luck: 'Şanslı saatin 10:00, şanslı içeceğin Lâtife Special.' },
    { title: 'Anahtarlı fal', sym: [['anahtar', 'Anahtar', 'Çözüm yakın'], ['ay', 'Hilal', 'Kısmet kapısı'], ['agac', 'Ağaç', 'Uzun soluklu başarı']],
      text: 'Telvenin içinde belirgin bir anahtar var; kafanı kurcalayan sorunun çözümü elinin altında. Hilal, kısmet kapılarının aralandığını söylüyor. Dipteki ağaç ise başladığın işin uzun yıllar meyve vereceğini gösteriyor.',
      love: 'Açık konuşmak iki tarafı da rahatlatacak.', work: 'Bir teklif gelecek, acele etmeden değerlendir.', luck: 'Şanslı günün salı, şanslı içeceğin Türk Kahvesi.' },
    { title: 'Yollu fal', sym: [['yol', 'Yol', 'Yolculuk var'], ['balik', 'Balık', 'Bolluk'], ['kalp', 'Kalp', 'Mutlu bir buluşma']],
      text: 'Fincanını baştan sona kat eden bir yol var; yakında bir yolculuk ya da yeni bir rota seni bekliyor. Yolun sonunda bir balık görünüyor, gittiğin yerden eli boş dönmeyeceksin. Kenardaki kalp de bu yolda güzel biriyle karşılaşacağını söylüyor.',
      love: 'Uzun zamandır görmediğin biriyle buluşma var.', work: 'Yeni bir ortamda kendini kolayca göstereceksin.', luck: 'Şanslı sayın 3, şanslı içeceğin Cold Brew.' }
  ];

  /* ---------- Kampanya görünüm yardımcıları (panel ve uygulama ortak) ---------- */
  const TONES = {
    peach: ['#F6C2B2', '#E58B73', '#FDEBE5', '#B0503A'], lav: ['#C4BAEE', '#8F81D3', '#F1EEFB', '#5A4C9C'],
    butter: ['#F7D98A', '#E5AA3A', '#FDF6DD', '#87660F'], sky: ['#A9D3F0', '#5D9FD3', '#EBF5FC', '#2D6896'],
    mint: ['#6FD1CB', '#2A9F99', '#EAF7F6', '#176E69'], latte: ['#DDBA96', '#B07F55', '#F7EFE5', '#8A5A3B']
  };
  const grad = (tone) => { const t = TONES[tone] || TONES.mint; return 'linear-gradient(135deg,' + t[0] + ',' + t[1] + ')'; };
  function rewardBig(r) {
    r = r || {};
    switch (r.kind) {
      case 'percent': return '%' + (r.value || 0);
      case 'amount': return (r.value || 0) + '₺';
      case 'free': return 'Bedava';
      case 'mult': return String(r.value || 2).replace('.', ',') + '×';
      case 'bonus': return '+' + (r.value || 0);
      case 'price': return (r.value || 0) + '₺';
      case 'bogo': return r.x ? r.x + '=' + r.y : String(r.value || '').split(' ').slice(0, 3).join(' ');
      default: return '';
    }
  }
  function rewardText(r) {
    r = r || {};
    switch (r.kind) {
      case 'percent': return '%' + (r.value || 0) + ' indirim';
      case 'amount': return (r.value || 0) + ' ₺ indirim';
      case 'free': return 'Ücretsiz ' + (r.product || r.value || 'ürün').toLocaleLowerCase('tr-TR');
      case 'mult': return String(r.value || 2).replace('.', ',') + '× Çekirdek';
      case 'bonus': return '+' + (r.value || 0) + ' bonus Çekirdek';
      case 'price': return 'Birlikte ' + (r.value || 0) + ' ₺';
      case 'bogo': return r.x ? r.x + ' al ' + r.y + ' öde' : (r.value || '');
      default: return '';
    }
  }

  /* ---------- Sayfalar arası geçiş: iç içe çerçevelerde en üstteki kendi sayfamızı değiştir ---------- */
  function nav(url) {
    let w = window;
    try { while (w.parent && w.parent !== w && w.parent.location.origin === location.origin && w.parent.document) w = w.parent; } catch (e) {}
    try { w.location.href = new URL(url, location.href).href; } catch (e) { location.href = url; }
  }
  document.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('a[data-nav]'); if (!a) return; e.preventDefault(); nav(a.getAttribute('href')); });

  /* Kahve çekirdeği simgesi (Çekirdek birimi) */
  const bean = (s, groove) => '<svg class="bean-ic" width="' + (s || 16) + '" height="' + (s || 16) + '" viewBox="0 0 24 24" aria-label="Çekirdek" role="img"><ellipse cx="12" cy="12" rx="6.6" ry="9.6" transform="rotate(32 12 12)" fill="currentColor"/><path d="M8.2 5.4c3.4 2.4 4.6 4.9 4 6.6s.5 4.1 3.9 6.4" stroke="' + (groove || 'rgba(255,255,255,.75)') + '" stroke-width="1.7" fill="none" stroke-linecap="round"/></svg>';

  window.L = { bean, nav, TONES, grad, rewardBig, rewardText, clone, esc, fmt, tl, uid, initials, seeded, today, addDays, trDate, Store, Bus, ICONS, ic, art, CATS, MENU, SETTINGS, TYPES, SEGMENTS, CAMPAIGNS, COUPONS, buildCustomers, STAFF, ROLES, PERMS, NOTIFS, JOKES, FORTUNES };
})();
