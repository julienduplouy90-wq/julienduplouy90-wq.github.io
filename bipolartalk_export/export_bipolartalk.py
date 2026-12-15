#!/usr/bin/env python3
"""Export en lecture seule des vidéos publiques de la chaîne YouTube @bipolartalk.

Aucune écriture sur YouTube : le script lit uniquement les pages publiques via yt-dlp.

Usage :
    pip install yt-dlp
    python3 export_bipolartalk.py                       # export public
    python3 export_bipolartalk.py --studio export.zip   # + fusion d'un export YouTube Studio (zip ou CSV)
    python3 export_bipolartalk.py --from-catalog --studio export.zip
        # réutilise videos_catalog.json (pas de nouvel appel à YouTube) et refusionne Studio

Export Studio attendu : Analytics > Mode avancé > « Depuis toujours » > onglet Contenu > Exporter.
Le zip contient « Informations relatives aux tableaux.csv » (une ligne par vidéo), seul fichier lu.

Sorties (dans le dossier du script) : videos_catalog.json, videos_catalog.csv, summary_for_ai.md
"""
import argparse
import csv
import json
import math
import statistics
import subprocess
import sys
import time
import zipfile
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime
from pathlib import Path

CHANNEL = "https://www.youtube.com/@bipolartalk"
OUT = Path(__file__).resolve().parent
SHORT_MAX_SECONDS = 180  # YouTube accepte des Shorts jusqu'à 3 min
RECENT_DAYS = 14         # trop récent pour juger la performance
DESC_CHARS = 600

FIELDS = ["video_id", "url", "public", "format", "title", "published_at", "age_days", "duration_s",
          "duration", "views", "views_per_day", "likes", "comments", "ctr", "impressions",
          "avg_view_duration", "avg_view_pct", "watch_time_or_retention", "watch_hours",
          "subscribers_gained", "tags", "description"]
STUDIO_FIELDS = ["ctr", "impressions", "avg_view_duration", "avg_view_pct",
                 "watch_time_or_retention", "watch_hours", "subscribers_gained"]
STUDIO_TABLE = "Informations relatives aux tableaux.csv"


def ids_for_tab(tab):
    r = subprocess.run(["yt-dlp", "--flat-playlist", "--print", "id", f"{CHANNEL}/{tab}"],
                       capture_output=True, text=True)
    return [l.strip() for l in r.stdout.splitlines() if l.strip()]


def fetch(video_id):
    r = subprocess.run(["yt-dlp", "--skip-download", "-j", "--no-warnings",
                        f"https://www.youtube.com/watch?v={video_id}"],
                       capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith("{")]
    if not lines:
        print(f"  ! échec {video_id}: {r.stderr.strip()[-200:]}", file=sys.stderr)
        return None
    return json.loads(lines[-1])


def hms(seconds):
    if seconds is None:
        return ""
    h, rem = divmod(int(seconds), 3600)
    m, s = divmod(rem, 60)
    return f"{h}:{m:02d}:{s:02d}" if h else f"{m}:{s:02d}"


def _num(v):
    try:
        return float(str(v).replace(",", ".").replace("%", "").strip())
    except ValueError:
        return None


def _pick(row, *keys):
    for k, v in row.items():
        if any(x in k for x in keys):
            return v
    return ""


