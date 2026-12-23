// Liaison télé <-> téléphones, par deux chemins en même temps (les doublons sont ignorés) :
//  1. direct entre appareils (WebRTC), mise en relation par le service public PeerJS, port 443 ;
//  2. relais MQTT publics, au cas où la connexion directe est impossible.
// Seuls les prénoms, les positions des lampes et l'état du jeu y passent.
window.NET = (() => {
  const RELAIS = window.SC_BROKERS || ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
  const charge = (nom, f) => window[nom] ? Promise.resolve() : new Promise((ok, ko) => {
    const s = document.createElement('script'); s.src = 'vendor/' + f; s.onload = ok; s.onerror = ko; document.head.append(s);
  });

  function relais(code, role, recu, etat) {
    const base = 'sousclef/v1/' + code + '/', mine = base + role, other = base + (role === 'h' ? 'p' : 'h'), up = new Set(), k = Math.random().toString(36).slice(2, 9);
    const cs = RELAIS.map((u, i) => {
      const c = mqtt.connect(u, { clientId: 'sc_' + k + i, clean: true, keepalive: 20, reconnectPeriod: 2500, connectTimeout: 8000, queueQoSZero: false });
      c.on('connect', () => c.subscribe(other, { qos: 0 }, e => { if (!e) { up.add(i); etat(); } }));
      c.on('close', () => { if (up.delete(i)) etat(); });
      c.on('error', () => { });
      c.on('message', (t, b) => recu(b.toString()));
      return c;
    });
    return { send: s => cs.forEach((c, i) => up.has(i) && c.publish(mine, s)), up: () => up.size > 0, close: () => cs.forEach(c => c.end(true)) };
  }

  function direct(code, role, recu, etat) {
    const id = 'sousclef-v1-' + code.toLowerCase(), conns = new Set(); let peer, pret = false, fini = false, tm;
    const plusTard = () => { clearTimeout(tm); if (!fini) tm = setTimeout(ouvre, 3000); };
    const suivre = c => {
      const mort = () => { if (conns.delete(c)) etat(); if (role === 'p') plusTard(); };
      c.on('open', () => { conns.add(c); etat(); }); c.on('data', d => recu(String(d))); c.on('close', mort); c.on('error', mort);
      c.on('iceStateChanged', s => { if (s === 'failed' || s === 'closed') { c.close(); mort(); } });
    };
    function ouvre() {
      if (fini) return; if (peer) { const p = peer; peer = null; p.destroy(); }
      const p = peer = role === 'h' ? new Peer(id, window.SC_PEER) : new Peer(window.SC_PEER);
      p.on('open', () => { if (p !== peer) return; if (role === 'h') { pret = true; etat(); } else { suivre(p.connect(id, { reliable: true, serialization: 'raw' })); tm = setTimeout(() => { if (!conns.size) ouvre(); }, 9000); } });
      p.on('connection', c => suivre(c));
      // Une coupure du service de mise en relation ne coupe pas les liaisons déjà ouvertes.
      p.on('disconnected', () => { if (p !== peer || fini) return; pret = false; etat(); setTimeout(() => { if (p === peer && !p.destroyed && p.disconnected) p.reconnect(); }, 2000); });
      p.on('error', () => { if (p !== peer || conns.size) return; pret = false; etat(); plusTard(); });
    }
    ouvre();
    return { send: s => conns.forEach(c => { if (c.open) c.send(s); }), up: () => role === 'h' ? pret || conns.size > 0 : conns.size > 0, close: () => { fini = true; clearTimeout(tm); if (peer) peer.destroy(); } };
  }

  return {
    // role : 'h' (télé) ou 'p' (téléphone)
    async open(code, role, onMsg, onStatus) {
      const seen = new Set(), me = Math.random().toString(36).slice(2, 9), voies = []; let n = 0, avant = 0;
      const recu = s => {
        let m; try { m = JSON.parse(s); } catch (e) { return; }
        if (!m || !m._ || seen.has(m._)) return;
        seen.add(m._); if (seen.size > 600) seen.delete(seen.values().next().value);
        onMsg(m);
      };
      const nb = () => voies.filter(v => v.up()).length;
      // Prévient à chaque nouvelle voie (pour se présenter à nouveau) et quand tout est coupé.
      const etat = () => setTimeout(() => { const k = nb(); if (k > avant || !k) onStatus(k > 0); avant = k; });
      const libs = await Promise.allSettled([charge('mqtt', 'mqtt.min.js'), charge('Peer', 'peerjs.min.js')]);
      if (libs.every(l => l.status === 'rejected')) throw new Error('liaison');
      if (window.Peer) voies.push(direct(code, role, recu, etat));
      if (window.mqtt) voies.push(relais(code, role, recu, etat));
      return {
        send(m) { const s = JSON.stringify({ ...m, _: me + (++n) }); voies.forEach(v => v.send(s)); },
        get up() { return nb() > 0; },
        close() { voies.forEach(v => v.close()); }
      };
    }
  };
})();
