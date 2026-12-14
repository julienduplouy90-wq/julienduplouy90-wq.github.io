// Convertit les images fournies (au-potager/images/source) en WebP pour l'app (public/img) et écrit le manifeste.
//   plantes : <legume>-<jeune|adulte>.png → img/plantes/<nom>.webp, rognées, 256 px au plus (jamais agrandies)
//   textures : texture-<nom>.(png|jpg) → img/textures/<nom>.webp, 512 px
//   bac-palette-vide.png → img/textures/bac-palette-vide.webp, 600 px de large
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises'
import { dirname, extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const ici = dirname(fileURLToPath(import.meta.url))
const source = join(ici, '../../images/source')
const sortie = join(ici, '../public/img')
await rm(sortie, { recursive: true, force: true })
await mkdir(join(sortie, 'plantes'), { recursive: true })
await mkdir(join(sortie, 'textures'), { recursive: true })

const fichiers = (await readdir(source).catch(() => [])).filter((f) => /\.(png|jpe?g|webp)$/i.test(f))
const manifeste = []
for (const f of fichiers) {
  const nom = f.slice(0, -extname(f).length)
  const entree = sharp(join(source, f))
  let cible
  if (nom.startsWith('texture-')) {
    cible = `textures/${nom.slice('texture-'.length)}.webp`
    await entree.resize(512, 512, { fit: 'cover' }).webp({ quality: 78 }).toFile(join(sortie, cible))
  } else if (nom === 'bac-palette-vide') {
    cible = `textures/${nom}.webp`
    await entree.resize({ width: 600 }).webp({ quality: 80 }).toFile(join(sortie, cible))
  } else if (/^[a-z]+-(jeune|adulte)$/.test(nom)) {
    cible = `plantes/${nom}.webp`
    await entree.trim().resize(256, 256, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 80, alphaQuality: 90 }).toFile(join(sortie, cible))
  } else {
    console.warn(`ignoré (nom non reconnu) : ${f}`)
    continue
  }
  manifeste.push(cible)
  console.log(`${f} → ${cible}`)
}
await writeFile(join(sortie, 'manifest.json'), JSON.stringify(manifeste.sort(), null, 1) + '\n')
console.log(`${manifeste.length} image(s), manifeste écrit`)
