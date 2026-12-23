// Liaison télé <-> téléphones par relais MQTT publics (aucun compte, aucun serveur à gérer).
// On se connecte à plusieurs relais à la fois : si l'un tombe, l'autre prend la suite.
// Seuls les prénoms, les positions des lampes et l'état du jeu y passent.
window.NET = (() => {
  const RELAIS = window.SC_BROKERS || ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
  const lib = () => window.mqtt ? Promise.resolve() : new Promise((ok, ko) => {
    const s = document.createElement('script'); s.src = 'vendor/mqtt.min.js'; s.onload = ok; s.onerror = ko; document.head.append(s);
  });
  return {
    // role : 'h' (télé) ou 'p' (téléphone)
    async open(code, role, onMsg, onStatus) {
      await lib();
      const base = 'sousclef/v1/' + code + '/', mine = base + role, other = base + (role === 'h' ? 'p' : 'h');
      const seen = new Set(), up = new Set(); let n = 0; const me = Math.random().toString(36).slice(2, 9);
      const cs = RELAIS.map((u, i) => {
        const c = mqtt.connect(u, { clientId: 'sc_' + me + i, clean: true, keepalive: 20, reconnectPeriod: 2500, connectTimeout: 8000, queueQoSZero: false });
        c.on('connect', () => c.subscribe(other, { qos: 0 }, e => { if (!e) { up.add(i); onStatus(true); } }));
        c.on('close', () => { up.delete(i); onStatus(up.size > 0); });
        c.on('error', () => { });
        c.on('message', (t, b) => {
          let m; try { m = JSON.parse(b.toString()); } catch (e) { return; }
          if (!m || !m._ || seen.has(m._)) return;
          seen.add(m._); if (seen.size > 600) seen.delete(seen.values().next().value);
          onMsg(m);
        });
        return c;
      });
      return {
        send(m) { const s = JSON.stringify({ ...m, _: me + (++n) }); cs.forEach((c, i) => up.has(i) && c.publish(mine, s)); },
        get up() { return up.size > 0; },
        close() { cs.forEach(c => c.end(true)); }
      };
    }
  };
})();
