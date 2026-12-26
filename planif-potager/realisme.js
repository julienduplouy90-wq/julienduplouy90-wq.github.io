/* Le réalisme de la vue 3D (vue3d.js) : vraies matières et vraies feuilles photographiées (dossier matieres/, licence CC0, docs/SOURCES.md),
   horizon réel tout autour du jardin, ombre douce entre les plantes, feuilles que la lumière traverse,
   et, quand le mouvement est arrêté, une image qui s'affine toute seule jusqu'au rendu photo.
   Tout est facultatif : sans réseau la première fois, ou sur un appareil qui ne suit pas, la vue garde ses matières dessinées. */
function creerRealisme({ jeter }) {
  const MATIERES = "1"; // à changer si une image du dossier matieres/ change : l'appareil garde les siennes d'une version de l'appli à l'autre
  const NOMS = ["herbe", "terre", "terre-n", "bois", "bois-n", "tuile", "tuile-n", "ardoise", "dalles", "dalles-n", "pave", "beton", "gravier", "battue", "copeaux", "ecorce", "feuilles"];
  const images = new Map(); let T = null;
  function charger(nom) {
    if (!images.has(nom)) images.set(nom, new Promise((ok) => { const im = new Image(); im.onload = () => { im.pret = true; (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => ok(im)); }; im.onerror = () => { images.delete(nom); ok(null); }; im.src = `matieres/${nom}.webp?m=${MATIERES}`; im.nom = nom; pretes.set(nom, im); }));
    return images.get(nom);
  }
  const pretes = new Map(), image = (nom) => { const i = pretes.get(nom); return i && i.pret && i.naturalWidth ? i : null; };
  // Demande tout, et n'attend que `max` ms : ce qui manque reste dessiné cette fois-ci, et sera là à la prochaine ouverture.
  function preparer(genre, max) {
    const eco = navigator.connection && navigator.connection.saveData; if (eco) return Promise.resolve(false);
    const l = [...NOMS, "ciel-" + PHOTO_CIEL[genre], "horizon-" + PHOTO_CIEL[genre]].map(charger);
    return Promise.race([Promise.all(l), new Promise((f) => setTimeout(f, max))]).then(() => !!image("feuilles"));
  }
  const demarrer = (three) => { T = three; ombrageDoux(); };
  const texture = (im, couleur = true) => { const t = new T.Texture(im); t.wrapS = t.wrapT = T.RepeatWrapping; if (couleur) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; jeter(t); return t; };

  // Taille réelle des photos : nombre de motifs par mètre, comparé à celui de la matière dessinée qu'elles remplacent.
  const ECHELLE = { herbe: 1.1, terre: 0.75, bois: 1, tuile: 0.85, ardoise: 0.75, dalles: 0.75, pave: 0.75, beton: 0.8, gravier: 0.9, battue: 0.75, copeaux: 1.2, ecorce: 0.6 };

  /* ---------- Les feuilles : une planche de 16 vraies feuilles ----------
     Chaque case : [numéro, largeur par rapport à la longueur]. La tige est à gauche, la pointe à droite. Les photos sont ramenées à une clarté de 0,42 :
     la couleur vient du légume, les nervures, taches et reflets viennent de la photo. */
  const CASES = { blette: [0, 0.65], epinard: [1, 0.5], ovale: [2, 0.75], ovale2: [3, 0.75], pissenlit: [4, 0.27], radis: [5, 0.38], ortie: [6, 1], courge: [7, 1.05], chou: [8, 1.05], laitue: [9, 1.15], tomate: [10, 0.62], pdt: [11, 0.64], haricot: [12, 0.85], fanes: [13, 0.62], bouquet: [14, 1], lame: [15, 0.1] };
  const CLARTE = 0.42, coin = (n, u, v) => [((n % 4) + 0.008 + u * 0.984) / 4, 1 - ((n >> 2) + 0.008 + (1 - v) * 0.984) / 4];

  /* ---------- Le ciel et l'horizon : une vraie prairie photographiée tout autour ---------- */
  const PHOTO_CIEL = { beau: "beau", nuages: "nuages", gris: "gris", brume: "gris" };
  const CIEL = { beau: { soleil: 0.596, k: 0.98, hor: [0.205, 0.25, 0.06] }, nuages: { soleil: 0.6, k: 0.98, hor: [0.17, 0.19, 0.05] }, gris: { soleil: 0.1, k: 0.86, hor: [0.085, 0.112, 0.028] }, brume: { soleil: 0.1, k: 0.86, hor: [0.42, 0.45, 0.44] } };
  const HAUT0 = 0.345, HAUT1 = HAUT0 + 768 / 4096, SOLEIL = Math.atan2(0.8, -0.6) / (2 * Math.PI) + 0.5; // la photo est tournée pour que son soleil soit là où tombent les ombres
  function ciel(genre, gel = 0) { // gel : 0 à 1, la campagne est blanche elle aussi
    const im = image("ciel-" + PHOTO_CIEL[genre]); if (!im) return null;
    const { soleil, hor, k } = CIEL[genre], c = document.createElement("canvas"); c.width = 2048; c.height = 1024; const g = c.getContext("2d"), dx = Math.round((SOLEIL - soleil) * 2048);
    const vert = `rgb(${hor.map((x) => Math.round(255 * Math.pow(x * 0.8, 1 / 2.2))).join(",")})`; g.fillStyle = vert; g.fillRect(0, 0, 2048, 1024); for (const d of [dx, dx - 2048, dx + 2048]) g.drawImage(im, d, 0);
    if (genre === "brume") { g.fillStyle = "rgba(212,217,216,.72)"; g.fillRect(0, 0, 2048, 1024); }
    if (gel > 0.3) { const d = g.createLinearGradient(0, 440, 0, 512); d.addColorStop(0, "rgba(226,232,238,0)"); d.addColorStop(0.35, "rgba(226,232,238,.75)"); d.addColorStop(1, "rgba(232,237,242,1)"); g.fillStyle = d; g.fillRect(0, 440, 2048, 584); }
    const t = new T.CanvasTexture(c); t.mapping = T.EquirectangularReflectionMapping; t.colorSpace = T.SRGBColorSpace; jeter(t);
    const grp = new T.Group(); grp.userData.ciel = true; const mat = (o) => { const m = new T.MeshBasicMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, fog: false, ...o }); m.color.setScalar(k); jeter(m); return m; };
    // une boule vue du dedans, avec les coordonnées de la photo ronde (mêmes règles que la lumière du ciel)
    const calotte = (v0, v1, nv, alpha) => {
      const p = [], u = [], a = [], ix = [], nu = 96; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const x = i / nu, y = j / nv, v = v0 + (v1 - v0) * y, el = (0.5 - v) * Math.PI, az = (x - 0.5) * 2 * Math.PI; p.push(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)); u.push(x, alpha ? 1 - y : 1 - v); a.push(1, 1, 1, alpha ? Math.min(1, y * 5) : 1); }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = j * (nu + 1) + i, w = q + nu + 1; ix.push(q, w, q + 1, w, w + 1, q + 1); }
      const ge = new T.BufferGeometry(); ge.setAttribute("position", new T.Float32BufferAttribute(p, 3)); ge.setAttribute("uv", new T.Float32BufferAttribute(u, 2)); ge.setAttribute("color", new T.Float32BufferAttribute(a, 4)); ge.setIndex(ix); jeter(ge); return ge;
    };
    const plat = t.clone(); plat.mapping = T.UVMapping; plat.wrapS = T.RepeatWrapping; plat.needsUpdate = true; jeter(plat);
    const ajoute = (ge, m, ordre) => { m.side = T.DoubleSide; const me = new T.Mesh(ge, m); me.renderOrder = ordre; me.frustumCulled = false; me.raycast = () => {}; me.onBeforeRender = (r, s, cam) => { me.matrixWorld.makeScale(50, 50, 50).setPosition(cam.position); me.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, me.matrixWorld); }; grp.add(me); };
    ajoute(calotte(0, 1, 48, false), mat({ map: plat }), -100);
    const h = image("horizon-" + PHOTO_CIEL[genre]); if (h && rendu.capabilities.maxTextureSize >= 8192) { const th = texture(h); th.offset.x = soleil - SOLEIL; th.anisotropy = 2; ajoute(calotte(HAUT0, HAUT1, 12, true), mat({ map: th, vertexColors: true, blending: T.CustomBlending, opacity: gel > 0.3 ? 0.25 : genre === "brume" ? 0.3 : 1 }), -99); }
    return { photo: t, groupe: grp, hor: gel > 0.3 ? [0.62, 0.68, 0.74] : hor };
  }
  let rendu = null; const avec = (r, gel) => { rendu = r; uGel = gel; };

  /* ---------- La prairie autour du terrain ---------- */
  const uHor = { value: null }; let uGel = { value: 0 };
  function plaine(cx, cz, R0) {
    const im = image("herbe"); if (!im) return null; uHor.value = new T.Vector3(0.2, 0.235, 0.075);
    const t = texture(im), g = new T.RingGeometry(0.01, 1600, 72, 1).rotateX(-Math.PI / 2), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) * 0.31, p.getZ(i) * 0.31); jeter(g);
    const m = new T.MeshStandardMaterial({ map: t, roughness: 1, envMapIntensity: 0.6 }); jeter(m); m.fog = false; m.userData.simple = true;
    m.onBeforeCompile = (s) => { s.uniforms.uHor = uHor; s.uniforms.uGel = uGel; s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 uHor; uniform float uGel;")
      .replace("#include <map_fragment>", `vec2 q = vMapUv; vec3 h1 = texture2D(map, q).rgb, h2 = texture2D(map, q * 0.137 + 0.31).rgb, h3 = texture2D(map, mat2(0.8, -0.6, 0.6, 0.8) * q * 0.021).rgb;
        float g2 = dot(h2, vec3(.4)) / 0.115, g3 = dot(h3, vec3(.4)) / 0.115; diffuseColor.rgb *= h1 * mix(1.0, g2 * g3, 0.42) * vec3(1.22, 1.2, 0.8); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.84, 0.9, 0.95) * (0.9 + 0.1 * g2), uGel);`)
      .replace("#include <opaque_fragment>", "#include <opaque_fragment>\n float loin = length(vViewPosition); gl_FragColor.rgb = mix(gl_FragColor.rgb, uHor, 0.92 * smoothstep(30.0, 260.0, loin));"); };
    const me = new T.Mesh(g, m); me.position.set(cx, -0.02, cz); me.receiveShadow = true; me.raycast = () => {}; me.userData.loin = true; return me;
  }

  /* ---------- L'ombre douce ----------
     Une carte des hauteurs du jardin vue du ciel : ce qui a plus haut que soi tout autour reçoit moins de lumière du ciel (terre sous les feuilles, pied des murs, dessous des arbres). */
  const UA = { uHaut: { value: null }, uBoite: { value: null }, uAO: { value: 0 } };
  function ombrageDoux() {
    if (ombrageDoux.fait) return; ombrageDoux.fait = true; const C = T.ShaderChunk;
    C.aomap_pars_fragment += `\n#if defined(STANDARD) && defined(AVEC_AO)\nuniform sampler2D uHaut; uniform vec4 uBoite; uniform float uAO;
      float duCiel(vec3 p) { vec2 u = vec2((p.x - uBoite.x) * uBoite.z, 1.0 - (p.z - uBoite.y) * uBoite.w); if (uAO < 0.5 || u.x < 0.0 || u.y < 0.0 || u.x > 1.0 || u.y > 1.0) return 1.0; float v = 1.0, m = 1.0 / (uBoite.z * 1024.0);
        for (int i = 0; i < 4; i++) { float n = 1.5 + float(i) * 1.6, r = m * exp2(n) * 1.15 + 0.02; v *= 1.0 - (i == 3 ? 0.34 : 0.27) * clamp((textureLod(uHaut, u, n).r - p.y - 0.01) / r, 0.0, 1.0); } return v; }\n#endif`;
    C.aomap_fragment += `\n#if defined(STANDARD) && defined(AVEC_AO)\n{ float vu = duCiel(cameraPosition - vViewPosition * mat3(viewMatrix)); reflectedLight.indirectDiffuse *= vu; reflectedLight.indirectSpecular *= vu; reflectedLight.directDiffuse *= 0.6 + 0.4 * vu; }\n#endif`;
  }
  // À appeler sur chaque matière éclairée, une fois ses propres retouches posées.
  function brancher(m) {
    if (!m.isMeshStandardMaterial || m.userData.ao || m.userData.simple) return; m.userData.ao = true; const avant = m.onBeforeCompile, cle = String(avant);
    m.defines = { ...m.defines, AVEC_AO: "" }; m.onBeforeCompile = function (s, r) { avant.call(this, s, r); Object.assign(s.uniforms, UA); }; m.customProgramCacheKey = () => cle;
  }
  let carte = null;
  function carteHauteurs(scene, boite, pousser) {
    if (!rendu.extensions.has("EXT_color_buffer_float") && !rendu.extensions.has("EXT_color_buffer_half_float")) return;
    if (!carte) {
      const [x1, z1, x2, z2] = [boite[0] - 2, boite[1] - 2, boite[2] + 2, boite[3] + 2], c = Math.max(x2 - x1, z2 - z1), cx = (x1 + x2) / 2, cz = (z1 + z2) / 2;
      const rt = new T.WebGLRenderTarget(1024, 1024, { type: T.HalfFloatType, format: T.RGBAFormat, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter }); jeter(rt);
      const cam = new T.OrthographicCamera(-c / 2, c / 2, c / 2, -c / 2, 0.1, 60); cam.up.set(0, 0, -1); cam.position.set(cx, 40, cz); cam.lookAt(cx, 0, cz); cam.updateMatrixWorld();
      const mat = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: pousser.uniforms, vertexShader: `${pousser.tete} varying float vY; void main() { vec3 transformed = position; ${pousser.corps} vec4 w = modelMatrix * vec4(transformed, 1.0); vY = w.y; gl_Position = projectionMatrix * viewMatrix * w; }`, fragmentShader: "varying float vY; void main() { gl_FragColor = vec4(vY, 0.0, 0.0, 1.0); }" }); jeter(mat);
      carte = { rt, cam, mat }; UA.uHaut.value = rt.texture; UA.uBoite.value = new T.Vector4(cx - c / 2, cz - c / 2, 1 / c, 1 / c); UA.uAO.value = 1;
    }
    const caches = [], fond = scene.background, m = scene.overrideMaterial, o = rendu.shadowMap.needsUpdate; scene.traverse((x) => { if ((x.isInstancedMesh || x.userData.loin || x.userData.ciel || x.isPoints || x.isLineSegments || (x.material && !Array.isArray(x.material) && x.material.transparent)) && x.visible) { x.visible = false; caches.push(x); } });
    scene.background = null; scene.overrideMaterial = carte.mat; rendu.shadowMap.needsUpdate = false; const t0 = rendu.getRenderTarget(), ca = rendu.getClearAlpha(), co = rendu.getClearColor(new T.Color()); rendu.setClearColor(0, 1); rendu.setRenderTarget(carte.rt); rendu.clear(); rendu.render(scene, carte.cam); rendu.setRenderTarget(t0); rendu.setClearColor(co, ca);
    scene.overrideMaterial = m; scene.background = fond; rendu.shadowMap.needsUpdate = o; caches.forEach((x) => { x.visible = true; });
  }

  /* ---------- La lumière à travers les feuilles ---------- */
  const uSol = { value: null };
  function translucide(s) {
    s.uniforms.uSol = uSol;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform vec3 uSol;").replace("#include <shadowmap_vertex>", T.ShaderChunk.shadowmap_vertex.replace("vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );", "vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix ); shadowWorldNormal *= dot( shadowWorldNormal, uSol ) < 0.0 ? -1.0 : 1.0;"));
    s.fragmentShader = s.fragmentShader.replace("#include <lights_physical_pars_fragment>", `#include <lights_physical_pars_fragment>
      void RE_Direct_Feuille( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
        RE_Direct_Physical( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
        reflectedLight.directDiffuse += saturate( - dot( geometryNormal, directLight.direction ) ) * directLight.color * BRDF_Lambert( material.diffuseColor * vec3( 1.15, 1.2, 0.5 ) ) * 0.8; }
      #undef RE_Direct
      #define RE_Direct RE_Direct_Feuille`);
  }

  /* ---------- L'image arrêtée qui s'affine ----------
     Une quarantaine d'images sont prises et mélangées : le soleil n'est pas un point (ombres au bord flou), le ciel éclaire de partout (ombres douces entre les feuilles),
     l'appareil photo a une petite ouverture (léger flou au loin de près) et chaque point est lissé. */
  function affiner() {
    const N = (window.DEMO3D && DEMO3D.passes) || 45, ok = rendu.capabilities.isWebGL2 && (rendu.extensions.has("EXT_color_buffer_float") || rendu.extensions.has("EXT_color_buffer_half_float"));
    let n = 0, A = null, B = null, S = null, w = 0, h = 0; const camP = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), plan = new T.PlaneGeometry(2, 2); jeter(plan);
    const vs = "varying vec2 vU; void main() { vU = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
    const mel = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { a: { value: null }, b: { value: null }, k: { value: 1 } }, vertexShader: vs, fragmentShader: "varying vec2 vU; uniform sampler2D a, b; uniform float k; void main() { gl_FragColor = mix(texture2D(a, vU), vec4(min(texture2D(b, vU).rgb, vec3(12.0)), 1.0), k); }" });
    const vers = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { a: { value: null } }, vertexShader: vs, fragmentShader: "varying vec2 vU; uniform sampler2D a; void main() { gl_FragColor = vec4(texture2D(a, vU).rgb, 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}" }); jeter(mel); jeter(vers);
    const quad = new T.Mesh(plan, mel), sc = new T.Scene(); sc.add(quad); const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
    const cible = (prof) => { const t = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, depthBuffer: prof, minFilter: T.NearestFilter, magFilter: T.NearestFilter }); return t; };
    const liberer = () => { [A, B, S].forEach((t) => t && t.dispose()); A = B = S = null; w = h = 0; }; jeter({ dispose: liberer });
    return {
      possible: ok, fini: () => n >= N, avance: () => n / N,
      // L'image courante sert de départ : les suivantes s'y mélangent, sans éclair ni saut.
      recommencer(scene, cam) { n = 0; const v = rendu.getDrawingBufferSize(new T.Vector2()); if (v.x !== w || v.y !== h) { liberer(); w = v.x; h = v.y; A = cible(false); B = cible(false); S = cible(true); } rendu.setRenderTarget(S); rendu.clear(); rendu.render(scene, cam); mel.uniforms.a.value = S.texture; mel.uniforms.b.value = S.texture; mel.uniforms.k.value = 1; quad.material = mel; rendu.setRenderTarget(A); rendu.render(sc, camP); rendu.setRenderTarget(null); },
      liberer() { n = 0; liberer(); },
      // une image de plus ; lum = { soleil, haut, cx, cz, taille }, foyer = distance de ce qu'on regarde
      pas(scene, cam, lum, foyer) {
        if (!ok || n >= N || !A) return;
        const { soleil, haut, cx, cz, taille } = lum, pos = soleil.position.clone(), I = soleil.intensity, coul = soleil.color.clone(), env = scene.environmentIntensity, hi = haut.intensity, dir = pos.clone().sub(soleil.target.position).normalize(), i = n + 1, a = halton(i, 5), b = halton(i, 7), D = taille * 1.5, estSoleil = n % 3 === 2;
        if (estSoleil) { const u = new T.Vector3(0, 1, 0).cross(dir).normalize(), t = dir.clone().cross(u), r = Math.sqrt(a) * 0.022; dir.addScaledVector(u, r * Math.cos(b * 6.283)).addScaledVector(t, r * Math.sin(b * 6.283)).normalize(); soleil.intensity = I * 3; } // un soleil un peu voilé
        else { const y = 0.12 + 0.88 * a, r = Math.sqrt(1 - y * y); dir.set(r * Math.cos(b * 6.283), y, r * Math.sin(b * 6.283)); soleil.intensity = (0.8 * env + 0.3 * hi) * 1.5; soleil.color.set("#d3e4ff"); }
        soleil.position.set(cx, 0, cz).addScaledVector(dir, D); soleil.updateMatrixWorld(); scene.environmentIntensity = env * 0.8; haut.intensity = hi * 0.9; uSol.value.copy(dir); rendu.shadowMap.needsUpdate = true;
        const P = cam.projectionMatrix, P0 = P.clone(), C0 = cam.position.clone(), ouv = Math.min(0.009, 0.0045 * foyer) * Math.sqrt(halton(i, 11)), an = halton(i, 13) * 6.283, ox = ouv * Math.cos(an), oy = ouv * Math.sin(an);
        P.elements[8] += ((halton(i, 2) - 0.5) * 2) / w - (P.elements[0] * ox) / foyer; P.elements[9] += ((halton(i, 3) - 0.5) * 2) / h - (P.elements[5] * oy) / foyer; cam.projectionMatrixInverse.copy(P).invert();
        cam.position.addScaledVector(new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), ox).addScaledVector(new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 1), oy); cam.updateMatrixWorld();
        rendu.setRenderTarget(S); rendu.clear(); rendu.render(scene, cam);
        P.copy(P0); cam.projectionMatrixInverse.copy(P0).invert(); cam.position.copy(C0); cam.updateMatrixWorld(); soleil.position.copy(pos); soleil.intensity = I; soleil.color.copy(coul); scene.environmentIntensity = env; haut.intensity = hi; uSol.value.copy(pos).sub(soleil.target.position).normalize(); soleil.updateMatrixWorld();
        n++; mel.uniforms.a.value = A.texture; mel.uniforms.b.value = S.texture; mel.uniforms.k.value = 1 / (n + 2); quad.material = mel; rendu.setRenderTarget(B); rendu.render(sc, camP); [A, B] = [B, A]; rendu.setRenderTarget(null);
        if (n >= N) rendu.shadowMap.needsUpdate = true; // l'ombre du vrai soleil, pour la suite
      },
      montrer() { if (!A) return false; vers.uniforms.a.value = A.texture; quad.material = vers; rendu.setRenderTarget(null); rendu.render(sc, camP); return true; },
    };
  }
  function fermer() { carte = null; UA.uAO.value = 0; UA.uHaut.value = null; rendu = null; }
  const alleger = () => { UA.uAO.value = 0; }; // appareil lent : on se passe des ombres douces
  return { alleger, preparer, demarrer, avec, image, texture, ECHELLE, CASES, CLARTE, coin, ciel, plaine, brancher, carteHauteurs, translucide, affiner, fermer, uHor, uSol };
}
