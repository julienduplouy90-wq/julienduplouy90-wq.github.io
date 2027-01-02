/* Lecture des sons, et enregistrement d'une vraie voix qui remplace la voix de synthèse (IndexedDB, sur ce téléphone). */
const Voix = (() => {
  let base = null, lecteur = new Audio(), url = null, tour = 0, enr = null;
  const cles = new Set();
  const ouvrir = () => base ??= new Promise((ok, non) => {
    const r = indexedDB.open("bagh", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("voix");
    r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error);
  });
  const op = async (mode, f) => { const b = await ouvrir(); return new Promise((ok, non) => { const t = b.transaction("voix", mode), r = f(t.objectStore("voix")); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => non(t.error); }); };
  const pret = op("readonly", (s) => s.getAllKeys()).then((k) => k.forEach((x) => cles.add(x))).catch(() => {});
  async function dire(cle, lent) {
    const moi = ++tour; Radio.pause();
    lecteur.pause();
    await pret;
    let src = self.sonApercu ? await self.sonApercu(cle) : `audio/${cle}.mp3`; // sonApercu : seulement dans l'aperçu fabriqué par outils/apercu.mjs
    if (cles.has(cle)) try { const b = await op("readonly", (s) => s.get(cle)); if (url) URL.revokeObjectURL(url); src = url = URL.createObjectURL(b); } catch {}
    if (moi !== tour) return;
    lecteur.src = src; lecteur.defaultPlaybackRate = lecteur.playbackRate = lent ? .65 : 1;
    return lecteur.play();
  }
  async function demarrer() {
    Radio.pause();
    const flux = await navigator.mediaDevices.getUserMedia({ audio: true });
    const m = new MediaRecorder(flux), bouts = [];
    m.ondataavailable = (e) => e.data.size && bouts.push(e.data);
    enr = { m, fin: new Promise((ok) => m.onstop = () => { flux.getTracks().forEach((t) => t.stop()); ok(new Blob(bouts, { type: m.mimeType })); }) };
    lecteur.pause(); m.start();
  }
  async function arreter(cle) {
    if (!enr) return;
    const e = enr; enr = null; e.m.stop();
    const b = await e.fin;
    if (cle && b.size) { await op("readwrite", (s) => s.put(b, cle)); cles.add(cle); }
  }
  const lireB64 = (b) => new Promise((ok, non) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = non; r.readAsDataURL(b); });
  return {
    dire, demarrer, arreter, pret, cles, taire: () => { tour++; lecteur.pause(); },
    get enCours() { return !!enr; },
    effacer: async (cle) => { await op("readwrite", (s) => s.delete(cle)); cles.delete(cle); },
    exporter: async () => { const o = {}; for (const k of cles) o[k] = await lireB64(await op("readonly", (s) => s.get(k))); return o; },
    importer: async (o) => { for (const [k, d] of Object.entries(o || {})) if (/^[mp]\d+$/.test(k) && /^data:(audio|video)\//.test(d)) { const [t, x] = d.split(","), a = Uint8Array.from(atob(x), (c) => c.charCodeAt(0)); await op("readwrite", (s) => s.put(new Blob([a], { type: t.slice(5).replace(/;base64$/, "") }), k)); cles.add(k); } }
  };
})();
