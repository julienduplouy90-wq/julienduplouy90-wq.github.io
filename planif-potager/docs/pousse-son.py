# Le bruitage du semis qui lève (img/pousse.mp3), calculé de zéro : terre qui s'effrite, tige qui s'étire, feuilles qui se déplient.
# Calé sur img/pousse.mp4 lu à partir de 0,5 s, à la vitesse 1,25 (vue3d.js). Lancer : python pousse-son.py sortie.wav (numpy)
import numpy as np, sys, wave
R=44100; D=2.9; N=int(R*D); g=np.random.default_rng(8); out=np.zeros(N)
def bande(x,a,b):
    F=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/R); F*=1/(1+(a/np.maximum(f,1))**4)/(1+(f/b)**4); return np.fft.irfft(F,len(x))
def poser(s,t,v=1.):
    i=int(t*R); s=s[:max(0,N-i)]; out[i:i+len(s)]+=s*v
def lisse(t,a,b): u=np.clip((t-a)/(b-a),0,1); return u*u*(3-2*u)
t=np.arange(N)/R
# la terre : des centaines de petits grains, surtout quand la pousse perce
for _ in range(420):
    q=abs(g.normal(.0,.34))+.04 if g.random()<.8 else g.uniform(.1,1.5); n=int(R*g.uniform(.004,.020)); c=g.uniform(700,4200); s=bande(g.normal(size=n+400),c*.7,c*1.5)[:n]*np.exp(-np.arange(n)/(n*.22)); poser(s,q,min(2.2,g.lognormal(-1.1,.7))*(1 if q<.75 else .45))
for q,v in ((.10,.5),(.21,.8),(.30,.6),(.42,.35)): n=int(R*.09); u=np.arange(n)/R; poser(np.sin(2*np.pi*(150*u-260*u*u))*np.exp(-u*42)*np.minimum(1,u*400),q,v) # petites mottes qui basculent
# la tige : un frottement souple, dont la note monte en grandissant
e=np.zeros(N); p=.30
while p<1.25: e[int(p*R)]=g.uniform(.5,1.); p+=1/(np.interp(p,[.3,1.25],[46,118])*g.uniform(.82,1.2))
tige=np.zeros(N)
for f0,l,v in ((420,.010,1.),(930,.007,.7),(1750,.004,.45)): u=np.arange(int(R*.05))/R; tige+=np.convolve(e,np.sin(2*np.pi*f0*u)*np.exp(-u/l))[:N]*v
tige=bande(tige,250,3200)*lisse(t,.28,.6)*(1-lisse(t,.95,1.28)); out+=tige*.20
# les feuilles : un froissement léger, puis deux petits « plop » doux quand elles s'ouvrent
fr=bande(g.normal(size=N),2200,7500); fl=np.interp(t,np.arange(0,D,.018),g.random(int(np.ceil(D/.018))+1)[:len(np.arange(0,D,.018))]**2.2); out+=fr*fl*(lisse(t,.72,1.0)*(1-lisse(t,1.35,1.95)))*.55
for q,f,v in ((1.02,330,.55),(1.17,415,.42),(1.62,520,.22)): n=int(R*.16); u=np.arange(n)/R; ph=2*np.pi*np.cumsum(f*(1+.75*np.exp(-u*55)*-1+.75))/R; poser(np.sin(ph)*np.exp(-u*30)*np.minimum(1,u*220),q,v)
# un peu d'air autour, puis le silence
n=int(R*.35); ir=bande(g.normal(size=n),300,5000)*np.exp(-np.arange(n)/(R*.07)); ir/=np.sqrt((ir**2).sum()); L=2**18; out=out+.22*np.fft.irfft(np.fft.rfft(out,L)*np.fft.rfft(ir,L),L)[:N]
out*=np.minimum(1,t/.02)*(1-lisse(t,2.2,D-.02)); out=np.tanh(out/np.abs(out).max()*1.6); out*=.5/np.abs(out).max()
w=wave.open(sys.argv[1],'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((out*32767).astype('<i2').tobytes()); w.close()
