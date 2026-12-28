{
/* « Jardin » : un mot de français par jour, interface en persan. Tout est gardé sur l'appareil (clé « jardin-fr »). */
const CLE = "jardin-fr", DELAIS = [0, 1, 2, 4, 9, 21, 45], PLUS = 2; // jours avant la prochaine révision selon le niveau ; mots bonus par jour
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const num = (n) => n.toLocaleString("fa-IR", { useGrouping: false });
const typo = (t) => t.replace(/ (?=[?!:;»])/g, "\u00a0").replace(/« /g, "«\u00a0"); // espaces insécables du français
const fr = (t, c = "") => `<bdi lang="fr" dir="ltr"${c && ` class="${c}"`}>${esc(typo(t))}</bdi>`;
/* Texte persan contenant des bouts de français : chaque bout est isolé pour garder le bon sens de lecture */
const mixte = (t) => String(t).split(/(\p{Script=Latin}(?:[\p{Script=Latin}'’ -]*\p{Script=Latin})?(?: [?!])?)/u).map((b, i) => i % 2 ? fr(b) : esc(b)).join("");
const jourDe = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const auj = () => jourDe(new Date()), dans = (n) => { const d = new Date(); d.setHours(12); d.setDate(d.getDate() + n); return jourDe(d); };
const melange = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

const NEUF = () => ({ v: 1, nom: "", accueil: false, pron: true, mots: {}, jours: [], nouveaux: { d: "", n: 0 } });
function valide(o) {
  if (!o || o.v !== 1 || !o.mots || typeof o.mots !== "object" || o.appli !== CLE) return null;
  const e = { ...NEUF(), nom: String(o.nom || "").slice(0, 30), accueil: !!o.accueil, pron: o.pron !== false };
  for (const m of MOTS) { const x = o.mots[m.id]; if (!x) break; e.mots[m.id] = { n: Math.min(6, Math.max(1, x.n | 0)), du: /^\d{4}-\d\d-\d\d$/.test(x.du) ? x.du : auj(), dit: !!x.dit }; }
  e.jours = Array.isArray(o.jours) ? o.jours.filter((d) => /^\d{4}-\d\d-\d\d$/.test(d)) : [];
  if (o.nouveaux?.d) e.nouveaux = { d: String(o.nouveaux.d), n: o.nouveaux.n | 0 };
  return e;
}
let E; try { E = valide(JSON.parse(localStorage.getItem(CLE))) || NEUF(); } catch { E = NEUF(); }
let gardeOk = true;
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify({ appli: CLE, ...E })); } catch { if (gardeOk) info("این مرورگر پیشرفت شما را نگه نمی‌دارد."); gardeOk = false; } };
const appris = () => MOTS.filter((m) => E.mots[m.id]);
const soif = () => appris().filter((m) => E.mots[m.id].du <= auj());
const nouveauxDuJour = () => E.nouveaux.d === auj() ? E.nouveaux.n : 0;
const prochain = () => MOTS[appris().length];
const stade = (m) => Math.min(5, E.mots[m.id]?.n || 0);
const personne = (t) => mixte(t.replaceAll("{x}", () => E.nom || "یکی از عزیزانتان"));
const marquerJour = () => { if (!E.jours.includes(auj())) E.jours.push(auj()); };

let tInfo; function info(t) { const i = $("#info"); i.textContent = t; i.classList.add("vu"); (feuille.open ? feuille : document.body).append(i); clearTimeout(tInfo); tInfo = setTimeout(() => i.classList.remove("vu"), 3600); }
const dire = (cle, lent) => Voix.dire(cle, lent).catch((e) => { if (e?.name !== "AbortError") info(e?.name === "NotAllowedError" ? "برای شنیدن، دکمهٔ «گوش کنید» را بزنید." : "صدا پخش نشد."); });
const ecoute = (cle) => `<div class="ecoute"><button data-dire="${cle}">گوش کنید</button><button data-dire="${cle}" data-lent="1">آهسته</button></div>`;
document.addEventListener("click", (e) => { const b = e.target.closest("[data-dire]"); if (b) dire(b.dataset.dire, b.dataset.lent); });
const jetons = (t) => t.split(/\s+/).filter((w) => /\p{L}/u.test(w)).map((w) => w.replace(/[.,!?]/g, "")).map((w, i) => i ? w : w[0].toLowerCase() + w.slice(1));
const motAMot = (m) => `<div class="mam" lang="fr" dir="ltr" role="group" aria-label="کلمه به کلمه">${jetons(m.pfr).map((w, i) => `<span><b>${esc(w)}</b><i lang="fa" dir="rtl">${m.lit[i]}</i></span>`).join("")}</div>`;
const carteMot = (m) => `<div class="vedette"><p class="mot">${fr(m.fr)}</p><p class="pr">${m.pr}</p><p class="sens">${m.fa}</p>${ecoute("m" + m.id)}</div>`;
const cartePhrase = (m) => `<div class="vedette"><p class="mot phrase">${fr(m.pfr)}</p><p class="pr">${m.ppr}</p><p class="sens">${m.pfa}</p>${ecoute("p" + m.id)}</div>`;

/* ---------- Écrans ---------- */
let vue = "jour";
const VUES = { jour: vueJour, jardin: vueJardin, reglages: vueReglages }, montrer = () => VUES[vue]();
function aller(v, focus) {
  vue = VUES[v] ? v : "jour";
  $$("#onglets button").forEach((b) => b.dataset.vue === vue ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  montrer();
  if (focus) { scrollTo(0, 0); $("#vue").focus({ preventScroll: true }); }
}
$("#onglets").onclick = (e) => { const b = e.target.closest("button"); if (b) aller(b.dataset.vue, true); };

function vueJour() {
  const h = new Date().getHours(), nuit = h < 7 || h >= 20, faits = nouveauxDuJour(), nb = appris().length, p = prochain(), sec = soif();
  const m = faits ? MOTS[nb - 1] : p || MOTS[nb - 1], neuf = !faits && p, x = E.mots[m.id];
  const plantes = appris().slice(-24).sort((a, b) => stade(a) - stade(b)).slice(-8).map((q) => [q.massif, stade(q), E.mots[q.id].dit]);
  $("#vue").innerHTML = `<div class="jour"><section class="scene ${nuit ? "nuit" : ""}">${arche(plantes, nuit)}
    <div class="mot-scene${m.fr.length > 9 ? " long" : ""}"><p>${fr(m.fr)}</p>${neuf ? "" : `<p>${m.fa}</p>`}</div></section>
  <section class="panneau">
    ${neuf ? `<h1>${nb ? `کلمهٔ شمارهٔ ${num(m.id)}` : "اولین کلمهٔ شما"}</h1><p>${nb % 10 ? "باغچهٔ" : "باغچهٔ تازه:"} «${MASSIFS[m.massif].nom}». به‌زودی یاد می‌گیرید: ${MASSIFS[m.massif].but}.</p>
      <button class="btn large" id="b-decouvrir">کلمه را ببینید</button>`
    : `<h1>${p ? "کلمهٔ امروز کاشته شد" : "هر ۹۰ کلمه را کاشتید"}</h1>
      <div class="carte"><h3>کار امروز شما</h3><p>${personne(m.mission)}</p><p class="phr">${fr(m.pfr)}</p>${ecoute("p" + m.id)}
      ${x.dit ? `<p class="verdict ok">آفرین! یک بلبل روی گیاهتان نشست.</p>` : `<button class="btn" id="b-dit">گفتم!</button>`}</div>`}
    ${sec.length && (neuf ? sec.length > 3 : 1) ? `<div class="carte soif"><p><b>${num(sec.length)} گیاه تشنه است.</b><br><span class="doux">چند سؤال کوتاه، تا یادتان نرود.</span></p><button class="btn clair" id="b-arroser">آب بدهید</button></div>` : ""}
    ${!neuf && !sec.length ? `<div class="rang">${p && faits <= PLUS ? `<button class="btn clair" id="b-plus">یک کلمهٔ دیگر</button>` : ""}<button class="btn clair" id="b-rejouer">دوباره بازی</button></div>` : ""}
  </section></div>`;
  $("#b-decouvrir")?.addEventListener("click", () => E.accueil ? seance(p) : accueil(() => seance(p)));
  $("#b-plus")?.addEventListener("click", () => seance(p));
  $("#b-dit")?.addEventListener("click", () => { x.dit = true; garder(); vueJour(); info("آفرین! یک بلبل روی گیاهتان نشست."); });
  $("#b-arroser")?.addEventListener("click", arroser);
  $("#b-rejouer")?.addEventListener("click", arroser);
}

function vueJardin() {
  const a = appris(), sec = soif().length, fleurs = a.filter((m) => stade(m) >= 5).length, dits = a.filter((m) => E.mots[m.id].dit).length;
  $("#vue").innerHTML = `<div class="jardin"><h1>باغ شما</h1>
  <div class="chiffres">${[[a.length, "کلمهٔ کاشته‌شده"], [fleurs, "گل باز شده"], [dits, "کلمهٔ گفته‌شده"], [E.jours.length, "روز در باغ"]].map(([n, t]) => `<p><b>${num(n)}</b>${t}</p>`).join("")}</div>
  ${a.length ? `<div class="rang"><button class="btn" id="b-arroser">${sec ? `به ${num(sec)} گیاه آب بدهید` : "با کلمه‌هایم بازی کنم"}</button></div>` : `<p>باغ هنوز خالی است. اولین کلمه را ببینید تا اولین جوانه بروید.</p>`}
  <div class="massifs">${MASSIFS.map((f, i) => { const l = MOTS.slice(i * 10, i * 10 + 10), ouvert = E.mots[l[0].id];
    return `<section class="massif ${ouvert ? "" : "futur"}"><header><h3>${f.nom}</h3><p>${E.mots[l[9].id] ? "حالا بلدید" : "برای"}: ${f.but}.</p></header>${ouvert ? `<div class="plantes" dir="ltr">${l.map((m) => E.mots[m.id] ? `<button data-mot="${m.id}" aria-label="${esc(m.fr)}، ${m.fa}">${svgPlante(i, stade(m), E.mots[m.id].dit)}<span lang="fr">${esc(m.fr)}</span></button>` : `<div aria-hidden="true">${svgPlante(i, 0)}</div>`).join("")}</div>` : ""}</section>`; }).join("")}</div></div>`;
  $("#b-arroser")?.addEventListener("click", arroser);
  $$("[data-mot]").forEach((b) => b.onclick = () => fiche(MOTS[b.dataset.mot - 1]));
}

function vueReglages() {
  const guide = [...new Map(Object.values(SONS).map(([g, t]) => [t, g])).entries()];
  $("#vue").innerHTML = `<div class="reglages"><h1>تنظیمات</h1>
  <section class="carte"><label for="nom">با چه کسی فرانسوی حرف می‌زنید؟<input type="text" id="nom" dir="auto" maxlength="30" autocomplete="off" placeholder="نام او" value="${esc(E.nom)}"></label><p class="doux">این نام در کارهای روزانه می‌آید و فقط روی همین دستگاه می‌ماند.</p>
    <label class="coche"><input type="checkbox" id="pron" ${E.pron ? "checked" : ""}>نمایش تلفظ با حروف فارسی در بازی‌ها</label><p class="doux">وقتی خواندن فرانسوی برایتان آسان شد، آن را خاموش کنید.</p></section>
  <section class="carte hors-apercu"><h2>صدای یک عزیز</h2><p>صداها ساختگی‌اند. از یک نفر که فرانسوی زبان مادری اوست بخواهید کلمه‌ها را بخواند؛ صدای او در همهٔ برنامه جای صدای ساختگی را می‌گیرد.</p><p class="doux">${num(Voix.cles.size)} صدای ضبط‌شده از ${num(MOTS.length * 2)}.</p><button class="btn" id="b-enr">ضبط صدا</button></section>
  <section class="carte"><h2>تلفظ فرانسوی</h2><dl class="sons">${guide.map(([t, g]) => `<dt>${fr(g)}</dt><dd>${t}</dd>`).join("")}<dt>${fr("r")}</dt><dd>نزدیک به «غ»، از ته گلو</dd></dl><p class="doux">حرف آخر خیلی از کلمه‌ها خوانده نمی‌شود. تلفظ فارسی فقط کمک است؛ همیشه به صدا گوش کنید.</p></section>
  <section class="carte hors-apercu"><h2>نسخهٔ پشتیبان</h2><p>پیشرفت شما و صداها فقط روی همین دستگاه‌اند. گاهی یک فایل پشتیبان نگه دارید.</p><div class="rang"><button class="btn clair" id="b-sauver">ذخیرهٔ فایل</button><button class="btn clair" id="b-relire">بازگرداندن فایل</button></div><input type="file" id="fichier" accept=".json,application/json" hidden>
    <button class="lien" id="b-zero">شروع دوباره از اول</button></section>
  <section class="carte"><h2>دربارهٔ برنامه</h2><p>${fr("Jardin")} یعنی باغ. هر کلمه‌ای که یاد می‌گیرید، گیاهی در باغ شماست.</p><p class="doux">متن‌ها با کمک هوش مصنوعی نوشته شده‌اند. صدا: Piper، ${fr("siwis")} (CC BY 4.0). قلم‌ها: Lalezar و Vazirmatn (SIL OFL).</p></section></div>`;
  $("#nom").oninput = (e) => { E.nom = e.target.value.trim().slice(0, 30); garder(); };
  $("#pron").onchange = (e) => { E.pron = e.target.checked; garder(); };
  $("#b-enr").onclick = () => enregistrer(MOTS.find((m) => !Voix.cles.has("m" + m.id) || !Voix.cles.has("p" + m.id)) || MOTS[0]);
  $("#b-sauver").onclick = async () => {
    try { const b = new Blob([JSON.stringify({ appli: CLE, ...E, voix: await Voix.exporter().catch(() => ({})) })], { type: "application/json" }), a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = `jardin-${auj()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); info("فایل آماده شد: پوشهٔ دانلودها را ببینید."); }
    catch { info("فایل ساخته نشد."); }
  };
  $("#b-relire").onclick = () => $("#fichier").click();
  $("#fichier").onchange = async (e) => {
    const f = e.target.files[0]; e.target.value = ""; if (!f) return;
    try { const o = JSON.parse(await f.text()), n = valide(o); if (!n) throw 0;
      demander("این فایل بازگردانده شود؟", `در این فایل ${num(Object.keys(n.mots).length)} کلمه هست. جای پیشرفت فعلی شما (${num(appris().length)} کلمه) را می‌گیرد.`, "بازگردان", async () => { E = n; garder(); let ok = true; await Voix.importer(o.voix).catch(() => ok = false); aller("jardin", true); info(ok ? "باغ شما برگشت." : "باغ برگشت، ولی صداها نه."); });
    } catch { info("این فایل، پشتیبان این برنامه نیست."); }
  };
  $("#b-zero").onclick = () => demander("از اول شروع کنیم؟", "همهٔ کلمه‌های کاشته‌شده پاک می‌شوند. صداهای ضبط‌شده می‌مانند.", "باغم را پاک کن", () => { E = { ...NEUF(), nom: E.nom, accueil: true, pron: E.pron }; garder(); aller("jour", true); });
}

/* ---------- Feuille ---------- */
const feuille = $("#feuille");
function ouvrir(html) {
  const i = $("#info", feuille); if (i) document.body.append(i);
  feuille.innerHTML = html;
  if (!feuille.open) feuille.showModal();
  feuille.scrollTop = 0; feuille.focus({ preventScroll: true });
  $(".fermer", feuille)?.addEventListener("click", () => feuille.close());
}
feuille.tabIndex = -1;
feuille.addEventListener("close", () => { Voix.taire(); if (Voix.enCours) Voix.arreter(); document.body.append($("#info")); feuille.innerHTML = ""; montrer(); });
const HAUT = (pas, sur, titre) => `<div class="haut"><button class="fermer" aria-label="بستن">×</button>${sur ? `<div class="pas" role="img" aria-label="مرحلهٔ ${num(pas)} از ${num(sur)}">${Array.from({ length: sur }, (_, i) => `<i class="${i < pas ? "fait" : ""}"></i>`).join("")}</div>` : `<h3>${titre}</h3>`}</div>`;
function demander(titre, texte, oui, f) {
  ouvrir(`<div class="f">${HAUT(0, 0, titre)}<div class="corps"><p>${esc(texte)}</p></div><div class="bas"><button class="btn large" id="b-oui">${oui}</button><button class="btn clair large" id="b-non">نه، برگرد</button></div></div>`);
  $("#b-non").onclick = () => feuille.close(); $("#b-oui").onclick = () => { feuille.close(); f(); };
}
function accueil(suite) {
  ouvrir(`<div class="f">${HAUT(0, 0, "به باغ خوش آمدید")}<form class="corps" id="f-nom"><p>هر روز یک کلمهٔ فرانسوی می‌کارید. آن را می‌شنوید، با آن بازی می‌کنید و بعد به یکی از عزیزانتان می‌گویید.</p><p>اگر یک روز نیامدید، هیچ چیز از دست نمی‌رود. باغ منتظر شماست.</p>
  <label for="nom1">با چه کسی فرانسوی حرف می‌زنید؟<input type="text" id="nom1" dir="auto" maxlength="30" autocomplete="off" placeholder="نام او (اختیاری)"></label><button class="btn large">شروع کنیم</button></form></div>`);
  $("#f-nom").onsubmit = (e) => { e.preventDefault(); E.nom = $("#nom1").value.trim(); E.accueil = true; garder(); suite(); };
}

/* ---------- Séance du jour : mot, phrase, jeu, mission ---------- */
function seance(m) {
  const l = SONS[m.id], suivant = (f) => $("#b-suite").onclick = f;
  const e1 = () => { ouvrir(`<div class="f">${HAUT(1, 4)}<div class="corps centre">${carteMot(m)}<p>${mixte(m.note)}</p>
    ${l ? `<div class="lettre">${fr(l[0])}<p><b>صدای امروز</b><br>${l[1]}. آن را در کلمه پیدا کنید.</p></div>` : ""}</div><div class="bas"><button class="btn large" id="b-suite">جمله را ببینید</button></div></div>`); dire("m" + m.id); suivant(e2); };
  const e2 = () => { ouvrir(`<div class="f">${HAUT(2, 4)}<div class="corps centre">${cartePhrase(m)}${motAMot(m)}<p class="doux">گوش کنید، بعد سه بار با صدای بلند تکرار کنید.</p></div><div class="bas"><button class="btn large" id="b-suite">تکرار کردم، بازی کنیم</button></div></div>`); dire("p" + m.id); suivant(e3); };
  const e3 = () => { const avant = melange(soif()).sort((a, b) => E.mots[a.id].n - E.mots[b.id].n).slice(0, 5); let anciens = avant; if (avant.length < 3) anciens = [...avant, ...melange(appris().filter((x) => !avant.includes(x))).slice(0, 3 - avant.length)];
    jouer([[m, "ecoute"], ...anciens.map((x) => [x]), [m, "ordre"]], [3, 4], e4, m); };
  const e4 = () => {
    E.mots[m.id] = { n: 1, du: dans(1), dit: false }; E.nouveaux = { d: auj(), n: nouveauxDuJour() + 1 }; marquerJour(); garder();
    ouvrir(`<div class="f">${HAUT(4, 4)}<div class="corps centre">${svgPlante(m.massif, 1, false, "pousse petite").replace("0 0 100 96", "20 52 60 40")}<h2>«${fr(m.fr)}» کاشته شد</h2>${m.id % 10 ? "" : `<p><b>این باغچه کامل شد!</b> حالا بلدید: ${MASSIFS[m.massif].but}.</p>`}<p class="mission">${personne(m.mission)}</p></div><div class="bas"><button class="btn large" id="b-suite">انجامش می‌دهم</button></div></div>`);
    suivant(() => feuille.close());
  };
  e1();
}
function arroser() {
  let l = melange(soif()).sort((a, b) => E.mots[a.id].n - E.mots[b.id].n).slice(0, 8);
  if (!l.length) l = melange(appris()).slice(0, 6);
  if (!l.length) return;
  const q = l.map((m) => [m]); if (appris().length >= 6) q.splice(Math.min(3, q.length), 0, [null, "son"]);
  jouer(q, null, (bon, total) => {
    marquerJour(); garder(); const r = soif().length;
    ouvrir(`<div class="f">${HAUT(0, 0, "باغ آب خورد")}<div class="corps centre">${svgPlante(l[0].massif, stade(l[0]), E.mots[l[0].id].dit, "pousse")}<h2>${num(bon)} جواب درست از ${num(total)}</h2><p>${bon === total ? "آفرین! گیاهانتان خوب بزرگ شدند." : "کلمه‌های سخت فردا برمی‌گردند. همین‌طور در یاد می‌مانند."}</p></div><div class="bas">${r ? `<button class="btn large" id="b-encore">باز هم آب بدهید (${num(r)})</button>` : ""}<button class="btn clair large" id="b-suite">تمام</button></div></div>`);
    $("#b-suite").onclick = () => feuille.close(); $("#b-encore")?.addEventListener("click", arroser);
  });
}

/* ---------- Jeux ---------- */
function noter(m, bon) {
  const x = E.mots[m.id]; if (!x) return;
  if (!bon) { x.n = Math.max(1, x.n - 1); x.du = dans(1); }
  else if (x.du <= auj()) { x.n = Math.min(6, x.n + 1); x.du = dans(DELAIS[x.n]); }
  garder();
}
function leurres(m, n) {
  const ex = new Set([m.id, ...PROCHES.filter((g) => g.includes(m.id)).flat()]);
  const l = melange(appris().filter((x) => !ex.has(x.id))).slice(0, n);
  for (const x of melange(MOTS.slice(0, Math.max(12, appris().length + 6)))) if (l.length < n && !ex.has(x.id) && !l.includes(x)) l.push(x);
  return l;
}
function typeDe(m) {
  const n = E.mots[m.id]?.n || 1, o = n <= 1 ? ["ecoute", "sens"] : n === 2 ? ["sens", "lire", "ordre"] : n === 3 ? ["ecoute", "lire", "ordre", "voix"] : ["voix", "ordre", "voix", "lire"];
  const t = o[Math.random() * o.length | 0];
  return t === "ordre" && jetons(m.pfr).length < 3 ? "sens" : t;
}
/* file : [mot, type?]. La première réponse à chaque question compte ; une question ratée revient à la fin, sans être notée. */
function jouer(file, etape, fin, neuf) {
  const total = file.length, vus = new Set(); let bons = 0, fait = 0;
  file = file.map(([m, t]) => ({ m, t: t === "ordre" && jetons(m.pfr).length < 3 ? "sens" : t || typeDe(m) }));
  const haut = () => etape ? HAUT(...etape) : HAUT(fait, total);
  const suite = () => file.length ? poser(file.shift()) : fin(bons, total);
  function verdict(q, bon, rappel) {
    if (!q.bis) { fait++; if (bon) bons++; if (q.m && q.m !== neuf && !vus.has(q.m.id)) { vus.add(q.m.id); noter(q.m, bon); } }
    if (!bon) file.push({ ...q, bis: true });
    const z = $(".bas", feuille);
    z.innerHTML = `<p class="verdict ${bon ? "ok" : "non"}" role="status">${bon ? ["آفرین!", "درست است!", "عالی!"][Math.random() * 3 | 0] : "هنوز نه."}</p>${rappel ? `<p>${rappel}</p>` : ""}<button class="btn large" id="b-suite">ادامه</button>`;
    $("#b-suite").onclick = suite; $("#b-suite").focus({ preventScroll: true }); z.scrollIntoView({ block: "nearest" });
    if (q.m) dire((q.t === "ordre" ? "p" : "m") + q.m.id);
  }
  const rappel = (m) => `<b>${fr(m.fr)}</b>: ${m.fa}`;
  function choix(q, titre, corps, options, duo) { // options : [html, juste?]
    ouvrir(`<div class="f">${haut()}<div class="corps centre"><h2>${titre}</h2>${corps}<div class="choix ${duo ? "duo" : ""}">${options.map((o) => `<button>${o[0]}</button>`).join("")}</div></div><div class="bas"></div></div>`);
    const b = $$(".choix button", feuille);
    b.forEach((x, i) => x.onclick = () => { b.forEach((y, j) => { y.disabled = true; if (options[j][1]) y.classList.add("juste"); }); if (!options[i][1]) x.classList.add("faux"); verdict(q, !!options[i][1], q.m ? rappel(q.m) : q.r); });
  }
  function poser(q) {
    const m = q.m;
    if (q.t === "son") {
      const l = melange(Object.entries(SONS).filter(([id]) => E.mots[id]).map(([, x]) => x)), x = l[0], o = [x];
      for (const y of l) if (o.length < 4 && !o.some((z) => z[1] === y[1])) o.push(y);
      q.r = `${fr(x[0])}: ${x[1]}.`;
      return choix(q, `کدام نوشته این صدا را دارد؟`, `<div class="vedette"><p class="sens"><b>${x[1]}</b></p></div>`, melange(o).map((y) => [fr(y[0], "gros"), y === x]), true);
    }
    const opt = () => melange([m, ...leurres(m, 3)]);
    if (q.t === "ecoute") { choix(q, "چه می‌شنوید؟", `<div class="vedette">${ecoute("m" + m.id)}</div>`, opt().map((x) => [x.fa, x === m])); return dire("m" + m.id); }
    if (q.t === "lire") return choix(q, "معنی این کلمه چیست؟", `<div class="vedette"><p class="mot">${fr(m.fr)}</p>${E.pron && (E.mots[m.id]?.n || 0) < 4 ? `<p class="pr">${m.pr}</p>` : ""}</div>`, opt().map((x) => [x.fa, x === m]));
    if (q.t === "sens") return choix(q, `به فرانسوی چه می‌گویید: «${m.fa}»`, "", opt().map((x) => [`${fr(x.fr, "gros")}${E.pron ? x.pr : ""}`, x === m]), true);
    if (q.t === "voix") {
      ouvrir(`<div class="f">${haut()}<div class="corps centre"><h2>با صدای بلند بگویید</h2><div class="vedette"><p class="sens"><b>${m.pfa}</b></p></div><p class="doux">با کلمهٔ «${m.fa}». قبل از دیدن جواب، واقعاً فکر کنید.</p></div><div class="bas"><button class="btn large" id="b-voir">جواب را ببینید</button></div></div>`);
      return void ($("#b-voir").onclick = () => {
        $(".vedette", feuille).outerHTML = cartePhrase(m); dire("p" + m.id);
        $(".bas", feuille).innerHTML = `<div class="rang"><button class="btn clair" id="b-rate">هنوز نه</button><button class="btn" id="b-su">بلد بودم</button></div>`;
        $("#b-su").onclick = () => verdict(q, true, ""); $("#b-rate").onclick = () => verdict(q, false, rappel(m));
      });
    }
    // remettre la phrase en ordre (de gauche à droite)
    const but = jetons(m.pfr); let pi = melange(but.map((w, i) => i)); if (pi.every((v, i) => v === i)) pi.reverse();
    const mis = [];
    ouvrir(`<div class="f">${haut()}<div class="corps centre"><h2>جمله را مرتب کنید</h2><p class="sens">${m.pfa}</p>${ecoute("p" + m.id)}<p class="doux">از چپ به راست</p><div class="reponse" lang="fr" dir="ltr" role="group" aria-label="جملهٔ شما"></div><div class="pioche" lang="fr" dir="ltr">${pi.map((i) => `<button data-i="${i}">${esc(but[i])}</button>`).join("")}</div></div><div class="bas"><button class="btn large" id="b-verif" disabled>بررسی</button></div></div>`);
    const dessine = () => { $(".reponse", feuille).innerHTML = mis.map((i, k) => `<button data-k="${k}">${esc(but[i])}</button>`).join(""); $$(".pioche button", feuille).forEach((b) => b.disabled = mis.includes(+b.dataset.i)); $("#b-verif").disabled = mis.length < but.length; };
    $(".pioche", feuille).onclick = (e) => { const b = e.target.closest("button"); if (b && !mis.includes(+b.dataset.i)) { mis.push(+b.dataset.i); dessine(); } };
    $(".reponse", feuille).onclick = (e) => { const b = e.target.closest("button"); if (b && $("#b-verif")) { mis.splice(+b.dataset.k, 1); dessine(); } };
    $("#b-verif").onclick = () => verdict(q, mis.map((i) => but[i]).join(" ") === but.join(" "), `<b>${fr(m.pfr)}</b>`);
  }
  suite();
}

/* ---------- Fiche d'un mot, enregistrement ---------- */
function fiche(m) {
  const x = E.mots[m.id], j = Math.round((new Date(x.du + "T12:00") - new Date(auj() + "T12:00")) / 864e5);
  ouvrir(`<div class="f">${HAUT(0, 0, `کلمهٔ شمارهٔ ${num(m.id)}`)}<div class="corps">${carteMot(m)}<p>${mixte(m.note)}</p>${cartePhrase(m)}${motAMot(m)}
    <p><b>کار شما:</b> ${personne(m.mission)}</p><p class="doux">${j <= 0 ? "این گیاه تشنه است." : `آبیاری بعدی: ${j === 1 ? "فردا" : `${num(j)} روز دیگر`}.`}</p></div>
    <div class="bas">${x.dit ? "" : `<button class="btn large" id="b-dit">این را واقعاً گفتم!</button>`}<button class="btn clair large hors-apercu" id="b-voix">ضبط صدای یک عزیز</button></div></div>`);
  $("#b-dit")?.addEventListener("click", () => { x.dit = true; garder(); fiche(m); info("یک بلبل روی گیاهتان نشست."); });
  $("#b-voix").onclick = () => enregistrer(m);
}
function enregistrer(m) {
  if (Voix.enCours) Voix.arreter();
  const ligne = (t, f) => `<div class="enr"><p class="phr">${fr(f)}</p><div class="rang"><button class="btn clair" data-enr="${t}">ضبط</button><button class="btn clair" data-dire="${t}">گوش کنید</button></div>${Voix.cles.has(t) ? `<button class="lien" data-ote="${t}">برگشت به صدای ساختگی</button>` : ""}</div>`;
  ouvrir(`<div class="f">${HAUT(0, 0, `صدا: کلمهٔ ${num(m.id)} از ${num(MOTS.length)}`)}<div class="corps"><p>«ضبط» را بزنید، با صدای بلند بخوانید، و برای پایان دوباره بزنید.</p><p lang="fr" dir="ltr" class="doux">Touchez « ضبط », lisez à voix haute, touchez encore pour finir.</p>${ligne("m" + m.id, m.fr)}${ligne("p" + m.id, m.pfr)}</div>
    <div class="bas"><div class="rang"><button class="btn clair" id="b-prec" ${m.id > 1 ? "" : "disabled"}>قبلی</button><button class="btn" id="b-suite">${m.id < MOTS.length ? "بعدی" : "تمام"}</button></div></div></div>`);
  $("#b-prec").onclick = () => enregistrer(MOTS[m.id - 2]); $("#b-suite").onclick = () => m.id < MOTS.length ? enregistrer(MOTS[m.id]) : feuille.close();
  $$("[data-ote]", feuille).forEach((b) => b.onclick = async () => { await Voix.effacer(b.dataset.ote).catch(() => {}); enregistrer(m); });
  $$("[data-enr]", feuille).forEach((b) => b.onclick = async () => {
    const autres = $$("button", feuille).filter((x) => x !== b && !x.classList.contains("fermer"));
    if (Voix.enCours) { b.disabled = true; try { await Voix.arreter(b.dataset.enr); enregistrer(m); info("صدا ضبط شد."); } catch { enregistrer(m); info("صدا ذخیره نشد."); } return; }
    b.disabled = true;
    try { await Voix.demarrer(); if (!b.isConnected) return Voix.arreter(); b.textContent = "پایان"; b.classList.add("actif"); autres.forEach((x) => x.disabled = true); }
    catch { info("میکروفون در دسترس نیست. اجازهٔ مرورگر را بررسی کنید."); }
    b.disabled = false;
  });
}

document.addEventListener("visibilitychange", () => { if (!document.hidden && !feuille.open && vue !== "reglages") montrer(); });
aller("jour");
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
navigator.storage?.persist?.().catch(() => {});
}
