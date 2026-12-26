# Moyennes 1991-2020 par département, d'après les relevés mensuels de Météo-France (licence ouverte 2.0) : température, pluie, jours de pluie, jours de neige.
import csv,gzip,io,json,subprocess,sys,collections
from concurrent.futures import ThreadPoolExecutor
D=[f"{i:02d}" for i in range(1,96)]
def un(d):
    u=f"https://meteofrance.s3.sbg.io.cloud.ovh.net/data/synchro_ftp/BASE/MENS/MENSQ_{d}_previous-1950-2024.csv.gz"
    for _ in range(3):
        b=subprocess.run(['curl','-s','-m','90','--fail',u],capture_output=True).stdout
        if b:break
    if not b:return d,None
    C={k:collections.defaultdict(lambda:[[] for _ in range(12)]) for k in('TM','RR','NBJRR1','NBJNEIG')}
    for r in csv.DictReader(io.TextIOWrapper(gzip.GzipFile(fileobj=io.BytesIO(b)),encoding='utf8'),delimiter=';'):
        a=int(r['AAAAMM'][:4])
        if a<1991 or a>2020 or float(r['ALTI'] or 0)>500:continue
        m=int(r['AAAAMM'][4:])-1
        for k in C:
            v=r.get(k)
            if v not in(None,''):C[k][r['NUM_POSTE']][m].append(float(v))
    o={}
    for k,n in(('TM','t'),('RR','p'),('NBJRR1','j'),('NBJNEIG','n')):
        L=[[sum(x)/len(x) for x in s] for s in C[k].values() if all(len(x)>=(15 if k!='NBJNEIG' else 8) for x in s)]
        o[n]=[round(sum(s[m] for s in L)/len(L),1) for m in range(12)] if L else None;o['n'+n]=len(L)
    return d,o
with ThreadPoolExecutor(6) as e:R=dict(e.map(un,D))
json.dump(R,open('climat-brut.json','w'))
print('manque',[d for d,o in R.items() if not o or not all(o[k] for k in'tpj')],'sans neige',[d for d,o in R.items() if o and not o['n']]);print(R['65'])
