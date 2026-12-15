#!/usr/bin/env python3
"""Export en lecture seule des vidéos publiques de la chaîne YouTube @bipolartalk.

Aucune écriture sur YouTube : le script lit uniquement les pages publiques via yt-dlp.

Usage :
    pip install yt-dlp
    python3 export_bipolartalk.py                       # export public
    python3 export_bipolartalk.py --studio export.csv   # + fusion d'un export YouTube Studio (CTR, rétention)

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
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime
from pathlib import Path

CHANNEL = "https://www.youtube.com/@bipolartalk"
OUT = Path(__file__).resolve().parent
SHORT_MAX_SECONDS = 180  # YouTube accepte des Shorts jusqu'à 3 min
RECENT_DAYS = 14         # trop récent pour juger la performance
DESC_CHARS = 600

FIELDS = ["video_id", "url", "format", "title", "published_at", "age_days", "duration_s",
          "duration", "views", "views_per_day", "likes", "comments", "ctr",
          "watch_time_or_retention", "tags", "description"]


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


def load_studio(path):
    """Lit un export CSV de YouTube Studio (Analytics > Avancé > Exporter > Contenu)."""
    data = {}
    with open(path, newline="", encoding="utf-8-sig") as f:
        for row in csv.DictReader(f):
            low = {k.strip().lower(): (v or "").strip() for k, v in row.items() if k}
            vid = low.get("content") or low.get("contenu") or low.get("video") or low.get("vidéo")
            if not vid:
                continue
            ctr = next((v for k, v in low.items() if "ctr" in k or "taux de clics" in k), "")
            ret = next((v for k, v in low.items()
                        if "average view duration" in k or "durée moyenne" in k
                        or "average percentage viewed" in k or "pourcentage moyen" in k), "")
            data[vid] = {"ctr": ctr, "watch_time_or_retention": ret}
    return data


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--studio", help="CSV exporté de YouTube Studio (optionnel)")
    args = ap.parse_args()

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

    studio = load_studio(args.studio) if args.studio else {}
    today = date.today()
    rows = []
    for d in raw:
        pub = datetime.strptime(d["upload_date"], "%Y%m%d").date() if d.get("upload_date") else None
        age = (today - pub).days if pub else None
        views = d.get("view_count")
        dur = d.get("duration")
        fmt = tab_of.get(d["id"]) or ("short" if dur and dur <= SHORT_MAX_SECONDS else "long")
        if fmt == "long" and dur is not None and dur <= SHORT_MAX_SECONDS:
            fmt = "clip"  # publiée comme vidéo classique mais < 3 min : exclue de l'analyse des longs
        st = studio.get(d["id"], {})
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
            "ctr": st.get("ctr") or None,
            "watch_time_or_retention": st.get("watch_time_or_retention") or None,
            "tags": d.get("tags") or [],
            "description": (d.get("description") or "")[:DESC_CHARS],
        })
    rows.sort(key=lambda r: r["published_at"], reverse=True)

    meta = {
        "channel": CHANNEL,
        "channel_name": (raw[0].get("channel") or "").strip() if raw else "",
        "subscribers": raw[0].get("channel_follower_count") if raw else None,
        "exported_on": today.isoformat(),
        "missing_video_ids": missing,
        "source": "pages publiques YouTube via yt-dlp (lecture seule)",
        "notes": "ctr et watch_time_or_retention sont vides sans export YouTube Studio (--studio). "
                 f"description tronquée à {DESC_CHARS} caractères.",
    }
    (OUT / "videos_catalog.json").write_text(
        json.dumps({"meta": meta, "videos": rows}, ensure_ascii=False, indent=2), encoding="utf-8")
    with open(OUT / "videos_catalog.csv", "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=FIELDS)
        w.writeheader()
        for r in rows:
            w.writerow({**r, "tags": " | ".join(r["tags"])})

    write_summary(rows, meta)
    print(f"OK : {len(rows)} vidéos exportées dans {OUT}", file=sys.stderr)


def write_summary(rows, meta):
    longs = [r for r in rows if r["format"] == "long"]
    shorts = [r for r in rows if r["format"] == "short"]
    clips = [r for r in rows if r["format"] == "clip"]
    mature = [r for r in longs if (r["age_days"] or 0) >= RECENT_DAYS and r["views"] is not None]
    recent = [r for r in longs if (r["age_days"] or 0) < RECENT_DAYS]
    med = statistics.median([r["views"] for r in mature]) if mature else 0
    for r in longs:
        r["_score"] = round(r["views"] / med, 2) if med and r["views"] is not None else None

    outliers = sorted([r for r in mature if r["_score"] is not None and r["_score"] >= 2],
                      key=lambda r: -r["views"])
    top_shorts = sorted([r for r in shorts if r["views"] is not None], key=lambda r: -r["views"])[:10]
    out_ids = {r["video_id"] for r in outliers}
    under = sorted([r for r in mature if r["video_id"] not in out_ids and r["_score"] < 1],
                   key=lambda r: r["views"])

    def line_vid(r):
        return (f"- **{r['title']}** — {r['views']} vues, {r['duration']}, publiée le {r['published_at']} "
                f"({r['_score']}× la médiane) — {r['url']}")

    def first_lines(text, n=300):
        t = " ".join(text.split())
        return t[:n] + ("…" if len(t) > n else "")

    md = [f"# Chaîne {meta['channel_name']} ({CHANNEL}) — synthèse pour refonte titres / vignettes",
          "", f"Export du {meta['exported_on']} — {meta['source']}. "
          f"Abonnés : {meta['subscribers']}.", "",
          "## Vue d'ensemble", "",
          f"- Total : **{len(rows)} vidéos** — {len(longs)} formats longs, {len(shorts)} Shorts, "
          f"{len(clips)} clips courts (< 3 min publiés comme vidéos classiques, hors analyse des longs).",
          f"- Vues cumulées : longs {sum(r['views'] or 0 for r in longs)}, "
          f"Shorts {sum(r['views'] or 0 for r in shorts)}.",
          f"- Médiane des vues des formats longs publiés depuis ≥ {RECENT_DAYS} jours : **{med:g}**.",
          "- Indicateur utilisé : `score = vues / médiane` (vues brutes publiques ; CTR et rétention "
          "non disponibles sans export YouTube Studio).", "",
          "## Outliers à garder comme référence (formats longs, score ≥ 2)", ""]
    md += [line_vid(r) for r in outliers] or ["- Aucun."]
    md += ["", "## Shorts les plus vus (top 10)", ""]
    md += [f"- **{r['title']}** — {r['views']} vues — {r['url']}" for r in top_shorts]
    if recent:
        md += ["", f"## Formats longs trop récents pour être jugés (< {RECENT_DAYS} jours)", ""]
        md += [f"- **{r['title']}** — {r['views']} vues, publiée le {r['published_at']}" for r in recent]

    if clips:
        md += ["", "## Clips courts publiés comme vidéos classiques (< 3 min)", ""]
        md += [f"- **{r['title']}** — {r['views']} vues, {r['duration']}, publiée le {r['published_at']} — {r['url']}"
               for r in sorted(clips, key=lambda r: -(r['views'] or 0))]
    md += ["", "## Formats longs sous-performants (score < 1), par lots", "",
           f"{len(under)} vidéos, des moins vues aux plus vues. Chaque lot est autonome : "
           "il peut être collé tel quel dans une autre IA.", ""]
    nb = 1 if len(under) <= 30 else math.ceil(len(under) / 25)  # lots de 20 à 25 (30 max si lot unique)
    size = math.ceil(len(under) / nb) if under else 0
    for b in range(nb):
        chunk = under[b * size:(b + 1) * size]
        if not chunk:
            continue
        md += [f"### Lot {b + 1}/{nb} ({len(chunk)} vidéos)", "", "```text",
               f"Chaîne YouTube « {meta['channel_name']} » (témoignages sur le trouble bipolaire). "
               f"Vidéos longues sous-performantes. Médiane de la chaîne : {med:g} vues. "
               "Pour chacune : propose 3 nouveaux titres et 2 concepts de vignette, fidèles au sujet réel.", ""]
        for i, r in enumerate(chunk, 1):
            md += [f"{i}. [{r['video_id']}] Titre actuel : {r['title']}",
                   f"   Publiée : {r['published_at']} | Durée : {r['duration']} | Vues : {r['views']} "
                   f"({r['_score']}× médiane)",
                   f"   Sujet (description) : {first_lines(r['description'])}", ""]
        md += ["```", ""]
    (OUT / "summary_for_ai.md").write_text("\n".join(md), encoding="utf-8")
    for r in longs:
        r.pop("_score", None)


if __name__ == "__main__":
    main()
