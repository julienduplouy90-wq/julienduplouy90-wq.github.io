/* Lecteur du podcast : un seul son, qui continue quand on change d'écran ou qu'on verrouille le téléphone. */
const Radio = (() => {
  const a = new Audio(); let ep = null, url = null, tour = 0; a.preload = "metadata";
  const avis = new Set(), dit = () => avis.forEach((f) => f());
  for (const t of ["play", "pause", "timeupdate", "seeked", "ended", "durationchange"]) a.addEventListener(t, dit);
  async function jouer(e, depuis) {
    const moi = ++tour; Voix.taire();
    if (ep !== e) {
      a.pause(); ep = e; dit();
      let src = `audio/podcast/e${e.n}.mp3`;
      if (self.podcastApercu) { src = await self.podcastApercu(e.n); if (moi !== tour) return; if (url) URL.revokeObjectURL(url); url = src; } // seulement dans l'aperçu
      a.src = src;
      if ("mediaSession" in navigator && self.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata({ title: `${e.n}. ${e.titre}`, artist: "Le podcast du jardin", album: "Bâgh", artwork: [{ src: "icones/bagh-512.png", sizes: "512x512", type: "image/png" }] });
    }
    if (depuis !== undefined) aller(depuis);
    return a.play();
  }
  const aller = (s) => { const t = Math.max(0, Math.min(s, (ep?.duree || 0) - .5)); if (a.readyState) a.currentTime = t; else a.addEventListener("loadedmetadata", () => a.currentTime = t, { once: true }); };
  const saut = (n) => aller(a.currentTime + n);
  if ("mediaSession" in navigator) for (const [k, f] of [["play", () => a.play()], ["pause", () => a.pause()], ["seekbackward", () => saut(-15)], ["seekforward", () => saut(15)], ["seekto", (x) => aller(x.seekTime)]]) try { navigator.mediaSession.setActionHandler(k, f); } catch {}
  return { jouer, aller, saut, avis, pause: () => { tour++; a.pause(); }, get ep() { return ep; }, get temps() { return a.currentTime; }, get joue() { return !a.paused && !a.ended; }, vitesse: (v) => a.defaultPlaybackRate = a.playbackRate = v };
})();
