# Calcule gel.json à partir des fichiers o_<département>.csv faits par gel-telecharger.sh (à lancer dans le même dossier de travail).
import csv,glob,collections,json,datetime as D,sys
def jour(x): # 1231 -> jour de l'annee bissextile ignoree
    m,d=divmod(x,100); return (D.date(2001,m,min(d,28 if m==2 else d))-D.date(2001,1,1)).days
def q(L,p):
    L=sorted(L);k=(len(L)-1)*p;i=int(k);return L[i]+(L[min(i+1,len(L)-1)]-L[i])*(k-i)
P={}
for f in sorted(glob.glob('o_*.csv')):
    dep=f[-6:-4]
    for l in open(f,encoding='utf8'):
        n,nom,al,an,j,d,p=l.rstrip('\n').split(';'); n=n.zfill(8)
        if int(j)<350: continue
        P.setdefault(n,dict(dep=dep,nom=nom,alti=float(al or 0),an=[]))['an'].append((int(an),jour(int(d)) if int(d) else 0,jour(int(p)) if int(p) else 365))
out={}
S=collections.defaultdict(list)
for n,s in P.items():
    if len(s['an'])<15: continue
    d=s['dep']
    a=[x[1] for x in s['an']];b=[x[2] for x in s['an']]
    s.update(m=sum(a)/len(a),h=q(a,.9),pm=sum(b)/len(b),pb=q(b,.1),n=len(a)); S[d].append(s)
def moy(L,k): return sum(s[k] for s in L)/len(L)
R={}
for d,L in sorted(S.items()):
    o={}
    for nom,f in(('bas',lambda s:s['alti']<=500),('haut',lambda s:500<s['alti']<=1000)):
        T=[s for s in L if f(s)]
        if T:o[nom]=dict(n=len(T),m=round(moy(T,'m')),h=round(moy(T,'h')),froid=round(q([s['h'] for s in T],.9)),doux=round(q([s['h'] for s in T],.1)),pm=round(moy(T,'pm')),pb=round(moy(T,'pb')),apres=round(100*sum(sum(x[1]>132 for x in s['an'])/len(s['an']) for s in T)/len(T),1),sansgel=round(moy(T,'pm')-moy(T,'m')))
    R[d]=o

f=lambda x:(D.date(2001,1,1)+D.timedelta(round(x))).strftime('%d/%m')
T=[s for L in S.values() for s in L if s['alti']<=500]
pc=lambda T,j:100*sum(sum(x[1]>j for x in s['an'])/len(s['an']) for s in T)/len(T)
print('plaine',len(T),{n:round(pc(T,j),1) for n,j in dict(avr15=104,avr30=119,mai5=124,mai10=129,mai13=132,mai20=139,mai31=150).items()})
M=[s for L in S.values() for s in L if 500<s['alti']<=1000]; print('500-1000',len(M),{j:round(pc(M,j),1) for j in(119,129,132,139,150)}); H=[s for L in S.values() for s in L if 1000<s['alti']<=1500]; print('1000-1500',len(H),{j:round(pc(H,j),1) for j in(119,132,150)})
Z=dict(med="06 11 13 20 30 34 66 83 84",atl="17 40 44 56 64 85",so="09 16 24 31 32 33 46 47 65 81 82",rhone="07 26 38 69",oce="02 14 22 27 29 35 49 50 53 59 60 61 62 72 76 80",par="01 03 12 18 19 23 28 36 37 41 42 45 71 75 77 78 79 86 87 91 92 93 94 95",cont="04 05 08 10 15 21 25 39 43 48 51 52 54 55 57 58 63 67 68 70 73 74 88 89 90")
def res(T): return dict(n=len(T),m=round(moy(T,'m')),h=round(moy(T,'h')),froid=round(q([s['h'] for s in T],.9)),pm=round(moy(T,'pm')),pb=round(moy(T,'pb')),apres=round(pc(T,132),1),sansgel=round(moy(T,'pm')-moy(T,'m')))
C={z:res([s for d in t.split() for s in S.get(d,[]) if s['alti']<=500]) for z,t in Z.items()}; C['mont']=res(M); C['haut']=res(H)
for z,o in C.items(): print(z,o['n'],f(o['m']),f(o['h']),f(o['froid']),f(o['pm']),f(o['pb']),o['apres'],o['sansgel'])
# evolution : memes postes, 1996-2010 contre 2011-2025
E=[]
for s in T:
    a=[x for x in s['an'] if x[0]<=2010]; b=[x for x in s['an'] if x[0]>2010]
    if len(a)>=12 and len(b)>=12: E.append([sum(x[1] for x in a)/len(a),sum(x[1] for x in b)/len(b),sum(x[2] for x in a)/len(a),sum(x[2] for x in b)/len(b)])
ev=[sum(x[i] for x in E)/len(E) for i in range(4)]; print('evolution',len(E),[f(x) for x in ev],[round(x,1) for x in ev])
json.dump(dict(dep=R,climat=C,plaine=dict(n=len(T),**{k:round(pc(T,j),1) for k,j in dict(avr30=119,mai10=129,mai13=132,mai20=139).items()}),evolution=dict(n=len(E),j=[round(x,1) for x in ev]),postes=sum(map(len,S.values())),annees=sum(s['n'] for L in S.values() for s in L)),open('gel.json','w'),separators=(',',':'))
print(sorted(((o['bas']['apres'],d) for d,o in R.items() if 'bas' in o),reverse=True)[:12]); print([ (d,o['bas']['apres']) for d,o in R.items() if 'bas' in o and o['bas']['apres']==0])
