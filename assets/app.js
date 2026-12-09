/* Latife mobil uygulama — telefon çerçevesinde çalışan demo */
(function () {
  'use strict';
  const { esc: h, fmt, tl, ic, Store, Bus, uid, initials, today, addDays, trDate, art, grad, rewardBig, rewardText, TYPES, MENU, CATS } = L;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const EMBED = /[?&]embed/.test(location.search);
  if (EMBED) document.body.classList.add('embed');
  const screen = $('#screen'), views = $('#views'), tabbar = $('#tabbar'), sbar = $('#sbar'), homebar = $('#homebar');

  /* ---------- Durum ---------- */
  const DEF = { user: null, points: 0, lifetime: 0, visits: 0, history: [], coupons: [], notifs: [], stamps: 2, fal: 0, joke: 0, invited: [], prefs: { camp: true, fal: true, bday: true, sms: false } };
  let A = Object.assign(L.clone(DEF), Store.get('a.state', {}));
  const saveA = () => Store.set('a.state', A);
  let SET = Store.get('p.settings', L.SETTINGS);
  let CAMPS = Store.get('p.campaigns', L.CAMPAIGNS).filter((c) => c.status === 'active');
  let fresh = null, R = { tab: 'home', sub: null }, auth = { step: 'splash', via: 'phone', contact: '', invite: '' }, panelOnline = false;

  const tierOf = () => SET.tiers.slice().reverse().find((t) => A.lifetime >= t.min) || SET.tiers[0];
  const nextTier = () => SET.tiers.find((t) => t.min > A.lifetime);
  const earnOf = (price) => Math.floor((price / SET.earnRate) * tierOf().mult);
  const ascii = (s) => s.toLocaleUpperCase('tr-TR').replace(/İ/g, 'I').replace(/Ş/g, 'S').replace(/Ğ/g, 'G').replace(/Ü/g, 'U').replace(/Ö/g, 'O').replace(/Ç/g, 'C').replace(/[^A-Z]/g, '');
  const inviteCode = () => ascii(A.user.name.split(' ')[0]).slice(0, 6) + String((A.user.name.length * 7) % 90 + 10);
  const pubUser = () => A.user ? Object.assign({}, A.user, { points: A.points, tier: tierOf().id, coupons: A.coupons.map((k) => ({ code: k.code, name: k.name, kind: k.kind, value: k.value, exp: k.exp, used: !!k.used })) }) : null;
  const unread = () => A.notifs.filter((n) => !n.read).length;
  const activeCoupons = () => A.coupons.filter((k) => !k.used);
  const ago = (ts) => { const m = Math.round((Date.now() - ts) / 60000); if (m < 1) return 'şimdi'; if (m < 60) return m + ' dk'; const hh = Math.round(m / 60); return hh < 24 ? hh + ' sa' : Math.round(hh / 24) + ' gün'; };
  const TONE = { peach: ['var(--peach-soft)', 'var(--peach-ink)'], lav: ['var(--lav-soft)', 'var(--lav-ink)'], butter: ['var(--butter-soft)', 'var(--butter-ink)'], sky: ['var(--sky-soft)', 'var(--sky-ink)'], mint: ['var(--mint)', 'var(--teal-800)'], latte: ['var(--latte)', 'var(--latte-ink)'] };
  const kic = (tone, name, s) => `<span class="k-ic" style="background:${TONE[tone][0]};color:${TONE[tone][1]}">${ic(name, s || 18)}</span>`;

  /* ---------- Çerçeve ---------- */
  function fit() {
    const dev = $('.device'), holder = $('.dev-holder');
    const availH = window.innerHeight - (EMBED ? 16 : 32); const availW = EMBED ? window.innerWidth - 16 : Math.min(window.innerWidth - 24, 440);
    const s = Math.min(1, availH / 864, availW / 410);
    dev.style.transform = `scale(${s})`; holder.style.width = 410 * s + 'px'; holder.style.height = 864 * s + 'px';
  }
  window.addEventListener('resize', fit); fit();
  function clock() { const d = new Date(); $('#sbTime').textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
  clock(); setInterval(clock, 20000);
  const light = (on) => { sbar.classList.toggle('light', on); homebar.classList.toggle('light', on); };
  function toast(msg, icon) { $$('.a-toast', screen).forEach((t) => t.remove()); const t = document.createElement('div'); t.className = 'a-toast'; t.innerHTML = ic(icon || 'check', 18) + '<span>' + h(msg) + '</span>'; screen.appendChild(t); setTimeout(() => t.remove(), 2400); }
  function view(html, cls) { views.innerHTML = `<div class="v ${cls || ''}">${html}</div>`; return views.firstElementChild; }

  /* ================= KAYIT AKIŞI ================= */
  let startTok = 0;
  function start() {
    const tok = ++startTok;
    light(true); tabbar.style.display = 'none';
    const sp = document.createElement('div'); sp.className = 'splash'; sp.innerHTML = '<span class="logo" role="img" aria-label="Latife"></span><small>Her yudumda bir lâtife</small>'; screen.appendChild(sp);
    views.innerHTML = '';
    setTimeout(() => { sp.classList.add('out'); setTimeout(() => sp.remove(), 500); if (tok !== startTok) return; if (A.user) main(); else { auth.step = 'onb'; renderAuth(); } }, 1500);
  }
  function renderAuth() {
    tabbar.style.display = 'none'; light(false);
    if (auth.step === 'onb') {
      const sl = [
        ['var(--mint)', `<div style="transform:scale(2.6)">${art('hot', '#C08A5B', 64)}</div>${[[40, 60, '#8A5A3B'], [290, 90, '#6B4329'], [70, 290, '#A87148'], [270, 300, '#8A5A3B']].map(([x, y, c], i) => `<span class="float" style="left:${x}px;top:${y}px;animation-delay:${i * .4}s"><svg width="26" height="34" viewBox="0 0 26 34"><ellipse cx="13" cy="17" rx="11" ry="15" fill="${c}"/><path d="M13 4c-4 8 4 18 0 26" stroke="#3A2619" stroke-width="2" fill="none"/></svg></span>`).join('')}`, 'Her yudumda Çekirdek topla', 'Kasada QR’ını okut, her alışverişte Çekirdek kazan. Biriktir, içeceğin bizden olsun.'],
        ['var(--latte)', `<div style="transform:scale(2.4)">${art('tk', '#5A3A26', 64)}</div><span class="float" style="left:60px;top:70px;color:#E5AA3A">${ic('sparkles', 34)}</span><span class="float" style="right:60px;top:110px;color:#B07F55;animation-delay:.6s">${ic('star', 28)}</span><span class="float" style="left:90px;bottom:70px;color:#E58B73;animation-delay:1.1s">${ic('heart', 26)}</span>`, 'Fincanını kapat, falına bak', 'Her alışverişten sonra Fincan Falı seni bekler. Telvede ne çıkacağı belli olmaz: indirim, Çekirdek, sürpriz.'],
        ['var(--lav-soft)', `<div style="display:flex;gap:10px;transform:scale(1.9)">${art('iced', '#D2A77D', 64)}${art('hot', '#B98258', 64)}</div><span class="float" style="left:150px;top:60px;color:#8F81D3">${ic('heart', 34)}</span>`, 'Arkadaşını davet et, birlikte kazanın', 'Davet kodunla gelen her arkadaşın için sen Çekirdek kazanırsın, o da ilk kahvesini bizden içer.']
      ];
      view(`<div class="onb"><div class="onb-sl" id="onbS">${sl.map(([bg, ill, t, p]) => `<div class="onb-s"><div class="onb-ill" style="background:${bg}">${ill}</div><h2>${t}</h2><p>${p}</p></div>`).join('')}</div>
        <div class="onb-f"><div class="dots" id="onbD"><i class="on"></i><i></i><i></i></div><button class="btn btn-primary btn-lg" id="onbN">Devam</button><button class="btn btn-ghost btn-lg" id="onbL" style="height:44px">Zaten üyeyim, giriş yap</button></div></div>`, 'notab').style.padding = '0';
      const s = $('#onbS'); let idx = 0;
      s.onscroll = () => { idx = Math.round(s.scrollLeft / s.clientWidth); $$('#onbD i').forEach((d, i) => d.classList.toggle('on', i === idx)); $('#onbN').textContent = idx === 2 ? 'Hadi başlayalım' : 'Devam'; };
      $('#onbN').onclick = () => { if (idx < 2) s.scrollTo({ left: (idx + 1) * s.clientWidth, behavior: 'smooth' }); else { auth.step = 'login'; renderAuth(); } };
      $('#onbL').onclick = () => { auth.step = 'login'; renderAuth(); };
    }
    if (auth.step === 'login') {
      const isP = auth.via === 'phone';
      view(`<div class="auth"><span class="logo" role="img" aria-label="Latife"></span><h2>Hoş geldin</h2><p>Kayıt olmak ya da giriş yapmak için ${isP ? 'telefon numaranı' : 'e-posta adresini'} yaz.</p>
        <div class="seg2 two" id="via" style="margin-bottom:18px"><button data-v="phone" class="${isP ? 'on' : ''}">${ic('phone', 15)} Telefon</button><button data-v="mail" class="${isP ? '' : 'on'}">${ic('mail', 15)} E-posta</button></div>
        <div class="a-field"><label for="cIn">${isP ? 'Telefon numarası' : 'E-posta adresi'}</label>${isP ? `<div class="phone-in"><div class="a-in cc">🇹🇷 +90</div><input class="a-in" id="cIn" inputmode="tel" placeholder="5xx xxx xx xx" value="${h(auth.contact)}" autocomplete="off"></div>` : `<input class="a-in" id="cIn" type="email" placeholder="ornek@mail.com" value="${h(auth.contact)}" autocomplete="off">`}</div>
        <button class="btn btn-primary btn-lg" id="cGo" style="margin-top:6px">Doğrulama kodu gönder</button>
        <p class="hint" style="text-align:center;margin-top:16px;font-size:12px;color:var(--muted)">Devam ederek Kullanım Koşulları ve KVKK Aydınlatma Metni’ni kabul etmiş olursun.</p>
        <div class="demo-hint" style="margin-top:20px">${ic('info', 16)}<span>Demo: herhangi bir numara yazabilirsin.</span><button id="cFill">Doldur</button></div></div>`, 'notab');
      $('#via').onclick = (e) => { const b = e.target.closest('[data-v]'); if (b) { auth.via = b.dataset.v; auth.contact = ''; renderAuth(); } };
      $('#cFill').onclick = () => { $('#cIn').value = auth.via === 'phone' ? '532 418 27 61' : 'ayse.yilmaz@mail.com'; };
      $('#cGo').onclick = () => {
        const v = $('#cIn').value.trim(); const ok = auth.via === 'phone' ? v.replace(/\D/g, '').length >= 10 : /.+@.+\..+/.test(v);
        if (!ok) { $('#cIn').classList.add('err'); toast(auth.via === 'phone' ? 'Geçerli bir telefon numarası yaz' : 'Geçerli bir e-posta yaz', 'info'); return; }
        auth.contact = v; auth.step = 'otp'; renderAuth();
      };
    }
    if (auth.step === 'otp') {
      view(`<div class="auth"><button class="back" id="bk">${ic('chevL', 18)} Geri</button><h2>Kodu gir</h2><p><b>${h(auth.via === 'phone' ? '+90 ' + auth.contact : auth.contact)}</b> adresine 4 haneli bir kod gönderdik.</p>
        <div class="otp" id="otp">${[0, 1, 2, 3].map((i) => `<input inputmode="numeric" maxlength="1" data-i="${i}" aria-label="Kod hanesi ${i + 1}">`).join('')}</div>
        <div class="demo-hint">${ic('info', 16)}<span>Demo kodu: <b>2026</b></span><button id="oFill">Otomatik doldur</button></div>
        <p style="text-align:center;color:var(--muted);font-size:13px;margin-top:22px" id="rs">Kodu tekrar gönder (0:30)</p></div>`, 'notab');
      const ins = $$('#otp input'); setTimeout(() => ins[0].focus(), 100);
      const check = () => { const code = ins.map((x) => x.value).join(''); if (code.length === 4) { if (code === '2026' || code.length === 4) { setTimeout(() => { auth.step = 'profile'; renderAuth(); }, 250); } } };
      ins.forEach((x, i) => { x.oninput = () => { x.value = x.value.replace(/\D/g, '').slice(0, 1); if (x.value && ins[i + 1]) ins[i + 1].focus(); check(); }; x.onkeydown = (e) => { if (e.key === 'Backspace' && !x.value && ins[i - 1]) ins[i - 1].focus(); }; });
      $('#oFill').onclick = () => { '2026'.split('').forEach((d, i) => setTimeout(() => { ins[i].value = d; if (i === 3) check(); }, i * 120)); };
      $('#bk').onclick = () => { auth.step = 'login'; renderAuth(); };
      let s = 30; const t = setInterval(() => { const el = $('#rs'); if (!el) return clearInterval(t); s--; el.textContent = s > 0 ? `Kodu tekrar gönder (0:${String(s).padStart(2, '0')})` : 'Kodu tekrar gönder'; if (s <= 0) clearInterval(t); }, 1000);
    }
    if (auth.step === 'profile') {
      view(`<div class="auth" style="padding-top:62px"><div class="steps3"><i class="on"></i><i class="on"></i><i></i></div><h2>Seni tanıyalım</h2><p>Doğum gününde sürprizimiz var, o yüzden soruyoruz.</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div class="a-field"><label for="fN">Ad</label><input class="a-in" id="fN" placeholder="Ayşe" autocomplete="off"></div><div class="a-field"><label for="fS">Soyad</label><input class="a-in" id="fS" placeholder="Yılmaz" autocomplete="off"></div></div>
        <div class="a-field"><label for="fB">Doğum tarihi</label><input class="a-in" id="fB" type="date" value="1997-04-18" max="${today()}"></div>
        <div class="a-field"><label>Cinsiyet</label><div class="chips" id="fG"><button class="chip" data-g="Kadın">Kadın</button><button class="chip" data-g="Erkek">Erkek</button><button class="chip" data-g="Belirtmek istemiyorum">Belirtmek istemiyorum</button></div></div>
        <div class="a-field"><label for="fI">Davet kodu <span style="font-weight:500;color:var(--muted)">(isteğe bağlı)</span></label><input class="a-in" id="fI" placeholder="ör. ELIF42" style="text-transform:uppercase" autocomplete="off"></div>
        <label class="check"><input type="checkbox" id="fK" checked> KVKK Aydınlatma Metni’ni okudum, kabul ediyorum.</label>
        <label class="check"><input type="checkbox" id="fC" checked> Kampanya ve fırsatlardan haberdar olmak istiyorum.</label>
        <button class="btn btn-primary btn-lg" id="fGo" style="margin-top:12px">Hesabımı oluştur</button>
        <button class="btn btn-ghost" id="fFill" style="width:100%;margin-top:6px;color:var(--muted)">Demo bilgilerle doldur</button></div>`, 'notab');
      let g = '';
      $('#fG').onclick = (e) => { const b = e.target.closest('[data-g]'); if (!b) return; g = b.dataset.g; $$('#fG .chip').forEach((c) => c.classList.toggle('on', c === b)); };
      $('#fFill').onclick = () => { $('#fN').value = 'Ayşe'; $('#fS').value = 'Yılmaz'; $('#fI').value = 'ELIF42'; $('[data-g="Kadın"]').click(); };
      $('#fGo').onclick = () => {
        const n = $('#fN').value.trim(), s = $('#fS').value.trim();
        if (!n || !s) { (!n ? $('#fN') : $('#fS')).classList.add('err'); toast('Ad ve soyadını yazmalısın', 'info'); return; }
        if (!$('#fK').checked) { toast('Devam etmek için KVKK onayı gerekli', 'info'); return; }
        auth.invite = $('#fI').value.trim().toUpperCase();
        register({ name: n + ' ' + s, birth: $('#fB').value, gender: g || 'Belirtmek istemiyorum', phone: auth.via === 'phone' ? '+90 ' + auth.contact : '', email: auth.via === 'mail' ? auth.contact : '', invitedBy: auth.invite || null, campaignsOk: $('#fC').checked });
      };
    }
  }
  function register(u) {
    A = L.clone(DEF); A.user = u; A.points = SET.welcomeBonus; A.lifetime = SET.welcomeBonus;
    A.coupons = [{ id: uid('k'), code: 'HOSGELDIN', name: 'Hoş geldin kahvesi', kind: 'free', value: 'Filtre Kahve', exp: addDays(30) }];
    if (u.invitedBy && SET.invite.enabled) A.coupons.unshift({ id: uid('k'), code: 'DAVETLATTE', name: 'Davet hediyesi: ' + SET.invite.inviteeGift, kind: 'free', value: 'Latte', exp: addDays(30) });
    A.history = [{ t: 'bonus', title: 'Hoş geldin bonusu', sub: 'Kayıt', delta: SET.welcomeBonus, ts: Date.now() }];
    A.notifs = [{ id: uid('n'), title: 'Latife’ye hoş geldin!', body: 'Hoş geldin kahven Kuponlarım’da. Kasada QR’ını göstermen yeterli.', ts: Date.now(), read: false }];
    saveA(); Bus.send('app:user', { user: pubUser(), isNew: true }); welcome();
  }
  function welcome() {
    light(true);
    const w = document.createElement('div'); w.className = 'welcome';
    w.innerHTML = `<svg class="gift" id="gift" viewBox="0 0 120 120" role="button" aria-label="Hediyeni aç"><rect x="18" y="50" width="84" height="58" rx="10" fill="#FDF6DD"/><rect x="12" y="34" width="96" height="22" rx="8" fill="#F8E3A3"/><rect x="52" y="34" width="16" height="74" fill="#F4B9A7"/><path d="M60 34c-10-16-30-18-30-6 0 8 16 8 30 6zM60 34c10-16 30-18 30-6 0 8-16 8-30 6z" fill="#F4B9A7"/></svg>
      <h2>Aramıza hoş geldin, ${h(A.user.name.split(' ')[0])}!</h2><p id="wp">Sana küçük bir hediyemiz var. Kutuya dokun.</p><div id="wr"></div>`;
    screen.appendChild(w);
    $('#gift', w).onclick = () => {
      $('#gift', w).classList.add('open'); $('#wp', w).textContent = 'İşte ilk Çekirdeklerin ve hoş geldin kahven:';
      setTimeout(() => {
        $('#gift', w).style.display = 'none';
        $('#wr', w).innerHTML = `<div class="reveal"><div class="rv"><span class="k-ic">${ic('sparkles', 20)}</span><div>+${SET.welcomeBonus} Çekirdek<br><small style="opacity:.85;font-weight:500">Hesabına eklendi</small></div></div>
          <div class="rv"><span class="k-ic">${ic('coffee', 20)}</span><div>Ücretsiz filtre kahve<br><small style="opacity:.85;font-weight:500">30 gün içinde kullanabilirsin</small></div></div>
          ${A.user.invitedBy && SET.invite.enabled ? `<div class="rv"><span class="k-ic">${ic('heart', 20)}</span><div>Davet hediyesi: ${h(SET.invite.inviteeGift)}<br><small style="opacity:.85;font-weight:500">${h(A.user.invitedBy)} kodu ile geldin</small></div></div>` : ''}
          <button class="btn btn-lg" id="wGo" style="background:#fff;color:var(--teal-800);margin-top:10px">Uygulamayı keşfet</button></div>`;
        $('#wGo', w).onclick = () => { w.remove(); main(); };
      }, 550);
    };
  }

  /* ================= ANA UYGULAMA ================= */
  function main() { light(false); tabbar.style.display = ''; R = { tab: 'home', sub: null }; render(); Bus.send('app:hello', { user: pubUser() }); }
  function render(back) {
    if (!A.user) return;
    $$('#tabbar [data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === R.tab && !R.sub));
    const fn = R.sub ? SUBS[R.sub] : TABS[R.tab]; const el = view('', back ? 'back-in' : ''); fn(el);
  }
  const go = (tab) => { R = { tab, sub: null }; render(); };
  const sub = (s) => { R.sub = s; render(); };
  const backBtn = (label) => `<button class="back" data-back>${ic('chevL', 18)} ${h(label || 'Geri')}</button>`;
  views.addEventListener('click', (e) => { if (e.target.closest('[data-back]')) { R.sub = null; render(true); } });
  tabbar.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.qr !== undefined) return openQR('earn'); go(b.dataset.tab); };

  const TABS = {
    home(el) {
      const first = A.user.name.split(' ')[0]; const t = tierOf(), nt = nextTier();
            const stampC = CAMPS.find((c) => c.type === 'stamp'); const need = stampC ? Number((stampC.reward || {}).stamps) || 5 : 5;
      const hr = new Date().getHours(); const hi = hr < 12 ? 'Günaydın' : hr < 18 ? 'Merhaba' : 'İyi akşamlar';
      const recs = MENU.filter((p) => ['p1', hr < 12 ? 'p20' : 'p15'].includes(p.id));
      el.innerHTML = `
        <div class="a-h"><div><p style="margin:0 0 2px">${hi},</p><h2>${h(first)}</h2></div><button class="circle-btn" data-sub="notifs" aria-label="Bildirimler">${ic('bell', 20)}${unread() ? `<span class="nd">${unread()}</span>` : ''}</button></div>
        <div class="lcard"><div class="lc-head"><span class="tier-pill">${ic('award', 13)} ${h(t.name)} üye</span><span class="logo"></span></div>
          <div class="lc-bal"><small>Çekirdek bakiyen</small><div class="pts" id="pts">${fmt(A.points)}<span class="pts-bean">${L.bean(34, 'rgba(15,76,73,.5)')}</span></div></div>
          <div class="tierline"><div class="tl-t"><span>${nt ? h(nt.name) + ' seviyesine' : 'En üst seviyedesin'}</span><span>${nt ? fmt(nt.min - A.lifetime) + ' Çekirdek' : ic('star', 13)}</span></div><div class="tbar"><i style="width:${nt ? Math.min(100, ((A.lifetime - t.min) / (nt.min - t.min)) * 100) : 100}%"></i></div></div></div>
        <div class="qa">
          <button data-qr>${kic('mint', 'qr', 20)}QR okut</button>
          <button data-fal>${kic('latte', 'coffee', 20)}Fincan Falı${A.fal ? `<span class="nd">${A.fal}</span>` : ''}</button>
          <button data-sub="invite">${kic('lav', 'userPlus', 20)}Davet et</button>
          <button data-coupons>${kic('peach', 'ticket', 20)}Kuponlarım${activeCoupons().length ? `<span class="nd">${activeCoupons().length}</span>` : ''}</button></div>
        ${stampC ? `<div class="stamps" style="margin-top:16px"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:14px">${h(stampC.name)}</b><span class="ebadge">${A.stamps}/${need}</span></div><div class="st-row">${Array.from({ length: need }, (_, i) => `<span class="st ${i < A.stamps ? 'on' : i === need - 1 ? 'gift' : ''}">${ic(i === need - 1 && i >= A.stamps ? 'gift' : 'coffee', 16)}</span>`).join('')}</div></div>` : ''}
        <div class="sec-t"><h3>Sana özel kampanyalar</h3><button data-tab="kampanya">Tümü</button></div>
        <div class="hscroll">${CAMPS.length ? CAMPS.map((c) => campCard(c)).join('') : '<div class="empty-a" style="width:100%">Şu an aktif kampanya yok.</div>'}</div>
        <div class="joke" style="margin-top:18px"><small>${ic('sparkles', 14)} Günün Lâtifesi</small><p id="joke">${h(L.JOKES[A.joke % L.JOKES.length])}</p><button id="jk">${ic('repeat', 13)} Bir tane daha</button></div>
        <div class="sec-t"><h3>Bugün öneriyoruz</h3><button data-tab="menu">Menü</button></div>
        <div class="ptiles">${recs.map((p) => `<button class="ptile" data-p="${p.id}"><span class="pa" style="background:${p.bg}">${art(p.art, p.c, 72)}</span><b>${h(p.name)}</b><span>${tl(p.price)} · <span class="ebadge">+${earnOf(p.price)} ${L.bean(12, '#FDF6DD')}</span></span></button>`).join('')}</div>`;
      bindCommon(el);
      $('#jk', el).onclick = () => { A.joke++; saveA(); const j = $('#joke', el); j.style.opacity = 0; setTimeout(() => { j.textContent = L.JOKES[A.joke % L.JOKES.length]; j.style.transition = 'opacity .3s'; j.style.opacity = 1; }, 150); };
      if (fresh) { const f = el.querySelector(`[data-c="${fresh}"]`); if (f) { f.classList.add('flash'); f.scrollIntoView({ inline: 'start', block: 'nearest' }); } fresh = null; }
    },
    menu(el) {
      let cat = 'all', q = '';
      el.innerHTML = `<div class="a-h"><div><h2>Menü</h2><p>Her ürün Çekirdek kazandırır</p></div><button class="circle-btn" data-qr aria-label="QR">${ic('qr', 20)}</button></div>
        <div class="search">${ic('search', 18)}<input id="mq" placeholder="Latte, tatlı, kruvasan…" autocomplete="off"></div>
        <div class="cats" id="mc"><button class="chip on" data-c="all">Tümü</button>${CATS.map((c) => `<button class="chip" data-c="${c.id}">${c.name}</button>`).join('')}</div><div id="ml"></div>`;
      const list = () => {
        const ql = q.toLocaleLowerCase('tr-TR'); let html = '';
        CATS.filter((c) => cat === 'all' || c.id === cat).forEach((c) => {
          const ps = MENU.filter((p) => p.cat === c.id && (!ql || p.name.toLocaleLowerCase('tr-TR').includes(ql))); if (!ps.length) return;
          html += `<h3 class="mcat">${c.name}</h3>` + ps.map((p) => `<button class="mrow" data-p="${p.id}"><span class="pa" style="background:${p.bg}">${art(p.art, p.c, 62)}</span><span class="mi"><b>${h(p.name)}${p.tag ? `<span class="ptag">${h(p.tag)}</span>` : ''}</b><p>${h(p.desc)}</p><span class="mp"><span class="price">${tl(p.price)}</span><span class="ebadge">+${earnOf(p.price)} ${L.bean(12, '#FDF6DD')}</span></span></span></button>`).join('');
        });
        $('#ml', el).innerHTML = html || `<div class="empty-a">${ic('search', 26)}<br>“${h(q)}” bulunamadı</div>`;
      };
      list(); bindCommon(el);
      $('#mq', el).oninput = (e) => { q = e.target.value; list(); };
      $('#mc', el).onclick = (e) => { const b = e.target.closest('[data-c]'); if (!b) return; cat = b.dataset.c; $$('#mc .chip', el).forEach((x) => x.classList.toggle('on', x === b)); list(); };
    },
    kampanya(el) {
      const mode = R.cmode || 'camps';
      el.innerHTML = `<div class="a-h"><div><h2>Fırsatlar</h2><p>Kampanyalar ve sana özel kuponlar</p></div></div>
        <div class="seg2 two" id="cm" style="margin-bottom:16px"><button data-m="camps" class="${mode === 'camps' ? 'on' : ''}">Kampanyalar (${CAMPS.length})</button><button data-m="coupons" class="${mode === 'coupons' ? 'on' : ''}">Kuponlarım (${activeCoupons().length})</button></div>
        <div id="cl">${mode === 'camps' ? (CAMPS.map((c) => campCard(c, true)).join('<div style="height:12px"></div>') || '<div class="empty-a">Şu an aktif kampanya yok.</div>') : couponList()}</div>`;
      bindCommon(el);
      $('#cm', el).onclick = (e) => { const b = e.target.closest('[data-m]'); if (b) { R.cmode = b.dataset.m; render(); } };
      if (fresh) { const f = el.querySelector(`[data-c="${fresh}"]`); if (f) f.classList.add('flash'); fresh = null; }
    },
    profil(el) {
      const t = tierOf();
      el.innerHTML = `<div class="prof"><span class="av">${h(initials(A.user.name))}</span><h2>${h(A.user.name)}</h2><p>${h(t.name)} üye · ${A.invited.length >= 5 ? 'Lâtife Elçisi · ' : ''}${h(A.user.phone || A.user.email)}</p></div>
        <div class="pstats"><div><b>${fmt(A.points)}</b><small>Çekirdek</small></div><div><b>${fmt(A.visits)}</b><small>Ziyaret</small></div><div><b>${fmt(A.lifetime)}</b><small>Toplam kazanılan</small></div></div>
        <div class="list">
          <button class="li" data-sub="history">${kic('butter', 'history')}<span class="grow">Çekirdek geçmişi<small>${A.history.length} hareket</small></span>${ic('chevR', 18)}</button>
          <button class="li" data-sub="tiers">${kic('lav', 'award')}<span class="grow">Seviyem ve ayrıcalıklar<small>${h(t.name)} · ${String(t.mult).replace('.', ',')}× Çekirdek</small></span>${ic('chevR', 18)}</button>
          <button class="li" data-sub="invite">${kic('sky', 'userPlus')}<span class="grow">Arkadaşını davet et<small>Kodun: ${h(inviteCode())}</small></span>${ic('chevR', 18)}</button>
          <button class="li" data-coupons>${kic('peach', 'ticket')}<span class="grow">Kuponlarım<small>${activeCoupons().length} aktif kupon</small></span>${ic('chevR', 18)}</button></div>
        <div class="list" style="margin-top:12px">
          <button class="li" data-sub="account">${kic('mint', 'user')}<span class="grow">Hesap bilgileri</span>${ic('chevR', 18)}</button>
          <button class="li" data-sub="prefs">${kic('mint', 'bell')}<span class="grow">Bildirim tercihleri</span>${ic('chevR', 18)}</button>
          <button class="li" id="lo">${kic('peach', 'logout')}<span class="grow" style="color:var(--peach-ink)">Çıkış yap</span></button></div>
        <p style="text-align:center;color:var(--muted);font-size:11.5px;margin-top:18px">Latife v1.0 · Demo sürüm</p>`;
      bindCommon(el);
      $('#lo', el).onclick = () => { Bus.send('app:bye', {}); A = L.clone(DEF); saveA(); auth = { step: 'login', via: 'phone', contact: '', invite: '' }; renderAuth(); };
    }
  };
  const SUBS = {
    notifs(el) {
      el.innerHTML = `${backBtn()}<div class="a-h"><h2>Bildirimler</h2>${A.notifs.length ? '<button class="btn btn-soft btn-sm" id="ra">Tümünü okundu say</button>' : ''}</div>
        <div class="list">${A.notifs.map((n) => `<button class="li ${n.read ? '' : 'unread'}" data-n="${n.id}">${kic(n.campaignId ? 'butter' : 'mint', n.campaignId ? 'megaphone' : 'bell')}<span class="grow">${h(n.title)}<small>${h(n.body)}</small></span><small style="white-space:nowrap">${ago(n.ts)}</small></button>`).join('') || `<div class="empty-a">${ic('bell', 26)}<br>Henüz bildirim yok</div>`}</div>`;
      $('#ra', el) && ($('#ra', el).onclick = () => { A.notifs.forEach((n) => (n.read = true)); saveA(); render(); });
      el.onclick = (e) => { const b = e.target.closest('[data-n]'); if (!b) return; const n = A.notifs.find((x) => x.id === b.dataset.n); n.read = true; saveA(); if (n.campaignId && CAMPS.some((c) => c.id === n.campaignId)) openCamp(n.campaignId); else render(); };
    },
    invite(el) {
      const iv = SET.invite, code = inviteCode(), left = Math.max(0, 5 - A.invited.length);
      el.innerHTML = `${backBtn()}
        <div class="inv-ill"><div style="display:flex;gap:6px;transform:scale(1.7) translateY(6px)">${art('iced', '#D2A77D', 64)}${art('hot', '#B98258', 64)}</div><span class="float" style="left:170px;top:22px;color:#8F81D3">${ic('heart', 30)}</span></div>
        <h2 style="margin:18px 0 6px;font-size:24px;letter-spacing:-.02em;line-height:1.15">Arkadaşını davet et, ikiniz de kazanın</h2>
        <p style="margin:0;color:var(--ink-2);font-size:14px">${iv.enabled ? `Kodunla kayıt olan arkadaşın ${iv.firstPurchase ? 'ilk alışverişini yaptığında' : 'kayıt olduğunda'} ödüller hesabınıza düşer.` : 'Davet programı şu an kapalı. Yakında yeniden başlıyor.'}</p>
        <div class="rwd"><div><small>Sen kazanırsın</small><b>${fmt(iv.inviterPoints)} Çekirdek</b></div><div><small>Arkadaşın kazanır</small><b>${h(iv.inviteeGift)}</b></div></div>
        <div class="codebox"><b>${h(code)}</b><button class="btn btn-primary" id="cp">${ic('copy', 16)} Kopyala</button></div>
        <div class="share3"><button data-sh="WhatsApp">${kic('mint', 'send')}WhatsApp</button><button data-sh="Instagram">${kic('peach', 'heart')}Instagram</button><button data-sh="Bağlantı">${kic('sky', 'link')}Bağlantı</button></div>
        <div class="stamps" style="margin-top:16px"><div style="display:flex;justify-content:space-between"><b style="font-size:14px">${left ? 'Lâtife Elçisi rozetine ' + left + ' davet' : 'Lâtife Elçisi oldun!'}</b><span class="ebadge">${A.invited.length}/5</span></div><div class="st-row">${[0, 1, 2, 3, 4].map((i) => `<span class="st ${i < A.invited.length ? 'on' : i === 4 ? 'gift' : ''}">${ic(i === 4 && i >= A.invited.length ? 'award' : 'user', 15)}</span>`).join('')}</div><small style="display:block;color:var(--muted);margin-top:10px">5 başarılı davette +250 Çekirdek ve profil rozeti.</small></div>
        <div class="sec-t"><h3>Davet ettiklerin</h3></div>
        <div class="list">${A.invited.map((f) => `<div class="li"><span class="av" style="background:var(--lav-soft);color:var(--lav-ink)">${h(initials(f.name))}</span><span class="grow">${h(f.name)}<small>${h(f.status)}</small></span><b style="color:var(--teal-700);font-size:13px">+${f.pts}</b></div>`).join('') || '<div class="empty-a" style="padding:22px">Henüz davetin yok. Kodunu paylaş!</div>'}</div>`;
      $('#cp', el).onclick = () => { try { navigator.clipboard.writeText(code).catch(() => {}); } catch (e) {} toast('Davet kodu kopyalandı: ' + code, 'copy'); Bus.send('app:invite', { name: A.user.name, channel: 'kopyala' }); };
      el.querySelector('.share3').onclick = (e) => { const b = e.target.closest('[data-sh]'); if (b) { toast(b.dataset.sh + ' ile paylaşım açılıyor (demo)', 'share'); Bus.send('app:invite', { name: A.user.name, channel: b.dataset.sh }); } };
    },
    history(el) {
      const ICN = { earn: ['butter', 'sparkles'], redeem: ['peach', 'ticket'], fal: ['latte', 'coffee'], bonus: ['mint', 'gift'], adjust: ['lav', 'heart'], invite: ['sky', 'userPlus'] };
      el.innerHTML = `${backBtn()}<div class="a-h"><div><h2>Çekirdek geçmişi</h2><p>Bakiye: ${fmt(A.points)} Çekirdek · ${SET.expiryMonths} ay geçerli</p></div></div>
        <div class="list">${A.history.map((x) => { const [tn, inm] = ICN[x.t] || ICN.earn; return `<div class="li">${kic(tn, inm)}<span class="grow">${h(x.title)}<small>${h(x.sub)} · ${ago(x.ts)}</small></span><b style="font-size:14px;color:${x.delta >= 0 ? 'var(--teal-700)' : 'var(--peach-ink)'}">${x.delta ? (x.delta > 0 ? '+' : '') + x.delta : '—'}</b></div>`; }).join('') || '<div class="empty-a">Henüz hareket yok</div>'}</div>`;
    },
    tiers(el) {
      const t = tierOf(), nt = nextTier();
      el.innerHTML = `${backBtn()}<div class="a-h"><div><h2>Seviyem</h2><p>Son 12 ayda kazandığın Çekirdek’e göre</p></div></div>
        <div class="tiers">${SET.tiers.map((x, i) => `<div class="tierc ${x.id === t.id ? 'cur' : ''}" style="background:${['var(--latte)', 'var(--butter-soft)', 'var(--lav-soft)'][i]}">${kic(['latte', 'butter', 'lav'][i], 'award', 20)}<div style="flex:1"><b>${h(x.name)} ${x.id === t.id ? '<span class="ebadge" style="background:#fff;margin-left:4px">Şu anki</span>' : ''}</b><small>${fmt(x.min)}+ Çekirdek · ${String(x.mult).replace('.', ',')}× kazanım</small><small>${h(x.perk)}</small></div></div>`).join('')}</div>
        ${nt ? `<div class="earnbox" style="margin-top:16px">${ic('trend', 18)}<span>${h(nt.name)} seviyesine ${fmt(nt.min - A.lifetime)} Çekirdek kaldı. Yaklaşık ${Math.ceil((nt.min - A.lifetime) / 17)} latte!</span></div>` : ''}`;
    },
    account(el) {
      const u = A.user;
      el.innerHTML = `${backBtn()}<div class="a-h"><h2>Hesap bilgileri</h2></div><div class="list">${[['Ad soyad', u.name], ['Telefon', u.phone || '—'], ['E-posta', u.email || '—'], ['Doğum tarihi', trDate(u.birth)], ['Cinsiyet', u.gender], ['Üye numarası', 'LTF ' + String(4821 + u.name.length * 13)], ['Davet ile gelen', u.invitedBy || '—']].map(([a, b]) => `<div class="li"><span class="grow">${a}<small style="font-size:14px;color:var(--ink);font-weight:600">${h(b)}</small></span></div>`).join('')}</div>
        <p style="font-size:12px;color:var(--muted);margin-top:14px">Kişisel verilerin KVKK kapsamında korunur. Hesabını dilediğin zaman silebilirsin.</p>`;
    },
    prefs(el) {
      el.innerHTML = `${backBtn()}<div class="a-h"><h2>Bildirim tercihleri</h2></div><div class="list">${[['camp', 'Kampanya ve fırsatlar'], ['fal', 'Fincan Falı hatırlatmaları'], ['bday', 'Doğum günü sürprizleri'], ['sms', 'SMS ile bilgilendirme']].map(([k, l]) => `<div class="toggle-row"><span>${l}</span><label class="switch"><input type="checkbox" data-pf="${k}" ${A.prefs[k] ? 'checked' : ''}><span></span></label></div>`).join('')}</div>`;
      el.onchange = (e) => { const k = e.target.dataset.pf; if (k) { A.prefs[k] = e.target.checked; saveA(); toast('Tercih kaydedildi'); } };
    }
  };
  function campCard(c, wide) {
    const t = TYPES[c.type] || TYPES.percent; const isNew = Date.now() - (c._ts || 0) < 600000;
    return `<button class="ccard ${wide ? 'wide' : ''}" data-c="${h(c.id)}"><div class="cc-top" style="background:${grad(t.tone)}"><small>${h(t.name)}</small><h4>${h(c.name)}</h4>${isNew ? '<span class="newb">YENİ</span>' : ''}<span class="big">${h(rewardBig(c.reward))}</span></div><div class="cc-b">${h(c.desc || rewardText(c.reward))}<div class="meta">${ic('calendar', 12)} Son gün ${trDate(c.end)}</div></div></button>`;
  }
  function couponList() {
    const ks = A.coupons.slice().sort((a, b) => (a.used ? 1 : 0) - (b.used ? 1 : 0));
    const tone = (k) => k.kind === 'percent' ? 'peach' : k.kind === 'amount' ? 'lav' : 'mint';
    const big = (k) => k.kind === 'percent' ? '%' + k.value : k.kind === 'amount' ? k.value + '₺' : ic('gift', 26);
    return ks.map((k) => `<div class="ticket2 ${k.used ? 'used' : ''} ${k.fresh ? 'fresh' : ''}"><div class="tl" style="background:${grad(tone(k))}"><div>${big(k)}<small>${k.kind === 'free' ? 'HEDİYE' : 'İNDİRİM'}</small></div></div><div class="tr"><b>${h(k.name)}</b><code>${h(k.code)}</code><div style="display:flex;justify-content:space-between;align-items:center"><small style="color:var(--muted);font-size:11.5px">${k.used ? 'Kullanıldı' : 'Son gün ' + trDate(k.exp)}</small>${k.used ? '' : `<button class="btn btn-primary btn-sm" data-usek="${k.id}">QR’da kullan</button>`}</div></div></div>`).join('') || `<div class="empty-a">${ic('ticket', 26)}<br>Henüz kuponun yok</div>`;
  }
  function bindCommon(el) {
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.sub) return sub(b.dataset.sub);
      if (b.dataset.tab) return go(b.dataset.tab);
      if (b.dataset.qr !== undefined) return openQR('earn');
      if (b.dataset.fal !== undefined) return A.fal ? openFal() : toast('Fal hakkın yok. Bir sonraki alışverişte fincanın hazır!', 'coffee');
      if (b.dataset.coupons !== undefined) { R = { tab: 'kampanya', sub: null, cmode: 'coupons' }; return render(); }
      if (b.dataset.c) return openCamp(b.dataset.c);
      if (b.dataset.p) return openProduct(b.dataset.p);
      if (b.dataset.usek) return openQR('coupon', b.dataset.usek);
    });
  }

  /* ---------- Alt sayfalar (sheet) ---------- */
  function sheet(html) {
    const ov = document.createElement('div'); ov.className = 'sheet-ov'; ov.innerHTML = `<div class="sheet"><div class="grab"></div>${html}</div>`; screen.appendChild(ov);
    const close = () => ov.remove(); ov.addEventListener('click', (e) => { if (e.target === ov || e.target.closest('[data-close]')) close(); }); return { el: ov.firstElementChild, close };
  }
  function openProduct(id) {
    const p = MENU.find((m) => m.id === id); let size = 1; const add = [0, 15, 30];
    const s = sheet(`<div class="sh-art" style="background:${p.bg}">${art(p.art, p.c, 150)}</div><h3>${h(p.name)}</h3><p class="sp">${h(p.desc)}</p>
      ${['sicak', 'soguk', 'demleme'].includes(p.cat) ? `<div class="seg2" id="sz"><button data-s="0">Küçük</button><button data-s="1" class="on">Orta</button><button data-s="2">Büyük</button></div>` : ''}
      <div class="earnbox" id="eb"></div>
      <div style="display:flex;align-items:center;gap:12px"><b style="font-size:24px;flex:1" id="pp"></b><button class="btn btn-primary btn-lg" style="width:auto;padding:0 22px" data-qrp>${ic('qr', 18)} Kasada okut</button></div>`);
    const upd = () => { const price = p.price + (['sicak', 'soguk', 'demleme'].includes(p.cat) ? add[size] : 0); $('#pp', s.el).textContent = tl(price); $('#eb', s.el).innerHTML = `${ic('sparkles', 18)}<span>Bu ürün <b>+${earnOf(price)} Çekirdek</b> kazandırır · ya da <b>${Math.round(price / SET.pointValue)} Çekirdek</b> ile ücretsiz</span>`; };
    upd();
    s.el.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.s) { size = +b.dataset.s; $$('#sz button', s.el).forEach((x) => x.classList.toggle('on', x === b)); upd(); } if (b.dataset.qrp !== undefined) { s.close(); openQR('earn'); } };
  }
  function openCamp(id) {
    const c = CAMPS.find((x) => x.id === id); if (!c) return; const t = TYPES[c.type] || TYPES.percent;
    const RFL = { cat: 'Kategori', product: 'Ürün', basket: 'Sepet', hour: 'Saat', day: 'Gün', visits: 'Ziyaret', lastVisit: 'Son ziyaret', tier: 'Seviye', birthday: 'Doğum günü', weather: 'Hava', channel: 'Kanal' };
    const s = sheet(`<div class="ccard wide" style="box-shadow:none;margin-bottom:14px"><div class="cc-top" style="background:${grad(t.tone)};height:150px;border-radius:22px"><small>${h(t.name)}</small><h4 style="font-size:20px;max-width:200px">${h(c.name)}</h4><span class="big" style="font-size:44px">${h(rewardBig(c.reward))}</span></div></div>
      <p class="sp" style="margin-top:0">${h(c.desc || rewardText(c.reward))}</p>
      <div class="list" style="margin-bottom:16px">${(c.rules || []).map((r) => `<div class="li" style="font-weight:500">${kic('mint', 'check', 16)}<span class="grow">${h(RFL[r.f] || 'Koşul')}: <b>${h(r.v)}</b></span></div>`).join('')}<div class="li" style="font-weight:500">${kic('butter', 'calendar', 16)}<span class="grow">${trDate(c.start)} – ${trDate(c.end)}</span></div></div>
      <button class="btn btn-primary btn-lg" data-qrc>${ic('qr', 18)} QR ile kasada kullan</button>`);
    s.el.onclick = (e) => { if (e.target.closest('[data-qrc]')) { s.close(); openQR('earn'); } };
  }

  /* ---------- QR ---------- */
  function qrSvg(seed) {
    const n = 25, r = L.seeded(seed); let s = '';
    const fd = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7" rx="1.8" fill="#1E2B2A"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" rx="1.2" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx=".9" fill="#1E2B2A"/>`;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const inF = (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9); const inC = x >= 9 && x <= 15 && y >= 9 && y <= 15; if (inF || inC) continue; if (r() > 0.5) s += `<rect x="${x + 0.07}" y="${y + 0.07}" width=".86" height=".86" rx=".25" fill="#1E2B2A"/>`; }
    return `<svg class="qr-code" viewBox="-1 -1 27 27" aria-label="Üyelik QR kodu">${s}${fd(0, 0)}${fd(n - 7, 0)}${fd(0, n - 7)}</svg>`;
  }
  let QR = null;
  function openQR(mode, couponId) {
    if (QR) QR.close();
    const st = { mode, coupon: couponId || (activeCoupons()[0] || {}).id, seed: Math.floor(Math.random() * 1e6) + 1, left: 60, scanning: false };
    const ov = document.createElement('div'); ov.className = 'qr-ov'; screen.appendChild(ov); light(true);
    const memNo = 'LTF ' + String(4821 + A.user.name.length * 13) + ' ' + String(st.seed).slice(0, 4);
    const send = () => { const k = st.mode === 'coupon' ? A.coupons.find((x) => x.id === st.coupon && !x.used) : null; Bus.send('app:qr', { user: pubUser(), mode: st.mode, coupon: k ? { code: k.code, name: k.name, kind: k.kind, value: k.value } : null }); };
    const draw = () => {
      const ks = activeCoupons(); const C = 2 * Math.PI * 8;
      ov.innerHTML = `<div class="qr-top"><div><b style="font-size:20px">Kasada okut</b><br><small style="opacity:.85">${h(A.user.name)} · ${fmt(A.points)} Çekirdek</small></div><button class="circle-btn" data-x aria-label="Kapat">${ic('x', 20)}</button></div>
        <div class="seg2 two"><button data-m="earn" class="${st.mode === 'earn' ? 'on' : ''}">${ic('sparkles', 15)} Puan kazan</button><button data-m="coupon" class="${st.mode === 'coupon' ? 'on' : ''}">${ic('ticket', 15)} Kupon kullan</button></div>
        <div class="qr-card"><div style="position:relative;width:220px;margin:0 auto">${qrSvg(st.seed)}<span style="position:absolute;left:50%;top:50%;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:15px;background:var(--teal);display:grid;place-items:center;border:4px solid #fff"><span class="logo" style="width:40px;color:#fff"></span></span></div>
          <div class="qr-meta"><span>Üye no<br><b>${memNo}</b></span><span class="cd"><svg width="20" height="20"><circle cx="10" cy="10" r="8" stroke="var(--line)" stroke-width="3" fill="none"/><circle cx="10" cy="10" r="8" stroke="var(--teal-700)" stroke-width="3" fill="none" stroke-dasharray="${(C * st.left) / 60} ${C}" stroke-linecap="round"/></svg>${st.left} sn</span></div>
          ${st.scanning ? `<div class="qr-state"><div class="spin"></div><span>Okutuldu! İndirimlerin kasada uygulanıyor…</span></div>` : ''}</div>
        ${st.mode === 'coupon' ? `<div class="qr-cp">${ks.map((k) => `<label class="${st.coupon === k.id ? 'on' : ''}"><input type="radio" name="kp" value="${k.id}" ${st.coupon === k.id ? 'checked' : ''}>${ic('ticket', 16)} <span style="flex:1">${h(k.name)}</span></label>`).join('') || '<div style="text-align:center;opacity:.85;font-size:13px">Aktif kuponun yok.</div>'}</div>` : `<div class="earnbox" style="background:rgba(255,255,255,.16);color:#fff;margin-top:16px">${ic('coffee', 18)}<span>Her ${SET.earnRate} ₺ = ${String(tierOf().mult).replace('.', ',')} Çekirdek · alışveriş sonrası Fincan Falı hakkı</span></div>${CAMPS.length ? `<div style="font-size:12px;font-weight:700;opacity:.85;margin:4px 0 8px">Okutunca otomatik uygulanır</div><div style="display:flex;gap:6px;flex-wrap:wrap">${CAMPS.slice(0, 4).map((c) => `<span style="font-size:12px;font-weight:600;background:rgba(255,255,255,.18);padding:6px 10px;border-radius:99px">${h(c.name)}</span>`).join('')}</div>` : ''}`}
        <div class="qr-tip">${ic('shield', 15)} Kod güvenliğin için her 60 saniyede yenilenir</div>`;
    };
    const timer = setInterval(() => { if (st.scanning) return; st.left--; if (st.left <= 0) { st.left = 60; st.seed = Math.floor(Math.random() * 1e6) + 1; send(); } const t = ov.querySelector('.cd'); if (t) draw(); }, 1000);
    ov.onclick = (e) => { const b = e.target.closest('button'); if (b && b.dataset.x !== undefined) return close(); if (b && b.dataset.m) { st.mode = b.dataset.m; if (!st.coupon) st.coupon = (activeCoupons()[0] || {}).id; draw(); send(); } };
    ov.onchange = (e) => { if (e.target.name === 'kp') { st.coupon = e.target.value; draw(); send(); } };
    const close = (silent) => { clearInterval(timer); ov.remove(); QR = null; light(false); if (!silent) Bus.send('app:qr-close', {}); };
    QR = { close, scanning: () => { st.scanning = true; draw(); } };
    draw(); send();
  }

  /* ---------- Satın alma sonrası ---------- */
  function applyCheckout(p) {
    if (!A.user) return;
    const earn = Number(p.earn) || 0, redeem = Number(p.redeem) || 0;
    A.points = Math.max(0, A.points + earn - redeem); A.lifetime += earn; A.visits++; if (earn > 0) A.fal++;
    const codes = (p.coupons || []).concat(p.coupon ? [p.coupon] : []);
    codes.forEach((code) => { const k = A.coupons.find((x) => x.code === code && !x.used); if (k) k.used = true; });
    const stampC = CAMPS.find((c) => c.type === 'stamp'); let stampGift = false;
    if (stampC && earn > 0) { const need = Number((stampC.reward || {}).stamps) || 5; A.stamps++; if (A.stamps >= need) { A.stamps = 0; stampGift = true; A.coupons.unshift({ id: uid('k'), code: 'DAMGA', name: 'Damga kartı: ücretsiz içecek', kind: 'free', value: 'Herhangi bir içecek', exp: addDays(30), fresh: true }); } }
    if (earn > 0) A.history.unshift({ t: 'earn', title: (p.items || []).slice(0, 2).join(', ') || 'Alışveriş', sub: tl(p.total) + (p.discounts && p.discounts.length ? ' · ' + p.discounts.join(', ') : ''), delta: earn, ts: Date.now() });
    codes.forEach((code) => A.history.unshift({ t: 'redeem', title: 'Kupon kasada kullanıldı', sub: code, delta: 0, ts: Date.now() }));
    if (redeem) A.history.unshift({ t: 'redeem', title: 'Ücretsiz içecek ödülü', sub: 'Kasada kullanıldı', delta: -redeem, ts: Date.now() });
    saveA(); if (QR) QR.close(true);
    success(Object.assign({}, p, { earn, redeem }), stampGift); Bus.send('app:hello', { user: pubUser() });
  }
  function success(p, stampGift) {
    light(false);
    const earned = p.earn > 0;
    const ov = document.createElement('div'); ov.className = 'succ';
    ov.innerHTML = `<div class="succ-card">${earned ? Array.from({ length: 14 }, (_, i) => `<span class="bean" style="left:${5 + i * 6.6}%;animation-delay:${(i % 5) * 0.12}s"></span>`).join('') : ''}
      <div style="width:60px;height:60px;border-radius:50%;margin:0 auto;background:var(--mint);color:var(--teal-700);display:grid;place-items:center">${ic('check', 30)}</div>
      ${earned ? `<div class="earn">+${fmt(p.earn)} ${L.bean(34, '#fff')}</div><b>Çekirdek kazandın</b>` : `<h3 style="margin:14px 0 2px;font-size:21px">İşlemin tamamlandı</h3><b style="font-weight:500;color:var(--muted)">Afiyet olsun!</b>`}
      ${(p.discounts || []).length || p.total ? `<ul>${(p.discounts || []).map((d) => `<li style="color:var(--butter-ink)">${ic('sparkles', 14)} ${h(d)}</li>`).join('')}${p.total ? `<li style="justify-content:space-between;${(p.discounts || []).length ? 'border-top:1px dashed var(--line);padding-top:6px;margin-top:2px' : ''}"><span>Fiş tutarı</span><b>${tl(p.total)}</b></li>` : ''}${p.redeem ? `<li style="justify-content:space-between"><span>Harcanan Çekirdek</span><b>−${fmt(p.redeem)}</b></li>` : ''}</ul>` : ''}
      ${stampGift ? `<div class="earnbox" style="margin-top:0">${ic('gift', 18)}<span>Damga kartın doldu! Ücretsiz içeceğin kuponlarında.</span></div>` : ''}
      ${earned && SET.fal.enabled ? `<button class="btn btn-primary btn-lg" data-fal>${ic('coffee', 18)} Fincanını kapat, falına bak</button><button class="btn btn-ghost" data-x style="width:100%;margin-top:6px">Sonra</button>` : `<button class="btn btn-primary btn-lg" data-x>Harika</button>`}</div>`;
    screen.appendChild(ov);
    ov.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; ov.remove(); if (b.dataset.fal !== undefined) openFal(); else render(); };
    render(); setTimeout(() => { const pt = $('#pts'); if (pt) pt.classList.add('bump'); }, 50);
  }
  /* Fal sembolleri (telvede görülen şekiller) */
  const SYM = {
    kus: '<path d="M2 14c3 0 5-2 7-5 1.5 2 3 3 5 3 2.5 0 4.5-1.5 8-4-2 5-5 9-10 9-4 0-7-1-10-3z"/><path d="M9 9c-1-2-1-4 0-6 1.5 1.5 2.5 3.5 2.5 6"/>',
    yol: '<path d="M5 22c1-5 4-7 7-9s6-5 7-11"/><path d="M10 22c1-3 2.5-5 5-6.5S19.5 12 21 8" opacity=".45"/>',
    kalp: L.ICONS.heart, yildiz: L.ICONS.star, ay: L.ICONS.moon, agac: L.ICONS.leaf,
    anahtar: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.8-9.8M17 6l3 3M14.5 8.5l2.5 2.5"/>',
    balik: '<path d="M2 12c3-4 7-6 12-4.5 2 .7 4 2.2 5 4.5-1 2.3-3 3.8-5 4.5C9 18 5 16 2 12z"/><path d="m19 12 3-3v6z"/><circle cx="14.5" cy="11" r=".7" fill="currentColor"/>'
  };
  const symIc = (n) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SYM[n] || ''}</svg>`;
  function openFal() {
    if (!A.fal) return; light(true);
    const ov = document.createElement('div'); ov.className = 'fal';
    ov.innerHTML = `<div class="stars"></div><small style="position:relative;font-weight:700;opacity:.8;letter-spacing:.02em">FİNCAN FALI</small><h2>Niyet et, fincanını kapat</h2><p>Telvede ne çıkacak, birlikte görelim.</p>
      <svg class="fincan" id="fc" viewBox="0 0 200 200"><ellipse cx="100" cy="150" rx="80" ry="16" fill="#FBEFE2" opacity=".95"/><ellipse cx="100" cy="146" rx="56" ry="9" fill="#E9D6C2"/><g class="cup" id="cup"><path d="M50 70h100l-8 52a30 30 0 0 1-30 25h-24a30 30 0 0 1-30-25z" fill="#FBEFE2"/><path d="M150 82h8a14 14 0 0 1 0 28h-11" stroke="#FBEFE2" stroke-width="9" fill="none"/><ellipse class="rim" cx="100" cy="70" rx="50" ry="9" fill="#3A2619"/><path d="M62 98c12 5 64 5 76 0" stroke="#56C7C1" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="100" cy="111" r="4" fill="#56C7C1"/></g></svg>
      <div id="fr" style="width:100%;position:relative"></div><button class="btn btn-lg" id="fg">Fincanı kapat</button><button class="btn btn-ghost" id="fx" style="color:#FBEFE2;opacity:.75;margin-top:4px;position:relative">Kapat</button>`;
    screen.appendChild(ov);
    const close = () => { ov.remove(); light(false); render(); };
    $('#fx', ov).onclick = close;
    $('#fg', ov).onclick = function () {
      this.disabled = true; this.textContent = 'Telve okunuyor…'; const fc = $('#fc', ov), cup = $('#cup', ov); cup.classList.add('turn');
      setTimeout(() => cup.classList.add('shake'), 1500);
      setTimeout(() => {
        const rw = SET.fal.rewards, tot = rw.reduce((a, r) => a + Number(r.w), 0); let x = Math.random() * tot, pick = rw[0]; for (const r of rw) { x -= Number(r.w); if (x <= 0) { pick = r; break; } }
        const fortune = L.FORTUNES[Math.floor(Math.random() * L.FORTUNES.length)];
        A.fal = Math.max(0, A.fal - 1);
        const m = String(pick.label).match(/^\+(\d+)/);
        if (m) { A.points += +m[1]; A.lifetime += +m[1]; A.history.unshift({ t: 'fal', title: 'Fincan Falı ödülü', sub: pick.label, delta: +m[1], ts: Date.now() }); }
        else {
          const map = { 'Tatlıda %20 indirim': ['FAL20', 'Fincan Falı: tatlıda %20', 'percent', 20], 'Ücretsiz boy yükseltme': ['FALBOY', 'Ücretsiz boy yükseltme', 'amount', 15], 'Ücretsiz Türk Kahvesi': ['FALTK', 'Ücretsiz Türk Kahvesi', 'free', 'Türk Kahvesi'] };
          const d = map[pick.label] || ['FAL' + Math.floor(Math.random() * 90 + 10), pick.label, 'amount', 25];
          A.coupons.unshift({ id: uid('k'), code: d[0], name: d[1], kind: d[2], value: d[3], exp: addDays(7), fresh: true });
          A.history.unshift({ t: 'fal', title: 'Fincan Falı ödülü', sub: pick.label, delta: 0, ts: Date.now() });
        }
        saveA(); Bus.send('app:fal', { name: A.user.name, reward: pick.label, title: fortune.title }); Bus.send('app:hello', { user: pubUser() });
        $('#fr', ov).innerHTML = `<div class="fal-res">
          <small class="fr-k">TELVEDE GÖRDÜKLERİMİZ</small>
          <div class="syms">${fortune.sym.map(([k, n, mean]) => `<div class="sym"><span>${symIc(k)}</span><b>${h(n)}</b><small>${h(mean)}</small></div>`).join('')}</div>
          <p class="ftext">${h(fortune.text)}</p>
          <div class="flines"><div>${ic('heart', 15)}<b>Gönül</b><span>${h(fortune.love)}</span></div><div>${ic('trend', 15)}<b>İş</b><span>${h(fortune.work)}</span></div><div>${ic('star', 15)}<b>Şans</b><span>${h(fortune.luck)}</span></div></div>
          <small class="fr-k" style="margin-top:16px">SÜRPRİZ ÖDÜLÜN</small>
          <div class="rw"><span class="k-ic">${ic(m ? 'sparkles' : 'gift', 20)}</span><div style="flex:1">${h(pick.label)}<br><small style="font-weight:500;color:var(--muted)">${m ? 'Bakiyene eklendi' : '7 gün içinde Kuponlarım’da'}</small></div></div></div>`;
        fc.style.width = '96px'; fc.style.height = '96px'; fc.style.margin = '4px 0 8px'; $('h2', ov).textContent = fortune.title; $('h2 + p', ov).textContent = 'Fincanın konuştu, işte falın:';
        const b = $('#fg', ov); b.disabled = false; b.textContent = 'Harika!'; b.onclick = close;
        const fx = $('#fx', ov); fx.textContent = 'Falımı paylaş'; fx.onclick = () => toast('Falın paylaşım kartı olarak hazırlandı (demo)', 'share');
        ov.scrollTop = 0;
      }, 2600);
    };
  }

  /* ---------- Bildirim afişi ---------- */
  function push(n) {
    $$('.push', screen).forEach((p) => p.remove());
    const p = document.createElement('button'); p.className = 'push';
    p.innerHTML = `<span class="app-ic"><span class="logo"></span></span><span style="flex:1"><b>${h(n.title)}<small>şimdi</small></b><p>${h(n.body)}</p></span>`;
    screen.appendChild(p);
    const hide = () => { p.classList.add('out'); setTimeout(() => p.remove(), 400); };
    p.onclick = () => { hide(); if (!A.user) return; const x = A.notifs.find((y) => y.id === n.id); if (x) x.read = true; saveA(); if (n.campaignId && CAMPS.some((c) => c.id === n.campaignId)) { R = { tab: 'home', sub: null }; render(); openCamp(n.campaignId); } else { R = { tab: R.tab, sub: 'notifs' }; render(); } };
    setTimeout(hide, 5200);
  }

  /* ================= CANLI BAĞLANTI ================= */
  function setPanel(on) { panelOnline = on; const l = $('#linkst'); if (l) { l.classList.toggle('on', on); l.innerHTML = `<i></i>${on ? 'Panel bağlı — canlı' : 'Panel bağlı değil'}`; } }
  const rerender = () => { if (A.user && !$('.qr-ov') && !$('.fal') && !$('.welcome')) render(); };
  Bus.on('panel:hello', () => { setPanel(true); Bus.send('app:hello', { user: pubUser() }); });
  Bus.on('state', (p) => { setPanel(true); if (p.settings) SET = p.settings; if (p.campaigns) CAMPS = p.campaigns.filter((c) => c.status === 'active'); rerender(); });
  Bus.on('settings', (s) => { setPanel(true); SET = s; rerender(); });
  Bus.on('campaign:upsert', (c) => {
    setPanel(true); CAMPS = CAMPS.filter((x) => x.id !== c.id);
    if (c.status === 'active') { c._ts = Date.now(); CAMPS.unshift(c); fresh = c.id; if (!c.notify && A.user) toast('Yeni kampanya: ' + c.name, 'megaphone'); }
    rerender();
  });
  Bus.on('campaign:delete', (p) => { CAMPS = CAMPS.filter((x) => x.id !== p.id); rerender(); });
  Bus.on('notify', (n) => {
    setPanel(true); const it = { id: n.id || uid('n'), title: n.title, body: n.body, ts: Date.now(), read: false, campaignId: n.campaignId };
    if (A.user && !n.test) { A.notifs.unshift(it); saveA(); }
    push(it); if (A.user && R.tab === 'home' && !R.sub) setTimeout(rerender, 300);
  });
  Bus.on('pos:scanned', () => { if (QR) QR.scanning(); });
  Bus.on('checkout', (p) => { setPanel(true); applyCheckout(p); });
  Bus.on('points:adjust', (p) => { if (!A.user) return; A.points = Math.max(0, A.points + p.delta); if (p.delta > 0) A.lifetime += p.delta; A.history.unshift({ t: 'adjust', title: 'Latife’den düzeltme', sub: p.reason, delta: p.delta, ts: Date.now() }); saveA(); push({ id: uid('n'), title: p.delta > 0 ? `Latife’den ${p.delta} Çekirdek hediye` : 'Çekirdek bakiyen güncellendi', body: p.reason + ' · Yeni bakiye: ' + fmt(A.points) + ' Çekirdek' }); rerender(); Bus.send('app:hello', { user: pubUser() }); });
  Bus.on('coupon:assign', (k) => { if (!A.user) return; A.coupons.unshift({ id: uid('k'), code: k.code, name: k.name, kind: k.kind, value: k.value, exp: addDays(k.days || 14), fresh: true }); saveA(); push({ id: uid('n'), title: 'Sana özel bir kupon tanımlandı', body: k.name + ' · Kuponlarım’da seni bekliyor.' }); rerender(); });
  Bus.on('demo:reset', () => { Store.clearAll(); location.reload(); });
  window.addEventListener('pagehide', () => Bus.send('app:bye', {}));

  /* ================= SUNUM KONTROLLERİ ================= */
  const demoUser = () => { A = L.clone(DEF); A.user = { name: 'Ayşe Yılmaz', phone: '+90 532 418 27 61', email: 'ayse.yilmaz@mail.com', birth: '1997-04-18', gender: 'Kadın', invitedBy: null }; A.points = 162; A.lifetime = 840; A.visits = 23; A.stamps = 3; A.fal = 1;
    A.coupons = [{ id: uid('k'), code: 'FAL20', name: 'Fincan Falı: tatlıda %20', kind: 'percent', value: 20, exp: addDays(5) }, { id: uid('k'), code: 'HOSGELDIN', name: 'Hoş geldin kahvesi', kind: 'free', value: 'Filtre Kahve', exp: addDays(12), used: true }];
    A.history = [{ t: 'earn', title: 'Latte, San Sebastian', sub: '415 ₺', delta: 41, ts: Date.now() - 86400000 }, { t: 'fal', title: 'Fincan Falı ödülü', sub: 'Tatlıda %20 indirim', delta: 0, ts: Date.now() - 86000000 }, { t: 'earn', title: 'Lâtife Special', sub: '210 ₺', delta: 21, ts: Date.now() - 4 * 86400000 }];
    A.invited = [{ name: 'Mert Kılıç', status: 'İlk alışverişini yaptı', pts: 100 }, { name: 'Ece Aksoy', status: 'İlk alışverişini yaptı', pts: 100 }];
    A.notifs = [{ id: uid('n'), title: 'Sabahın ilk yudumu bizden', body: '08:00–10:00 arası sıcak kahvelerde %20 indirim.', ts: Date.now() - 7200000, read: false }];
    saveA(); Bus.send('app:user', { user: pubUser(), isNew: false }); };
  const ctr = $('#ctrls');
  if (ctr) ctr.onclick = (e) => {
    const b = e.target.closest('[data-ctl]'); if (!b) return; const k = b.dataset.ctl;
    $$('.sheet-ov,.qr-ov,.succ,.fal,.welcome,.push,.splash', screen).forEach((x) => x.remove()); QR = null; if (k !== 'restart') startTok++;
    if (k === 'restart') { Bus.send('app:bye', {}); A = L.clone(DEF); saveA(); auth = { step: 'splash', via: 'phone', contact: '', invite: '' }; start(); }
    if (k === 'quick') { demoUser(); main(); }
    if (!A.user && k !== 'restart' && k !== 'quick') { demoUser(); main(); }
    if (k === 'qr') openQR('earn');
    if (k === 'scan') { const tot = 349; const k1 = activeCoupons()[0]; applyCheckout({ earn: Math.floor((tot / SET.earnRate) * tierOf().mult), total: tot, items: ['Kasa fişi'], discounts: (k1 ? ['Kupon: ' + k1.name] : []).concat(['Kahve + Tatlı Keyfi']), coupons: k1 ? [k1.code] : [] }); }
    if (k === 'notif') { const n = { id: uid('n'), title: 'Yağmur başladı, kahve sıcak', body: 'Bugün tüm sıcak içeceklerde 2× Çekirdek. Şemsiyeni kapat, içeri gel.' }; A.notifs.unshift(Object.assign({ ts: Date.now(), read: false }, n)); saveA(); push(n); rerender(); }
    if (k === 'friend') { const names = ['Deniz Aydın', 'Kerem Polat', 'Nazlı Tekin', 'Onur Güneş', 'Melis Doğan']; const nm = names[A.invited.length % names.length]; const pts = SET.invite.inviterPoints; A.invited.unshift({ name: nm, status: 'İlk alışverişini yaptı', pts }); A.points += pts; A.lifetime += pts; A.history.unshift({ t: 'invite', title: 'Davet ödülü', sub: nm + ' aramıza katıldı', delta: pts, ts: Date.now() }); if (A.invited.length === 5) { A.points += 250; A.history.unshift({ t: 'invite', title: 'Lâtife Elçisi rozeti', sub: '5 başarılı davet', delta: 250, ts: Date.now() }); } saveA(); push({ id: uid('n'), title: `${nm.split(' ')[0]} davetinle katıldı!`, body: `Hesabına ${pts} Çekirdek eklendi.${A.invited.length === 5 ? ' Lâtife Elçisi rozetini kazandın!' : ''}` }); R = { tab: 'profil', sub: 'invite' }; render(); Bus.send('app:hello', { user: pubUser() }); }
  };

  setPanel(false);
  Bus.send('app:hello', { user: pubUser() });
  Bus.send('app:need', {});
  start();
})();