def load_studio(path):
    """Lit l'export YouTube Studio (zip ou CSV « tableau », FR ou EN). Renvoie {video_id: {...}}."""
    if str(path).lower().endswith(".zip"):
        with zipfile.ZipFile(path) as z:
            name = next((n for n in z.namelist() if n.endswith(STUDIO_TABLE) or "Table data" in n), None)
            if not name:
                sys.exit(f"{STUDIO_TABLE} introuvable dans {path}")
            text = z.read(name).decode("utf-8-sig")
    else:
        text = Path(path).read_text(encoding="utf-8-sig")
    data = {}
    for row in csv.DictReader(text.splitlines()):
        low = {k.strip().lower(): (v or "").strip() for k, v in row.items() if k}
        vid = low.get("contenu") or low.get("content")
        if not vid or vid.lower() == "total":
            continue
        ctr = _num(_pick(low, "taux de clics", "click-through"))
        pct = _num(_pick(low, "pourcentage moyen", "average percentage viewed"))
        avd = _pick(low, "durée moyenne d'une vue", "average view duration")
        pub = _pick(low, "heure de publication", "video publish time")
        try:
            pub = datetime.strptime(pub, "%b %d, %Y").date().isoformat()
        except ValueError:
            pub = ""
        dur = _num(low.get("durée") or low.get("duration") or "")
        data[vid] = {
            "title": _pick(low, "titre de la vidéo", "video title"),
            "published_at": pub,
            "duration_s": int(dur) if dur else None,
            "views": int(_num(_pick(low, "vues", "views")) or 0),
            "ctr": ctr,
            "impressions": int(_num(_pick(low, "impressions")) or 0),
            "avg_view_duration": avd or None,
            "avg_view_pct": pct,
            "watch_time_or_retention": f"{avd} ({pct:g} % regardé)" if avd and pct is not None else None,
            "watch_hours": _num(_pick(low, "durée de visionnage", "watch time")),
            "subscribers_gained": int(_num(_pick(low, "abonnés", "subscribers")) or 0),
        }
    return data


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--studio", help="export YouTube Studio, zip ou CSV (optionnel)")
    ap.add_argument("--from-catalog", action="store_true",
                    help="réutiliser videos_catalog.json au lieu de relire YouTube")
    args = ap.parse_args()
    studio = load_studio(args.studio) if args.studio else {}
    today = date.today()

    if args.from_catalog:
        old = json.loads((OUT / "videos_catalog.json").read_text(encoding="utf-8"))
        meta = old["meta"]
        rows = [r for r in old["videos"] if r.get("public", True)]
    else:
        rows, meta = fetch_public(today)

    for r in rows:
        r["public"] = True
        st = studio.get(r["video_id"], {})
        for k in STUDIO_FIELDS:
            r[k] = st.get(k)
    # vidéos présentes dans Studio mais pas sur la chaîne publique (privées, non répertoriées, supprimées)
    public_ids = {r["video_id"] for r in rows}
    for vid, st in studio.items():
        if vid in public_ids:
            continue
        pub = st["published_at"]
        age = (today - date.fromisoformat(pub)).days if pub else None
        rows.append({
            "video_id": vid, "url": f"https://www.youtube.com/watch?v={vid}", "public": False,
            "format": "non_public", "title": st["title"], "published_at": pub, "age_days": age,
            "duration_s": st["duration_s"], "duration": hms(st["duration_s"]), "views": st["views"],
            "views_per_day": round(st["views"] / max(age, 1), 2) if age is not None else None,
            "likes": None, "comments": None, **{k: st.get(k) for k in STUDIO_FIELDS},
            "tags": [], "description": "",
        })
    rows = [{k: r.get(k) for k in FIELDS} for r in rows]
    rows.sort(key=lambda r: r["published_at"] or "", reverse=True)

    meta["exported_on"] = today.isoformat() if not args.from_catalog else meta["exported_on"]
    meta["studio_export"] = Path(args.studio).name if args.studio else None
    meta["notes"] = (
        "Données publiques (titre, date, durée, vues, tags, description) via yt-dlp ; "
        "ctr, impressions, avg_view_duration, avg_view_pct, watch_hours, subscribers_gained via l'export "
        "YouTube Studio (vides sans --studio). format = long | short | clip (< 3 min publié comme vidéo "
        "classique) | non_public (dans Studio mais absente de la chaîne publique : privée, non répertoriée "
        f"ou supprimée). description tronquée à {DESC_CHARS} caractères."
    )
    write_outputs(rows, meta)
    print(f"OK : {len(rows)} vidéos ({sum(r['public'] for r in rows)} publiques) dans {OUT}", file=sys.stderr)


