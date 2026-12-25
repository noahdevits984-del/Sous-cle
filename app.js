{
  const $ = (s, e = document) => e.querySelector(s), app = $('#app'), dlg = $('#dlg');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = { get(k) { try { return JSON.parse(localStorage.getItem('sc-' + k)); } catch (e) { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem('sc-' + k) : localStorage.setItem('sc-' + k, JSON.stringify(v)); } catch (e) { } } };
  const COL = ['#ffd166', '#7fd1ff', '#ff9ecb', '#9be88f', '#ffab73', '#cfb8ff'];
  const PACE = { cool: ['Tranquille', 1.5], normal: ['Normal', 1], chrono: ['Chrono', .7] };
  const game = id => GAMES.find(g => g.id === id);
  const mmss = s => { s = Math.max(0, Math.ceil(s)); return (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'); };
  const dur = (g, p) => Math.round(g.min * PACE[p][1]);
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const apercu = !!window.claude || /claude/.test(location.hostname); // aperçu : pas de liaison entre écrans
  let wake; const awake = async () => { try { wake = await navigator.wakeLock.request('screen'); } catch (e) { } };
  document.addEventListener('visibilitychange', () => { if (wake && !document.hidden) awake(); });

  // ---------- son ----------
  const Son = {
    on: true, voix: false,
    start() { try { this.a = this.a || new (window.AudioContext || window.webkitAudioContext)(); this.a.resume(); } catch (e) { } },
    note(f, t = 0, d = .2, v = .12, type = 'sine') {
      if (!this.a || !this.on) return; const n = this.a.currentTime + t, o = this.a.createOscillator(), g = this.a.createGain();
      o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .02); g.gain.exponentialRampToValueAtTime(.0001, n + d); o.connect(g).connect(this.a.destination); o.start(n); o.stop(n + d + .05);
    },
    fx(k) { ({ look: () => this.note(520, 0, .1, .05), doc: () => { this.note(660, 0, .15); this.note(990, .1, .3); }, bad: () => { this.note(150, 0, .35, .15, 'sawtooth'); this.note(110, .15, .4, .15, 'sawtooth'); }, good: () => [523, 659, 784, 1047].forEach((f, i) => this.note(f, i * .12, .5)), cad: () => { this.note(240, 0, .06, .12, 'square'); this.note(200, .09, .06, .1, 'square'); }, open: () => { this.note(320, 0, .05, .15, 'square'); this.note(660, .08, .2); this.note(990, .2, .35); }, tick: () => this.note(900, 0, .05, .06, 'square'), end: () => [392, 330, 262].forEach((f, i) => this.note(f, i * .25, .6)) }[k] || (() => { }))(); },
    fond(ok) {
      if (!this.a) return; if (this.d) { this.d.gain.linearRampToValueAtTime(0, this.a.currentTime + 1); const d = this.d; setTimeout(() => d.os.forEach(o => o.stop()), 1200); this.d = null; }
      if (!ok || !this.on) return; const g = this.a.createGain(); g.gain.value = 0; g.gain.linearRampToValueAtTime(.05, this.a.currentTime + 4);
      const f = this.a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 260; g.os = [55, 82.4, 110.6, 164.2].map(h => { const o = this.a.createOscillator(); o.type = 'triangle'; o.frequency.value = h; o.connect(f); o.start(); return o; }); f.connect(g).connect(this.a.destination); this.d = { gain: g.gain, os: g.os };
    },
    dit(t) { if (!this.voix || !window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'fr-FR'; speechSynthesis.speak(u); }
  };

  // ---------- scène (décor + obscurité + lampes) ----------
  class Stage {
    constructor(el) {
      this.el = el; this.l = {}; this.m = []; el.classList.add('stage');
      el.innerHTML = '<div class="zoom"><span></span><canvas width="480" height="270"></canvas></div><div class="ui"></div>';
      this.z = $('.zoom', el); this.cv = $('canvas', el); this.x = this.cv.getContext('2d'); this.ui = $('.ui', el);
      const loop = () => { if (!el.isConnected && this.seen) return; this.seen = this.seen || el.isConnected; this.draw(); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
    }
    room(r) { if (this.r === r) return; this.r = r; const s = $('.zoom>svg', this.el) || $('.zoom>span', this.el); s.outerHTML = SCENES.svg(r);
      this.m.forEach(m => m.e.remove()); this.sig = 0;
      this.m = (r.uv || []).map(([t, x, y, s]) => { const e = document.createElement('div'); e.className = 'enc'; e.textContent = t; e.style.cssText = `left:${x / 16}%;top:${y / 9}%;font-size:${s / 16}cqw`; this.z.append(e); return { e, x, y, w: t.length * s * .26 }; });
    }
    light(id, x, y, o = {}) {
      let l = this.l[id];
      if (!l) { l = this.l[id] = { x, y }; if (!o.nu) { l.e = document.createElement('div'); l.e.className = 'lum'; l.e.innerHTML = '<b></b>'; this.z.append(l.e); } }
      l.tx = x; l.ty = y; if (l.uv !== !!o.uv) { l.uv = !!o.uv; this.sig = 0; } if (l.e) { l.e.style.setProperty('--p', o.col); $('b', l.e).textContent = o.nom || ''; l.e.classList.toggle('near', !!o.near); }
    }
    keep(ids) { for (const k in this.l) if (!ids.includes(k)) { this.l[k].e && this.l[k].e.remove(); delete this.l[k]; this.sig = 0; } }
    ouvert(l) { this.el.querySelectorAll('.cad').forEach(c => c.classList.toggle('ouvert', l.includes(+c.dataset.i))); }
    draw() {
      let sig = ''; for (const k in this.l) { const l = this.l[k]; l.x += (l.tx - l.x) * .35; l.y += (l.ty - l.y) * .35; sig += (l.x | 0) + ',' + (l.y | 0) + ';'; }
      if (sig === this.sig) return; this.sig = sig;
      const uv = Object.values(this.l).filter(l => l.uv);
      for (const m of this.m) { let o = 0; for (const l of uv) { const d = Math.hypot(Math.max(0, Math.abs(l.x - m.x) - m.w), l.y - m.y); o = Math.max(o, Math.min(1, (250 - d) / 80)); } m.e.style.opacity = o; }
      const c = this.x; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, 480, 270); c.fillStyle = 'rgba(8,3,10,.9)'; c.fillRect(0, 0, 480, 270); c.globalCompositeOperation = 'destination-out';
      const W = this.el.clientWidth;
      for (const k in this.l) {
        const l = this.l[k], x = l.x * .3, y = l.y * .3, g = c.createRadialGradient(x, y, 14, x, y, 74); g.addColorStop(0, '#000'); g.addColorStop(.6, 'rgba(0,0,0,.85)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - 76, y - 76, 152, 152);
        if (l.uv) { c.globalCompositeOperation = 'source-over'; const v = c.createRadialGradient(x, y, 10, x, y, 74); v.addColorStop(0, 'rgba(66,14,150,.62)'); v.addColorStop(.75, 'rgba(50,8,120,.55)'); v.addColorStop(1, 'rgba(50,8,120,0)'); c.fillStyle = v; c.fillRect(x - 76, y - 76, 152, 152); c.globalCompositeOperation = 'destination-out'; }
        if (l.e) l.e.style.transform = `translate(${l.x / 1600 * W}px,${l.y / 900 * this.el.clientHeight}px)`;
        if (this.zoomed) this.z.style.transformOrigin = `${l.x / 16}% ${l.y / 9}%`;
      }
    }
  }

  // ---------- moteur (écran principal) ----------
  class Engine {
    constructor(code, out) {
      this.out = out; this.cur = {}; this.last = Date.now();
      this.S = { v: 1, code, phase: 'lobby', game: GAMES[0].id, pace: 'normal', room: 0, left: 0, total: 0, paused: false, found: [], own: {}, hints: 0, vus: [], open: [], cvu: [], ch: {}, roles: {}, rot: 0, uv: false, rt: 0, rad: '', test: '', gel: 0, gu: false, ht: 0, err: 0, players: [], msg: { n: 0, t: '', k: '' } };
      this.iv = setInterval(() => this.tick(), 250);
    }
    stop() { clearInterval(this.iv); }
    get R() { return game(this.S.game).rooms[this.S.room]; }
    say(t, k = '', by = '', c = null) { this.S.msg = { n: this.S.msg.n + 1, t, k, by, c }; }
    cad(i) { const p = this.R.props[i]; return this.S.cvu.includes(i) && p && p[5] && p[5].cad; }
    push() { this.S.v++; this.save(); this.out(this.S); }
    save() { store.set(this.S.code ? 'host' : 'solo', this.S.phase === 'lobby' ? null : { t: Date.now(), S: this.S }); }
    tick() {
      const n = Date.now(), dt = Math.min(2, (n - this.last) / 1000), S = this.S; this.last = n; let ch = false;
      for (const p of S.players) { const on = !!p.local || n - (p.t || 0) < 14000; if (on !== p.on) { p.on = on; ch = true; } }
      if (S.phase === 'play' && !S.paused) {
        S.rt += dt; if (!S.rad && S.rt > 150) { const f = this.R.props.findIndex((p, i) => p[5] && p[5].cad && !S.open.includes(i)); S.rad = f >= 0 ? `Cadenas « ${this.R.props[f][5].n} » : ${this.R.props[f][5].cad.hints[0]}` : this.R.hints[Math.min(S.hints, 1)]; ch = true; }
        const av = Math.ceil(S.left); if (S.gel > 0) { S.gel -= dt; if (S.gel <= 0) { S.gel = 0; ch = true; } } else S.left -= dt; if (S.left < 60 && Math.ceil(S.left) !== av && S.left > 0) Son.fx('tick');
        if (S.left <= 0) { S.left = 0; S.phase = 'lose'; Son.fx('end'); ch = true; }
      }
      if (ch) this.push(); else if (n - (this.hb || 0) > 2500) { this.hb = n; this.save(); this.out(S); }
    }
    enter() { const S = this.S; S.phase = 'intro'; S.found = []; S.vus = []; S.open = []; S.cvu = []; S.ch = {}; S.hints = 0; S.uv = false; S.rt = 0; S.rad = ''; S.test = ''; S.gel = 0; S.gu = false; const n = Math.max(1, S.players.length); S.roles = deal(S); this.R.start.forEach((_, i) => { S.own[`${S.room}s${i}`] = S.players[(i + S.room) % n].id; }); S.players.forEach((p, i) => { this.cur[p.id] = { x: 500 + i * 160, y: 480 }; }); }
    near(id) { const c = this.cur[id]; if (!c || this.S.phase !== 'play') return null; let b = null, bd = 135; for (const h of SCENES.hots(this.R)) { const d = Math.hypot(h.x - c.x, h.y - c.y); if (d < bd) { bd = d; b = h; } } return b; }
    act(m) {
      const S = this.S, p = S.players.find(p => p.id === m.by), g = game(S.game); if (p) p.t = Date.now();
      if (m.t === 'join') {
        if (typeof m.by !== 'string' || m.by.length > 20) return; const nom = String(m.nom || 'Joueur').slice(0, 14);
        if (p) { p.nom = nom; p.on = true; } else { if (S.players.length >= 6) return; S.players.push({ id: m.by, nom, c: COL.find(c => !S.players.some(q => q.c === c)), on: true, t: Date.now(), local: m.local }); this.cur[m.by] = { x: 500 + S.players.length * 130, y: 480 }; this.say(nom + ' a rejoint la partie.'); }
        return this.push();
      }
      if (!p) return;
      if (m.t === 'ping') return;
      if (m.t === 'm') { this.cur[p.id] = { x: Math.min(1600, Math.max(0, +m.x || 0)), y: Math.min(900, Math.max(0, +m.y || 0)) }; return; }
      if (m.t === 'pick' && S.phase === 'lobby') { if (game(m.game)) S.game = m.game; if (PACE[m.pace]) S.pace = m.pace; }
      else if (m.t === 'rot' && S.phase === 'lobby') S.rot++;
      else if (m.t === 'uv' && S.phase === 'play' && a(S, 'uv', p.id)) S.uv = !S.uv;
      else if (m.t === 'gel' && S.phase === 'play' && !S.gu && a(S, 'montre', p.id)) { S.gu = true; S.gel = 60; this.say(p.local ? 'Le chrono est gelé pour une minute.' : `${p.nom} gèle le chrono pour une minute.`, 'doc'); Son.fx('doc'); }
      else if (m.t === 'test' && S.phase === 'play' && !S.test && a(S, 'crochet', p.id)) { S.test = LOCKS.test(this.cad(m.c) || this.R.lock, String(m.v).slice(0, 40)); this.say(S.test, 'look', p.id); Son.fx('look'); }
      else if (m.t === 'start' && S.phase === 'lobby') { S.room = 0; S.own = {}; S.ht = S.err = 0; S.total = S.left = dur(g, S.pace) * 60; S.paused = false; this.enter(); Son.fond(true); Son.dit(this.R.intro); }
      else if (m.t === 'go' && S.phase === 'intro') { S.phase = 'play'; this.last = Date.now(); this.say(this.R.intro.split(/(?<=[.!?…]) /).pop(), 'guide'); }
      else if (m.t === 'insp' && S.phase === 'play' && !S.paused) {
        const h = this.near(p.id); if (!h) { return; }
        const k = `${S.room}h${h.i}`, kl = `${S.room}l${h.i}`; let t = h.t, kind = 'look'; if (!S.vus.includes(h.i)) S.vus.push(h.i);
        if (h.cad && !S.open.includes(h.i)) { if (!S.cvu.includes(h.i)) S.cvu.push(h.i); kind = 'cad'; t = `${h.n} : ${t} Sur le cadenas : « ${h.cad.ins} »`; }
        else if (h.cad) t = `${h.n} : déjà ouvert.`;
        else if (h.d && !S.own[k]) { S.own[k] = p.id; S.found.push(h.i); kind = 'doc'; t += p.local ? ' Document ajouté au carnet.' : ` ${p.nom} garde le document.`; }
        else if (h.d) t = `${h.n} : déjà fouillé.`;
        if (h.lo && !S.own[kl]) { if (a(S, 'loupe', p.id)) { S.own[kl] = p.id; if (kind !== 'cad') kind = 'doc'; t += p.local ? ' La loupe révèle un détail, noté au carnet.' : ` La loupe de ${p.nom} révèle un détail.`; } else t += ' Un détail est trop petit : il faut la loupe.'; }
        this.say(t, kind, p.id, h.i); Son.fx(kind);
      }
      else if (m.t === 'try' && S.phase === 'play' && !S.paused) {
        const cd = m.c == null ? null : this.cad(m.c); if (m.c != null && (!cd || S.open.includes(m.c))) return; const l = cd || this.R.lock;
        if (cd && LOCKS.ok(l, m.v)) { const o = this.R.props[m.c][5]; S.open.push(m.c); S.found.push(m.c); S.own[`${S.room}h${m.c}`] = p.id; this.say(`Cadenas ouvert : ${o.n} ! ` + (p.local ? `« ${o.d.t} » est dans le carnet.` : `${p.nom} récupère « ${o.d.t} ».`), 'doc', p.id); Son.fx('open'); }
        else if (LOCKS.ok(l, m.v)) { S.phase = S.room + 1 < g.rooms.length ? 'bridge' : 'win'; Son.fx('good'); if (S.phase === 'win') { S.used = S.total - S.left; const r = store.get('rec') || {}, k = S.game + '2-' + S.pace; if (S.left > 0 && (!r[k] || S.used < r[k])) { r[k] = S.used; store.set('rec', r); S.rec = true; } else S.rec = false; Son.fond(false); } Son.dit(S.phase === 'win' ? g.fin : this.R.win); }
        else { const pen = l.pen || 20; S.err++; S.left = Math.max(1, S.left - pen); this.say(`Raté ! ${p.local ? 'Vous perdez' : p.nom + ' fait perdre'} ${pen >= 60 ? pen / 60 + ' min' : pen + ' s'}.`, 'bad', p.id); Son.fx('bad'); }
      }
      else if (m.t === 'hint' && S.phase === 'play' && m.c != null) { const cd = this.cad(m.c), n = S.ch[m.c] || 0; if (!cd || n >= 2 || S.open.includes(m.c)) return; S.ch[m.c] = n + 1; S.ht++; S.left = Math.max(1, S.left - 60); this.say(`Aide pour le cadenas « ${cd.label} » : onglet Aide.`, 'guide'); }
      else if (m.t === 'hint' && S.phase === 'play' && S.hints < 3) { S.hints++; S.ht++; S.left = Math.max(1, S.left - 60); this.say(`Aide ${S.hints} sur 3 : à lire dans l’onglet Aide.`, 'guide'); }
      else if (m.t === 'next' && S.phase === 'bridge') { S.room++; this.enter(); Son.dit(this.R.intro); }
      else if (m.t === 'pause' && S.phase === 'play') S.paused = !S.paused;
      else if (m.t === 'more' && S.phase === 'lose') { S.left = 600; S.total += 600; S.phase = 'play'; this.last = Date.now(); this.say('Dix minutes de plus. On ne lâche rien !', 'guide'); }
      else if (m.t === 'quit') { S.phase = 'lobby'; S.own = {}; S.found = []; Son.fond(false); }
      else return;
      this.push();
    }
  }
  const deal = S => { const n = S.players.length, o = {}; if (n) Object.keys(ROLES).forEach((r, i) => { o[r] = S.players[(i + S.rot) % n].id; }); return o; };
  const a = (S, r, id) => owner(S, r, S.roles) === id; // a(S, 'uv', id) : ce joueur tient-il ce rôle ?
  const mesRoles = (S, id) => Object.keys(ROLES).filter(r => a(S, r, id));
  const pages = S => game(S.game).rooms[S.room].livre;
  const owner = (S, k, src = S.own) => { const id = src[k], i = S.players.findIndex(p => p.id === id); if (i < 0) return S.players[0] && S.players[0].id; if (S.players[i].on) return id; for (let j = 1; j < S.players.length; j++) { const q = S.players[(i + j) % S.players.length]; if (q.on) return q.id; } return id; };
  const docsOf = (S, me) => { const g = game(S.game), out = []; for (let r = S.room; r >= 0; r--) { g.rooms[r].start.forEach((d, i) => { const k = `${r}s${i}`; if (owner(S, k) === me) out.push({ k, r, d }); }); g.rooms[r].props.forEach((p, i) => { const k = `${r}h${i}`; if (S.own[k] && owner(S, k) === me) out.push({ k, r, d: p[5].d }); const l = `${r}l${i}`; if (S.own[l] && owner(S, l) === me) out.push({ k: l, r, d: p[5].lo }); }); } return out; };
  const rolesDe = (S, me) => `<div class="lock">${S.players.map(p => `<b>${esc(p.nom)}</b> : ${mesRoles(S, p.id).map(r => ROLES[r][0]).join(', ')}`).join('<br>')}</div>`;
  const bilan = S => `${mmss(S.used)} de jeu, ${S.ht} aide${S.ht > 1 ? 's' : ''}, ${S.err} erreur${S.err > 1 ? 's' : ''}.${S.rec ? ' Nouveau record !' : ''}`;

  // ---------- manette (téléphone, ou panneau du mode un écran) ----------
  class Pad {
    constructor(el, me, send, solo) { Object.assign(this, { el, me, send, solo, tab: solo ? 'doc' : 'lum', pos: { x: 500, y: 480 }, seen: new Set(), v: '', mn: null }); el.classList.add('pad'); el.addEventListener('click', e => this.click(e)); this.trackpad(el); }
    update(S) {
      const p = S.players.find(p => p.id === this.me); if (!p) return; const old = this.old; this.S = S; this.old = { room: S.room, game: S.game, phase: S.phase };
      const g = game(S.game); this.el.style.setProperty('--g', g.c); this.el.style.setProperty('--c', g.c);
      if (!old || old.room !== S.room || old.game !== S.game || (old.phase !== 'intro' && S.phase === 'intro')) { this.v = ''; this.set = new Set(); this.di = null; this.near = null; this.sel = null; this.ro = null; if (S.phase !== 'lobby') { this.pos = { x: 500 + S.players.indexOf(p) * 160, y: 480 }; } this.tab = this.solo ? 'doc' : 'lum'; }
      if (S.phase === 'lobby') this.seen.clear();
      if (this.mn !== null && S.msg.n !== this.mn && S.phase === 'play' && S.msg.t && !this.solo) { if (S.msg.by === this.me || S.msg.k === 'bad') { if (S.msg.k === 'cad') { const o = $('.toast'); if (o) o.remove(); } else this.toast(S.msg.t, S.msg.k); if (navigator.vibrate) navigator.vibrate(S.msg.k === 'bad' ? [80, 60, 80] : S.msg.k === 'doc' ? 60 : 20); } }
      const nv = this.mn !== null && S.msg.n !== this.mn && S.phase === 'play'; let force = false;
      if (nv && S.msg.k === 'bad' && S.msg.by === this.me) { this.v = ''; force = true; }
      if (nv && S.msg.k === 'cad' && S.msg.by === this.me) { this.tab = 'ser'; this.pick(S.msg.c); force = true; }
      if (this.sel != null && S.open.includes(this.sel)) { this.pick(null); if (nv && S.msg.k === 'doc' && S.msg.by === this.me) this.tab = 'doc'; force = true; }
      this.mn = S.msg.n;
      if (S.rad && !this.rad && S.phase === 'play' && a(S, 'radio', this.me)) this.toast('Ton talkie grésille : message dans l’onglet Rôle.', 'doc'); this.rad = S.rad;
      const sig = [S.phase, S.game, S.pace, S.room, S.paused, S.hints, S.err, S.uv, S.rad, S.test, S.gel > 0, S.gu, S.vus.length, S.rot, S.open.join(), S.cvu.join(), JSON.stringify(S.ch), JSON.stringify(S.roles), JSON.stringify(S.own), S.players.map(p => p.nom + p.on).join()].join('|');
      if (sig !== this.sig || force) { this.sig = sig; this.render(); }
      const t = $('.t', this.el); if (t) { t.textContent = mmss(S.left); t.classList.toggle('low', S.left < 60); }
    }
    pick(c) { this.sel = c; this.v = ''; this.ro = null; this.set = new Set(); this.di = null; }
    lk() { const r = game(this.S.game).rooms[this.S.room]; return this.sel == null ? r.lock : r.props[this.sel][5].cad; }
    setNear(n) { if (this.near === n) return; this.near = n; const b = $('#insp', this.el); if (b) { b.textContent = n ? 'Fouiller : ' + n : 'Rien sous la lampe'; b.disabled = !n; } if (n && navigator.vibrate && !this.solo) navigator.vibrate(8); }
    toast(t, k) { let e = $('.toast'); if (e) e.remove(); e = document.createElement('div'); e.className = 'toast ' + (k === 'doc' ? 'good' : k); e.textContent = t; e.setAttribute('role', 'status'); document.body.append(e); setTimeout(() => e.remove(), 5200); }
    render() {
      const S = this.S, g = game(S.game), r = g.rooms[S.room], mid = h => `<main><div class="mid">${h}</div></main>`; let h = '';
      const keepScroll = $('main', this.el) ? $('main', this.el).scrollTop : 0;
      if (S.phase === 'lobby') h = `<header><b>Sous clé</b><span>${S.players.map(p => esc(p.nom)).join(', ')}</span></header><main><h2 style="font-size:25px">On joue à quoi ?</h2><div class="list">${GAMES.map(x => `<button data-pick="${x.id}" class="${x.id === g.id ? 'on' : ''}"><span>${x.n}</span><span>${dur(x, S.pace)} min</span></button>`).join('')}</div><p>${g.pitch}</p><div class="seg">${Object.entries(PACE).map(([k, v]) => `<button data-pace="${k}" class="${k === S.pace ? 'on' : ''}">${v[0]}<small>${dur(g, k)} min</small></button>`).join('')}</div>${rolesDe({ ...S, roles: deal(S) }, this.me)}<button data-a="rot">Mélanger les rôles</button><button class="big" data-a="start">Lancer la partie</button></main>`;
      else if (S.phase === 'intro') h = mid(`<h2>${r.n}</h2><p>${this.solo ? `<b>${g.guide} :</b> ${r.intro}` : 'Écoutez le message sur l’écran.'}</p>${this.solo ? '' : `<p>Ton rôle : <b>${mesRoles(S, this.me).map(r => ROLES[r][0]).join(', ')}</b></p>`}<button class="big" data-a="go">Entrer dans la salle</button>`);
      else if (S.phase === 'bridge') h = mid(`<h2>Salle réussie !</h2><p>${r.win}</p><p>Il reste ${mmss(S.left)}.</p><button class="big" data-a="next">Salle suivante</button>`);
      else if (S.phase === 'win') h = mid(`<h2>Vous avez réussi !</h2><p>${r.win} ${g.fin}</p><p>${bilan(S)}</p><button class="big" data-a="quit">Choisir un autre jeu</button>`);
      else if (S.phase === 'lose') h = mid(`<h2>Temps écoulé</h2><p>Vous étiez dans « ${r.n} », salle ${S.room + 1} sur ${g.rooms.length}.</p><button class="big" data-a="more">Continuer 10 minutes</button><button data-a="quit">Arrêter là</button>`);
      else if (S.paused) h = mid(`<h2>Pause</h2><p>Le temps est arrêté.</p><button class="big" data-a="pause">Reprendre</button><button data-a="quit">Quitter la partie</button>`);
      else {
        const docs = docsOf(S, this.me), neuf = docs.filter(d => !this.seen.has(d.k)).length;
        if (this.tab === 'doc') this.fresh = docs.filter(d => !this.seen.has(d.k)).map(d => d.k), docs.forEach(d => this.seen.add(d.k));
        const lus = a(S, 'livre', this.me) ? pages(S).filter(p => S.vus.length >= p.n).length : 0, rk = S.room + '|' + lus + '|' + (a(S, 'radio', this.me) ? S.rad : 0); if (this.tab === 'rol') this.rvu = rk; const rn = (lus || S.rad) && this.rvu !== rk;
        const tabs = [['lum', this.solo ? 'Fouille' : 'Lampe'], ['doc', 'Carnet'], ['rol', 'Rôle'], ['ser', 'Serrure'], ['aid', 'Aide']];
        h = `<header><span class="t"></span><span>${r.n}</span><button data-a="pause" style="min-height:44px;padding:4px 14px">Pause</button></header><main>${this[this.tab](S, g, r, docs)}</main><nav>${tabs.map(([k, n]) => `<button data-tab="${k}" class="${k === this.tab ? 'on' : ''}">${n}${k === 'doc' && neuf && this.tab !== 'doc' ? `<i>${neuf}</i>` : ''}${k === 'rol' && rn ? '<i>!</i>' : ''}</button>`).join('')}</nav>`;
      }
      this.el.innerHTML = h; const t = $('.t', this.el); if (t) t.textContent = mmss(S.left); if ($('main', this.el)) $('main', this.el).scrollTop = this.rt === this.tab ? keepScroll : 0; this.rt = this.tab; if ($('.new', this.el)) $('.new', this.el).scrollIntoView({ block: 'nearest' });
    }
    lum(S) { const n = this.near, b = `<button class="big" id="insp" data-a="insp" ${n ? '' : 'disabled'}>${n ? 'Fouiller : ' + n : 'Rien sous la lampe'}</button>${a(S, 'uv', this.me) ? `<button class="uvb ${S.uv ? 'on' : ''}" data-a="uv" aria-pressed="${S.uv}">${S.uv ? 'Lampe UV allumée' : 'Allumer la lampe UV'}</button>` : ''}`; return this.solo ? `<p>Glisse le doigt ou la souris sur la salle pour l’éclairer. Appuie sur un objet pour le fouiller.</p>${b}` : `<div class="track"><p><b>Glisse ici</b>pour bouger ta lampe sur l’écran.<br>Touche pour fouiller.</p></div>${b}`; }
    rol(S, g, r) {
      return mesRoles(S, this.me).map(k => {
        let h = '';
        if (k === 'uv') h = `<button class="uvb ${S.uv ? 'on' : ''}" data-a="uv" aria-pressed="${S.uv}">${S.uv ? 'Lampe UV allumée' : 'Allumer la lampe UV'}</button>`;
        if (k === 'livre') h = pages(S).map((p, i) => S.vus.length >= p.n ? `<article class="doc"><h3>${p.d.t}</h3>${p.d.h}</article>` : `<div class="lock">Page ${i + 1} fermée : encore ${p.n - S.vus.length} objet${p.n - S.vus.length > 1 ? 's' : ''} à fouiller.</div>`).join('');
        if (k === 'radio') h = S.rad ? `<article class="doc"><h3>Message de ${g.guide}</h3><p>${S.rad}</p></article>` : '<div class="lock">Silence radio pour l’instant.</div>';
        if (k === 'crochet') h = `<div class="lock">${S.test || 'Prépare une réponse dans l’onglet Serrure, puis appuie sur « Tester ».'}</div>`;
        if (k === 'montre') h = `<button data-a="gel" ${S.gu ? 'disabled' : ''}>${S.gel > 0 ? 'Chrono gelé' : S.gu ? 'Déjà utilisée dans cette salle' : 'Geler le chrono une minute'}</button>`;
        return `<section class="role"><h3>${ROLES[k][0]}</h3><p>${ROLES[k][1]}</p>${h}</section>`;
      }).join('') || '<p>Tu as rejoint en cours de route : tu recevras un rôle à la prochaine salle.</p>';
    }
    doc(S, g, r, docs) { const f = this.fresh || []; return docs.length ? docs.map(x => `<article class="doc ${x.r < S.room ? 'old' : ''} ${f.includes(x.k) ? 'new' : ''}">${x.r < S.room ? `<small>${g.rooms[x.r].n}</small>` : ''}<h3>${x.d.t}</h3>${x.d.h}</article>`).join('') + (S.players.length > 1 ? '<p>Les autres n’ont pas ces documents : lis-les à voix haute.</p>' : '') : '<p>Ton carnet est vide. Fouille la salle, et demande aux autres ce qu’ils ont.</p>'; }
    aid(S, g, r) { return S.cvu.map(i => { const c = r.props[i][5].cad, n = S.ch[i] || 0, o = S.open.includes(i); return `<p class="lab">${c.label}${o ? ' (ouvert)' : ''}</p>` + (o ? '' : c.hints.slice(0, n).map((h, j) => `<div class="hint"><b>${j ? 'Solution' : 'Aide'}</b><br>${h}</div>`).join('') + (n < 2 ? `<button data-a="hint" data-c="${i}">${n ? 'Voir la solution' : 'Demander une aide'} (1 minute)</button>` : '')); }).join('') + `<p class="lab">${r.lock.label}</p>` + r.hints.slice(0, S.hints).map((h, i) => `<div class="hint"><b>Aide ${i + 1}</b><br>${h}</div>`).join('') + (S.hints < 3 ? `<p>${S.hints === 2 ? 'La dernière aide donne la solution.' : 'Chaque aide est plus précise que la précédente.'} Elle coûte une minute.</p><button class="big" data-a="hint">Demander une aide</button>` : ''); }
    ser(S, g, r) {
      const l = this.lk(), v = this.v, bas = `<button class="big" data-ok ${this.ready(l) ? '' : 'disabled'}>Valider</button>${a(S, 'crochet', this.me) ? S.test ? `<div class="lock">Crochetage : ${S.test}</div>` : `<button data-test ${this.ready(l) ? '' : 'disabled'}>Tester sans risque (une fois par salle)</button>` : ''}`, eff = '<button data-del>Effacer</button>';
      const cases = f => `<div class="vis">${Array.from({ length: l.len }, (_, i) => v[i] ? f(v[i]) : '<span class="vide"></span>').join('')}</div>`;
      const nf = r.props.filter((p, i) => p[5] && p[5].cad && !S.cvu.includes(i)).length;
      const top = `<div class="locks"><button data-l="" class="${this.sel == null ? 'on' : ''}">${r.lock.label}</button>${S.cvu.map(i => { const c = r.props[i][5].cad, o = S.open.includes(i); return `<button data-l="${i}" ${o ? 'disabled' : ''} class="${this.sel === i ? 'on' : ''}"><i style="background:${c.c}"></i>${c.label}${o ? ' : ouvert' : ''}</button>`; }).join('')}</div>${nf ? `<p>Il reste ${nf > 1 ? nf + ' cadenas' : 'un cadenas'} à trouver dans la salle.</p>` : ''}` + (this.sel == null ? `<p class="lab">${l.label}</p>` : '');
      if (this.sel != null) { const ins = `<p class="ins">${l.ins}</p>`; if (l.type === 'roue') { this.ro = this.ro || Array(l.len).fill(0); return top + `<div class="cadenas" style="--k:${l.c}"><div class="anse"></div><div class="corps">${ins}<div class="roues">${this.ro.map((n, i) => `<div><button data-r="${i},1" aria-label="Chiffre ${i + 1} plus">▲</button><output>${n}</output><button data-r="${i},-1" aria-label="Chiffre ${i + 1} moins">▼</button></div>`).join('')}</div></div></div>` + bas; } return top + `<div class="cadenas" style="--k:${l.c}"><div class="anse"></div><div class="corps">${ins}</div></div>` + this.seq(l, v, cases, eff) + bas; }
      if (l.type === 'code') return top + cases(c => `<span>${c}</span>`) + `<div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-k="${n}">${n}</button>`).join('')}${eff}<button data-k="0">0</button></div>` + bas;
      if (l.type === 'word') return top + cases(c => `<span>${c}</span>`) + `<div class="az">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(n => `<button data-k="${n}">${n}</button>`).join('')}<button data-del aria-label="Effacer" style="grid-column:span 2;font-size:15px">Effacer</button></div>` + bas;
      if (l.type === 'seq') return top + this.seq(l, v, cases, eff) + bas;
      if (l.type === 'path') return top + `<p>Départ ${l.from}, arrivée ${l.to}.</p><div class="vis">${v ? [...v].map(c => `<span>${{ H: '↑', B: '↓', G: '←', D: '→' }[c]}</span>`).join('') : '<span class="vide"></span>'}</div><div class="keys" style="grid-template-columns:1fr 1fr">${l.items.map(([k, n]) => `<button data-k="${k}">${n}</button>`).join('')}</div>${eff}` + bas;
      if (l.type === 'dials') { this.di = this.di || l.items.map(() => 0); return top + l.items.map(([n, c], i) => `<div class="dial"><span><i style="background:${c}"></i>${n}</span><button data-d="${i},-1" aria-label="${n} moins">−</button><output>${this.di[i]}</output><button data-d="${i},1" aria-label="${n} plus">+</button></div>`).join('') + bas; }
      this.set = this.set || new Set();
      return top + `<div class="keys tog" ${l.grid || l.items.every(i => i.length < 3) ? '' : 'style="grid-template-columns:1fr 1fr"'}>${l.items.map((n, i) => `<button data-t="${i}" class="${this.set.has(i) ? 'on' : ''}" aria-pressed="${this.set.has(i)}">${n}</button>`).join('')}</div>` + (l.type === 'choice' ? '<p>Une fausse accusation coûte deux minutes.</p>' : '') + bas;
    }
    seq(l, v, cases, eff) { const pic = n => l.pic === 'suit' ? SCENES.suit(n) : SCENES.glyph(n, '#1c6b5a'); const it = k => l.items.find(i => i[0] === k), nm = k => it(k)[1]; return cases(c => l.pic ? `<span>${pic(nm(c))}</span>` : `<span class="txt" ${it(c)[2] ? `style="background:${it(c)[2]};color:#fff"` : ''}>${nm(c)}</span>`) + `<div class="keys">${l.items.map(([k, n, co]) => `<button data-k="${k}" ${co ? `style="background:${co};color:#fff"` : ''} ${!l.rep && v.includes(k) ? 'disabled' : ''} class="${l.pic ? 'pic' : ''}">${l.pic ? pic(n) + ({ coeur: 'cœur', trefle: 'trèfle' }[n] || n) : n}</button>`).join('')}</div>${eff}`; }
    ready(l) { return l.type === 'dials' || l.type === 'roue' ? true : l.type === 'path' ? this.v.length > 0 : l.type === 'toggles' || l.type === 'choice' ? this.set && this.set.size > 0 : this.v.length === l.len; }
    click(e) {
      const b = e.target.closest('button'); if (!b || b.disabled || !this.S) return; const D = b.dataset, l = this.S.phase === 'lobby' ? {} : this.lk();
      if (D.a) { if (D.a === 'start' || D.a === 'go') { Son.start(); awake(); } if (D.a === 'quit' && this.S.paused && !b.sure) { b.sure = 1; b.textContent = 'Appuie encore pour quitter'; return; } return this.send(D.c != null ? { t: D.a, c: +D.c } : { t: D.a }); }
      if (D.pick) return this.send({ t: 'pick', game: D.pick }); if (D.pace) return this.send({ t: 'pick', pace: D.pace });
      if (D.tab) this.tab = D.tab;
      else if (D.l != null) this.pick(D.l === '' ? null : +D.l);
      else if (D.r) { const [i, n] = D.r.split(',').map(Number); this.ro[i] = (this.ro[i] + n + 10) % 10; }
      else if (D.k) { if (this.v.length < l.len) this.v += D.k; }
      else if ('del' in D) this.v = this.v.slice(0, -1);
      else if (D.d) { const [i, s] = D.d.split(',').map(Number); this.di[i] = (this.di[i] + s + 10) % 10; }
      else if (D.t) { const i = +D.t; if (l.type === 'choice') this.set = new Set([i]); else this.set.has(i) ? this.set.delete(i) : this.set.add(i); }
      else if ('ok' in D || 'test' in D) return this.send({ t: 'ok' in D ? 'try' : 'test', c: this.sel, v: l.type === 'roue' ? this.ro.join('') : l.type === 'dials' ? this.di.join('') : l.type === 'toggles' || l.type === 'choice' ? [...this.set].sort((a, b) => a - b).join(',') : this.v });
      else return;
      this.render();
    }
    move(x, y) { this.pos = { x: Math.min(1600, Math.max(0, x)), y: Math.min(900, Math.max(0, y)) }; const n = Date.now(); if (n - (this.ms || 0) > 60) { this.ms = n; this.send({ t: 'm', x: this.pos.x | 0, y: this.pos.y | 0 }); } else { clearTimeout(this.mt); this.mt = setTimeout(() => { this.ms = Date.now(); this.send({ t: 'm', x: this.pos.x | 0, y: this.pos.y | 0 }); }, 70); } }
    trackpad(el) {
      let a = null;
      el.addEventListener('pointerdown', e => { const t = e.target.closest('.track'); if (!t || a) return; a = { id: e.pointerId, x: e.clientX, y: e.clientY, d: 0, w: t.clientWidth, n: Date.now() }; try { t.setPointerCapture(e.pointerId); } catch (_) { } });
      el.addEventListener('pointermove', e => { if (!a || e.pointerId !== a.id) return; const dx = e.clientX - a.x, dy = e.clientY - a.y; a.x = e.clientX; a.y = e.clientY; a.d += Math.abs(dx) + Math.abs(dy); const k = 1500 / a.w; this.move(this.pos.x + dx * k, this.pos.y + dy * k); });
      const fin = e => { if (!a || e.pointerId !== a.id) return; if (e.type === 'pointerup' && a.d < 9 && Date.now() - a.n < 400) this.send({ t: 'insp' }); a = null; };
      el.addEventListener('pointerup', fin); el.addEventListener('pointercancel', fin);
    }
  }

  // ---------- affichage de la salle ----------
  function show(st, E, btn) {
    const S = E.S, g = game(S.game), r = g.rooms[S.room], el = st.el; el.style.setProperty('--g', g.c); st.room(r); st.ouvert(S.open); el.classList.toggle('lit', ['bridge', 'win'].includes(S.phase));
    const over = (h, p, b) => `<div class="over"><h2>${h}</h2>${p}${btn && b ? `<button class="go" data-h="${b[0]}">${b[1]}</button>` : ''}</div>`;
    const sig = [S.phase, S.paused, S.room, S.game, S.msg.n].join(); if (st.us !== sig) {
      st.us = sig; clearTimeout(st.to); const m = S.msg; let h = '';
      if (S.phase === 'intro') h = over(r.n, `<p><b>${g.guide}</b><br>${r.intro}</p>${S.players.length > 1 ? `<p class="qui">${S.players.map(p => [p, mesRoles(S, p.id)]).filter(x => x[1].length).map(([p, l]) => `<span style="--p:${p.c}"><b>${esc(p.nom)}</b> ${l.map(r => ROLES[r][0]).join(', ')}</span>`).join('')}</p>` : ''}`, ['go', 'Entrer dans la salle']);
      else if (S.phase === 'bridge') h = over('Salle réussie !', `<p>${r.win}</p>`, ['next', 'Salle suivante']);
      else if (S.phase === 'win') h = over('Vous avez réussi !', `<p>${r.win} ${g.fin}</p><p>${bilan(S)}</p>`, ['quit', 'Choisir un autre jeu']);
      else if (S.phase === 'lose') h = over('Temps écoulé', '<p>Vous pouvez continuer dix minutes de plus, ou arrêter là.</p>', ['more', 'Continuer 10 minutes']);
      else if (S.paused) h = over('Pause', '<p>Le temps est arrêté.</p>', ['pause', 'Reprendre']);
      else { h = `<div class="hud"><div>${r.n}<br>Salle ${S.room + 1} sur ${g.rooms.length}<br>${(n => n ? n + ' cadenas fermé' + (n > 1 ? 's' : '') : 'Cadenas ouverts')(r.props.filter((p, i) => p[5] && p[5].cad && !S.open.includes(i)).length)}</div><div class="t"></div></div>` + (m.t ? `<div class="sub ${m.k === 'bad' ? 'bad' : m.k === 'doc' ? 'good' : ''}">${m.k === 'guide' ? `<b>${g.guide} :</b> ` : ''}${esc(m.t)}</div>` : ''); st.to = setTimeout(() => { const s = $('.sub', el); if (s) s.remove(); }, 4000 + m.t.length * 45); }
      st.ui.innerHTML = h;
    }
    const t = $('.t', st.ui); if (t) { t.textContent = mmss(S.left); t.classList.toggle('low', S.left < 60); }
    lights(st, E);
  }
  function lights(st, E, near = {}) { const S = E.S, on = S.phase === 'lobby' ? [] : S.players.filter(p => p.on); st.keep(on.map(p => p.id)); on.forEach(p => { const c = E.cur[p.id] || (E.cur[p.id] = { x: 800, y: 450 }), n = E.near(p.id); near[p.id] = n ? n.n : null; st.light(p.id, c.x, c.y, { col: p.c, nom: S.players.length > 1 ? p.nom : '', near: n, uv: S.uv && a(S, 'uv', p.id) }); }); return near; }

  // ---------- mode un seul écran ----------
  function solo(gid, pace, saved) {
    dlg.innerHTML = ''; Son.start(); awake(); app.innerHTML = '<div class="solo"><div></div><div></div></div>';
    const [a, b] = $('.solo').children, st = new Stage(a); let pad, near = {};
    const paint = () => { show(st, E); pad.update(E.S); lights(st, E, near); pad.setNear(near.moi); };
    const E = new Engine('', S => { if (!pad) return; if (S.phase === 'lobby' && E.ready) { E.stop(); Son.fond(false); return home(); } paint(); });
    pad = new Pad(b, 'moi', m => { E.act({ ...m, by: 'moi' }); if (m.t === 'm') { lights(st, E, near); pad.setNear(near.moi); } }, true);
    E.act({ t: 'join', by: 'moi', nom: 'Vous', local: true }); if (saved) { Object.assign(E.S, saved); E.S.paused = saved.phase === 'play'; E.push(); } else { E.S.game = gid; E.S.pace = pace; E.S.msg.t = ''; E.act({ t: 'start', by: 'moi' }); } E.ready = true;
    const z = document.createElement('button'); z.className = 'zb'; z.textContent = 'Zoom'; a.append(z);
    z.onclick = e => { e.stopPropagation(); st.zoomed = !st.zoomed; st.z.style.transform = st.zoomed ? 'scale(2.3)' : ''; z.textContent = st.zoomed ? 'Vue entière' : 'Zoom'; st.sig = 0; };
    let d = null; const at = e => { const r = a.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1600, (e.clientY - r.top) / r.height * 900]; };
    a.addEventListener('pointerdown', e => { if (e.target === z || E.S.phase !== 'play') return; d = { x: e.clientX, y: e.clientY, m: 0 }; try { a.setPointerCapture(e.pointerId); } catch (_) { } if (!st.zoomed) pad.move(...at(e)); });
    a.addEventListener('pointermove', e => { if (E.S.phase !== 'play') return; if (st.zoomed) { if (!d) return; const k = 1600 / a.clientWidth / 1.3; pad.move(pad.pos.x - (e.clientX - d.x) * k, pad.pos.y - (e.clientY - d.y) * k); } else if (d || e.pointerType === 'mouse') pad.move(...at(e)); if (d) { d.m += Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y); d.x = e.clientX; d.y = e.clientY; } });
    a.addEventListener('pointerup', () => { if (d && d.m < 12) { E.act({ t: 'm', ...pad.pos, by: 'moi' }); const n = E.S.found.length; pad.send({ t: 'insp' }); if (E.S.found.length > n) { pad.tab = 'doc'; pad.render(); } } d = null; });
    a.addEventListener('pointercancel', () => { d = null; });
  }

  // ---------- télé ----------
  const newCode = () => Array.from({ length: 5 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random() * 32 | 0]).join('');
  async function tele(gid, pace, saved) {
    dlg.innerHTML = ''; Son.start(); awake(); const code = saved ? saved.code : newCode(); let net, st, mode = '', near = {}, sent = '';
    const url = location.origin + location.pathname + '?c=' + code;
    const act = t => { const S = E.S; if (S.players[0]) E.act({ t, by: S.players[0].id }); };
    const paint = S => {
      if (S.phase === 'lobby') { if (mode !== 'lobby') { mode = 'lobby'; st = null; app.innerHTML = `<div class="salon"><div class="qr"></div><div class="in"><h1>Scannez avec vos téléphones</h1><p>ou ouvrez <b>${esc(location.host + location.pathname.replace(/\/$/, ''))}</b><br>et tapez le code</p><div class="code">${code}</div><div class="pl"></div><p id="choix"></p><div class="row"><button class="go" data-h="start">Lancer</button><button data-h="full">Plein écran</button><button data-h="home">Accueil</button></div><p id="net" role="status"></p></div></div>`; qr($('.qr'), url); }
        const g = game(S.game); $('.pl').innerHTML = S.players.map(p => `<span class="${p.on ? '' : 'off'}" style="--p:${p.c}">${esc(p.nom)}</span>`).join(''); $('#choix').innerHTML = `<b>${g.n}</b>, ${dur(g, S.pace)} minutes. Changez de jeu depuis un téléphone.`; $('[data-h=start]').disabled = !S.players.length; stat(net && net.up); }
      else { if (mode !== 'jeu') { mode = 'jeu'; app.innerHTML = '<div class="host"><div></div></div><div class="bar"><button data-h="voix"></button><button data-h="son"></button><button data-h="full">Plein écran</button><button data-h="home">Quitter</button></div>'; st = new Stage($('.host>div')); bar(); } show(st, E, true); }
    };
    const bar = () => { const v = $('[data-h=voix]'); if (v) { v.textContent = Son.voix ? 'Voix : oui' : 'Voix : non'; $('[data-h=son]').textContent = Son.on ? 'Son : oui' : 'Son : non'; } };
    const stat = ok => { const n = $('#net'); if (n) n.textContent = ok ? '' : 'Connexion au relais en cours…'; };
    const E = new Engine(code, S => { paint(S); if (net) net.send({ t: 'S', S: { ...S, players: S.players.map(({ t, ...p }) => p) } }); });
    if (saved) { Object.assign(E.S, saved); E.S.players.forEach(p => { p.t = Date.now(); }); if (E.S.phase === 'play') E.S.paused = true; } else { E.S.game = gid; E.S.pace = pace; }
    const nv = setInterval(() => { if (mode !== 'jeu' || !st || !E.S.players.length) return; lights(st, E, near); const s = JSON.stringify(near); if (s !== sent && net) { sent = s; net.send({ t: 'N', near }); } }, 60);
    app.onclick = e => {
      const b = e.target.closest('[data-h]'); if (!b) return; const h = b.dataset.h;
      if (h === 'full') { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); p && p.catch(() => { }); }
      else if (h === 'voix') { Son.voix = !Son.voix; bar(); Son.voix ? Son.dit(E.R.intro) : window.speechSynthesis && speechSynthesis.cancel(); }
      else if (h === 'son') { Son.on = !Son.on; Son.fond(Son.on); bar(); }
      else if (h === 'home') { if (mode === 'jeu' && !b.sure) { b.sure = 1; b.textContent = 'Vraiment quitter ?'; setTimeout(() => { b.sure = 0; b.textContent = 'Quitter'; }, 4000); return; } E.stop(); clearInterval(nv); if (net) { net.send({ t: 'bye' }); setTimeout(() => net.close(), 300); } Son.fond(false); store.set('host', null); app.onclick = null; home(); }
      else act(h);
    };
    paint(E.S);
    try { net = await NET.open(code, 'h', m => { E.act(m); }, ok => { stat(ok); if (ok) E.push(); }); } catch (e) { stat(false); }
    setTimeout(() => { if (net && !net.up && $('#net')) $('#net').textContent = 'Impossible de joindre le relais. Vérifie le wifi, ou joue sur un seul écran depuis l’accueil.'; }, 12000);
  }
  async function qr(el, url) { try { if (!window.qrcode) await new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'vendor/qrcode.js'; s.onload = ok; s.onerror = ko; document.head.append(s); }); const q = qrcode(0, 'M'); q.addData(url); q.make(); el.innerHTML = q.createSvgTag({ cellSize: 8, margin: 0, scalable: true }); } catch (e) { el.remove(); } }

  // ---------- téléphone ----------
  function join(code = '') {
    dlg.innerHTML = ''; app.onclick = null; app.innerHTML = `<form class="pad join"><h1 style="font-size:32px">Rejoindre la partie</h1><label for="code">Code affiché sur la télé</label><input id="code" maxlength="5" autocapitalize="characters" autocomplete="off" value="${esc(code)}" placeholder="ABCDE"><label for="nom">Ton prénom</label><input id="nom" maxlength="14" autocomplete="given-name" value="${esc(store.get('nom') || '')}" placeholder="Prénom"><button class="go big">Rejoindre</button><button type="button" class="ghost" id="ret">Retour</button><p role="status" id="st"></p></form>`;
    $('#ret').onclick = () => { history.replaceState(null, '', location.pathname); home(); };
    $('form').onsubmit = e => { e.preventDefault(); const c = $('#code').value.toUpperCase().trim(), n = $('#nom').value.trim() || 'Joueur'; if (!/^[A-Z0-9]{5}$/.test(c)) { $('#st').textContent = 'Le code fait cinq caractères.'; return; } store.set('nom', n); connect(c, n); };
  }
  async function connect(code, nom) {
    let id = store.get('id'); if (!id) { id = Math.random().toString(36).slice(2, 12); store.set('id', id); }
    $('#st').textContent = 'Connexion…'; awake(); let pad, net, last = 0, fini = false;
    const hello = () => net.send({ t: 'join', by: id, nom });
    const seul = () => $('#net') && $('#net').remove(), perdu = t => { if (!pad) return; if (!$('#net')) { const n = document.createElement('div'); n.id = 'net'; n.className = 'net'; app.prepend(n); } $('#net').textContent = t; };
    try {
      net = await NET.open(code, 'p', m => {
        if (fini) return; last = Date.now();
        if (m.t === 'bye') { fini = true; clearInterval(iv); net.close(); join(''); $('#st').textContent = 'La partie est terminée sur la télé.'; return; }
        if (m.t === 'N' && pad) return pad.setNear(m.near[id] || null);
        if (m.t !== 'S') return; seul();
        if (!m.S.players.some(p => p.id === id)) { if (m.S.players.length >= 6 && $('#st')) $('#st').textContent = 'La partie est complète (6 joueurs).'; else hello(); return; }
        if (!pad) { app.innerHTML = '<div></div>'; pad = new Pad(app.firstChild, id, x => net.send({ ...x, by: id })); }
        pad.update(m.S);
      }, ok => { if (ok) hello(); else perdu('Connexion perdue, on réessaie…'); });
    } catch (e) { $('#st').textContent = 'Connexion impossible. Vérifie internet et réessaie.'; return; }
    const t0 = Date.now(); const lent = setTimeout(() => { if (!pad && !fini && $('#st')) $('#st').textContent = 'Ça prend un peu de temps, on continue d’essayer…'; }, 7000);
    const iv = setInterval(() => { net.send({ t: 'ping', by: id }); if (!pad && Date.now() - t0 > 24000 && $('#st')) { $('#st').textContent = net.up ? 'Aucune télé trouvée avec ce code. Vérifie-le.' : 'Relais injoignable. Vérifie ta connexion.'; if (!last) { clearInterval(iv); net.close(); fini = true; } } else if (pad && Date.now() - last > 9000) perdu('La télé ne répond plus…'); }, 4000);
  }

  // ---------- accueil ----------
  function home() {
    app.onclick = null; document.querySelectorAll('.toast').forEach(t => t.remove()); const sv = [!apercu && store.get('host'), store.get('solo')].filter(s => s && Date.now() - s.t < 6 * 36e5).sort((a, b) => b.t - a.t)[0], ok = !!sv;
    app.innerHTML = `<div class="top"><span class="logo"><i></i>Sous clé</span><button id="rej" class="ghost">Rejoindre</button></div>
    <section class="hero"><div class="tv"><div id="demo"></div><div class="tel"><div><b>Ton carnet</b>Il manque une page. Demande aux autres !</div></div></div>
    <div><h1>Cinq escape games pour votre canapé</h1><p>La salle est sur la télé, plongée dans le noir. Vos téléphones sont les lampes, et chacun a ses propres indices.</p><div class="row"><button class="go" id="voir">Choisir un jeu</button>${ok ? '<button id="rep">Reprendre la partie</button>' : ''}</div></div></section>
    <section class="games" id="jeux"><div class="wrap"><h2>De 20 minutes à une heure et quart</h2><div class="cards">${GAMES.map(g => `<button class="card" data-g="${g.id}" style="--g:${g.c}"><span>${SCENES.svg(g.rooms[g.rooms.length - 1])}<span class="min">${g.min} min</span></span><span><strong>${g.n}</strong><small>${g.type} · ${g.rooms.length} salles · ${g.niv} · ${g.age}</small><span>${g.pitch}</span></span></button>`).join('')}</div></div></section>
    <section class="how"><div class="wrap"><h2>Comment jouer</h2><ol><li><b>Ouvrez le site sur la télé</b>Avec son navigateur, un ordinateur branché en HDMI ou la recopie d’écran.</li><li><b>Scannez le code</b>Jusqu’à six téléphones, sans application ni compte. À distance aussi, en appel vidéo.</li><li><b>Jouez votre rôle</b>Lampe UV, livre à indices, loupe, talkie, crochetage, montre : chacun voit ou fait ce que les autres ne peuvent pas.</li></ol></div></section>
    <footer><div class="wrap">Pas de télé sous la main ? Chaque jeu se joue aussi sur un seul téléphone, tablette ou ordinateur.</div></footer>`;
    $('#voir').onclick = () => $('#jeux').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); $('#rej').onclick = () => join(); if (ok) $('#rep').onclick = () => (sv.S.code ? tele : solo)(0, 0, sv.S);
    app.querySelectorAll('[data-g]').forEach(b => b.onclick = () => choix(b.dataset.g, 'normal'));
    const st = new Stage($('#demo')); st.room(GAMES[4].rooms[5]); const pos = t => { st.light('a', 800 + Math.cos(t) * 130, 400 + Math.sin(t * 1.3) * 90, { nu: 1 }); st.light('b', 480 + Math.sin(t * .7) * 330, 740 + Math.cos(t) * 30, { nu: 1 }); }; pos(1); if (!calm) { const iv = setInterval(() => { if (!st.el.isConnected) return clearInterval(iv); pos(Date.now() / 1900); }, 40); }
  }
  function choix(id, pace) {
    const g = game(id), rec = (store.get('rec') || {})[id + '2-' + pace];
    dlg.innerHTML = `<div class="box" role="dialog" aria-modal="true" aria-label="${g.n}" style="--c:${g.c}"><h2>${g.n}</h2><p>${g.pitch}</p><div class="seg">${Object.entries(PACE).map(([k, v]) => `<button data-p="${k}" class="${k === pace ? 'on' : ''}" aria-pressed="${k === pace}">${v[0]}<small>${dur(g, k)} min</small></button>`).join('')}</div>${rec ? `<p>Votre record : ${mmss(rec)}</p>` : ''}<div class="col"><button class="go" id="btv" ${apercu ? 'disabled' : ''}>Cet écran est la télé<small>Les joueurs rejoignent avec leur téléphone</small></button><button class="${apercu ? 'go' : ''}" id="bs" style="${apercu ? '' : 'background:var(--deep)'}">Jouer sur cet écran<small>Tout au même endroit, seul ou à plusieurs autour</small></button><button class="ghost" id="bx">Retour</button></div>${apercu ? '<p class="warn">Le mode télé et téléphones marche une fois le jeu mis en ligne. Dans cet aperçu, on joue sur un seul écran.</p>' : ''}</div>`;
    dlg.querySelectorAll('[data-p]').forEach(b => b.onclick = () => choix(id, b.dataset.p)); $('#btv').onclick = () => tele(id, pace); $('#bs').onclick = () => solo(id, pace); $('#bx').onclick = () => { dlg.innerHTML = ''; }; dlg.onclick = e => { if (e.target === dlg) dlg.innerHTML = ''; }; $('#bs').focus({ preventScroll: true });
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') dlg.innerHTML = ''; });
  const c = new URLSearchParams(location.search).get('c'); c && !apercu ? join(c.toUpperCase().slice(0, 5)) : home();
}
