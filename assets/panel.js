/* Latife Sadakat Paneli — demo uygulaması (framework yok) */
(function () {
  'use strict';
  const { esc: h, fmt, tl, ic, Store, Bus, uid, initials, today, addDays, trDate, art, grad, rewardBig, rewardText, TYPES, SEGMENTS, MENU, CATS } = L;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const view = $('#view'), side = $('#side');
  const TONE = { peach: ['var(--peach-soft)', 'var(--peach-ink)'], lav: ['var(--lav-soft)', 'var(--lav-ink)'], butter: ['var(--butter-soft)', 'var(--butter-ink)'], sky: ['var(--sky-soft)', 'var(--sky-ink)'], mint: ['var(--mint)', 'var(--teal-800)'], latte: ['var(--latte)', 'var(--latte-ink)'], grey: ['var(--line-2)', 'var(--ink-2)'] };
  const tIc = (tone, name, size) => `<span class="k-ic" style="background:${TONE[tone][0]};color:${TONE[tone][1]}">${ic(name, size || 18)}</span>`;
  const TIERN = { cekirdek: 'Çekirdek', kavrum: 'Kavrum', telve: 'Telve' };
  const TIERT = { cekirdek: 't-latte', kavrum: 't-butter', telve: 't-lav' };
  const SEGN = { sadik: ['Sadık', 't-mint'], yeni: ['Yeni', 't-sky'], risk: ['Risk altında', 't-peach'], uyuyan: ['Uyuyan', 't-grey'] };
  const STAT = { active: ['Aktif', 't-mint'], scheduled: ['Planlandı', 't-sky'], draft: ['Taslak', 't-grey'], paused: ['Durduruldu', 't-butter'], ended: ['Sona erdi', 't-lav'] };
  const ago = (ts) => { const m = Math.round((Date.now() - ts) / 60000); if (m < 1) return 'şimdi'; if (m < 60) return m + ' dk önce'; const hh = Math.round(m / 60); return hh < 24 ? hh + ' sa önce' : Math.round(hh / 24) + ' gün önce'; };
  const shortName = (n) => { const p = String(n).split(' '); return p[0] + (p[1] ? ' ' + p[1][0] + '.' : ''); };

  /* ---------- Durum ---------- */
  const now = Date.now();
  const seedFeed = [
    { t: 'earn', text: 'Ayşe K. 2 Latte ile 35 Çekirdek kazandı', ts: now - 2 * 60000 },
    { t: 'fal', text: 'Can A. Fincan Falı’ndan “Ücretsiz boy yükseltme” çıkardı', ts: now - 6 * 60000 },
    { t: 'redeem', text: 'Zeynep Y. “5 Kahveye 1 Bedava” ödülünü kullandı', ts: now - 11 * 60000 },
    { t: 'invite', text: 'Elif Ş. davetiyle Defne U. aramıza katıldı', ts: now - 25 * 60000 },
    { t: 'join', text: 'Yeni üye: Kerem P. uygulamadan kayıt oldu', ts: now - 48 * 60000 },
    { t: 'earn', text: 'Mehmet D. Kahve + Tatlı Keyfi ile 42 Çekirdek kazandı', ts: now - 70 * 60000 }
  ];
  const S = {
    campaigns: Store.get('p.campaigns', L.CAMPAIGNS), customers: Store.get('p.customers', L.buildCustomers()),
    coupons: Store.get('p.coupons', L.COUPONS), notifs: Store.get('p.notifs', L.NOTIFS), settings: Store.get('p.settings', L.SETTINGS),
    staff: Store.get('p.staff', L.STAFF), feed: Store.get('p.feed', seedFeed), perms: Store.get('p.perms', L.PERMS)
  };
  const save = (k) => Store.set('p.' + k, S[k]);
  const link = { online: false, user: null, qr: null };
  let cur = 'dashboard';
  let obs = [];

  /* ---------- Ortak arayüz parçaları ---------- */
  function toast(msg, icon) {
    const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = ic(icon || 'check', 18) + '<span>' + h(msg) + '</span>';
    $('#toasts').appendChild(t); setTimeout(() => { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; setTimeout(() => t.remove(), 300); }, 2600);
  }
  function modal(html, opt) {
    opt = opt || {};
    const ov = document.createElement('div'); ov.className = 'ov ' + (opt.wrap || '');
    ov.innerHTML = `<div class="${opt.cls || 'modal'}" role="dialog" aria-modal="true">${html}</div>`;
    document.body.appendChild(ov);
    const close = () => { ov.remove(); document.removeEventListener('keydown', onKey); opt.onClose && opt.onClose(); };
    const onKey = (e) => { if (e.key === 'Escape') { const all = $$('.ov'); if (all[all.length - 1] === ov) close(); } };
    document.addEventListener('keydown', onKey);
    ov.addEventListener('mousedown', (e) => { if (e.target === ov) close(); });
    return { el: ov.firstElementChild, close, ov };
  }
  function confirmBox(title, text, okLabel, onOk) {
    const m = modal(`<div class="m-h"><div><h2>${h(title)}</h2><p>${h(text)}</p></div></div><div class="m-f" style="padding-top:18px"><button class="btn btn-outline" data-x>Vazgeç</button><button class="btn btn-danger" data-ok>${ic('trash', 16)} ${h(okLabel)}</button></div>`);
    m.el.querySelector('[data-x]').onclick = m.close;
    m.el.querySelector('[data-ok]').onclick = () => { m.close(); onOk(); };
  }
  function popMenu(anchor, items) {
    $$('.menu-pop').forEach((p) => p.remove());
    const r = anchor.getBoundingClientRect(); const p = document.createElement('div'); p.className = 'menu-pop';
    p.innerHTML = items.map((it, i) => `<button data-i="${i}" class="${it.danger ? 'danger' : ''}">${ic(it.ic, 16)} ${h(it.l)}</button>`).join('');
    document.body.appendChild(p);
    const left = Math.min(r.right - p.offsetWidth, window.innerWidth - p.offsetWidth - 10);
    p.style.left = Math.max(10, left + window.scrollX) + 'px'; p.style.top = (r.bottom + 6 + window.scrollY) + 'px';
    p.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; p.remove(); items[+b.dataset.i].fn(); };
    setTimeout(() => document.addEventListener('mousedown', function off(e) { if (!p.contains(e.target)) { p.remove(); document.removeEventListener('mousedown', off); } }), 0);
  }
  function drawIn(svg, fn) { const ro = new ResizeObserver(() => { const W = svg.clientWidth, H = svg.clientHeight; if (W > 0 && H > 0) fn(W, H); }); ro.observe(svg); obs.push(ro); }
  const niceMax = (v) => { if (v <= 0) return 4; const raw = v / 4, p = Math.pow(10, Math.floor(Math.log10(raw))); const st = [1, 2, 2.5, 5, 10].map((x) => x * p).find((x) => x >= raw); return st * 4; };
  const short = (v) => v >= 1e6 ? (v / 1e6).toFixed(1).replace('.', ',') + ' M' : v >= 1000 ? Math.round(v / 1000) + ' B' : String(Math.round(v));
  function smooth(p) {
    let d = `M${p[0][0]},${p[0][1]}`;
    for (let i = 0; i < p.length - 1; i++) {
      const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
      d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`;
    }
    return d;
  }
  function lineChart(svg, labels, series, unit) {
    const gid = uid('g');
    drawIn(svg, (W, H) => {
      const pl = 44, pr = 12, pt = 12, pb = 26, iw = W - pl - pr, ih = H - pt - pb;
      const max = niceMax(Math.max(...series.flatMap((s) => s.vals)));
      const x = (i) => pl + (i * iw) / (labels.length - 1), y = (v) => pt + ih - (v / max) * ih;
      let g = '';
      for (let i = 0; i <= 4; i++) { const v = (max * i) / 4, yy = y(v); g += `<line x1="${pl}" x2="${W - pr}" y1="${yy}" y2="${yy}" stroke="#E3ECEA" ${i ? 'stroke-dasharray="3 5"' : ''}/><text x="${pl - 8}" y="${yy + 4}" text-anchor="end" font-size="11" fill="#7A8B89">${short(v)}</text>`; }
      const step = Math.ceil(labels.length / (W < 520 ? 4 : 8));
      labels.forEach((l, i) => { if (i % step === 0 || i === labels.length - 1) g += `<text x="${x(i)}" y="${H - 6}" text-anchor="middle" font-size="11" fill="#7A8B89">${h(l)}</text>`; });
      const defs = series.map((s, si) => `<linearGradient id="${gid}${si}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.color}" stop-opacity=".26"/><stop offset="1" stop-color="${s.color}" stop-opacity="0"/></linearGradient>`).join('');
      series.forEach((s, si) => {
        const pts = s.vals.map((v, i) => [x(i), y(v)]), d = smooth(pts);
        g += `<path d="${d} L${x(pts.length - 1)},${y(0)} L${x(0)},${y(0)} Z" fill="url(#${gid}${si})"/><path d="${d}" fill="none" stroke="${s.color}" stroke-width="2.6" stroke-linecap="round"/>`;
        const l = pts[pts.length - 1]; g += `<circle cx="${l[0]}" cy="${l[1]}" r="4.5" fill="#fff" stroke="${s.color}" stroke-width="2.5"/>`;
      });
      labels.forEach((l, i) => { const bw = iw / labels.length; g += `<rect x="${x(i) - bw / 2}" y="${pt}" width="${bw}" height="${ih}" fill="transparent"><title>${h(l)}\n${series.map((s) => s.name + ': ' + fmt(s.vals[i]) + (unit || '')).join('\n')}</title></rect>`; });
      svg.innerHTML = `<defs>${defs}</defs>${g}`;
    });
  }
  function barChart(svg, labels, series, unit) {
    drawIn(svg, (W, H) => {
      const pl = 44, pr = 8, pt = 12, pb = 26, iw = W - pl - pr, ih = H - pt - pb;
      const max = niceMax(Math.max(...series.flatMap((s) => s.vals)));
      const y = (v) => pt + ih - (v / max) * ih, gw = iw / labels.length, bw = Math.min(16, (gw * 0.7) / series.length);
      let g = '';
      for (let i = 0; i <= 4; i++) { const v = (max * i) / 4, yy = y(v); g += `<line x1="${pl}" x2="${W - pr}" y1="${yy}" y2="${yy}" stroke="#E3ECEA" ${i ? 'stroke-dasharray="3 5"' : ''}/><text x="${pl - 8}" y="${yy + 4}" text-anchor="end" font-size="11" fill="#7A8B89">${short(v)}</text>`; }
      labels.forEach((l, i) => {
        const cx = pl + gw * i + gw / 2, x0 = cx - (bw * series.length + 3 * (series.length - 1)) / 2;
        series.forEach((s, si) => { const v = s.vals[i], yy = y(v); g += `<rect x="${x0 + si * (bw + 3)}" y="${yy}" width="${bw}" height="${pt + ih - yy}" rx="4" fill="${s.color}"><title>${h(l)} · ${s.name}: ${fmt(v)}${unit || ''}</title></rect>`; });
        if (W > 520 || i % 2 === 0) g += `<text x="${cx}" y="${H - 6}" text-anchor="middle" font-size="11" fill="#7A8B89">${h(l)}</text>`;
      });
      svg.innerHTML = g;
    });
  }
  function spark(vals, color) {
    const max = Math.max(...vals), min = Math.min(...vals), pts = vals.map((v, i) => [(i * 84) / (vals.length - 1), 28 - ((v - min) / (max - min || 1)) * 24]);
    return `<svg class="spark" viewBox="0 0 84 30" preserveAspectRatio="none"><path d="${smooth(pts)}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round"/></svg>`;
  }
  function donut(parts, size) {
    size = size || 140; const r = size / 2 - 12, c = 2 * Math.PI * r; let off = 0; const tot = parts.reduce((a, p) => a + p.v, 0);
    const segs = parts.map((p) => { const len = (p.v / tot) * c; const s = `<circle r="${r}" cx="${size / 2}" cy="${size / 2}" fill="none" stroke="${p.c}" stroke-width="18" stroke-dasharray="${Math.max(0, len - 3)} ${c}" stroke-dashoffset="${-off}" stroke-linecap="round" transform="rotate(-90 ${size / 2} ${size / 2})"/>`; off += len; return s; }).join('');
    return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${segs}<text x="50%" y="47%" text-anchor="middle" font-size="22" font-weight="800" fill="#1E2B2A">${fmt(tot)}</text><text x="50%" y="62%" text-anchor="middle" font-size="11" fill="#7A8B89">üye</text></svg>`;
  }
  function addFeed(t, text) {
    const it = { t, text, ts: Date.now() }; S.feed.unshift(it); S.feed = S.feed.slice(0, 30); save('feed');
    const box = $('#feed'); if (box) { box.insertAdjacentHTML('afterbegin', feedRow(it, true)); }
  }
  const FEEDIC = { earn: ['butter', 'sparkles'], redeem: ['peach', 'ticket'], join: ['mint', 'userPlus'], camp: ['lav', 'megaphone'], fal: ['latte', 'coffee'], invite: ['sky', 'share'], adjust: ['grey', 'sliders'], notif: ['sky', 'bell'] };
  const feedRow = (f, isNew) => { const [tone, name] = FEEDIC[f.t] || FEEDIC.earn; return `<div class="row ${isNew ? 'new' : ''}"><span class="f-ic" style="background:${TONE[tone][0]};color:${TONE[tone][1]}">${ic(name, 16)}</span><div class="grow"><b style="font-weight:600">${h(f.text)}</b><small>${ago(f.ts)}</small></div></div>`; };

  /* ---------- Yönlendirme ---------- */
  const ROUTES = { dashboard: pDash, kampanyalar: pCamps, musteriler: pCust, davet: pInvite, bildirimler: pNotif, raporlar: pReports, kasa: pPos, ayarlar: pSettings };
  function go() {
    const k = (location.hash || '#dashboard').slice(1); cur = ROUTES[k] ? k : 'dashboard';
    obs.forEach((o) => o.disconnect()); obs = [];
    $$('.nav a').forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + cur));
    view.innerHTML = ''; view.style.animation = 'none'; void view.offsetHeight; view.style.animation = '';
    ROUTES[cur](view); window.scrollTo(0, 0); side.classList.remove('open');
  }
  window.addEventListener('hashchange', go);

  /* ================= DASHBOARD ================= */
  function pDash(v) {
    const hr = new Date().getHours(); const hi = hr < 12 ? 'Günaydın' : hr < 18 ? 'İyi günler' : 'İyi akşamlar';
    const d = new Date(); const ds = d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' });
    const active = S.campaigns.filter((c) => c.status === 'active');
    v.innerHTML = `
    <div class="ph"><div><h1>${hi}, Selin</h1><p>${h(S.settings.branch)} · ${h(ds)} — Latife’nin sadakat özeti</p></div>
      <div class="acts"><button class="btn btn-outline" id="dRep">${ic('download', 16)} Özeti indir</button><button class="btn btn-primary" id="dNew">${ic('plus', 16)} Yeni Kampanya</button></div></div>
    <div class="grid g4" style="margin-bottom:16px">
      ${kpi('mint', 'users', 'Aktif üye', fmt(2847 + S.customers.filter((c) => c.isApp).length), '+%12,4', 'bu ay', [20, 22, 21, 25, 27, 26, 30, 33], '#2A9F99')}
      ${kpi('butter', 'sparkles', 'Bu ay kazanılan Çekirdek', '184.320', '+%8,1', 'geçen aya göre', [12, 15, 13, 17, 16, 19, 18, 21], '#E5AA3A')}
      ${kpi('peach', 'gift', 'Kullanılan ödül', '3.412', '+%15,7', 'geçen aya göre', [8, 9, 12, 11, 14, 13, 16, 18], '#E58B73')}
      ${kpi('lav', 'trend', 'Sadakat cirosu', '1,28 M ₺', '%64', 'toplam satışın', [30, 32, 31, 35, 36, 38, 37, 41], '#8F81D3')}
    </div>
    <div class="grid g-dash" style="margin-bottom:16px">
      <div class="grid">
        <div class="card"><div class="card-h"><div><h3>Ziyaret trendi</h3><span class="muted" style="font-size:12.5px">Üye ve misafir ziyaretleri, haftalık</span></div>
          <div class="legend"><span><i style="background:#2A9F99"></i>Üyeler</span><span><i style="background:#F4B9A7"></i>Misafirler</span></div></div>
          <div class="card-b"><div class="fig"><svg id="chVisits"></svg></div></div></div>
        <div class="card"><div class="card-h"><div><h3>Yoğunluk haritası</h3><span class="muted" style="font-size:12.5px">Son 4 haftanın saatlik QR okutmaları</span></div><span class="badge t-butter">${ic('zap', 13)} En sakin: Salı 15:00</span></div>
          <div class="card-b"><div class="heat" id="heat"></div></div></div>
      </div>
      <div class="grid" style="align-content:start">
        <div class="card"><div class="card-h"><h3 style="display:flex;gap:8px;align-items:center">${ic('wand', 17)} Akıllı öneriler</h3><span class="badge t-lav">3 yeni</span></div>
          <div class="card-b rows" id="sugg"></div></div>
        <div class="card"><div class="card-h"><h3>Canlı akış</h3><span class="badge t-mint"><span class="dot"></span>Canlı</span></div>
          <div class="card-b rows feed" id="feed" style="max-height:340px;overflow:auto">${S.feed.slice(0, 12).map((f) => feedRow(f)).join('')}</div></div>
      </div>
    </div>
    <div class="grid g3">
      <div class="card"><div class="card-h"><h3>Seviye dağılımı</h3></div><div class="card-b donut-w">${donut([{ v: 1737, c: '#DDBA96' }, { v: 797, c: '#F7D98A' }, { v: 313, c: '#C4BAEE' }])}
        <div class="dl"><div><i style="background:#DDBA96"></i>Çekirdek<b>1.737</b></div><div><i style="background:#F7D98A"></i>Kavrum<b>797</b></div><div><i style="background:#C4BAEE"></i>Telve<b>313</b></div><small class="muted">Bu ay 64 üye Kavrum’a yükseldi.</small></div></div></div>
      <div class="card"><div class="card-h"><h3>En çok satanlar</h3><span class="muted" style="font-size:12px">bu ay</span></div><div class="card-b rows">
        ${[['p2', 1842], ['p1', 1326], ['p15', 1104], ['p5', 986], ['p9', 742]].map(([id, n]) => { const p = MENU.find((m) => m.id === id); return `<div class="row"><span style="width:38px;height:38px;border-radius:11px;display:grid;place-items:center;background:${p.bg}">${art(p.art, p.c, 30)}</span><div class="grow"><b>${h(p.name)}</b><div class="bar" style="margin-top:6px"><i style="width:${(n / 1842) * 100}%"></i></div></div><b class="num">${fmt(n)}</b></div>`; }).join('')}
      </div></div>
      <div class="card"><div class="card-h"><h3>Aktif kampanyalar</h3><a href="#kampanyalar" style="font-size:12.5px;font-weight:600">Tümü</a></div><div class="card-b rows">
        ${active.slice(0, 5).map((c) => { const t = TYPES[c.type] || TYPES.percent; const pct = c.limit ? Math.min(100, (c.used / c.limit) * 100) : 60; return `<div class="row"><span class="f-ic" style="width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:${TONE[t.tone][0]};color:${TONE[t.tone][1]}">${ic(t.icon, 16)}</span><div class="grow"><b>${h(c.name)}</b><small>${fmt(c.used)} kullanım${c.limit ? ' / ' + fmt(c.limit) : ''}</small><div class="bar" style="margin-top:5px"><i style="width:${pct}%;background:${L.TONES[t.tone][1]}"></i></div></div></div>`; }).join('') || '<div class="empty">Aktif kampanya yok</div>'}
      </div></div>
    </div>`;
    $('#dNew').onclick = () => openWizard();
    $('#dRep').onclick = () => toast('Özet PDF olarak hazırlanıyor (demo)', 'download');
    const wk = ['12 Eki', '19 Eki', '26 Eki', '2 Kas', '9 Kas', '16 Kas', '23 Kas', '30 Kas', '7 Ara'];
    lineChart($('#chVisits'), wk, [{ name: 'Üyeler', color: '#2A9F99', vals: [2410, 2520, 2480, 2690, 2810, 2760, 2980, 3120, 3290] }, { name: 'Misafirler', color: '#F4B9A7', vals: [1980, 1940, 2010, 1890, 1860, 1920, 1810, 1790, 1740] }]);
    // Isı haritası
    const days = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'], hrs = Array.from({ length: 14 }, (_, i) => 8 + i); const rnd = L.seeded(7);
    let hm = '<div></div>' + hrs.map((x) => `<div class="hh">${x % 2 === 0 ? x : ''}</div>`).join('');
    days.forEach((dname, di) => {
      hm += `<div class="hl">${dname}</div>`;
      hrs.forEach((x) => {
        let v = 0.15 + rnd() * 0.12; if (x >= 8 && x <= 10) v += 0.45; if (x >= 12 && x <= 13) v += 0.3; if (x >= 16 && x <= 18) v += 0.25; if (di >= 5 && x >= 10 && x <= 16) v += 0.35; if (di === 1 && x >= 14 && x <= 16) v -= 0.12;
        v = Math.max(0.06, Math.min(1, v)); hm += `<div title="${dname} ${x}:00 · ${Math.round(v * 120)} okutma" style="background:rgba(42,159,153,${v.toFixed(2)})"></div>`;
      });
    });
    $('#heat').innerHTML = hm;
    // Öneriler
    const sug = [
      { tone: 'butter', icon: 'clock', t: 'Salı 14:00–17:00 en sakin saatleriniz', s: 'Bu aralığa %15 Happy Hour ile tahmini +%18 ziyaret.', pref: { type: 'happyhour', name: 'Salı Öğleden Sonra Keyfi', reward: { kind: 'percent', value: 15 }, rules: [{ f: 'day', op: 'in', v: 'Sal' }, { f: 'hour', op: 'between', v: '14:00–17:00' }] } },
      { tone: 'peach', icon: 'heart', t: '297 üye risk altında', s: '15–30 gündür uğramadılar. Kişisel bir kuponla geri kazanın.', pref: { type: 'winback', name: 'Seni Bekliyoruz', segment: 'risk', reward: { kind: 'amount', value: 60 }, rules: [{ f: 'lastVisit', op: 'gt', v: 15 }] } },
      { tone: 'lav', icon: 'layers', t: 'San Sebastian alanların %62’si filtre kahve de alıyor', s: 'İkisini bir menüde birleştirmek sepeti büyütür.', pref: { type: 'bundle', name: 'Filtre + San Sebastian', reward: { kind: 'price', value: 329 }, rules: [{ f: 'product', op: 'has', v: 'Filtre Kahve' }, { f: 'product', op: 'has', v: 'San Sebastian' }] } }
    ];
    $('#sugg').innerHTML = sug.map((s, i) => `<div class="row" style="align-items:flex-start"><span class="f-ic" style="width:34px;height:34px;border-radius:10px;display:grid;place-items:center;flex:none;background:${TONE[s.tone][0]};color:${TONE[s.tone][1]}">${ic(s.icon, 16)}</span><div class="grow"><b>${h(s.t)}</b><small>${h(s.s)}</small><button class="btn btn-soft btn-sm" style="margin-top:8px" data-sg="${i}">${ic('wand', 14)} Kampanyayı hazırla</button></div></div>`).join('');
    $('#sugg').onclick = (e) => { const b = e.target.closest('[data-sg]'); if (b) openWizard(sug[+b.dataset.sg].pref); };
  }
  function kpi(tone, icon, label, val, delta, sub, sp, color) {
    return `<div class="card kpi"><div class="k-top">${tIc(tone, icon)}</div><div class="k-l">${h(label)}</div><div class="k-v">${h(val)}</div><div class="k-d"><span class="up">${h(delta)}</span> <span class="muted" style="font-weight:500">${h(sub)}</span></div>${spark(sp, color)}</div>`;
  }

  /* ================= KAMPANYALAR ================= */
  let campTab = 'all', campQ = '', campType = '';
  function pCamps(v) {
    const cs = S.campaigns; const cnt = (s) => cs.filter((c) => c.status === s).length;
    const totalUse = cs.reduce((a, c) => a + (c.used || 0), 0), totalRev = cs.reduce((a, c) => a + (c.revenue || 0), 0);
    v.innerHTML = `
    <div class="ph"><div><h1>Kampanyalar</h1><p>İndirim, kupon ve ödül kurgularını oluşturun; tek tıkla uygulamaya gönderin.</p></div>
      <div class="acts"><button class="btn btn-outline" id="cTpl">${ic('grid', 16)} Şablonlar</button><button class="btn btn-primary" id="cNew">${ic('plus', 16)} Yeni Kampanya</button></div></div>
    <div class="grid g4" style="margin-bottom:18px">
      ${mini('mint', 'zap', 'Aktif', cnt('active'))}${mini('sky', 'calendar', 'Planlanan', cnt('scheduled'))}${mini('butter', 'ticket', 'Toplam kullanım', fmt(totalUse))}${mini('lav', 'trend', 'Kampanya cirosu', tl(totalRev))}
    </div>
    <div class="tabs" id="cTabs">${[['all', 'Tümü', cs.length], ['active', 'Aktif', cnt('active')], ['scheduled', 'Planlandı', cnt('scheduled')], ['draft', 'Taslak', cnt('draft')], ['paused', 'Durduruldu', cnt('paused')], ['ended', 'Sona erdi', cnt('ended')]].map(([k, l, n]) => `<button data-t="${k}" class="${campTab === k ? 'on' : ''}">${l}<span class="n">${n}</span></button>`).join('')}</div>
    <div class="toolbar"><div class="input-group">${ic('search', 16)}<input class="input" id="cQ" placeholder="Kampanya ara…" value="${h(campQ)}"></div>
      <select class="select" id="cType" style="width:200px"><option value="">Tüm türler</option>${Object.entries(TYPES).map(([k, t]) => `<option value="${k}" ${campType === k ? 'selected' : ''}>${t.name}</option>`).join('')}</select></div>
    <div class="cgrid" id="cGrid"></div>`;
    renderCampGrid();
    $('#cNew').onclick = () => openWizard();
    $('#cTpl').onclick = () => openTemplates();
    $('#cTabs').onclick = (e) => { const b = e.target.closest('[data-t]'); if (!b) return; campTab = b.dataset.t; $$('#cTabs button').forEach((x) => x.classList.toggle('on', x === b)); renderCampGrid(); };
    $('#cQ').oninput = (e) => { campQ = e.target.value; renderCampGrid(); };
    $('#cType').onchange = (e) => { campType = e.target.value; renderCampGrid(); };
  }
  function mini(tone, icon, label, val) { return `<div class="card kpi" style="display:flex;align-items:center;gap:12px;padding:14px 16px">${tIc(tone, icon)}<div><div class="k-l" style="margin:0">${h(label)}</div><div class="k-v" style="font-size:20px">${h(String(val))}</div></div></div>`; }
  function renderCampGrid() {
    const g = $('#cGrid'); if (!g) return; const q = campQ.toLocaleLowerCase('tr-TR');
    const list = S.campaigns.filter((c) => (campTab === 'all' || c.status === campTab) && (!campType || c.type === campType) && (!q || (c.name + ' ' + c.desc).toLocaleLowerCase('tr-TR').includes(q)));
    if (!list.length) { g.innerHTML = `<div class="card empty" style="grid-column:1/-1">${ic('megaphone', 28)}<div style="font-weight:700;color:var(--ink)">Bu filtrede kampanya yok</div><div>Yeni bir kampanya oluşturarak başlayın.</div></div>`; return; }
    g.innerHTML = list.map((c) => {
      const t = TYPES[c.type] || TYPES.percent; const st = STAT[c.status] || STAT.draft; const pct = c.limit ? Math.min(100, Math.round((c.used / c.limit) * 100)) : null;
      const canToggle = c.status === 'active' || c.status === 'paused';
      return `<div class="card camp" data-id="${h(c.id)}">
        <div class="c-top"><span class="c-ic" style="background:${TONE[t.tone][0]};color:${TONE[t.tone][1]}">${ic(t.icon, 20)}</span><div style="flex:1;min-width:0"><h4>${h(c.name)}</h4><p>${h(c.desc || rewardText(c.reward))}</p></div>
          <button class="btn btn-ghost btn-sm btn-icon" data-more aria-label="İşlemler">${ic('more', 18)}</button></div>
        <div class="c-meta"><span class="badge ${st[1]}"><span class="dot"></span>${st[0]}</span><span class="badge t-grey">${h(t.name)}</span><span class="badge t-grey">${ic('users', 12)} ${h((SEGMENTS[c.segment] || SEGMENTS.all).name)}</span></div>
        <div class="c-stats"><div><b>${fmt(c.used || 0)}</b><small>Kullanım</small></div><div><b>${short(c.revenue || 0)} ₺</b><small>Ciro</small></div><div><b>${h(rewardBig(c.reward))}</b><small>Ödül</small></div></div>
        ${pct !== null ? `<div><div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted);margin-bottom:5px"><span>Limit doluluğu</span><b style="color:var(--ink-2)">%${pct}</b></div><div class="bar"><i style="width:${pct}%;background:${L.TONES[t.tone][1]}"></i></div></div>` : ''}
        <div class="c-foot"><span class="grow">${ic('calendar', 14)} ${trDate(c.start)} – ${trDate(c.end)}</span>
          ${canToggle ? `<label class="switch" title="Aktif / durdur"><input type="checkbox" data-tg ${c.status === 'active' ? 'checked' : ''}><span></span></label>` : c.status === 'draft' ? `<button class="btn btn-soft btn-sm" data-pub>${ic('send', 14)} Yayınla</button>` : ''}</div>
      </div>`;
    }).join('');
    g.onclick = (e) => {
      const card = e.target.closest('.camp'); if (!card) return; const c = S.campaigns.find((x) => x.id === card.dataset.id);
      if (e.target.closest('[data-more]')) {
        popMenu(e.target.closest('[data-more]'), [
          { l: 'Düzenle', ic: 'edit', fn: () => openWizard(c) },
          { l: 'Çoğalt', ic: 'copy', fn: () => { const n = L.clone(c); n.id = uid('c'); n.name = c.name + ' (kopya)'; n.status = 'draft'; n.used = 0; n.revenue = 0; S.campaigns.unshift(n); save('campaigns'); renderCampGrid(); toast('Kampanya çoğaltıldı, taslak olarak eklendi', 'copy'); } },
          { l: 'Uygulamaya yeniden gönder', ic: 'send', fn: () => { Bus.send('campaign:upsert', c); toast(link.online ? 'Kampanya uygulamaya gönderildi' : 'Gönderildi — uygulama şu an bağlı değil', 'send'); } },
          { l: 'Sil', ic: 'trash', danger: true, fn: () => confirmBox('Kampanya silinsin mi?', `“${c.name}” kalıcı olarak silinecek ve uygulamadan kaldırılacak.`, 'Sil', () => { S.campaigns = S.campaigns.filter((x) => x.id !== c.id); save('campaigns'); Bus.send('campaign:delete', { id: c.id }); pCamps(view); toast('Kampanya silindi', 'trash'); }) }
        ]);
      } else if (e.target.closest('[data-pub]')) {
        c.status = c.start > today() ? 'scheduled' : 'active'; save('campaigns'); Bus.send('campaign:upsert', c); addFeed('camp', 'Kampanya yayınlandı: ' + c.name); pCamps(view); toast('Kampanya yayınlandı', 'send');
      }
    };
    g.onchange = (e) => {
      if (!e.target.matches('[data-tg]')) return; const c = S.campaigns.find((x) => x.id === e.target.closest('.camp').dataset.id);
      c.status = e.target.checked ? 'active' : 'paused'; save('campaigns'); Bus.send('campaign:upsert', c);
      toast(e.target.checked ? `“${c.name}” yeniden aktif` : `“${c.name}” durduruldu`, e.target.checked ? 'zap' : 'clock');
      setTimeout(() => pCamps(view), 350);
    };
  }
  function openTemplates() {
    const tpl = [['happyhour', 'Sabah Erkencisi', 'Hafta içi 07:00–09:00 filtre kahve %30'], ['stamp', 'Dijital Damga Kartı', '6 kahveye 1 bedava'], ['multiplier', 'Yağmurlu Gün Çekirdeği', 'Yağmurlu havada 2× Çekirdek'], ['bundle', 'Öğle Arası Menüsü', 'Avokado Tost + Iced Latte 399 ₺'], ['birthday', 'Doğum Günü Sürprizi', 'Doğum haftasında ücretsiz tatlı'], ['bogo', 'Kruvasan 3 Al 2 Öde', 'Fırın ürünlerinde 3 al 2 öde']];
    const m = modal(`<div class="m-h"><div><h2>Kampanya şablonları</h2><p>Kafeler için hazır kurgular. Seçin, düzenleyin, yayınlayın.</p></div><button class="btn btn-ghost btn-icon" data-x>${ic('x')}</button></div>
      <div class="m-b"><div class="types">${tpl.map(([t, n, d], i) => `<button class="type" data-i="${i}"><span class="t-ic" style="background:${TONE[TYPES[t].tone][0]};color:${TONE[TYPES[t].tone][1]}">${ic(TYPES[t].icon)}</span><b>${h(n)}</b><small>${h(d)}</small></button>`).join('')}</div></div>`, { cls: 'modal' });
    m.el.style.width = 'min(720px,100%)';
    m.el.querySelector('[data-x]').onclick = m.close;
    m.el.querySelector('.types').onclick = (e) => {
      const b = e.target.closest('[data-i]'); if (!b) return; const [t, n] = tpl[+b.dataset.i]; m.close();
      const pref = { type: t, name: n };
      if (n.startsWith('Yağmurlu')) pref.rules = [{ f: 'weather', op: 'is', v: 'Yağmurlu' }];
      if (n.startsWith('Sabah')) { pref.rules = [{ f: 'day', op: 'in', v: 'Hafta içi' }, { f: 'hour', op: 'between', v: '07:00–10:00' }, { f: 'product', op: 'has', v: 'Filtre Kahve' }]; pref.reward = { kind: 'percent', value: 30 }; }
      if (n.startsWith('Öğle')) { pref.rules = [{ f: 'product', op: 'has', v: 'Avokado Tost' }, { f: 'product', op: 'has', v: 'Iced Latte' }]; pref.reward = { kind: 'price', value: 399 }; }
      openWizard(pref);
    };
  }

  /* ---------- Kampanya sihirbazı ---------- */
  const RF = {
    cat: { l: 'Ürün kategorisi', ops: ['is', 'isnot'], vals: CATS.map((c) => c.name).concat(['Tüm kahveler']) },
    product: { l: 'Ürün', ops: ['has', 'in'], vals: MENU.map((m) => m.name) },
    basket: { l: 'Sepet tutarı', ops: ['gt', 'lt'], unit: '₺', def: 300 },
    hour: { l: 'Saat aralığı', ops: ['between'], vals: ['07:00–10:00', '08:00–10:00', '12:00–14:00', '14:00–17:00', '17:00–20:00'] },
    day: { l: 'Gün', ops: ['in'], vals: ['Hafta içi', 'Hafta sonu', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'] },
    visits: { l: 'Ziyaret sayısı', ops: ['gt', 'lt'], unit: 'ziyaret', def: 5 },
    lastVisit: { l: 'Son ziyaret', ops: ['gt', 'lt'], unit: 'gün önce', def: 30 },
    tier: { l: 'Üyelik seviyesi', ops: ['is', 'isnot'], vals: ['Çekirdek', 'Kavrum', 'Telve'] },
    birthday: { l: 'Doğum günü', ops: ['is'], vals: ['Doğum günü', 'Doğum günü haftası', 'Doğum ayı'] },
    weather: { l: 'Hava durumu', ops: ['is'], vals: ['Yağmurlu', 'Soğuk (10°C altı)', 'Sıcak (28°C üstü)', 'Karlı'] },
    channel: { l: 'Kanal', ops: ['is'], vals: ['Kasada QR', 'Mobil sipariş'] }
  };
  const OPS = { is: 'eşittir', isnot: 'değildir', has: 'içerir', in: 'şunlardan biri', gt: 'büyüktür', lt: 'küçüktür', between: 'arasında' };
  const TDEF = {
    percent: { name: 'Tatlılarda İndirim', reward: { kind: 'percent', value: 20 }, rules: [{ f: 'cat', op: 'is', v: 'Tatlılar' }] },
    bogo: { name: '3 Al 2 Öde', reward: { kind: 'bogo', x: 3, y: 2 }, rules: [{ f: 'cat', op: 'is', v: 'Fırından' }] },
    multiplier: { name: 'Çifte Çekirdek Günü', reward: { kind: 'mult', value: 2 }, rules: [{ f: 'day', op: 'in', v: 'Hafta sonu' }] },
    happyhour: { name: 'Öğleden Sonra Happy Hour', reward: { kind: 'percent', value: 25 }, rules: [{ f: 'hour', op: 'between', v: '14:00–17:00' }, { f: 'cat', op: 'is', v: 'Soğuk İçecekler' }] },
    stamp: { name: 'Dijital Damga Kartı', reward: { kind: 'free', product: 'Latte', stamps: 6 }, rules: [{ f: 'cat', op: 'is', v: 'Tüm kahveler' }] },
    bundle: { name: 'Sabah Menüsü', reward: { kind: 'price', value: 249 }, rules: [{ f: 'product', op: 'has', v: 'Filtre Kahve' }, { f: 'product', op: 'has', v: 'Tereyağlı Kruvasan' }] },
    birthday: { name: 'Doğum Günü Sürprizi', reward: { kind: 'free', product: 'San Sebastian' }, rules: [{ f: 'birthday', op: 'is', v: 'Doğum günü haftası' }], segment: 'dogum' },
    winback: { name: 'Seni Özledik', reward: { kind: 'amount', value: 75 }, rules: [{ f: 'lastVisit', op: 'gt', v: 30 }], segment: 'uyuyan' }
  };
  const RK = [['percent', 'Yüzde indirim', 'percent'], ['amount', 'Tutar indirimi', 'ticket'], ['free', 'Ücretsiz ürün', 'gift'], ['mult', 'Çekirdek çarpanı', 'sparkles'], ['bonus', 'Bonus Çekirdek', 'star'], ['price', 'Sabit fiyat', 'layers'], ['bogo', 'X al Y öde', 'repeat']];
  const STEPS = [['Kampanya türü', 'Ne tür bir kampanya kurmak istiyorsunuz?'], ['Hedef kitle', 'Kampanyayı kimler görecek ve kullanabilecek?'], ['Koşullar', 'Kampanya hangi durumda devreye girsin?'], ['Ödül', 'Müşteri ne kazanacak?'], ['Zamanlama ve limitler', 'Ne zaman geçerli olacak, sınırı ne?'], ['Önizleme ve yayın', 'Son bir kontrol, sonra yayına alın.']];
  const DAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
  function ruleText(r) { const f = RF[r.f] || RF.cat; return `${f.l} ${OPS[r.op] || ''} ${r.v}${f.unit ? ' ' + f.unit : ''}`; }
  function autoDesc(d) { return rewardText(d.reward) + (d.rules.length ? ' · ' + d.rules.slice(0, 2).map((r) => String(r.v) + (RF[r.f] && RF[r.f].unit ? ' ' + RF[r.f].unit : '')).join(', ') : ''); }

  function openWizard(pref) {
    pref = pref || {};
    const existing = pref.id ? S.campaigns.find((c) => c.id === pref.id) : null;
    const type = pref.type || 'percent'; const td = TDEF[type];
    const d = Object.assign({ name: '', type, desc: '', segment: td.segment || 'all', tiers: ['cekirdek', 'kavrum', 'telve'], gender: 'all', ageMin: 18, ageMax: 65, pushOnly: false, rules: L.clone(td.rules), reward: L.clone(td.reward), start: today(), end: addDays(30), days: DAYS.slice(), allDay: true, hFrom: '08:00', hTo: '22:00', limit: '', perUser: 1, budget: '', stack: false, autoStop: true, priority: 'Normal', notify: true, pushTitle: '', pushBody: '' }, L.clone(pref));
    d.reward = Object.assign({ kind: 'percent', value: 20, product: 'Latte', x: 3, y: 2, stamps: 5, target: 'items', max: '' }, d.reward);
    d.rules = d.rules.map((r, i) => Object.assign({}, r, { conj: i ? (r.conj && r.conj !== 'EĞER' ? r.conj : 'VE') : 'EĞER' }));
    const W = { step: 0, d };
    const m = modal('<div class="wz-steps"></div><div class="wz-main"></div><aside class="wz-prev"></aside>', { cls: 'wiz' });
    const elS = m.el.children[0], elM = m.el.children[1], elP = m.el.children[2];

    function renderSteps() {
      elS.innerHTML = `<h2>${existing ? 'Kampanyayı düzenle' : 'Yeni kampanya'}</h2><p>6 adımda kafenize özel kurgu</p>` +
        STEPS.map((s, i) => `<button class="wz-step ${i === W.step ? 'on' : ''} ${i < W.step ? 'done' : ''}" data-go="${i}"><i>${i < W.step ? ic('check', 14) : i + 1}</i>${s[0]}</button>`).join('') +
        `<div class="tip">${ic('info', 16)}<span>Sağdaki telefon, kampanyanın Latife uygulamasında nasıl görüneceğini anlık gösterir.</span></div>`;
    }
    function renderMain() {
      const s = STEPS[W.step];
      elM.innerHTML = `<div class="wz-head"><div><h3>${s[0]}</h3><p>${s[1]}</p></div><button class="btn btn-ghost btn-icon" data-close aria-label="Kapat">${ic('x')}</button></div>
        <div class="wz-body">${body()}</div>
        <div class="wz-foot"><span class="grow">Adım ${W.step + 1} / 6</span>
          <button class="btn btn-ghost" data-prev ${W.step === 0 ? 'disabled' : ''}>${ic('chevL', 16)} Geri</button>
          <button class="btn btn-outline" data-draft>Taslak kaydet</button>
          ${W.step < 5 ? `<button class="btn btn-primary" data-next>İleri ${ic('chevR', 16)}</button>` : `<button class="btn btn-primary" data-pub>${ic('send', 16)} ${d.start > today() ? 'Planla' : 'Yayınla'}</button>`}</div>`;
      soft();
    }
    function body() {
      if (W.step === 0) return `<div class="field"><label for="wzName">Kampanya adı</label><input class="input" id="wzName" data-k="name" value="${h(d.name)}" placeholder="${h(td2().name)}"><span class="hint">Boş bırakırsanız önerilen ad kullanılır.</span></div>
        <div class="types">${Object.entries(TYPES).map(([k, t]) => `<button class="type ${d.type === k ? 'on' : ''}" data-type="${k}"><span class="t-ic" style="background:${TONE[t.tone][0]};color:${TONE[t.tone][1]}">${ic(t.icon)}</span><b>${t.name}</b><small>${t.hint}</small></button>`).join('')}</div>`;
      if (W.step === 1) return `<div class="field"><span class="lbl">Segment</span><div class="days">${Object.entries(SEGMENTS).map(([k, s]) => `<button class="chip ${d.segment === k ? 'on' : ''}" data-seg="${k}" style="width:auto;padding:0 13px">${s.name}</button>`).join('')}</div></div>
        <div class="field"><span class="lbl">Üyelik seviyeleri</span><div class="days">${['cekirdek', 'kavrum', 'telve'].map((k) => `<button class="chip ${d.tiers.includes(k) ? 'on' : ''}" data-tier="${k}" style="width:auto;padding:0 13px">${ic(d.tiers.includes(k) ? 'check' : 'plus', 14)} ${TIERN[k]}</button>`).join('')}</div></div>
        <div class="three"><div class="field"><label>Cinsiyet</label><select class="select" data-k="gender"><option value="all">Tümü</option><option value="f" ${d.gender === 'f' ? 'selected' : ''}>Kadın</option><option value="m" ${d.gender === 'm' ? 'selected' : ''}>Erkek</option></select></div>
          <div class="field"><label>En küçük yaş</label><input class="input" type="number" min="13" max="99" data-k="ageMin" value="${h(d.ageMin)}"></div>
          <div class="field"><label>En büyük yaş</label><input class="input" type="number" min="13" max="99" data-k="ageMax" value="${h(d.ageMax)}"></div></div>
        <div class="opt"><div><b>Yalnızca bildirim izni verenler</b><small>Push bildirimi açık olan üyelere sınırla</small></div><label class="switch"><input type="checkbox" data-k="pushOnly" ${d.pushOnly ? 'checked' : ''}><span></span></label></div>
        <div class="reach" id="wzReach"></div>`;
      if (W.step === 2) return `<div class="hint" style="font-size:13px">Koşulları satır satır kurun. “VE” tüm koşulların, “VEYA” en az birinin sağlanmasını ister.</div>
        <div class="grid" style="gap:8px">${d.rules.map((r, i) => { const f = RF[r.f] || RF.cat; return `<div class="rule" data-ri="${i}">
          ${i === 0 ? '<span class="conj">EĞER</span>' : `<button class="conj" data-conj>${h(r.conj)}</button>`}
          <select class="select" data-rf="f">${Object.entries(RF).map(([k, x]) => `<option value="${k}" ${r.f === k ? 'selected' : ''}>${x.l}</option>`).join('')}</select>
          <select class="select r-op" data-rf="op">${f.ops.map((o) => `<option value="${o}" ${r.op === o ? 'selected' : ''}>${OPS[o]}</option>`).join('')}</select>
          ${f.vals ? `<select class="select r-v" data-rf="v">${f.vals.map((x) => `<option ${String(r.v) === x ? 'selected' : ''}>${h(x)}</option>`).join('')}</select>` : `<div class="input-group r-v"><input class="input" type="number" data-rf="v" value="${h(r.v)}" style="padding-right:70px"><span class="suffix">${f.unit}</span></div>`}
          <button class="btn btn-ghost btn-sm btn-icon" data-rdel aria-label="Koşulu sil" ${d.rules.length === 1 ? 'disabled' : ''}>${ic('trash', 15)}</button></div>`; }).join('')}</div>
        <div><button class="btn btn-soft" data-radd>${ic('plus', 16)} Koşul ekle</button></div>
        <div class="rule-sum" id="wzRsum"></div>
        <div class="opt" style="background:var(--sky-soft);border-color:transparent"><div><b style="color:var(--sky-ink)">${ic('sparkles', 15)} Hava durumuna bağlı kampanyalar</b><small>“Hava durumu = Yağmurlu” koşuluyla yağmur başladığında sıcak içecek kampanyası kendiliğinden açılır.</small></div></div>`;
      if (W.step === 3) {
        const r = d.reward; let inp = '';
        if (r.kind === 'percent') inp = `<div class="two"><div class="field"><label>İndirim oranı</label><div class="input-group"><input class="input" type="number" min="1" max="100" data-k="reward.value" value="${h(r.value)}"><span class="suffix">%</span></div></div><div class="field"><label>En fazla indirim (isteğe bağlı)</label><div class="input-group"><input class="input" type="number" data-k="reward.max" value="${h(r.max)}" placeholder="Sınırsız"><span class="suffix">₺</span></div></div></div>`;
        if (r.kind === 'amount' || r.kind === 'price') inp = `<div class="field"><label>${r.kind === 'amount' ? 'İndirim tutarı' : 'Kombin fiyatı'}</label><div class="input-group"><input class="input" type="number" data-k="reward.value" value="${h(r.value)}"><span class="suffix">₺</span></div></div>`;
        if (r.kind === 'bonus') inp = `<div class="field"><label>Bonus Çekirdek</label><div class="input-group"><input class="input" type="number" data-k="reward.value" value="${h(r.value)}"><span class="suffix">Çekirdek</span></div></div>`;
        if (r.kind === 'mult') inp = `<div class="field"><label>Çarpan</label><div class="days">${[1.5, 2, 3, 5].map((x) => `<button class="chip ${Number(r.value) === x ? 'on' : ''}" data-mult="${x}" style="width:64px">${String(x).replace('.', ',')}×</button>`).join('')}</div></div>`;
        if (r.kind === 'free') inp = `<div class="field"><label>Ücretsiz ürün</label><select class="select" data-k="reward.product">${['Herhangi bir içecek', 'Bir tatlı'].concat(MENU.map((x) => x.name)).map((x) => `<option ${(r.product || r.value) === x ? 'selected' : ''}>${h(x)}</option>`).join('')}</select></div>`;
        if (r.kind === 'bogo') inp = `<div class="two"><div class="field"><label>Alınan adet</label><input class="input" type="number" min="2" data-k="reward.x" value="${h(r.x)}"></div><div class="field"><label>Ödenen adet</label><input class="input" type="number" min="1" data-k="reward.y" value="${h(r.y)}"></div></div>`;
        return `<div class="types" style="grid-template-columns:repeat(auto-fill,minmax(140px,1fr))">${RK.map(([k, l, icn]) => `<button class="type ${r.kind === k ? 'on' : ''}" data-rk="${k}" style="padding:12px"><span class="t-ic" style="width:32px;height:32px;background:var(--mint);color:var(--teal-800)">${ic(icn, 16)}</span><b>${l}</b></button>`).join('')}</div>
          ${inp}
          ${d.type === 'stamp' ? `<div class="field"><label>Kaç damgada ödül?</label><input class="input" type="number" min="2" max="20" data-k="reward.stamps" value="${h(r.stamps)}"><span class="hint">Her uygun alışverişte 1 damga. Uygulamada dijital kart olarak görünür.</span></div>` : ''}
          <div class="field"><label>Ödül nereye uygulanır?</label><select class="select" data-k="reward.target"><option value="items" ${r.target === 'items' ? 'selected' : ''}>Koşuldaki ürünlere</option><option value="basket" ${r.target === 'basket' ? 'selected' : ''}>Sepetin tamamına</option><option value="cheapest" ${r.target === 'cheapest' ? 'selected' : ''}>Sepetteki en ucuz ürüne</option></select></div>`;
      }
      if (W.step === 4) return `<div class="two"><div class="field"><label>Başlangıç</label><input class="input" type="date" data-k="start" value="${h(d.start)}" data-rr></div><div class="field"><label>Bitiş</label><input class="input" type="date" data-k="end" value="${h(d.end)}"></div></div>
        <div class="field"><span class="lbl">Geçerli günler</span><div class="days">${DAYS.map((x) => `<button class="chip ${d.days.includes(x) ? 'on' : ''}" data-day="${x}">${x}</button>`).join('')}</div></div>
        <div class="opt"><div><b>Tüm gün geçerli</b><small>Kapatırsanız saat aralığı seçebilirsiniz</small></div><label class="switch"><input type="checkbox" data-k="allDay" data-rr ${d.allDay ? 'checked' : ''}><span></span></label></div>
        ${d.allDay ? '' : `<div class="two"><div class="field"><label>Başlangıç saati</label><input class="input" type="time" data-k="hFrom" value="${h(d.hFrom)}"></div><div class="field"><label>Bitiş saati</label><input class="input" type="time" data-k="hTo" value="${h(d.hTo)}"></div></div>`}
        <div class="three"><div class="field"><label>Toplam kullanım limiti</label><input class="input" type="number" data-k="limit" value="${h(d.limit)}" placeholder="Sınırsız"></div>
          <div class="field"><label>Kişi başı limit</label><input class="input" type="number" data-k="perUser" value="${h(d.perUser)}" placeholder="Sınırsız"></div>
          <div class="field"><label>Bütçe</label><div class="input-group"><input class="input" type="number" data-k="budget" value="${h(d.budget)}" placeholder="Sınırsız"><span class="suffix">₺</span></div></div></div>
        <div class="opt"><div><b>Diğer kampanyalarla birleşebilir</b><small>Aynı sepette başka indirimlerle birlikte uygulanır</small></div><label class="switch"><input type="checkbox" data-k="stack" ${d.stack ? 'checked' : ''}><span></span></label></div>
        <div class="opt"><div><b>Bütçe dolunca otomatik durdur</b><small>Limit veya bütçeye ulaşıldığında kampanya kendiliğinden kapanır</small></div><label class="switch"><input type="checkbox" data-k="autoStop" ${d.autoStop ? 'checked' : ''}><span></span></label></div>
        <div class="field" style="max-width:260px"><label>Öncelik</label><select class="select" data-k="priority">${['Düşük', 'Normal', 'Yüksek'].map((x) => `<option ${d.priority === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>`;
      return `<div class="two"><div class="field"><label>Kampanya adı</label><input class="input" data-k="name" value="${h(d.name)}" placeholder="${h(td2().name)}"></div><div class="field"><label>Kısa açıklama</label><input class="input" data-k="desc" value="${h(d.desc)}" placeholder="${h(autoDesc(d))}"></div></div>
        <div class="sumlist" id="wzSum"></div>
        <div class="opt"><div><b>Yayınlanınca bildirim gönder</b><small>Hedef kitledeki üyelere anlık push bildirimi</small></div><label class="switch"><input type="checkbox" data-k="notify" data-rr ${d.notify ? 'checked' : ''}><span></span></label></div>
        ${d.notify ? `<div class="two"><div class="field"><label>Bildirim başlığı</label><input class="input" data-k="pushTitle" value="${h(d.pushTitle)}" placeholder="${h(nameOf())}"></div><div class="field"><label>Bildirim metni</label><input class="input" data-k="pushBody" value="${h(d.pushBody)}" placeholder="${h(pushDefault())}"></div></div>` : ''}`;
    }
    const td2 = () => TDEF[d.type] || TDEF.percent;
    const nameOf = () => d.name || td2().name;
    const pushDefault = () => rewardText(d.reward) + ' seni bekliyor. QR’ını kasada okut, hemen kullan.';
    function reach() {
      const tf = { cekirdek: 0.61, kavrum: 0.28, telve: 0.11 }; const tsum = d.tiers.reduce((a, t) => a + tf[t], 0);
      const gf = d.gender === 'f' ? 0.54 : d.gender === 'm' ? 0.46 : 1; const af = Math.max(0.05, Math.min(1, (Number(d.ageMax) - Number(d.ageMin)) / 47));
      return Math.round((SEGMENTS[d.segment] || SEGMENTS.all).size * tsum * gf * af * (d.pushOnly ? 0.72 : 1));
    }
    function soft() {
      const r = $('#wzReach', m.el); if (r) { const n = reach(); r.innerHTML = `${tIc('mint', 'target', 20)}<div><b>${fmt(n)}</b><small>tahmini erişim · beklenen kullanım ≈ ${fmt(Math.round(n * 0.23))} kişi</small></div>`; }
      const rs = $('#wzRsum', m.el); if (rs) rs.innerHTML = '<b>Kural özeti:</b> ' + d.rules.map((x, i) => (i ? ` <b>${x.conj}</b> ` : '') + '“' + h(ruleText(x)) + '”').join('') + ' olduğunda müşteri <b>' + h(rewardText(d.reward)) + '</b> kazanır.';
      const sm = $('#wzSum', m.el); if (sm) {
        sm.innerHTML = [['Tür', TYPES[d.type].name], ['Hedef kitle', (SEGMENTS[d.segment] || SEGMENTS.all).name + ' · ' + d.tiers.map((t) => TIERN[t]).join(', ')], ['Tahmini erişim', fmt(reach()) + ' üye'], ['Koşullar', d.rules.map(ruleText).join(' / ')], ['Ödül', rewardText(d.reward)], ['Tarih', trDate(d.start) + ' – ' + trDate(d.end)], ['Günler', d.days.length === 7 ? 'Her gün' : d.days.join(', ') || '—'], ['Saat', d.allDay ? 'Tüm gün' : d.hFrom + ' – ' + d.hTo], ['Limitler', (d.limit ? fmt(d.limit) + ' toplam' : 'Sınırsız') + ' · kişi başı ' + (d.perUser || 'sınırsız') + (d.budget ? ' · bütçe ' + tl(d.budget) : '')]].map(([a, b]) => `<div><span>${a}</span><b>${h(b)}</b></div>`).join('');
      }
      const t = TYPES[d.type];
      elP.innerHTML = `<b>${ic('eye', 15)} Uygulama önizlemesi</b><div class="mini-phone"><div class="mini-screen"><div class="mini-island"></div>
        ${d.notify ? `<div class="mini-push"><span class="app-ic"><span class="logo"></span></span><div><b>${h(d.pushTitle || nameOf())}</b><br>${h(d.pushBody || pushDefault())}</div></div>` : '<div style="height:36px"></div>'}
        <div class="mini-card"><div class="mc-top" style="background:${grad(t.tone)}"><small>${h(t.name)}</small><h5>${h(nameOf())}</h5><span class="big">${h(rewardBig(d.reward))}</span></div>
          <div class="mc-b">${h(d.desc || autoDesc(d))}<div style="margin-top:6px;color:var(--muted)">${ic('calendar', 12)} Son gün ${trDate(d.end)}</div><button class="btn btn-primary">QR ile kullan</button></div></div>
        ${d.type === 'stamp' ? `<div class="mini-card" style="padding:12px"><div style="font-size:11px;font-weight:700;margin-bottom:8px">Damga kartın</div><div style="display:flex;gap:5px;flex-wrap:wrap">${Array.from({ length: Number(d.reward.stamps) || 5 }, (_, i) => `<span style="width:24px;height:24px;border-radius:50%;display:grid;place-items:center;background:${i < 2 ? 'var(--teal)' : 'var(--line-2)'};color:#fff">${i < 2 ? ic('coffee', 12) : ''}</span>`).join('')}</div></div>` : ''}
      </div></div><div class="prev-note">${fmt(reach())} üyenin ekranında böyle görünecek.</div>`;
    }
    function setPath(obj, path, val) { const p = path.split('.'); let o = obj; while (p.length > 1) o = o[p.shift()]; o[p[0]] = val; }
    function applyType(k) {
      const nameWasAuto = !d.name; d.type = k; const t = TDEF[k];
      d.reward = Object.assign({ kind: 'percent', value: 20, product: 'Latte', x: 3, y: 2, stamps: 5, target: 'items', max: '' }, L.clone(t.reward));
      d.rules = L.clone(t.rules).map((r, i) => Object.assign(r, { conj: i ? 'VE' : 'EĞER' })); d.segment = t.segment || 'all'; if (nameWasAuto) d.name = '';
      renderMain();
    }
    function finish(asDraft) {
      const c = Object.assign({}, L.clone(d), { id: existing ? existing.id : uid('c'), name: nameOf(), desc: d.desc || autoDesc(d), limit: Number(d.limit) || 0, used: existing ? existing.used : 0, revenue: existing ? existing.revenue : 0 });
      c.status = asDraft ? 'draft' : d.start > today() ? 'scheduled' : 'active';
      if (existing) S.campaigns = S.campaigns.map((x) => x.id === c.id ? c : x); else S.campaigns.unshift(c);
      save('campaigns'); m.close();
      if (!asDraft) {
        Bus.send('campaign:upsert', c); addFeed('camp', (existing ? 'Kampanya güncellendi: ' : 'Yeni kampanya yayınlandı: ') + c.name);
        if (c.notify && c.status === 'active') {
          const n = { id: uid('n'), title: c.pushTitle || c.name, body: c.pushBody || pushDefault(), segment: c.segment, status: 'sent', date: today(), reach: reach(), open: 0, campaignId: c.id };
          S.notifs.unshift(n); save('notifs'); Bus.send('notify', n);
        }
        toast(c.status === 'scheduled' ? 'Kampanya planlandı: ' + trDate(c.start) : link.online ? 'Yayınlandı ve uygulamaya gönderildi' : 'Kampanya yayınlandı', 'send');
      } else toast('Taslak kaydedildi', 'edit');
      if (cur === 'kampanyalar') { campTab = 'all'; pCamps(view); } else if (cur === 'dashboard') pDash(view);
    }
    m.el.addEventListener('input', (e) => {
      const t = e.target;
      if (t.dataset.k) { setPath(d, t.dataset.k, t.type === 'checkbox' ? t.checked : t.type === 'number' ? (t.value === '' ? '' : Number(t.value)) : t.value); if (t.dataset.rr !== undefined) renderMain(); else soft(); }
      if (t.dataset.rf) {
        const i = +t.closest('[data-ri]').dataset.ri, r = d.rules[i];
        if (t.dataset.rf === 'f') { const f = RF[t.value]; r.f = t.value; r.op = f.ops[0]; r.v = f.vals ? f.vals[0] : f.def; renderMain(); }
        else { r[t.dataset.rf] = t.type === 'number' ? Number(t.value) : t.value; soft(); }
      }
    });
    m.el.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.close !== undefined) return m.close();
      if (b.dataset.go !== undefined) { W.step = +b.dataset.go; renderSteps(); renderMain(); return; }
      if (b.dataset.next !== undefined) { W.step = Math.min(5, W.step + 1); renderSteps(); renderMain(); return; }
      if (b.dataset.prev !== undefined) { W.step = Math.max(0, W.step - 1); renderSteps(); renderMain(); return; }
      if (b.dataset.draft !== undefined) return finish(true);
      if (b.dataset.pub !== undefined) return finish(false);
      if (b.dataset.type) return applyType(b.dataset.type);
      if (b.dataset.seg) { d.segment = b.dataset.seg; return renderMain(); }
      if (b.dataset.tier) { const k = b.dataset.tier; d.tiers = d.tiers.includes(k) ? d.tiers.filter((x) => x !== k) : d.tiers.concat(k); if (!d.tiers.length) d.tiers = [k]; return renderMain(); }
      if (b.dataset.day) { const k = b.dataset.day; d.days = d.days.includes(k) ? d.days.filter((x) => x !== k) : DAYS.filter((x) => d.days.includes(x) || x === k); return renderMain(); }
      if (b.dataset.rk) { d.reward.kind = b.dataset.rk; if (b.dataset.rk === 'mult' && ![1.5, 2, 3, 5].includes(Number(d.reward.value))) d.reward.value = 2; if (['percent'].includes(b.dataset.rk) && Number(d.reward.value) > 100) d.reward.value = 20; return renderMain(); }
      if (b.dataset.mult) { d.reward.value = Number(b.dataset.mult); return renderMain(); }
      if (b.dataset.radd !== undefined) { d.rules.push({ conj: 'VE', f: 'basket', op: 'gt', v: 300 }); return renderMain(); }
      if (b.dataset.rdel !== undefined) { d.rules.splice(+b.closest('[data-ri]').dataset.ri, 1); d.rules[0].conj = 'EĞER'; return renderMain(); }
      if (b.dataset.conj !== undefined) { const r = d.rules[+b.closest('[data-ri]').dataset.ri]; r.conj = r.conj === 'VE' ? 'VEYA' : 'VE'; return renderMain(); }
    });
    renderSteps(); renderMain();
    if (existing) { W.step = 5; renderSteps(); renderMain(); }
  }

  /* ================= MÜŞTERİLER ================= */
  let custTab = 'list', custSeg = 'all', custQ = '', custTier = '';
  function pCust(v) {
    const cs = S.customers; const activeCoupons = cs.reduce((a, c) => a + c.coupons.filter((k) => k.status === 'active').length, 0);
    v.innerHTML = `
    <div class="ph"><div><h1>Müşteriler</h1><p>Kayıtlı üyeler, Çekirdek bakiyeleri ve kuponları tek yerde.</p></div>
      <div class="acts"><button class="btn btn-outline" id="xExp">${ic('download', 16)} Dışa aktar</button>${custTab === 'coupons' ? `<button class="btn btn-primary" id="kNew">${ic('plus', 16)} Yeni Kupon</button>` : ''}</div></div>
    <div class="grid g4" style="margin-bottom:18px">${mini('mint', 'users', 'Toplam üye', fmt(2847 + cs.filter((c) => c.isApp).length))}${mini('sky', 'userPlus', 'Bu ay yeni', '+' + fmt(438 + cs.filter((c) => c.isApp).length))}${mini('butter', 'coffee', 'Ortalama sepet (üye)', '214 ₺')}${mini('peach', 'ticket', 'Aktif kupon', fmt(1260 + activeCoupons))}</div>
    <div class="tabs" id="xTabs"><button data-t="list" class="${custTab === 'list' ? 'on' : ''}">${ic('users', 16)} Üyeler<span class="n">${cs.length}</span></button><button data-t="coupons" class="${custTab === 'coupons' ? 'on' : ''}">${ic('ticket', 16)} Kuponlar<span class="n">${S.coupons.length}</span></button></div>
    <div id="xBody"></div>`;
    $('#xTabs').onclick = (e) => { const b = e.target.closest('[data-t]'); if (b) { custTab = b.dataset.t; pCust(view); } };
    $('#xExp').onclick = () => toast('Liste Excel olarak hazırlanıyor (demo)', 'download');
    if (custTab === 'list') renderCustList(); else renderCoupons();
  }
  function renderCustList() {
    const b = $('#xBody');
    b.innerHTML = `<div class="toolbar"><div class="input-group">${ic('search', 16)}<input class="input" id="xQ" placeholder="İsim, telefon veya e-posta…" value="${h(custQ)}"></div>
      <div class="days" id="xSeg">${[['all', 'Tümü'], ['sadik', 'Sadık'], ['yeni', 'Yeni'], ['risk', 'Risk altında'], ['uyuyan', 'Uyuyan']].map(([k, l]) => `<button class="chip ${custSeg === k ? 'on' : ''}" data-s="${k}" style="width:auto;padding:0 13px">${l}</button>`).join('')}</div>
      <select class="select" id="xTier" style="width:160px"><option value="">Tüm seviyeler</option>${Object.entries(TIERN).map(([k, n]) => `<option value="${k}" ${custTier === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div class="card tbl-w"><table class="tbl"><thead><tr><th>Müşteri</th><th>Seviye</th><th class="num">Çekirdek</th><th class="num">Ziyaret</th><th class="num">Toplam harcama</th><th>Son ziyaret</th><th>Segment</th></tr></thead><tbody id="xRows"></tbody></table></div>`;
    const rows = () => {
      const q = custQ.toLocaleLowerCase('tr-TR');
      const list = S.customers.filter((c) => (custSeg === 'all' || c.seg === custSeg) && (!custTier || c.tier === custTier) && (!q || (c.name + c.phone + c.email).toLocaleLowerCase('tr-TR').includes(q)));
      $('#xRows').innerHTML = list.map((c) => `<tr class="click" data-id="${h(c.id)}"><td><div class="who"><span class="av" style="background:${avBg(c.name)}">${h(initials(c.name))}</span><div><b>${h(c.name)} ${c.isApp ? '<span class="badge t-mint" style="margin-left:4px">Canlı</span>' : ''}</b><small>${h(c.email)}</small></div></div></td>
        <td><span class="badge ${TIERT[c.tier]}">${TIERN[c.tier]}</span></td><td class="num"><b>${fmt(c.points)}</b></td><td class="num">${fmt(c.visits)}</td><td class="num">${tl(c.spend)}</td>
        <td>${c.last === 0 ? 'Bugün' : c.last + ' gün önce'}</td><td><span class="badge ${SEGN[c.seg][1]}">${SEGN[c.seg][0]}</span></td></tr>`).join('') || `<tr><td colspan="7"><div class="empty">Eşleşen müşteri bulunamadı.</div></td></tr>`;
    };
    rows();
    $('#xQ').oninput = (e) => { custQ = e.target.value; rows(); };
    $('#xTier').onchange = (e) => { custTier = e.target.value; rows(); };
    $('#xSeg').onclick = (e) => { const x = e.target.closest('[data-s]'); if (!x) return; custSeg = x.dataset.s; $$('#xSeg .chip').forEach((c) => c.classList.toggle('on', c === x)); rows(); };
    $('#xRows').onclick = (e) => { const tr = e.target.closest('tr[data-id]'); if (tr) openCustomer(tr.dataset.id); };
  }
  const AVC = ['#FDEBE5', '#EAF7F6', '#FDF6DD', '#F1EEFB', '#EBF5FC', '#F7EFE5'];
  const avBg = (n) => AVC[[...String(n)].reduce((a, ch) => a + ch.charCodeAt(0), 0) % AVC.length];
  function openCustomer(id) {
    const c = S.customers.find((x) => x.id === id); if (!c) return;
    const m = modal('', { cls: 'drawer', wrap: 'drawer-ov' });
    const render = () => {
      m.el.innerHTML = `<div class="cust-h"><button class="btn btn-icon close" data-x aria-label="Kapat">${ic('x')}</button><span class="av">${h(initials(c.name))}</span><h2>${h(c.name)}</h2><p>${TIERN[c.tier]} üye · ${trDate(c.joined)} tarihinden beri${c.isApp ? ' · uygulamadan canlı' : ''}</p></div>
        <div class="cust-stats"><div><b>${fmt(c.points)}</b><small>Çekirdek</small></div><div><b>${fmt(c.visits)}</b><small>Ziyaret</small></div><div><b>${tl(c.spend)}</b><small>Harcama</small></div></div>
        <div class="sec"><h4>Bilgiler</h4><div class="sumlist">${[['Telefon', c.phone], ['E-posta', c.email], ['Doğum tarihi', trDate(c.birth)], ['Cinsiyet', c.gender], ['Favori ürün', c.fav], ['Davet ettiği', c.invites + ' kişi'], ['Segment', SEGN[c.seg][0]]].map(([a, b]) => `<div><span>${a}</span><b>${h(b)}</b></div>`).join('')}</div></div>
        <div class="sec"><h4>Çekirdek düzelt</h4><div class="adj"><input class="input" type="number" id="aAmt" value="50" style="width:100px"><select class="select" id="aWhy"><option>Jest / gönül alma</option><option>Hatalı okutma düzeltmesi</option><option>Etkinlik ödülü</option></select>
          <button class="btn btn-soft btn-icon" data-adj="1" aria-label="Ekle">${ic('plus', 16)}</button><button class="btn btn-danger btn-icon" data-adj="-1" aria-label="Düş">${ic('minus', 16)}</button></div></div>
        <div class="sec"><h4>Kuponlar <span class="badge t-grey">${c.coupons.length}</span></h4><div class="grid" style="gap:8px">${c.coupons.map((k) => `<div class="ticket ${k.status === 'used' ? 'used' : ''}">${ic('ticket', 18)}<div style="flex:1"><b style="font-size:13px">${h(k.name)}</b><br><code>${h(k.code)}</code></div><span class="badge ${k.status === 'used' ? 't-grey' : 't-mint'}">${k.status === 'used' ? 'Kullanıldı' : 'Aktif'}</span></div>`).join('') || '<div class="muted" style="font-size:13px">Henüz kupon yok.</div>'}</div>
          <div class="adj" style="margin-top:10px"><select class="select" id="aCp">${S.coupons.filter((k) => k.status === 'active').map((k) => `<option value="${k.id}">${h(k.name)} · ${h(k.code)}</option>`).join('')}</select><button class="btn btn-primary" data-cp>${ic('gift', 16)} Ata</button></div></div>
        <div class="sec" style="padding-bottom:24px"><h4>Son hareketler</h4><div class="timeline">${(c.hist || [['earn', '2 × Latte', '+35 Çekirdek', 'Bugün 09:12'], ['redeem', '5 Kahveye 1 Bedava', 'Ödül kullanıldı', '3 gün önce'], ['earn', 'San Sebastian + Filtre', '+38 Çekirdek', '5 gün önce'], ['fal', 'Fincan Falı', 'Tatlıda %20', '5 gün önce']]).map(([t, a, b2, d2]) => `<div><span class="f-ic" style="width:28px;height:28px;border-radius:8px;display:grid;place-items:center;background:${TONE[(FEEDIC[t] || FEEDIC.earn)[0]][0]};color:${TONE[(FEEDIC[t] || FEEDIC.earn)[0]][1]}">${ic((FEEDIC[t] || FEEDIC.earn)[1], 14)}</span><div style="flex:1"><b>${h(a)}</b><br><small class="muted">${h(d2)}</small></div><b style="font-size:12.5px">${h(b2)}</b></div>`).join('')}</div></div>`;
    };
    render();
    m.el.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.x !== undefined) return m.close();
      if (b.dataset.adj) {
        const n = Math.abs(Number($('#aAmt', m.el).value) || 0) * Number(b.dataset.adj); const why = $('#aWhy', m.el).value;
        c.points = Math.max(0, c.points + n); c.hist = [['adjust', why, (n > 0 ? '+' : '') + n + ' Çekirdek', 'Şimdi']].concat(c.hist || []); save('customers');
        addFeed('adjust', `${shortName(c.name)} için ${n > 0 ? '+' : ''}${n} Çekirdek düzeltmesi (${why})`);
        if (c.isApp) Bus.send('points:adjust', { delta: n, reason: why });
        render(); toast(`${shortName(c.name)}: ${n > 0 ? '+' : ''}${n} Çekirdek`, 'sparkles'); if (cur === 'musteriler' && custTab === 'list') renderCustList();
      }
      if (b.dataset.cp !== undefined) {
        const k = S.coupons.find((x) => x.id === $('#aCp', m.el).value); if (!k) return;
        c.coupons.unshift({ code: k.code, name: k.name, status: 'active' }); save('customers');
        if (c.isApp) Bus.send('coupon:assign', { code: k.code, name: k.name, kind: k.kind, value: k.value, days: k.days });
        addFeed('redeem', `${shortName(c.name)} hesabına “${k.name}” kuponu tanımlandı`); render(); toast('Kupon atandı' + (c.isApp ? ' — uygulamaya düştü' : ''), 'gift');
      }
    });
  }
  function renderCoupons() {
    const b = $('#xBody');
    const kv = (k) => k.kind === 'percent' ? '%' + k.value : k.kind === 'amount' ? k.value + ' ₺' : 'Ücretsiz ' + String(k.value).toLocaleLowerCase('tr-TR');
    b.innerHTML = `<div class="card tbl-w"><table class="tbl"><thead><tr><th>Kod</th><th>Kupon</th><th>Değer</th><th>Kullanım</th><th class="num">Geçerlilik</th><th>Kaynak</th><th>Durum</th><th></th></tr></thead><tbody>
      ${S.coupons.map((k) => { const pct = k.total ? Math.round((k.used / k.total) * 100) : null; return `<tr data-id="${k.id}"><td><code style="font:700 12.5px var(--font);color:var(--teal-800);background:var(--mint);padding:4px 8px;border-radius:8px">${h(k.code)}</code></td><td><b>${h(k.name)}</b></td><td>${h(kv(k))}</td>
        <td style="min-width:150px"><div style="font-size:12.5px;margin-bottom:4px"><b>${fmt(k.used)}</b> ${k.total ? '/ ' + fmt(k.total) : 'kullanım'}</div>${pct !== null ? `<div class="bar"><i style="width:${pct}%"></i></div>` : ''}</td>
        <td class="num">${k.days} gün</td><td><span class="badge t-grey">${h(k.auto)}</span></td>
        <td><label class="switch"><input type="checkbox" data-tg ${k.status === 'active' ? 'checked' : ''}><span></span></label></td><td><button class="btn btn-ghost btn-sm btn-icon" data-del aria-label="Sil">${ic('trash', 15)}</button></td></tr>`; }).join('')}
    </tbody></table></div>`;
    $('#kNew').onclick = newCoupon;
    b.onchange = (e) => { if (!e.target.matches('[data-tg]')) return; const k = S.coupons.find((x) => x.id === e.target.closest('tr').dataset.id); k.status = e.target.checked ? 'active' : 'paused'; save('coupons'); toast(k.code + (e.target.checked ? ' aktif' : ' durduruldu'), 'ticket'); };
    b.onclick = (e) => { const d = e.target.closest('[data-del]'); if (!d) return; const k = S.coupons.find((x) => x.id === d.closest('tr').dataset.id); confirmBox('Kupon silinsin mi?', `${k.code} kodlu kupon kaldırılacak. Daha önce tanımlananlar etkilenmez.`, 'Sil', () => { S.coupons = S.coupons.filter((x) => x !== k); save('coupons'); pCust(view); toast('Kupon silindi', 'trash'); }); };
  }
  function newCoupon() {
    const code = 'LATIFE' + Math.floor(10 + Math.random() * 89);
    const m = modal(`<div class="m-h"><div><h2>Yeni kupon</h2><p>Kupon şablonu oluşturun, müşterilere atayın veya kampanyalarda kullanın.</p></div><button class="btn btn-ghost btn-icon" data-x>${ic('x')}</button></div>
      <form class="m-b" id="kf"><div class="two"><div class="field"><label>Kupon kodu</label><input class="input" name="code" value="${code}" required style="text-transform:uppercase"></div><div class="field"><label>Kupon adı</label><input class="input" name="name" placeholder="ör. Yılbaşı hediyesi" required></div></div>
        <div class="two"><div class="field"><label>Tür</label><select class="select" name="kind"><option value="percent">Yüzde indirim</option><option value="amount">Tutar indirimi</option><option value="free">Ücretsiz ürün</option></select></div><div class="field"><label>Değer</label><input class="input" name="value" value="20" required></div></div>
        <div class="two"><div class="field"><label>Toplam adet</label><input class="input" type="number" name="total" placeholder="Sınırsız"></div><div class="field"><label>Geçerlilik (gün)</label><input class="input" type="number" name="days" value="14"></div></div></form>
      <div class="m-f"><button class="btn btn-outline" data-x>Vazgeç</button><button class="btn btn-primary" data-ok>${ic('check', 16)} Oluştur</button></div>`);
    $$('[data-x]', m.el).forEach((x) => (x.onclick = m.close));
    m.el.querySelector('[data-ok]').onclick = () => {
      const f = new FormData($('#kf', m.el)); if (!f.get('name')) { $('[name=name]', m.el).focus(); return; }
      const kind = f.get('kind'); S.coupons.unshift({ id: uid('k'), code: String(f.get('code')).toUpperCase(), name: f.get('name'), kind, value: kind === 'free' ? f.get('value') : Number(f.get('value')) || 0, total: Number(f.get('total')) || 0, used: 0, days: Number(f.get('days')) || 14, status: 'active', auto: 'Manuel' });
      save('coupons'); m.close(); pCust(view); toast('Kupon oluşturuldu', 'ticket');
    };
  }

  /* ================= DAVET PROGRAMI ================= */
  function pInvite(v) {
    const iv = S.settings.invite; const top = S.customers.slice().sort((a, b) => b.invites - a.invites).slice(0, 5);
    v.innerHTML = `
    <div class="ph"><div><h1>Davet Programı</h1><p>Müşterileriniz arkadaşlarını davet etsin; iki taraf da kazansın.</p></div>
      <div class="acts"><label class="opt" style="padding:8px 14px;gap:12px;background:#fff"><b style="font-size:13px">Program ${iv.enabled ? 'aktif' : 'kapalı'}</b><span class="switch"><input type="checkbox" id="ivOn" ${iv.enabled ? 'checked' : ''}><span></span></span></label></div></div>
    <div class="grid g4" style="margin-bottom:16px">${mini('sky', 'share', 'Gönderilen davet', '1.942')}${mini('mint', 'userPlus', 'Davetle kayıt', '806')}${mini('butter', 'coffee', 'İlk alışveriş', '552')}${mini('lav', 'trend', 'Davetle gelen ciro', '184.300 ₺')}</div>
    <div class="grid g2">
      <div class="card"><div class="card-h"><h3>Ödül kurgusu</h3><span class="badge t-mint">Uygulamaya canlı yansır</span></div><div class="card-b grid" style="gap:14px">
        <div class="two"><div class="field"><label>Davet edene ödül</label><div class="input-group"><input class="input" type="number" id="ivP" value="${iv.inviterPoints}"><span class="suffix">Çekirdek</span></div></div>
          <div class="field"><label>Davet edilene hediye</label><select class="select" id="ivG">${['Ücretsiz Latte', 'Ücretsiz Filtre Kahve', 'İlk siparişte %30', '100 Çekirdek'].map((x) => `<option ${iv.inviteeGift === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div></div>
        <div class="two"><div class="field"><label>Aylık davet limiti</label><input class="input" type="number" id="ivL" value="${iv.monthlyLimit}"></div><div class="field"><label>Davet kodu biçimi</label><select class="select"><option>İSİM + 2 rakam (AYSE42)</option><option>Rastgele 6 karakter</option></select></div></div>
        <div class="opt"><div><b>Ödül ilk alışverişten sonra verilsin</b><small>Davet edilen kasada ilk QR’ını okuttuğunda iki taraf da ödülü alır</small></div><label class="switch"><input type="checkbox" id="ivF" ${iv.firstPurchase ? 'checked' : ''}><span></span></label></div>
        <div class="opt"><div><b>Elçi rozeti</b><small>5 başarılı davette +250 Çekirdek ve profilde “Lâtife Elçisi” rozeti</small></div><label class="switch"><input type="checkbox" checked><span></span></label></div>
        <h4 style="margin:6px 0 0;font-size:13.5px;display:flex;gap:6px;align-items:center">${ic('shield', 16)} Kötüye kullanım koruması</h4>
        <div class="opt"><div><b>Aynı cihazdan çoklu kayıt engeli</b><small>Bir cihazda yalnızca bir hesap davet ödülü alabilir</small></div><label class="switch"><input type="checkbox" id="ivD" ${iv.sameDevice ? 'checked' : ''}><span></span></label></div>
        <div class="opt"><div><b>Telefon doğrulaması zorunlu</b><small>SMS ile doğrulanmayan hesaplar ödül alamaz</small></div><label class="switch"><input type="checkbox" id="ivV" ${iv.phoneVerify ? 'checked' : ''}><span></span></label></div>
        <div style="display:flex;justify-content:flex-end"><button class="btn btn-primary" id="ivSave">${ic('check', 16)} Kaydet ve yayınla</button></div>
      </div></div>
      <div class="grid" style="align-content:start">
        <div class="card"><div class="card-h"><h3>Dönüşüm hunisi</h3><span class="muted" style="font-size:12px">son 90 gün</span></div><div class="card-b funnel">
          ${[['Davet gönderildi', 1942, 100], ['Uygulama yüklendi', 1104, 57], ['Kayıt tamamlandı', 806, 42], ['İlk alışveriş', 552, 28]].map(([l, n, p]) => `<div><span>${l}</span><span class="fb" style="width:${Math.max(18, p)}%">${fmt(n)}</span><b class="num">%${p}</b></div>`).join('')}</div></div>
        <div class="card"><div class="card-h"><h3>En çok davet edenler</h3>${ic('award', 18)}</div><div class="card-b rows">
          ${top.map((c, i) => `<div class="row"><b style="width:20px;color:var(--muted)">${i + 1}</b><span class="av" style="background:${avBg(c.name)}">${h(initials(c.name))}</span><div class="grow"><b>${h(c.name)}</b><small>${TIERN[c.tier]} · ${c.invites >= 5 ? 'Lâtife Elçisi' : 'Davetçi'}</small></div><span class="badge t-sky">${c.invites} davet</span></div>`).join('')}</div></div>
      </div></div>`;
    $('#ivSave').onclick = () => {
      Object.assign(iv, { enabled: $('#ivOn').checked, inviterPoints: Number($('#ivP').value) || 0, inviteeGift: $('#ivG').value, monthlyLimit: Number($('#ivL').value) || 0, firstPurchase: $('#ivF').checked, sameDevice: $('#ivD').checked, phoneVerify: $('#ivV').checked });
      save('settings'); Bus.send('settings', S.settings); toast('Davet programı güncellendi' + (link.online ? ' — uygulamada yayında' : ''), 'share');
    };
    $('#ivOn').onchange = (e) => { iv.enabled = e.target.checked; save('settings'); Bus.send('settings', S.settings); pInvite(view); toast(iv.enabled ? 'Davet programı açıldı' : 'Davet programı kapatıldı', 'share'); };
  }

  /* ================= BİLDİRİMLER ================= */
  function pNotif(v) {
    v.innerHTML = `
    <div class="ph"><div><h1>Bildirimler</h1><p>Reklam ve kampanya bildirimlerini hedefleyin, zamanlayın, ölçün.</p></div></div>
    <div class="grid g-dash" style="margin-bottom:16px">
      <div class="card"><div class="card-h"><h3>Yeni bildirim</h3></div><div class="card-b grid" style="gap:14px">
        <div class="field"><label for="nT">Başlık</label><input class="input" id="nT" maxlength="60" value="Yağmur başladı, kahve sıcak ☔"></div>
        <div class="field"><label for="nB">Mesaj <span class="muted" id="nC" style="font-weight:500"></span></label><textarea class="textarea" id="nB" maxlength="160">Bugün tüm sıcak içeceklerde 2× Çekirdek. Şemsiyeni kapat, içeri gel.</textarea></div>
        <div class="two"><div class="field"><label>Hedef kitle</label><select class="select" id="nS">${Object.entries(SEGMENTS).map(([k, s]) => `<option value="${k}">${s.name} (${fmt(s.size)})</option>`).join('')}</select></div>
          <div class="field"><label>Tıklanınca aç</label><select class="select" id="nL"><option value="">Ana sayfa</option>${S.campaigns.filter((c) => c.status === 'active').map((c) => `<option value="${c.id}">Kampanya: ${h(c.name)}</option>`).join('')}<option value="menu">Menü</option><option value="davet">Davet ekranı</option></select></div></div>
        <div class="field"><span class="lbl">Zamanlama</span><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><div class="seg" id="nW"><button class="on" data-w="now">Hemen</button><button data-w="later">İleri tarih</button></div><input class="input" type="datetime-local" id="nD" style="width:230px;display:none"></div></div>
        <div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn btn-outline" id="nTest">${ic('phone', 16)} Test gönder</button><button class="btn btn-primary" id="nSend">${ic('send', 16)} Gönder</button></div>
      </div></div>
      <div class="card" style="background:linear-gradient(180deg,var(--latte),#fff)"><div class="card-h"><h3>Kilit ekranı önizlemesi</h3></div><div class="card-b" style="display:grid;place-items:center">
        <div class="mini-phone"><div class="mini-screen" style="background:linear-gradient(160deg,#2A9F99,#0F4C49)"><div class="mini-island"></div><div style="color:#fff;text-align:center;margin-top:44px"><div style="font-size:12px;opacity:.85" id="nDay"></div><div style="font-size:52px;font-weight:300;line-height:1.1" id="nClock"></div></div><div class="mini-push" id="nPrev" style="margin-top:22px"></div></div></div></div></div>
    </div>
    <div class="grid g-dash">
      <div class="card tbl-w"><div class="card-h" style="padding-bottom:12px"><h3>Gönderim geçmişi</h3></div><table class="tbl"><thead><tr><th>Bildirim</th><th>Kitle</th><th>Durum</th><th>Tarih</th><th class="num">Erişim</th><th>Açılma</th></tr></thead><tbody id="nRows"></tbody></table></div>
      <div class="card"><div class="card-h"><h3>Otomatik bildirimler</h3></div><div class="card-b grid" style="gap:8px">
        ${[['Doğum günü kutlaması', 'Doğum günü sabahı 09:00', true], ['Ödüle az kaldı', '20 Çekirdek kala hatırlat', true], ['Seni özledik', '30 gün uğramayana', true], ['Fincan Falı hakkı', 'Kullanılmamış fal hakkı varsa', true], ['Yağmurlu hava önerisi', 'Hava durumu servisine bağlı', false]].map(([a, b2, on]) => `<div class="opt"><div><b>${a}</b><small>${b2}</small></div><label class="switch"><input type="checkbox" ${on ? 'checked' : ''} data-auto="${h(a)}"><span></span></label></div>`).join('')}</div></div>
    </div>`;
    const rows = () => { $('#nRows').innerHTML = S.notifs.map((n) => `<tr><td><b>${h(n.title)}</b><br><small class="muted">${h(n.body).slice(0, 70)}${n.body.length > 70 ? '…' : ''}</small></td><td><span class="badge t-grey">${h((SEGMENTS[n.segment] || SEGMENTS.all).name)}</span></td><td><span class="badge ${n.status === 'sent' ? 't-mint' : 't-sky'}">${n.status === 'sent' ? 'Gönderildi' : 'Planlandı'}</span></td><td style="white-space:nowrap">${trDate(n.date)}</td><td class="num">${fmt(n.reach)}</td><td style="min-width:110px">${n.status === 'sent' ? `<div style="font-size:12px;margin-bottom:3px"><b>%${n.open}</b></div><div class="bar"><i style="width:${n.open}%"></i></div>` : '<span class="muted">—</span>'}</td></tr>`).join(''); };
    const prev = () => { $('#nPrev').innerHTML = `<span class="app-ic"><span class="logo"></span></span><div><b>${h($('#nT').value || 'Başlık')}</b><br>${h($('#nB').value || 'Mesaj')}</div>`; $('#nC').textContent = '(' + $('#nB').value.length + '/160)'; };
    const d = new Date(); $('#nClock').textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); $('#nDay').textContent = d.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' });
    rows(); prev(); $('#nT').oninput = prev; $('#nB').oninput = prev;
    let when = 'now';
    $('#nW').onclick = (e) => { const b = e.target.closest('[data-w]'); if (!b) return; when = b.dataset.w; $$('#nW button').forEach((x) => x.classList.toggle('on', x === b)); $('#nD').style.display = when === 'later' ? '' : 'none'; };
    v.onchange = (e) => { if (e.target.dataset.auto) toast(`“${e.target.dataset.auto}” ${e.target.checked ? 'açıldı' : 'kapatıldı'}`, 'bell'); };
    $('#nTest').onclick = () => { Bus.send('notify', { id: uid('n'), title: $('#nT').value, body: $('#nB').value, test: true }); toast(link.online ? 'Test bildirimi demo telefona gönderildi' : 'Test gönderildi — uygulama bağlı değil', 'phone'); };
    $('#nSend').onclick = () => {
      const seg = $('#nS').value; const n = { id: uid('n'), title: $('#nT').value || 'Latife', body: $('#nB').value, segment: seg, status: when === 'now' ? 'sent' : 'scheduled', date: when === 'now' ? today() : ($('#nD').value || addDays(1)).slice(0, 10), reach: (SEGMENTS[seg] || SEGMENTS.all).size, open: 0, link: $('#nL').value };
      S.notifs.unshift(n); save('notifs'); rows();
      if (n.status === 'sent') { Bus.send('notify', n); addFeed('notif', `Bildirim gönderildi: “${n.title}” → ${fmt(n.reach)} üye`); toast(`${fmt(n.reach)} üyeye gönderildi`, 'send'); } else toast('Bildirim planlandı: ' + trDate(n.date), 'calendar');
    };
  }

  /* ================= RAPORLAR ================= */
  let repRange = '12A';
  function pReports(v) {
    const k = { '7G': 0.06, '30G': 0.25, '3A': 0.75, '12A': 3 }[repRange];
    const camps = S.campaigns.filter((c) => c.used > 0).map((c) => ({ c, cost: Math.round(c.revenue * (c.type === 'multiplier' ? 0.05 : c.type === 'winback' ? 0.2 : 0.14)) })).sort((a, b) => b.c.revenue - a.c.revenue);
    v.innerHTML = `
    <div class="ph"><div><h1>Raporlar</h1><p>Sadakat programının ciroya etkisi, kampanya getirisi ve müşteri bağlılığı.</p></div>
      <div class="acts"><div class="seg" id="rR">${['7G', '30G', '3A', '12A'].map((x) => `<button data-r="${x}" class="${repRange === x ? 'on' : ''}">${{ '7G': 'Son 7 gün', '30G': '30 gün', '3A': '3 ay', '12A': '12 ay' }[x]}</button>`).join('')}</div>
        <button class="btn btn-outline" data-exp>${ic('download', 16)} PDF</button><button class="btn btn-outline" data-exp>${ic('download', 16)} Excel</button></div></div>
    <div class="grid g4" style="margin-bottom:16px">
      ${kpi('lav', 'trend', 'Üyelerden gelen ciro', short(1280000 * k) + ' ₺', '+%9,3', 'önceki döneme göre', [5, 6, 6, 7, 8, 8, 9, 10], '#8F81D3')}
      ${kpi('mint', 'percent', 'Sadakat payı', '%64', '+4 puan', 'toplam satış içinde', [52, 54, 55, 57, 58, 60, 62, 64], '#2A9F99')}
      ${kpi('butter', 'coffee', 'Ortalama sepet', '214 ₺ / 168 ₺', '+%27', 'üye ve misafir farkı', [180, 186, 190, 195, 200, 204, 210, 214], '#E5AA3A')}
      ${kpi('peach', 'repeat', 'Ziyaret sıklığı', '3,8 / ay', '+0,6', 'üye başına', [2.9, 3, 3.1, 3.3, 3.4, 3.5, 3.7, 3.8], '#E58B73')}
    </div>
    <div class="grid g-dash" style="margin-bottom:16px">
      <div class="card"><div class="card-h"><h3>Aylık ciro ve sadakat payı</h3><div class="legend"><span><i style="background:#D3EFEC"></i>Toplam ciro</span><span><i style="background:#2A9F99"></i>Üye cirosu</span></div></div><div class="card-b"><div class="fig" style="min-height:280px"><svg id="rBar"></svg></div></div></div>
      <div class="card"><div class="card-h"><h3>Çekirdek ekonomisi</h3><span class="muted" style="font-size:12px">finans görünümü</span></div><div class="card-b grid" style="gap:12px">
        ${[['Kazanılan', 184320 * k * 4, '#2A9F99'], ['Harcanan', 96540 * k * 4, '#E5AA3A'], ['Süresi dolan', 11200 * k * 4, '#C4BAEE']].map(([l, n, c]) => `<div><div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:5px"><span>${l}</span><b>${fmt(Math.round(n))}</b></div><div class="bar" style="height:10px"><i style="width:${(n / (184320 * k * 4)) * 100}%;background:${c}"></i></div></div>`).join('')}
        <div style="padding:14px;border-radius:14px;background:var(--lav-soft);margin-top:4px"><small style="color:var(--lav-ink);font-weight:700">Bekleyen Çekirdek yükümlülüğü</small><div style="font-size:24px;font-weight:800;letter-spacing:-.02em">284.300 ₺</div><small class="muted">Kullanılmamış bakiyelerin ₺ karşılığı. Muhasebe karşılığı için önerilir.</small></div>
      </div></div>
    </div>
    <div class="grid g-dash">
      <div class="card tbl-w"><div class="card-h" style="padding-bottom:12px"><h3>Kampanya performansı</h3></div><table class="tbl"><thead><tr><th>Kampanya</th><th class="num">Kullanım</th><th class="num">Ciro</th><th class="num">İndirim maliyeti</th><th>Getiri</th></tr></thead><tbody>
        ${camps.map(({ c, cost }) => { const roi = c.revenue / Math.max(1, cost); return `<tr><td><b>${h(c.name)}</b><br><small class="muted">${h(TYPES[c.type].name)}</small></td><td class="num">${fmt(Math.round(c.used * k / 3))}</td><td class="num">${tl(c.revenue * k / 3)}</td><td class="num">${tl(cost * k / 3)}</td><td style="min-width:130px"><div style="display:flex;align-items:center;gap:8px"><div class="bar" style="flex:1"><i style="width:${Math.min(100, roi * 10)}%"></i></div><b>${roi.toFixed(1).replace('.', ',')}×</b></div></td></tr>`; }).join('')}</tbody></table></div>
      <div class="card"><div class="card-h"><h3>Elde tutma (kohort)</h3><span class="muted" style="font-size:12px">ilk aya göre geri gelen %</span></div><div class="card-b"><div class="heat" style="grid-template-columns:54px repeat(6,minmax(0,1fr))">
        <div></div>${['1. ay', '2', '3', '4', '5', '6'].map((x) => `<div class="hh">${x}</div>`).join('')}
        ${['Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas'].map((mn, ri) => `<div class="hl">${mn}</div>` + Array.from({ length: 6 }, (_, ci) => { if (ci > 5 - ri) return '<div></div>'; const val = ci === 0 ? 100 : Math.round(72 - ci * 9 + ri * 2.5); return `<div style="background:rgba(42,159,153,${(val / 100).toFixed(2)});color:${val > 55 ? '#fff' : 'var(--ink-2)'};display:grid;place-items:center;font-size:10.5px;height:26px">${val}</div>`; }).join('')).join('')}
      </div><p class="muted" style="font-size:12.5px;margin:12px 0 0">Uygulama ile gelen müşterilerin 3. ay elde tutma oranı, programdan önceki döneme göre 14 puan yüksek.</p></div></div>
    </div>`;
    const ms = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
    const tot = [1.62, 1.55, 1.71, 1.78, 1.92, 2.05, 2.21, 2.18, 1.98, 1.94, 1.97, 2.02].map((x) => Math.round(x * 1e6 * (k / 3) * 3 / 3));
    const mem = tot.map((x, i) => Math.round(x * (0.46 + i * 0.016)));
    const n = repRange === '7G' ? 7 : repRange === '30G' ? 6 : repRange === '3A' ? 3 : 12;
    const labs = repRange === '7G' ? ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'] : repRange === '30G' ? ['1. hf', '2. hf', '3. hf', '4. hf', '5. hf', 'Bugün'] : ms.slice(12 - n);
    barChart($('#rBar'), labs, [{ name: 'Toplam ciro', color: '#D3EFEC', vals: tot.slice(12 - n).map((x) => Math.round(x / (repRange === '7G' ? 30 : repRange === '30G' ? 4 : 1))) }, { name: 'Üye cirosu', color: '#2A9F99', vals: mem.slice(12 - n).map((x) => Math.round(x / (repRange === '7G' ? 30 : repRange === '30G' ? 4 : 1))) }], ' ₺');
    $('#rR').onclick = (e) => { const b = e.target.closest('[data-r]'); if (b) { repRange = b.dataset.r; obs.forEach((o) => o.disconnect()); obs = []; pReports(view); } };
    $$('[data-exp]').forEach((b) => (b.onclick = () => toast('Rapor hazırlanıyor (demo)', 'download')));
  }

  /* ================= QR OKUT (müşteri sorgulama) =================
     Latife, kafenin kasa yazılımına bağlanmaz. Çalışan müşterinin QR'ını okutur, kuponlarını ve
     geçerli kampanyaları görür, indirimi kendi kasasında uygular ve burada işaretler. */
  const sc = { cust: null, applied: new Set(), amount: '', redeem: false, done: null, q: '', recent: [
    { name: 'Mehmet Demir', what: '+18 Çekirdek', ts: Date.now() - 9 * 60000 },
    { name: 'Zeynep Yıldız', what: '5 Kahveye 1 Bedava kullanıldı', ts: Date.now() - 26 * 60000 },
    { name: 'Can Arslan', what: 'Kupon: Fincan Falı %20', ts: Date.now() - 64 * 60000 }
  ] };
  const couponVal = (k) => k.kind === 'percent' ? '%' + k.value + ' indirim' : k.kind === 'amount' ? k.value + ' ₺ indirim' : 'Ücretsiz ' + String(k.value || 'ürün').toLocaleLowerCase('tr-TR');
  const memberNo = (n) => 'LTF ' + String(4821 + String(n).length * 13);
  function custFromApp(u, wants) {
    const rec = S.customers.find((x) => x.isApp) || {};
    return { id: 'app_user', isApp: true, name: u.name, tier: u.tier || 'cekirdek', points: u.points || 0, birth: u.birth || '', seg: 'yeni', last: 0, visits: rec.visits || 0, joined: rec.joined || today(), phone: u.phone || '', wants: wants || null,
      coupons: (u.coupons || []).filter((k) => !k.used).map((k) => Object.assign({ kind: 'amount', value: 0 }, S.coupons.find((x) => x.code === k.code) || {}, k)) };
  }
  function custFromDemo(c) {
    return { id: c.id, isApp: !!c.isApp, name: c.name, tier: c.tier, points: c.points, birth: c.birth, seg: c.seg, last: c.last, visits: c.visits, joined: c.joined, phone: c.phone, wants: null,
      coupons: c.coupons.filter((k) => k.status === 'active').map((k) => Object.assign({ kind: 'amount', value: 0 }, S.coupons.find((x) => x.code === k.code) || {}, k)) };
  }
  function campsFor(c) {
    const d = new Date(), hr = d.getHours(), di = (d.getDay() + 6) % 7, dn = DAYS[di];
    const isB = !!c.birth && Number(c.birth.slice(5, 7)) === d.getMonth() + 1;
    return S.campaigns.filter((k) => k.status === 'active').filter((k) => {
      if (k.segment && k.segment !== 'all') { if (k.segment === 'dogum') { if (!isB) return false; } else if (k.segment !== c.seg) return false; }
      if (k.tiers && c.tier && !k.tiers.includes(c.tier)) return false;
      return (k.rules || []).every((r) => {
        if (r.f === 'hour') { const m = String(r.v).match(/(\d+):\d+–(\d+):/); return !m || (hr >= +m[1] && hr < +m[2]); }
        if (r.f === 'day') { const v = String(r.v); return v.includes(dn) || (v === 'Hafta içi' && di < 5) || (v === 'Hafta sonu' && di >= 5); }
        if (r.f === 'birthday') return isB;
        if (r.f === 'weather') return false;
        if (r.f === 'lastVisit') return r.op === 'gt' ? (c.last || 0) > Number(r.v) : (c.last || 0) < Number(r.v);
        return true;
      });
    });
  }
  function earnCalc() {
    const c = sc.cust; if (!c) return 0; const amt = Number(sc.amount) || 0;
    const tier = S.settings.tiers.find((t) => t.id === c.tier) || S.settings.tiers[0];
    const applied = campsFor(c).filter((k) => sc.applied.has('c:' + k.id));
    const mult = Math.max(1, ...applied.filter((k) => k.reward && k.reward.kind === 'mult').map((k) => Number(k.reward.value) || 1));
    const bonus = applied.filter((k) => k.reward && k.reward.kind === 'bonus').reduce((a, k) => a + (Number(k.reward.value) || 0), 0);
    return Math.floor((amt / S.settings.earnRate) * tier.mult * mult) + (amt ? bonus : 0);
  }
  function pPos(v) {
    v.innerHTML = `
    <div class="ph"><div><h1>QR Okut</h1><p>Müşterinin QR’ını okutun; Çekirdek bakiyesini, kuponlarını ve şu an geçerli kampanyaları görün. İndirimi kendi kasa yazılımınızda uygulayıp burada işaretleyin.</p></div>
      <div class="acts"><span class="badge ${link.online ? 't-mint' : 't-butter'}" id="qsLink" style="height:32px;padding:0 12px"><span class="dot"></span>${link.online ? 'Demo telefon bağlı' : 'Demo telefon bağlı değil'}</span></div></div>
    <div class="qs"><div class="grid" style="align-content:start"><div class="card card-b qs-scan" id="qsL"></div><div class="card"><div class="card-h"><h3>Son okutulanlar</h3></div><div class="card-b rows" id="qsR"></div></div></div><div id="qsM"></div></div>`;
    renderScan();
  }
  function renderScan() {
    if (!$('#qsL')) return;
    const waiting = link.qr && !sc.cust;
    $('#qsL').innerHTML = `<div class="scanner" style="max-width:220px"><div class="laser"></div><span class="logo" style="width:84px;color:var(--teal);opacity:.9"></span></div>
      <div class="qs-wait ${waiting ? 'on' : ''}">${ic(waiting ? 'phone' : 'info', 16)}<span>${waiting ? `<b>${h(link.qr.user.name)}</b> QR’ını gösteriyor${link.qr.coupon ? ' · kupon seçili' : ''}` : 'Müşteriden uygulamadaki QR’ı göstermesini isteyin.'}</span></div>
      <button class="btn btn-primary" data-scan style="width:100%;height:46px;font-size:14.5px">${ic('scan', 18)} QR okut</button>
      <div class="or"><span>veya üye ara</span></div>
      <div class="input-group">${ic('search', 16)}<input class="input" id="qsQ" placeholder="İsim, telefon veya üye no" value="${h(sc.q)}" autocomplete="off"></div><div id="qsRes" class="rows"></div>`;
    const res = () => {
      const q = sc.q.trim().toLocaleLowerCase('tr-TR'); const box = $('#qsRes'); if (!box) return;
      if (q.length < 2) { box.innerHTML = ''; return; }
      const list = S.customers.filter((c) => (c.name + ' ' + c.phone + ' ' + memberNo(c.name)).toLocaleLowerCase('tr-TR').includes(q)).slice(0, 5);
      box.innerHTML = list.map((c) => `<button class="row qs-hit" data-cid="${h(c.id)}"><span class="av" style="background:${avBg(c.name)}">${h(initials(c.name))}</span><span class="grow" style="text-align:left"><b>${h(c.name)}</b><small>${TIERN[c.tier]} · ${fmt(c.points)} Çekirdek</small></span>${ic('chevR', 16)}</button>`).join('') || '<div class="muted" style="font-size:13px;padding:8px 0">Eşleşen üye yok.</div>';
    };
    res();
    $('#qsQ').oninput = (e) => { sc.q = e.target.value; res(); };
    $('#qsL').onclick = (e) => {
      if (e.target.closest('[data-scan]')) return scanQR();
      const hit = e.target.closest('[data-cid]'); if (hit) { const c = S.customers.find((x) => x.id === hit.dataset.cid); startSession(c.isApp && link.user ? custFromApp(link.user) : custFromDemo(c)); }
    };
    $('#qsR').innerHTML = sc.recent.slice(0, 5).map((r) => `<div class="row"><span class="av" style="background:${avBg(r.name)}">${h(initials(r.name))}</span><div class="grow"><b>${h(r.name)}</b><small>${h(r.what)}</small></div><span class="tag-time">${ago(r.ts)}</span></div>`).join('');
    renderSession();
  }
  function startSession(c) { sc.cust = c; sc.applied = new Set(); sc.amount = ''; sc.redeem = false; sc.done = null; if (c.wants) sc.applied.add('k:' + c.wants.code); renderScan(); }
  function renderSession() {
    const m = $('#qsM'); if (!m) return; const c = sc.cust;
    if (sc.done) {
      const d = sc.done;
      m.innerHTML = `<div class="card qs-done"><div style="width:68px;height:68px;border-radius:50%;margin:0 auto;background:var(--mint);color:var(--teal-700);display:grid;place-items:center">${ic('check', 34)}</div>
        <h2>İşlem kaydedildi</h2><p class="muted">${h(d.name)}${d.isApp ? ' · müşterinin telefonuna anında yansıdı' : ''}</p>
        <div class="sumlist" style="text-align:left;margin:18px 0">${d.discounts.map((x) => `<div><span>Kasada uygulanan</span><b>${h(x)}</b></div>`).join('')}${d.amt ? `<div><span>Fiş tutarı</span><b>${tl(d.amt)}</b></div>` : ''}<div><span>Yüklenen Çekirdek</span><b style="color:var(--teal-700)">+${fmt(d.earn)}</b></div>${d.redeem ? `<div><span>Harcanan Çekirdek</span><b style="color:var(--peach-ink)">−${fmt(d.redeem)}</b></div>` : ''}</div>
        ${d.earn > 0 && d.isApp ? `<div class="rule-sum" style="margin-bottom:16px">${ic('coffee', 15)} Müşterinin Fincan Falı hakkı açıldı.</div>` : ''}
        <button class="btn btn-primary" data-new style="height:46px;width:100%">${ic('scan', 17)} Yeni müşteri okut</button></div>`;
      m.querySelector('[data-new]').onclick = () => { sc.done = null; sc.cust = null; renderScan(); };
      return;
    }
    if (!c) {
      m.innerHTML = `<div class="card qs-empty"><div class="qs-ill">${art('hot', '#C08A5B', 88)}<span class="qs-q">${ic('qr', 26)}</span></div><h2>Müşteri bekleniyor</h2><p class="muted">QR okutulduğunda müşterinin bilgileri, kuponları ve geçerli kampanyaları burada görünür.</p>
        <div class="qs-steps">${[['qr', 'QR’ı okutun', 'Müşteri uygulamadaki kodunu gösterir'], ['ticket', 'İndirimleri görün', 'Kuponlar ve o anda geçerli kampanyalar'], ['check', 'Kasanızda uygulayın', 'Burada işaretleyin, fiş tutarıyla Çekirdek yükleyin']].map(([i, a, b], n) => `<div><span class="n">${n + 1}</span>${tIc(['mint', 'butter', 'lav'][n], i)}<b>${a}</b><small>${b}</small></div>`).join('')}</div>
        <div class="rule-sum" style="text-align:left;display:flex;gap:10px">${ic('info', 18)}<span>Latife kasa yazılımınıza bağlanmadan çalışır. İndirimleri kendi kasanızda manuel uygularsınız; burada yaptığınız işaretleme müşterinin hesabına ve raporlara işlenir.</span></div></div>`;
      return;
    }
    const camps = campsFor(c), fd = S.settings.freeDrinkAt, earn = earnCalc(), isB = !!c.birth && Number(c.birth.slice(5, 7)) === new Date().getMonth() + 1;
    const nApplied = [...sc.applied].length + (sc.redeem ? 1 : 0);
    const tgl = (key, on) => `<button class="btn btn-sm ${on ? 'btn-primary' : 'btn-outline'} qs-tg" data-tg="${h(key)}">${ic(on ? 'check' : 'plus', 14)} ${on ? 'Uygulandı' : 'Kasada uyguladım'}</button>`;
    m.innerHTML = `<div class="grid" style="align-content:start">
      <div class="card qs-prof"><div class="qs-ph"><span class="av">${h(initials(c.name))}</span><div style="flex:1;min-width:0"><h2>${h(c.name)}</h2><div class="qs-badges"><span class="badge" style="background:rgba(255,255,255,.22);color:#fff">${ic('award', 12)} ${TIERN[c.tier] || 'Çekirdek'}</span>${c.isApp ? '<span class="badge" style="background:#fff;color:var(--teal-800)"><span class="dot"></span>Canlı</span>' : ''}${isB ? `<span class="badge" style="background:var(--butter);color:var(--butter-ink)">${ic('cake', 12)} Doğum ayı</span>` : ''}</div><small>${memberNo(c.name)}${c.phone && c.phone !== '—' ? ' · ' + h(c.phone) : ''}</small></div>
          <div class="qs-pts"><small>Çekirdek</small><b>${fmt(c.points)} ${L.bean(24, 'rgba(15,76,73,.45)')}</b></div><button class="btn btn-icon qs-x" data-end aria-label="Oturumu kapat">${ic('x')}</button></div>
        <div class="qs-stats"><div><b>${fmt(c.visits || 0)}</b><small>Ziyaret</small></div><div><b>${c.last === 0 ? 'Bugün' : (c.last || 0) + ' gün önce'}</b><small>Son ziyaret</small></div><div><b>${trDate(c.joined)}</b><small>Üyelik</small></div></div></div>
      ${c.wants ? `<div class="rule-sum" style="display:flex;gap:10px;align-items:center">${ic('phone', 18)}<span>Müşteri uygulamada <b>${h(c.wants.name)}</b> kuponunu seçti.</span></div>` : ''}
      <div class="card"><div class="card-h"><h3>Kuponları</h3><span class="badge t-grey">${c.coupons.length} aktif</span></div><div class="card-b grid" style="gap:8px">
        ${c.coupons.map((k) => { const on = sc.applied.has('k:' + k.code); return `<div class="ticket ${on ? 'on' : ''} ${c.wants && c.wants.code === k.code ? 'want' : ''}">${ic('ticket', 20)}<div style="flex:1;min-width:0"><b style="font-size:14px">${h(k.name)}</b><br><small class="muted">${h(couponVal(k))} · <code>${h(k.code)}</code></small></div>${tgl('k:' + k.code, on)}</div>`; }).join('') || '<div class="muted" style="font-size:13px">Kullanılabilir kuponu yok.</div>'}</div></div>
      <div class="card"><div class="card-h"><h3>Şu an geçerli kampanyalar</h3><span class="muted" style="font-size:12px">bu müşteri için</span></div><div class="card-b grid" style="gap:8px">
        ${camps.map((k) => { const t = TYPES[k.type] || TYPES.percent, on = sc.applied.has('c:' + k.id); return `<div class="qs-camp ${on ? 'on' : ''}"><span class="f-ic" style="width:38px;height:38px;border-radius:11px;display:grid;place-items:center;flex:none;background:${TONE[t.tone][0]};color:${TONE[t.tone][1]}">${ic(t.icon, 18)}</span><div style="flex:1;min-width:0"><b>${h(k.name)}</b><small>Kasada uygulayın: <b style="color:var(--ink)">${h(rewardText(k.reward))}</b>${(k.rules || []).length ? ' · ' + h(k.rules.map(ruleText).join(', ')) : ''}</small></div>${tgl('c:' + k.id, on)}</div>`; }).join('') || '<div class="muted" style="font-size:13px">Bu müşteri için şu an geçerli kampanya yok.</div>'}</div></div>
      ${c.points >= fd ? `<div class="card card-b qs-reward ${sc.redeem ? 'on' : ''}">${tIc('butter', 'gift')}<div style="flex:1"><b>Ücretsiz içecek hakkı var</b><br><small class="muted">${fmt(fd)} Çekirdek karşılığında bir içecek ikram edebilirsiniz.</small></div><button class="btn btn-sm ${sc.redeem ? 'btn-primary' : 'btn-outline'}" data-redeem>${ic(sc.redeem ? 'check' : 'gift', 14)} ${sc.redeem ? 'Kullanıldı (−' + fmt(fd) + ')' : 'Ödülü kullan'}</button></div>` : ''}
      <div class="card"><div class="card-h"><h3>Çekirdek yükle</h3><span class="muted" style="font-size:12px">fiş tutarına göre</span></div><div class="card-b two" style="align-items:end">
        <div class="field"><label for="qsAmt">Fiş tutarı (indirimler düşüldükten sonra)</label><div class="input-group"><input class="input" id="qsAmt" type="number" min="0" inputmode="decimal" placeholder="ör. 349" value="${h(sc.amount)}" style="padding-right:40px"><span class="suffix">₺</span></div></div>
        <div class="qs-earn"><b id="qsEarn">+${fmt(earn)}</b> ${L.bean(18, '#EAF7F6')}<small>${S.settings.earnRate} ₺ = 1 Çekirdek · ${TIERN[c.tier] || 'Çekirdek'} ${String((S.settings.tiers.find((t) => t.id === c.tier) || { mult: 1 }).mult).replace('.', ',')}×</small></div></div></div>
      <div class="card qs-foot"><span class="grow" id="qsSum">${nApplied ? nApplied + ' indirim işaretlendi' : 'Henüz indirim işaretlenmedi'} · +${fmt(earn)} Çekirdek</span><button class="btn btn-ghost" data-end>Vazgeç</button><button class="btn btn-primary" data-done style="height:44px">${ic('check', 17)} İşlemi tamamla</button></div>
    </div>`;
    $('#qsAmt').oninput = (e) => { sc.amount = e.target.value; const n = earnCalc(); $('#qsEarn').textContent = '+' + fmt(n); $('#qsSum').textContent = ([...sc.applied].length + (sc.redeem ? 1 : 0) ? ([...sc.applied].length + (sc.redeem ? 1 : 0)) + ' indirim işaretlendi' : 'Henüz indirim işaretlenmedi') + ' · +' + fmt(n) + ' Çekirdek'; };
    m.onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.tg) { const k = b.dataset.tg; sc.applied.has(k) ? sc.applied.delete(k) : sc.applied.add(k); renderSession(); }
      if (b.dataset.redeem !== undefined) { sc.redeem = !sc.redeem; renderSession(); }
      if (b.dataset.end !== undefined) { sc.cust = null; renderScan(); }
      if (b.dataset.done !== undefined) completeScan();
    };
  }
  function scanQR() {
    const m = modal(`<div class="m-h"><div><h2>QR okutuluyor</h2><p>${link.qr ? 'Demo telefondaki QR algılandı…' : 'Demo telefon bağlı değil, örnek bir müşteri gösterilecek.'}</p></div></div>
      <div class="m-b"><div class="scanner"><div class="laser"></div><svg class="qrbox" viewBox="0 0 10 10">${Array.from({ length: 100 }, (_, i) => (Math.sin(i * 7.3) > 0.1 || [0, 1, 2, 10, 12, 20, 21, 22, 7, 8, 9, 17, 19, 27, 28, 29, 70, 71, 72, 80, 82, 90, 91, 92].includes(i)) ? `<rect x="${i % 10}" y="${Math.floor(i / 10)}" width=".92" height=".92" rx=".15" fill="#fff"/>` : '').join('')}</svg></div></div>`);
    m.el.style.width = 'min(380px,100%)';
    setTimeout(() => {
      m.close();
      if (link.qr) { startSession(custFromApp(link.qr.user, link.qr.coupon)); Bus.send('pos:scanned', {}); }
      else startSession(custFromDemo(S.customers.find((x) => !x.isApp) || S.customers[0]));
      toast(sc.cust.name + ' tanımlandı', 'scan');
    }, 1400);
  }
  function completeScan() {
    const c = sc.cust, amt = Number(sc.amount) || 0, earn = earnCalc(), redeem = sc.redeem ? S.settings.freeDrinkAt : 0;
    const usedK = c.coupons.filter((k) => sc.applied.has('k:' + k.code)), usedC = campsFor(c).filter((k) => sc.applied.has('c:' + k.id));
    if (!amt && !usedK.length && !usedC.length && !redeem) { toast('Kaydedilecek işlem yok: indirim işaretleyin ya da fiş tutarı girin', 'info'); return; }
    const discounts = usedK.map((k) => 'Kupon: ' + k.name).concat(usedC.map((k) => k.name), redeem ? ['Ücretsiz içecek ödülü'] : []);
    if (c.isApp) Bus.send('checkout', { earn, total: amt, items: amt ? ['Kasa fişi'] : [], discounts, coupons: usedK.map((k) => k.code), redeem });
    const rec = S.customers.find((x) => (c.isApp ? x.isApp : x.id === c.id));
    if (rec) { rec.points = Math.max(0, rec.points + earn - redeem); rec.visits++; rec.spend += amt; rec.last = 0; rec.coupons.forEach((k) => { if (usedK.some((u) => u.code === k.code)) k.status = 'used'; }); save('customers'); }
    if (usedC.length) { usedC.forEach((k) => { const x = S.campaigns.find((y) => y.id === k.id); if (x) { x.used = (x.used || 0) + 1; x.revenue = (x.revenue || 0) + amt; } }); save('campaigns'); }
    if (earn) addFeed('earn', `${shortName(c.name)} ${tl(amt)} fiş ile ${earn} Çekirdek kazandı`);
    if (discounts.length) addFeed('redeem', `${shortName(c.name)}: ${discounts.join(', ')} kasada uygulandı`);
    sc.recent.unshift({ name: c.name, what: [earn ? '+' + earn + ' Çekirdek' : '', discounts.join(', ')].filter(Boolean).join(' · '), ts: Date.now() });
    sc.done = { name: c.name, earn, amt, discounts, redeem, isApp: c.isApp }; link.qr = null; renderScan();
  }

  /* ================= AYARLAR ================= */
  let setTab = 'genel';
  function pSettings(v) {
    const tabs = [['genel', 'Genel', 'store'], ['sadakat', 'Sadakat parametreleri', 'sparkles'], ['seviye', 'Seviyeler', 'award'], ['fal', 'Fincan Falı', 'coffee'], ['kullanici', 'Kullanıcılar', 'users'], ['izin', 'Roller ve izinler', 'shield'], ['entegrasyon', 'Entegrasyonlar', 'box']];
    v.innerHTML = `<div class="ph"><div><h1>Sistem Ayarları</h1><p>Program kuralları, kullanıcılar, yetkiler ve bağlantılar.</p></div></div>
      <div class="set-grid"><nav class="set-nav" id="sN">${tabs.map(([k, l, i]) => `<button data-s="${k}" class="${setTab === k ? 'on' : ''}">${ic(i, 16)} ${l}</button>`).join('')}</nav><div class="set-sec" id="sB"></div></div>`;
    $('#sN').onclick = (e) => { const b = e.target.closest('[data-s]'); if (b) { setTab = b.dataset.s; $$('#sN button').forEach((x) => x.classList.toggle('on', x === b)); renderSet(); } };
    renderSet();
  }
  function renderSet() {
    const b = $('#sB'); const st = S.settings; const saveBtn = `<div style="display:flex;justify-content:flex-end"><button class="btn btn-primary" data-save>${ic('check', 16)} Değişiklikleri kaydet</button></div>`;
    if (setTab === 'genel') b.innerHTML = `<div class="card"><div class="card-h"><h3>İşletme</h3></div><div class="card-b grid" style="gap:14px">
        <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap"><div style="width:150px;height:72px;border-radius:16px;background:var(--teal);display:grid;place-items:center"><span class="logo" style="width:110px;color:#fff"></span></div><div><b>Logo ve marka rengi</b><br><small class="muted">Uygulama ve bildirimlerde kullanılır</small><div style="display:flex;gap:8px;margin-top:8px;align-items:center"><span style="width:26px;height:26px;border-radius:8px;background:#56C7C1;border:3px solid #fff;box-shadow:0 0 0 1px var(--line)"></span><code style="font-weight:700">#56C7C1</code><button class="btn btn-outline btn-sm">Değiştir</button></div></div></div>
        <div class="two"><div class="field"><label>İşletme adı</label><input class="input" value="${h(st.brand)}"></div><div class="field"><label>Şube</label><div class="opt" style="height:40px;padding:0 12px;background:#FAFCFC"><b style="display:flex;align-items:center;gap:8px;font-size:14px">${ic('store', 16)} ${h(st.branch)}</b><span class="badge t-mint">Aktif</span></div><span class="hint">Şube tanımları Latife yazılım ekibi tarafından yapılır.</span></div></div>
        <div class="three"><div class="field"><label>Para birimi</label><select class="select"><option>Türk lirası (₺)</option></select></div><div class="field"><label>Saat dilimi</label><select class="select"><option>İstanbul (UTC+3)</option></select></div><div class="field"><label>Dil</label><select class="select"><option>Türkçe</option><option>English</option></select></div></div></div></div>${saveBtn}`;
    if (setTab === 'sadakat') b.innerHTML = `<div class="card"><div class="card-h"><h3>Çekirdek kuralları</h3></div><div class="card-b grid" style="gap:14px">
        <div class="three"><div class="field"><label>Kazanım oranı</label><div class="input-group"><input class="input" type="number" data-st="earnRate" value="${st.earnRate}"><span class="suffix">₺ = 1 Çekirdek</span></div></div>
          <div class="field"><label>Çekirdek değeri</label><div class="input-group"><input class="input" type="number" step="0.1" data-st="pointValue" value="${st.pointValue}"><span class="suffix">₺ / Çekirdek</span></div></div>
          <div class="field"><label>Son kullanma</label><select class="select" data-st="expiryMonths">${[6, 12, 18, 24].map((x) => `<option value="${x}" ${st.expiryMonths === x ? 'selected' : ''}>${x} ay</option>`).join('')}</select></div></div>
        <div class="three"><div class="field"><label>Ücretsiz içecek eşiği</label><div class="input-group"><input class="input" type="number" data-st="freeDrinkAt" value="${st.freeDrinkAt}"><span class="suffix">Çekirdek</span></div></div>
          <div class="field"><label>En az kullanım</label><div class="input-group"><input class="input" type="number" data-st="minRedeem" value="${st.minRedeem}"><span class="suffix">Çekirdek</span></div></div>
          <div class="field"><label>Hoş geldin bonusu</label><div class="input-group"><input class="input" type="number" data-st="welcomeBonus" value="${st.welcomeBonus}"><span class="suffix">Çekirdek</span></div></div></div>
        <div class="rule-sum" id="stEx"></div></div></div>${saveBtn}`;
    if (setTab === 'seviye') b.innerHTML = `<div class="grid g3">${st.tiers.map((t, i) => `<div class="tier-card" style="background:${['var(--latte)', 'var(--butter-soft)', 'var(--lav-soft)'][i]}"><h4>${ic('award', 18)} ${h(t.name)}</h4>
        <div class="field"><label>Yıllık Çekirdek eşiği</label><input class="input" type="number" data-ti="${i}" data-tf="min" value="${t.min}"></div>
        <div class="field"><label>Kazanım çarpanı</label><select class="select" data-ti="${i}" data-tf="mult">${[1, 1.25, 1.5, 2].map((x) => `<option value="${x}" ${t.mult === x ? 'selected' : ''}>${String(x).replace('.', ',')}×</option>`).join('')}</select></div>
        <div class="field"><label>Ayrıcalıklar</label><textarea class="textarea" data-ti="${i}" data-tf="perk" style="min-height:70px">${h(t.perk)}</textarea></div></div>`).join('')}</div>
      <div class="card card-b" style="display:flex;gap:10px;align-items:center">${ic('info', 18)}<span class="muted" style="font-size:13px">Seviyeler son 12 ayda kazanılan Çekirdek’e göre her ayın 1’inde yeniden hesaplanır. Düşüşte 1 ay tolerans uygulanır.</span></div>${saveBtn}`;
    if (setTab === 'fal') {
      const tw = st.fal.rewards.reduce((a, r) => a + Number(r.w), 0);
      b.innerHTML = `<div class="card"><div class="card-h"><h3>Fincan Falı mini oyunu</h3><label class="switch"><input type="checkbox" id="fOn" ${st.fal.enabled ? 'checked' : ''}><span></span></label></div><div class="card-b grid" style="gap:14px">
        <p class="muted" style="margin:0;font-size:13.5px">Her alışverişten sonra müşteri uygulamada “fincanını kapatır”, telvede bir fal ve sürpriz bir ödül çıkar. Ödül olasılıklarını aşağıdan ayarlayın.</p>
        ${st.fal.rewards.map((r, i) => `<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr) 56px;gap:14px;align-items:center"><input class="input" data-fr="${i}" data-ff="label" value="${h(r.label)}"><input class="range" type="range" min="0" max="60" data-fr="${i}" data-ff="w" value="${r.w}"><b class="num" id="fw${i}">%${Math.round((r.w / tw) * 100)}</b></div>`).join('')}
        <div class="two"><div class="field"><label>Fal hakkı</label><select class="select"><option>Her alışverişte 1 hak</option><option>Günde 1 hak</option><option>Yalnızca Türk kahvesi siparişinde</option></select></div><div class="field"><label>Ödül geçerliliği</label><select class="select"><option>7 gün</option><option>14 gün</option><option>30 gün</option></select></div></div></div></div>
      <div class="card"><div class="card-h"><h3>Fal metinleri</h3><button class="btn btn-soft btn-sm" data-falnew>${ic('plus', 14)} Yeni fal metni</button></div><div class="card-b rows">${L.FORTUNES.map((f) => `<div class="row" style="align-items:flex-start">${tIc('latte', 'coffee', 16)}<div class="grow"><b>${h(f.title)}</b><small>${h(f.sym.map((x) => x[1]).join(' · '))} — ${h(f.text.split(';')[0])}…</small></div><span class="badge t-grey">Aktif</span></div>`).join('')}</div></div>${saveBtn}`;
    }
    if (setTab === 'kullanici') b.innerHTML = `<div class="card tbl-w"><div class="card-h" style="padding-bottom:12px"><h3>Panel kullanıcıları</h3><button class="btn btn-primary btn-sm" data-inv>${ic('userPlus', 15)} Kullanıcı davet et</button></div><table class="tbl"><thead><tr><th>Kullanıcı</th><th>Rol</th><th>Durum</th><th>Son giriş</th><th></th></tr></thead><tbody>
        ${S.staff.map((u) => `<tr data-id="${u.id}"><td><div class="who"><span class="av" style="background:${avBg(u.name)}">${h(initials(u.name))}</span><div><b>${h(u.name)}</b><small>${h(u.email)}</small></div></div></td><td><select class="select" data-role style="height:34px;width:150px">${L.ROLES.map((r) => `<option ${u.role === r ? 'selected' : ''}>${r}</option>`).join('')}</select></td><td><span class="badge ${u.status === 'Aktif' ? 't-mint' : 't-butter'}">${h(u.status)}</span></td><td class="muted">${h(u.last)}</td><td>${u.id === 's1' ? '' : `<button class="btn btn-ghost btn-sm btn-icon" data-rm aria-label="Kaldır">${ic('trash', 15)}</button>`}</td></tr>`).join('')}</tbody></table></div>`;
    if (setTab === 'izin') b.innerHTML = `<div class="grid g4">${[['Yönetici', 'Her şeye tam erişim', 'lav'], ['Şube Müdürü', 'Şube operasyonu ve kampanyalar', 'butter'], ['Pazarlama', 'Kampanya, bildirim, rapor', 'sky'], ['Barista', 'QR okutma ve indirim işaretleme', 'latte']].map(([a, b2, t]) => `<div class="card kpi" style="padding:14px">${tIc(t, 'shield', 16)}<div class="k-l" style="color:var(--ink);font-size:14px;font-weight:700">${a}</div><small class="muted">${b2}</small></div>`).join('')}</div>
      <div class="card tbl-w"><table class="tbl perm"><thead><tr><th>İzin</th>${L.ROLES.map((r) => `<th>${r}</th>`).join('')}</tr></thead><tbody>
        ${S.perms.map((g, gi) => `<tr class="grp"><td colspan="5">${g.g}</td></tr>` + g.items.map((it, ii) => `<tr><td>${h(it[0])}</td>${it[1].map((on, ri) => `<td><input type="checkbox" class="cbx" data-pg="${gi}" data-pi="${ii}" data-pr="${ri}" ${on ? 'checked' : ''} ${ri === 0 ? 'disabled' : ''} aria-label="${h(it[0])} · ${L.ROLES[ri]}"></td>`).join('')}</tr>`).join('')).join('')}</tbody></table></div>${saveBtn}`;
    if (setTab === 'entegrasyon') b.innerHTML = `<div class="grid g2">${[['Kasa yazılımı entegrasyonu', 'İleride: fiş tutarı ve indirimler kasadan otomatik aktarılır', 'box', 'mint', 'plan'], ['SMS sağlayıcı', 'Doğrulama kodu ve SMS kampanyaları', 'phone', 'sky', true], ['E-posta', 'Hoş geldin ve doğum günü e-postaları', 'mail', 'butter', false], ['WhatsApp Business', 'Davet ve kupon paylaşımı', 'send', 'mint', false], ['Hava durumu servisi', 'Hava koşuluna bağlı kampanyalar için', 'sparkles', 'lav', true], ['Google Yorumları', 'Ziyaret sonrası yorum isteği', 'star', 'peach', false]].map(([a, b2, i, t, on]) => `<div class="card integ"><span class="i-ic" style="background:${TONE[t][0]};color:${TONE[t][1]}">${ic(i, 20)}</span><div style="flex:1"><b>${a}</b><small>${b2}</small><div style="margin-top:10px">${on === 'plan' ? `<span class="badge t-sky">Yol haritasında</span>` : on ? `<span class="badge t-mint"><span class="dot"></span>Bağlı</span>` : `<button class="btn btn-outline btn-sm" data-con="${h(a)}">${ic('link', 14)} Bağla</button>`}</div></div></div>`).join('')}</div>`;

    const ex = () => { const e = $('#stEx'); if (e) e.innerHTML = `<b>Örnek:</b> 175 ₺’lik bir Latte <b>${Math.floor(175 / st.earnRate)} Çekirdek</b> kazandırır. ${st.freeDrinkAt} Çekirdek biriktiren müşteri ücretsiz içecek alır; bu yaklaşık <b>${Math.ceil(st.freeDrinkAt / Math.floor(175 / st.earnRate))} latte</b> demek (≈ %${Math.round((st.pointValue / st.earnRate) * 100)} geri kazanım).`; };
    ex();
    b.oninput = (e) => {
      const t = e.target;
      if (t.dataset.st) { st[t.dataset.st] = Number(t.value); ex(); }
      if (t.dataset.ti) { const tier = st.tiers[+t.dataset.ti]; tier[t.dataset.tf] = t.dataset.tf === 'perk' ? t.value : Number(t.value); }
      if (t.dataset.fr) { st.fal.rewards[+t.dataset.fr][t.dataset.ff] = t.dataset.ff === 'w' ? Number(t.value) : t.value; const tw = st.fal.rewards.reduce((a, r) => a + Number(r.w), 0); st.fal.rewards.forEach((r, i) => { const x = $('#fw' + i); if (x) x.textContent = '%' + Math.round((r.w / (tw || 1)) * 100); }); }
      if (t.id === 'fOn') st.fal.enabled = t.checked;
      if (t.dataset.pg) { S.perms[+t.dataset.pg].items[+t.dataset.pi][1][+t.dataset.pr] = t.checked ? 1 : 0; save('perms'); }
      if (t.dataset.role !== undefined) { const u = S.staff.find((x) => x.id === t.closest('tr').dataset.id); u.role = t.value; save('staff'); toast(u.name + ' artık ' + t.value, 'shield'); }
    };
    b.onclick = (e) => {
      const x = e.target.closest('button'); if (!x) return;
      if (x.dataset.save !== undefined) { save('settings'); Bus.send('settings', st); toast('Ayarlar kaydedildi' + (link.online ? ' ve uygulamaya yansıdı' : ''), 'check'); }
      if (x.dataset.falnew !== undefined) toast('Fal metni editörü (demo): semboller, yorum, gönül, iş ve şans satırları', 'edit');
      if (x.dataset.con) toast(x.dataset.con + ' bağlantı sihirbazı (demo)', 'link');
      if (x.dataset.rm !== undefined) { const u = S.staff.find((y) => y.id === x.closest('tr').dataset.id); confirmBox('Kullanıcı kaldırılsın mı?', `${u.name} panele erişemeyecek.`, 'Kaldır', () => { S.staff = S.staff.filter((y) => y !== u); save('staff'); renderSet(); toast('Kullanıcı kaldırıldı', 'trash'); }); }
      if (x.dataset.inv !== undefined) {
        const m = modal(`<div class="m-h"><div><h2>Kullanıcı davet et</h2><p>Davet e-postası gönderilir, kullanıcı şifresini kendisi belirler.</p></div><button class="btn btn-ghost btn-icon" data-x>${ic('x')}</button></div>
          <div class="m-b"><div class="field"><label>Ad soyad</label><input class="input" id="uN" placeholder="ör. Ali Yılmaz"></div><div class="field"><label>E-posta</label><input class="input" id="uE" type="email" placeholder="ali@latife.cafe"></div>
          <div class="field"><label>Rol</label><select class="select" id="uR">${L.ROLES.map((r) => `<option ${r === 'Barista' ? 'selected' : ''}>${r}</option>`).join('')}</select></div></div>
          <div class="m-f"><button class="btn btn-outline" data-x>Vazgeç</button><button class="btn btn-primary" data-ok>${ic('send', 16)} Davet gönder</button></div>`);
        $$('[data-x]', m.el).forEach((y) => (y.onclick = m.close));
        m.el.querySelector('[data-ok]').onclick = () => { const n = $('#uN', m.el).value.trim(); if (!n) return $('#uN', m.el).focus(); S.staff.push({ id: uid('s'), name: n, email: $('#uE', m.el).value || n.toLowerCase().split(' ')[0] + '@latife.cafe', role: $('#uR', m.el).value, status: 'Davet edildi', last: '—' }); save('staff'); m.close(); renderSet(); toast('Davet gönderildi: ' + n, 'send'); };
      }
    };
  }

  /* ================= GÜÇLÜ ARAMA (Ctrl/⌘ + K) ================= */
  function openCmdk() {
    if ($('.cmdk')) return;
    let filter = 'all', sel = 0, items = [];
    const m = modal(`<div class="cmdk-in">${ic('search', 20)}<input id="ck" placeholder="Müşteri, kampanya, sayfa ya da işlem ara…" autocomplete="off"><kbd>Esc</kbd></div>
      <div class="cmdk-chips" id="ckF">${[['all', 'Tümü'], ['cust', 'Müşteriler'], ['camp', 'Kampanyalar'], ['page', 'Sayfalar'], ['act', 'İşlemler']].map(([k, l]) => `<button class="chip ${k === 'all' ? 'on' : ''}" data-f="${k}">${l}</button>`).join('')}</div>
      <div class="cmdk-list" id="ckL"></div>
      <div class="cmdk-foot"><span><kbd>↑</kbd> <kbd>↓</kbd> gezin</span><span><kbd>Enter</kbd> aç</span><span><kbd>Ctrl</kbd> <kbd>K</kbd> her yerden</span></div>`, { cls: 'cmdk', wrap: 'cmdk-ov' });
    const inp = $('#ck', m.el); setTimeout(() => inp.focus(), 30);
    const pages = [['Dashboard', 'dashboard', 'home'], ['Kampanyalar', 'kampanyalar', 'megaphone'], ['Müşteriler', 'musteriler', 'users'], ['Davet Programı', 'davet', 'share'], ['Bildirimler', 'bildirimler', 'bell'], ['Raporlar', 'raporlar', 'chart'], ['QR Okut', 'kasa', 'scan'], ['Sistem Ayarları', 'ayarlar', 'sliders']];
    const acts = [['Yeni kampanya oluştur', 'plus', () => openWizard()], ['Kampanya şablonlarına göz at', 'grid', () => { location.hash = '#kampanyalar'; setTimeout(openTemplates, 50); }], ['Bildirim gönder', 'send', () => (location.hash = '#bildirimler')], ['Yeni kupon oluştur', 'ticket', () => { custTab = 'coupons'; location.hash = '#musteriler'; if (cur === 'musteriler') pCust(view); setTimeout(newCoupon, 60); }], ['Müşteri QR’ı okut', 'scan', () => (location.hash = '#kasa')], ['Risk altındaki müşterileri göster', 'heart', () => { custTab = 'list'; custSeg = 'risk'; location.hash = '#musteriler'; if (cur === 'musteriler') pCust(view); }], ['Kullanıcı davet et', 'userPlus', () => { setTab = 'kullanici'; location.hash = '#ayarlar'; if (cur === 'ayarlar') pSettings(view); }]];
    function build() {
      const q = inp.value.trim().toLocaleLowerCase('tr-TR'); const mt = (s) => !q || s.toLocaleLowerCase('tr-TR').includes(q); items = []; let html = '';
      const grp = (key, title, list) => { if ((filter === 'all' || filter === key) && list.length) { html += `<div class="cmdk-g">${title}</div>`; list.forEach((x) => { html += `<button class="cmdk-it" data-i="${items.length}"><span class="ci">${ic(x.ic, 16)}</span><span>${x.html}</span><small>${x.hint || ''}</small></button>`; items.push(x.fn); }); } };
      grp('act', 'Hızlı işlemler', acts.filter((a) => mt(a[0])).slice(0, q ? 5 : 3).map((a) => ({ ic: a[1], html: h(a[0]), fn: a[2], hint: 'işlem' })));
      grp('cust', 'Müşteriler', S.customers.filter((c) => mt(c.name + ' ' + c.email + ' ' + c.phone)).slice(0, q ? 6 : 3).map((c) => ({ ic: 'user', html: `<b>${h(c.name)}</b> <span class="muted">· ${TIERN[c.tier]} · ${fmt(c.points)} Çekirdek</span>`, fn: () => { location.hash = '#musteriler'; setTimeout(() => openCustomer(c.id), 80); }, hint: SEGN[c.seg][0] })));
      grp('camp', 'Kampanyalar', S.campaigns.filter((c) => mt(c.name + ' ' + c.desc)).slice(0, q ? 6 : 3).map((c) => ({ ic: (TYPES[c.type] || TYPES.percent).icon, html: `<b>${h(c.name)}</b>`, fn: () => openWizard(c), hint: STAT[c.status][0] })));
      grp('page', 'Sayfalar', pages.filter((p) => mt(p[0])).map((p) => ({ ic: p[2], html: h(p[0]), fn: () => (location.hash = '#' + p[1]), hint: 'git' })));
      if (q.length > 3 && (filter === 'all')) html += `<div class="cmdk-ai">${ic('wand', 18)}<span><b>Akıllı arama:</b> “${h(inp.value)}” için sonuçlar müşteriler, kampanyalar ve raporlarda tarandı. Örnek: <i>“Telve üyeler”</i>, <i>“doğum günü”</i>, <i>“kupon”</i>.</span></div>`;
      $('#ckL', m.el).innerHTML = html || `<div class="empty">${ic('search', 24)}<div>“${h(inp.value)}” için sonuç yok</div></div>`;
      sel = Math.min(sel, Math.max(0, items.length - 1)); hl();
    }
    const hl = () => $$('.cmdk-it', m.el).forEach((b, i) => { b.classList.toggle('sel', i === sel); if (i === sel) b.scrollIntoView({ block: 'nearest' }); });
    const run = (i) => { const f = items[i]; if (f) { m.close(); f(); } };
    inp.oninput = () => { sel = 0; build(); };
    inp.onkeydown = (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(items.length - 1, sel + 1); hl(); } else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); hl(); } else if (e.key === 'Enter') { e.preventDefault(); run(sel); } };
    $('#ckL', m.el).onclick = (e) => { const b = e.target.closest('[data-i]'); if (b) run(+b.dataset.i); };
    $('#ckF', m.el).onclick = (e) => { const b = e.target.closest('[data-f]'); if (!b) return; filter = b.dataset.f; $$('#ckF .chip', m.el).forEach((x) => x.classList.toggle('on', x === b)); sel = 0; build(); inp.focus(); };
    build();
  }
  document.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openCmdk(); } if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !$('.ov')) { e.preventDefault(); openCmdk(); } });
  $('#psearch').onclick = openCmdk;
  $('#burger').onclick = () => side.classList.toggle('open');
  $('#topBell').onclick = () => (location.hash = '#bildirimler');
  $('#logout').onclick = () => { try { sessionStorage.removeItem('latifeAuth'); localStorage.removeItem('latifeAuth'); } catch (e) {} L.nav('login.html'); };
  $('#resetDemo').onclick = () => confirmBox('Demo verileri sıfırlansın mı?', 'Eklediğiniz kampanya, kupon ve değişiklikler silinir; panel ilk haline döner.', 'Sıfırla', () => { Store.clearAll(); Bus.send('demo:reset', {}); location.reload(); });

  /* ================= CANLI BAĞLANTI ================= */
  function setLink(on, user) {
    link.online = on; if (user) link.user = user;
    const lb = $('#linkbox'); lb.classList.toggle('on', on);
    lb.innerHTML = `<i></i><span>${on ? 'Demo telefon bağlı' + (link.user ? '<br><small style="font-weight:500">' + h(link.user.name) + ' · ' + fmt(link.user.points || 0) + ' Çekirdek</small>' : '<br><small style="font-weight:500">Kayıt bekleniyor</small>') : 'Demo telefon bağlı değil<br><small style="font-weight:500">Sunum Modu’nda yan yana açın</small>'}</span>`;
    if (cur === 'kasa') { const bd = $('#qsLink'); if (bd) { bd.className = 'badge ' + (on ? 't-mint' : 't-butter'); bd.innerHTML = `<span class="dot"></span>${on ? 'Demo telefon bağlı' : 'Demo telefon bağlı değil'}`; } }
  }
  function upsertAppCustomer(u) {
    if (!u) return; let c = S.customers.find((x) => x.isApp);
    if (!c) { c = { id: 'app_user', isApp: true, coupons: [], visits: 0, spend: 0, last: 0, seg: 'yeni', tier: 'cekirdek', invites: 0, joined: today(), fav: 'Latte', lifetime: 0 }; S.customers.unshift(c); }
    Object.assign(c, { name: u.name, phone: u.phone || '—', email: u.email || '—', gender: u.gender || '—', birth: u.birth || '', points: u.points || 0, tier: u.tier || 'cekirdek', coupons: (u.coupons || []).map((k) => ({ code: k.code, name: k.name, status: k.used ? 'used' : 'active' })) });
    save('customers');
  }
  Bus.on('app:hello', (p) => { setLink(true, p && p.user); if (p && p.user) upsertAppCustomer(p.user); });
  Bus.on('app:bye', () => { setLink(false); link.qr = null; if (cur === 'kasa') renderScan(); });
  Bus.on('app:user', (p) => {
    const isNew = !S.customers.some((x) => x.isApp && x.name === p.user.name); upsertAppCustomer(p.user); setLink(true, p.user);
    if (p.isNew || isNew) { addFeed('join', `Yeni üye: ${p.user.name} uygulamadan kayıt oldu${p.user.invitedBy ? ' (davet kodu ' + p.user.invitedBy + ')' : ''}`); toast(`Yeni üye: ${p.user.name}`, 'userPlus'); }
    if (cur === 'musteriler' && custTab === 'list') renderCustList();
  });
  Bus.on('app:qr', (p) => {
    link.qr = p; setLink(true, p.user);
    if (cur === 'kasa') { if (sc.cust && sc.cust.isApp && !sc.done) { const keep = sc.applied; sc.cust = custFromApp(p.user, p.coupon); sc.applied = keep; if (p.coupon) sc.applied.add('k:' + p.coupon.code); } renderScan(); } else toast(`${p.user.name} QR’ını gösteriyor`, 'qr');
  });
  Bus.on('app:qr-close', () => { link.qr = null; if (cur === 'kasa') renderScan(); });
  Bus.on('app:fal', (p) => { addFeed('fal', `${shortName(p.name)} fincanını kapattı: ${p.title ? p.title + ', ' : ''}“${p.reward}” çıktı`); });
  Bus.on('app:invite', (p) => { addFeed('invite', `${shortName(p.name)} davet bağlantısını paylaştı (${p.channel})`); });
  Bus.on('app:redeem', (p) => { addFeed('redeem', `${shortName(p.name)} ${p.what}`); });
  Bus.on('app:need', () => { Bus.send('state', { campaigns: S.campaigns, settings: S.settings }); });

  setLink(false);
  go();
  Bus.send('panel:hello', {});
})();