def fetch_public(today):

    tabs = {"long": ids_for_tab("videos"), "short": ids_for_tab("shorts")}
    tab_of = {}
    for fmt, ids in tabs.items():
        for i in ids:
            tab_of.setdefault(i, fmt)
    print(f"IDs trouvés : {len(tabs['long'])} vidéos, {len(tabs['short'])} Shorts", file=sys.stderr)

    with ThreadPoolExecutor(max_workers=4) as pool:
        raw = [d for d in pool.map(fetch, list(tab_of)) if d]
    for attempt in range(3):  # relance lente des vidéos bloquées par l'anti-bot
        missing = [i for i in tab_of if i not in {d["id"] for d in raw}]
        if not missing:
            break
        print(f"Relance {attempt + 1} : {len(missing)} vidéo(s)", file=sys.stderr)
        for i in missing:
            time.sleep(5 * (attempt + 1))
            d = fetch(i)
            if d:
                raw.append(d)
    missing = [i for i in tab_of if i not in {d["id"] for d in raw}]
    if missing:
        print(f"Toujours manquantes : {missing}", file=sys.stderr)

    rows = []
    for d in raw:
        pub = datetime.strptime(d["upload_date"], "%Y%m%d").date() if d.get("upload_date") else None
        age = (today - pub).days if pub else None
        views = d.get("view_count")
        dur = d.get("duration")
        fmt = tab_of.get(d["id"]) or ("short" if dur and dur <= SHORT_MAX_SECONDS else "long")
        if fmt == "long" and dur is not None and dur <= SHORT_MAX_SECONDS:
            fmt = "clip"  # publiée comme vidéo classique mais < 3 min : exclue de l'analyse des longs
        rows.append({
            "video_id": d["id"],
            "url": f"https://www.youtube.com/watch?v={d['id']}" if fmt != "short"
                   else f"https://www.youtube.com/shorts/{d['id']}",
            "format": fmt,
            "title": d.get("title", ""),
            "published_at": pub.isoformat() if pub else "",
            "age_days": age,
            "duration_s": dur,
            "duration": hms(dur),
            "views": views,
            "views_per_day": round(views / max(age, 1), 2) if views is not None and age is not None else None,
            "likes": d.get("like_count"),
            "comments": d.get("comment_count"),
            "tags": d.get("tags") or [],
            "description": (d.get("description") or "")[:DESC_CHARS],
        })
    meta = {
        "channel": CHANNEL,
        "channel_name": (raw[0].get("channel") or "").strip() if raw else "",
        "subscribers": raw[0].get("channel_follower_count") if raw else None,
        "exported_on": today.isoformat(),
        "missing_video_ids": missing,
        "source": "pages publiques YouTube via yt-dlp (lecture seule)",
    }
    return rows, meta


