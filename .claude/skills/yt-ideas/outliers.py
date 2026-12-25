#!/usr/bin/env python3
"""outliers.py - which videos in your niche did far better than their own channel usually does.

  python3 outliers.py videos.tsv [--top 10] [--md ideas.md]

videos.tsv has a header and one video a line, separated by tabs or commas:
    channel   views   title   url
Views can be written 12,400 or 12.4K or 1.2M, or the French way: 12 400, 1,2 k vues, 1,2 M de vues. Every video is compared with the median of its own
channel, so a big channel getting its normal numbers doesn't count and a small channel's breakout
does. Channels with fewer than three videos in the file are left out (no fair median).
Plain Python 3, no installs. Sends nothing anywhere.
"""
import argparse
import csv
import re
import statistics
import sys


def views(s):
    """12,400 / 12.4K / 1.2M, and as French YouTube writes them: 12 400 / 1,2 k vues / 1,2 M de vues / 1,2 Md."""
    s = re.sub(r'\s+', '', str(s)).upper()
    m = re.fullmatch(r'(\d[\d.,]*)(K|MD|M|B)?(?:DE)?(?:VIEWS?|VUES?)?', s)
    if not m:
        return None
    num, mult = m.group(1), {'K': 1_000, 'M': 1_000_000, 'B': 1_000_000_000, 'MD': 1_000_000_000}.get(m.group(2), 1)
    if re.fullmatch(r'\d{1,3}(?:([.,])\d{3})(?:\1\d{3})*', num) and (mult == 1 or ',' in num):
        num = re.sub(r'[.,]', '', num)       # groups of three: 12,400 or 12.400
    elif num.count(',') == 1 and '.' not in num:
        num = num.replace(',', '.')          # a decimal comma: 1,2 k
    else:
        num = num.replace(',', '')
    try:
        return round(float(num) * mult)
    except ValueError:
        return None


def short(n):
    for unit, size in (('B', 1e9), ('M', 1e6), ('K', 1e3)):
        if n >= size:
            return f'{n / size:.1f}'.rstrip('0').rstrip('.') + unit
    return str(n)


def load(path):
    with open(path, encoding='utf-8-sig', newline='') as f:
        sample = f.read(2048); f.seek(0)
        delim = '\t' if '\t' in sample else ','
        rows = list(csv.DictReader(f, delimiter=delim))
    out, skipped = [], 0
    for r in rows:
        r = {(k or '').strip().lower(): (v or '').strip() for k, v in r.items()}
        v = views(r.get('views', ''))
        if not r.get('channel') or v is None:
            skipped += 1
            continue
        out.append({'channel': r['channel'], 'views': v, 'title': r.get('title', ''), 'url': r.get('url', '')})
    return out, skipped


def main():
    ap = argparse.ArgumentParser(description='Rank videos against their own channel.')
    ap.add_argument('file'); ap.add_argument('--top', type=int, default=10); ap.add_argument('--md')
    args = ap.parse_args()
    vids, skipped = load(args.file)
    by = {}
    for v in vids:
        by.setdefault(v['channel'], []).append(v)
    ranked, thin = [], []
    for ch, vs in by.items():
        if len(vs) < 3:
            thin.append(ch)
            continue
        med = statistics.median(v['views'] for v in vs) or 1
        for v in vs:
            ranked.append({**v, 'median': med, 'x': v['views'] / med})
    if not ranked:
        sys.exit('no channel has three videos or more in the file')
    ranked.sort(key=lambda v: v['x'], reverse=True)
    top = ranked[:args.top]
    lines = [f'{"x":>6}  {"views":>7}  {"usual":>7}  channel / title']
    for v in top:
        lines.append(f'{v["x"]:>5.1f}x  {short(v["views"]):>7}  {short(int(v["median"])):>7}  {v["channel"]} / {v["title"]}')
    print('\n'.join(lines))
    print(f'\n{len(ranked)} videos from {len(by) - len(thin)} channels'
          + (f'; left out (under 3 videos): {", ".join(thin)}' if thin else '')
          + (f'; {skipped} rows without channel or views' if skipped else ''))
    if args.md:
        with open(args.md, 'w', encoding='utf-8') as f:
            f.write('# Outliers in your niche\n\n| times usual | views | channel | title |\n|---|---|---|---|\n')
            for v in top:
                t = f'[{v["title"]}]({v["url"]})' if v['url'] else v['title']
                f.write(f'| {v["x"]:.1f}x | {short(v["views"])} | {v["channel"]} | {t} |\n')
        print(f'saved {args.md}')


if __name__ == '__main__':
    main()
