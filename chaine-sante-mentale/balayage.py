"""Cherche les images cassées (éclair isolé, titre recopié en grille) dans des mp4.
python balayage.py out/long/*.mp4  → liste les instants suspects : l'image change d'un coup puis revient à l'état d'avant en 12 images ou moins.
Signale aussi les plans figés de plus de 4 s."""
import subprocess, sys
import numpy as np
W, H = 160, 90
for p in sys.argv[1:]:
    raw = subprocess.run(["ffmpeg","-v","error","-threads","2","-i",p,"-vf",f"scale={W}:{H}:flags=area,format=gray","-f","rawvideo","-"],capture_output=True).stdout
    a = np.frombuffer(raw,np.uint8).reshape(-1,H*W).astype(np.int16)
    n = len(a); sus = []
    d = np.r_[0, np.abs(a[1:]-a[:-1]).mean(1)]
    i = 1
    while i < n-1:
        if d[i] > 2.0:
            for k in range(1,13):
                if i+k < n and np.abs(a[i+k]-a[i-1]).mean() < 0.35*np.abs(a[i]-a[i-1]).mean():
                    sus.append((i,k,round(float(d[i]),1))); i += k; break
        i += 1
    fig, s = [], 0
    for j in range(1,n+1):
        if j == n or d[j] > 0.12:
            if j-s > 120: fig.append((round(s/30,1),round(j/30,1)))
            s = j
    print(f"{p} : {n} images ({n/30:.1f} s), suspects {[(round(i/30,2),k,v) for i,k,v in sus]}, figés {fig}", flush=True)