def write_outputs(rows, meta):
    (OUT / "videos_catalog.json").write_text(
        json.dumps({"meta": meta, "videos": rows}, ensure_ascii=False, indent=2), encoding="utf-8")
    with open(OUT / "videos_catalog.csv", "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=FIELDS)
        w.writeheader()
        for r in rows:
            w.writerow({**r, "tags": " | ".join(r["tags"] or [])})
    write_summary(rows, meta)


def write_summary(rows, meta):
    pub = [r for r in rows if r["public"]]
    longs = [r for r in pub if r["format"] == "long"]
    shorts = [r for r in pub if r["format"] == "short"]
    clips = [r for r in pub if r["format"] == "clip"]
    hidden = [r for r in rows if not r["public"]]
    has_studio = any(r["ctr"] is not None for r in longs)
    mature = [r for r in longs if (r["age_days"] or 0) >= RECENT_DAYS and r["views"] is not None]
    recent = [r for r in longs if (r["age_days"] or 0) < RECENT_DAYS]

    def med(key, items):
        vals = [r[key] for r in items if r[key] is not None]
        return statistics.median(vals) if vals else None

    m_views, m_ctr, m_pct = med("views", mature), med("ctr", mature), med("avg_view_pct", mature)
    for r in longs:
        r["_score"] = round(r["views"] / m_views, 2) if m_views and r["views"] is not None else None

    outliers = sorted([r for r in mature if (r["_score"] or 0) >= 2], key=lambda r: -r["views"])
    ctr_refs = sorted([r for r in mature if r["ctr"] is not None and m_ctr and r["ctr"] >= 1.5 * m_ctr
                       and (r["impressions"] or 0) >= 300], key=lambda r: -r["ctr"]) if has_studio else []
    ref_ids = {r["video_id"] for r in outliers + ctr_refs}

    def diagnosis(r):
        d = []
        if r["ctr"] is not None and m_ctr and r["ctr"] < m_ctr:
            d.append("CTR faible → titre/vignette")
        if r["avg_view_pct"] is not None and m_pct and r["avg_view_pct"] < m_pct:
            d.append("rétention faible → promesse du titre vs contenu, accroche")
        if (r["_score"] or 0) < 1 and not d:
            d.append("peu de vues malgré CTR/rétention corrects → sujet ou mots-clés du titre peu recherchés")
        return d

    if has_studio:
        under = [r for r in mature if r["video_id"] not in ref_ids
                 and ((r["_score"] or 0) < 1 or (r["ctr"] is not None and r["ctr"] < m_ctr))]
        under.sort(key=lambda r: ((r["ctr"] if r["ctr"] is not None else 99), r["views"]))
        crit = (f"vues < médiane ({m_views:g}) OU CTR < médiane ({m_ctr:g} %), hors vidéos de référence ; "
                "triées par CTR croissant (titre/vignette le plus à revoir en premier)")
    else:
        under = sorted([r for r in mature if r["video_id"] not in ref_ids and (r["_score"] or 0) < 1],
                       key=lambda r: r["views"])
        crit = f"vues < médiane ({m_views:g}), triées par vues croissantes"
    for r in under:
        r["_diag"] = diagnosis(r)

    def stats(r):
        s = f"{r['views']} vues ({r['_score']}× médiane)" if r.get("_score") is not None else f"{r['views']} vues"
        if r["ctr"] is not None:
            s += f", CTR {r['ctr']:g} % sur {r['impressions']} impressions"
        if r["avg_view_pct"] is not None:
            s += f", rétention {r['avg_view_duration']} ({r['avg_view_pct']:g} %)"
        if r["subscribers_gained"]:
            s += f", +{r['subscribers_gained']} abonné(s)"
        return s

    def line_vid(r):
        return f"- **{r['title']}** — {r['duration']}, {r['published_at']} — {stats(r)} — {r['url']}"

    def first_lines(text, n=300):
        t = " ".join((text or "").split())
        return t[:n] + ("…" if len(t) > n else "")

    md = [f"# Chaîne {meta['channel_name']} ({CHANNEL}) — synthèse pour refonte titres / vignettes", "",
          f"Export du {meta['exported_on']} — {meta['source']}"
          + (f" + export YouTube Studio ({meta['studio_export']})" if meta.get("studio_export") else "")
          + f". Abonnés : {meta['subscribers']}.", "",
          "## Vue d'ensemble", "",
          f"- Vidéos publiques : **{len(pub)}** — {len(longs)} formats longs, {len(shorts)} Shorts, "
          f"{len(clips)} clips courts (< 3 min publiés comme vidéos classiques, hors analyse des longs).",
          f"- Vues cumulées (publiques) : longs {sum(r['views'] or 0 for r in longs)}, "
          f"Shorts {sum(r['views'] or 0 for r in shorts)}, clips {sum(r['views'] or 0 for r in clips)}."]
    if hidden:
        md.append(f"- {len(hidden)} autres vidéos présentes dans Studio mais absentes de la chaîne publique "
                  f"(privées, non répertoriées ou supprimées) : {sum(r['views'] or 0 for r in hidden)} vues.")
    md.append(f"- Formats longs publiés depuis ≥ {RECENT_DAYS} jours — médianes : **{m_views:g} vues**"
              + (f", **CTR {m_ctr:g} %**, **{m_pct:g} % de la vidéo regardée**." if has_studio else "."))
    if has_studio:
        for label, items in [("formats longs", longs), ("Shorts", shorts)]:
            imp = sum(r["impressions"] or 0 for r in items)
            clicks = sum((r["impressions"] or 0) * (r["ctr"] or 0) / 100 for r in items)
            md.append(f"- {label} : {imp} impressions, CTR moyen pondéré {clicks / imp * 100:.2f} %, "
                      f"rétention médiane {med('avg_view_pct', items):g} %." if imp else f"- {label} : pas d'impressions.")
    md += ["- `score` = vues / médiane des vues des formats longs.", "",
           "## Références à garder : formats longs les plus vus (score ≥ 2)", ""]
    md += [line_vid(r) for r in outliers] or ["- Aucun."]
    if has_studio:
        md += ["", f"## Références titres/vignettes : meilleurs CTR (≥ 1,5× la médiane, ≥ 300 impressions)", ""]
        md += [line_vid(r) for r in ctr_refs] or ["- Aucun."]
    md += ["", "## Shorts les plus vus (top 10)", ""]
    md += [f"- **{r['title']}** — {stats(r)} — {r['url']}"
           for r in sorted(shorts, key=lambda r: -(r["views"] or 0))[:10]]
    if recent:
        md += ["", f"## Formats longs trop récents pour être jugés (< {RECENT_DAYS} jours)", ""]
        md += [line_vid(r) for r in recent]
    if clips:
        md += ["", "## Clips courts publiés comme vidéos classiques (< 3 min)", ""]
        md += [line_vid(r) for r in sorted(clips, key=lambda r: -(r["views"] or 0))]
    if hidden:
        md += ["", "## Vidéos non publiques les plus vues (top 10, d'après Studio)", "",
               "Absentes de la chaîne publique ; listées pour mémoire, hors lots.", ""]
        md += [line_vid(r) for r in sorted(hidden, key=lambda r: -(r["views"] or 0))[:10]]

    md += ["", "## Formats longs à retravailler, par lots", "",
           f"{len(under)} vidéos — critère : {crit}. Chaque lot est autonome : il peut être collé tel quel "
           "dans une autre IA.", ""]
    nb = 1 if len(under) <= 30 else math.ceil(len(under) / 25)  # lots de 20 à 25 (30 max si lot unique)
    size = math.ceil(len(under) / nb) if under else 0
    refs_txt = "; ".join(f"« {r['title']} »" + (f" (CTR {r['ctr']:g} %)" if r["ctr"] is not None else "")
                         for r in (ctr_refs or outliers)[:5])
    for b in range(nb):
        chunk = under[b * size:(b + 1) * size]
        if not chunk:
            continue
        md += [f"### Lot {b + 1}/{nb} ({len(chunk)} vidéos)", "", "```text",
               f"Chaîne YouTube « {meta['channel_name']} » : interviews et témoignages (anglais) sur le trouble "
               f"bipolaire, {meta['subscribers']} abonnés. Ci-dessous, des vidéos longues qui sous-performent. "
               f"Médianes de la chaîne : {m_views:g} vues"
               + (f", CTR {m_ctr:g} %, {m_pct:g} % regardé" if has_studio else "") + ".",
               f"Titres qui fonctionnent le mieux sur la chaîne : {refs_txt}.",
               "Pour chaque vidéo : propose 3 nouveaux titres (en anglais, fidèles au sujet réel, sans "
               "promesse médicale trompeuse) et 2 concepts de vignette (texte court + visuel).", ""]
        for i, r in enumerate(chunk, 1):
            md += [f"{i}. [{r['video_id']}] Titre actuel : {r['title']}",
                   f"   Publiée : {r['published_at']} | Durée : {r['duration']} | {stats(r)}"]
            if r["_diag"]:
                md.append(f"   Diagnostic : {' ; '.join(r['_diag'])}")
            md += [f"   Sujet (description) : {first_lines(r['description'])}", ""]
        md += ["```", ""]
    (OUT / "summary_for_ai.md").write_text("\n".join(md), encoding="utf-8")
    for r in longs:
        r.pop("_score", None)
        r.pop("_diag", None)


if __name__ == "__main__":
    main()
