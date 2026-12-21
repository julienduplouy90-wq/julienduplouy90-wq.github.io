# Détecte les images cassées (titre recopié en grille). Usage : python3 outils/glitch.py out/short-x.mp4 …
# Deux zones surveillées : le titre (Shorts premium) et les sous-titres (Shorts « viral », sans titre).
# Sortie : fichier, nb d images, nb suspectes, instants (s). Faux positifs possibles (titre qui commence à s écrire, transitions) : vérifier à l oeil.
import subprocess,numpy as np,sys
for n in sys.argv[1:]:
    p=subprocess.run(["ffmpeg","-nostdin","-v","error","-i",n,"-vf","scale=216:384,format=gray","-f","rawvideo","-"],capture_output=True)
    a=np.frombuffer(p.stdout,np.uint8).reshape(-1,384,216).astype(float)
    bad=[]
    for i,f in enumerate(a):
        for y0,y1,sens in ((44,80,1),(280,310,-1)):
            z=f[y0:y1,20:200]
            if z.std()<15: continue
            if min(np.abs(z-f[y0+sens*s:y1+sens*s,20:200]).mean() for s in range(60,90))<4: bad.append(i); break
    print(n,len(a),len(bad),[round(b/30,2) for b in bad[:12]])
