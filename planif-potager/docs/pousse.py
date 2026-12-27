# Les images détourées de « Votre jardin pousse » (img/pousse/, animées par pousse.js), en image de synthèse (Cycles). Unité : le centimètre.
# Outil : pip install bpy==4.2.0 (python 3.11). Lancer : python pousse.py -- SORTIE 1500 36 fond, puis : python pousse.py -- SORTIE 1000 40 feuilles,coty,tige,tomates,terre
# À côté, un dossier tex/ : farm_soil_{Diffuse,Rough,nor_gl,Displacement}.jpg et sunny_rose_garden_hdri.hdr (2k, polyhaven.com, CC0), f-tomate.png, f-pdt.png et f-ovale2.png (cases 10, 11 et 3 de matieres/feuilles.webp).
# Ensuite : WebP qualité 80 ; le fond est réchauffé (saturation du haut x1,9, halo de soleil en haut à gauche), la motte éclaircie de 35 %.
import bpy, math, random, sys, numpy as np
from mathutils import Vector, Matrix, noise
a=sys.argv[sys.argv.index('--')+1:]; SORTIE,TAILLE,ECH,QUOI=a[0],int(a[1]),int(a[2]),a[3].split(','); a=a[:4]
TEX=sys.argv[0].rsplit('/',1)[0]+'/tex/'  # farm_soil_{Diffuse,Rough,nor_gl,Displacement}.jpg et sunny_rose_garden_hdri.hdr, 2k, polyhaven.com (CC0)
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; cy=sc.cycles; cy.device='CPU'; cy.samples=ECH; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.adaptive_threshold=.03; cy.max_bounces=8; cy.transparent_max_bounces=8; cy.transmission_bounces=6; cy.seed=3
sc.render.resolution_y=TAILLE; sc.render.resolution_x=int(TAILLE*1.6); sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.55; sc.render.use_persistent_data=False; sc.render.image_settings.file_format='PNG'
S=lambda x,a,b:(lambda t:t*t*(3-2*t))(max(0,min(1,(x-a)/(b-a))))
def mat(n):
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); o=t.nodes.new('ShaderNodeOutputMaterial'); return m,t,o
def img(t,f,nc=False,echelle=1,coord='UV'):
    c=t.nodes.new('ShaderNodeTexCoord'); mp=t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(echelle,)*3; i=t.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(TEX+f,check_existing=True); i.image.colorspace_settings.name='Non-Color' if nc else 'sRGB'; t.links.new(c.outputs[coord],mp.inputs[0]); t.links.new(mp.outputs[0],i.inputs[0]); return i
# --- lumière : un vrai jardin ensoleillé, et le soleil bas derrière la pousse
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; t=w.node_tree; e=t.nodes.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(TEX+'sunny_rose_garden_hdri.hdr'); c=t.nodes.new('ShaderNodeTexCoord'); m=t.nodes.new('ShaderNodeMapping'); m.inputs['Rotation'].default_value=(0,0,math.radians(float(a[5]) if len(a)>5 else 200)); t.links.new(c.outputs['Generated'],m.inputs[0]); t.links.new(m.outputs[0],e.inputs[0]); t.links.new(e.outputs[0],t.nodes['Background'].inputs[0]); t.nodes['Background'].inputs[1].default_value=1.15
l=bpy.data.lights.new('soleil','SUN'); l.energy=7.5; l.angle=math.radians(2.2); l.color=(1,.86,.66); so=bpy.data.objects.new('soleil',l); sc.collection.objects.link(so); so.rotation_euler=Vector((.75,-.95,-.72)).to_track_quat('-Z','Y').to_euler()
# --- terre
m_t,t,o=mat('terre'); b=t.nodes.new('ShaderNodeBsdfPrincipled'); d=img(t,'farm_soil_Diffuse.jpg'); hs=t.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Value'].default_value=.62; hs.inputs['Saturation'].default_value=.82; t.links.new(d.outputs[0],hs.inputs['Color']); t.links.new(hs.outputs[0],b.inputs['Base Color']); r=img(t,'farm_soil_Rough.jpg',True); rm=t.nodes.new('ShaderNodeMapRange'); rm.inputs['To Min'].default_value=.55; t.links.new(r.outputs[0],rm.inputs['Value']); t.links.new(rm.outputs[0],b.inputs['Roughness']); n=img(t,'farm_soil_nor_gl.jpg',True); nm=t.nodes.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value=1.4; t.links.new(n.outputs[0],nm.inputs['Color']); t.links.new(nm.outputs[0],b.inputs['Normal']); t.links.new(b.outputs[0],o.inputs[0])
di=bpy.data.images.load(TEX+'farm_soil_Displacement.jpg'); DW,DH=di.size; dp=np.array(di.pixels[:],dtype=np.float32).reshape(DH,DW,4)[:,:,0]; dp=(dp-dp.mean())/dp.std()
COTE=34.
def rel(x,y): # relief de la terre
    u=(x/COTE+.5)%1; v=(y/COTE+.5)%1; return .16*float(dp[int(v*(DH-1)),int(u*(DW-1))])+.42*noise.noise(Vector((x*.22,y*.22,3)))+.16*noise.noise(Vector((x*.9,y*.9,7)))
def grille(nom,L,N,cache=lambda x,y:False,bas=0):
    vs=[];uv=[]
    for j in range(N+1):
        for i in range(N+1):
            x=(i/N-.5)*L; y=(j/N-.5)*L; vs.append((x,y,rel(x,y)+bas)); uv.append((x/COTE+.5,y/COTE+.5))
    fs=[(j*(N+1)+i,j*(N+1)+i+1,(j+1)*(N+1)+i+1,(j+1)*(N+1)+i) for j in range(N) for i in range(N)]
    me=bpy.data.meshes.new(nom); me.from_pydata(vs,[],fs); u=me.uv_layers.new(); idx=np.empty(len(me.loops),dtype=int); me.loops.foreach_get('vertex_index',idx); u.data.foreach_set('uv',np.array(uv)[idx].ravel()); me.polygons.foreach_set('use_smooth',[True]*len(fs)); ob=bpy.data.objects.new(nom,me); sc.collection.objects.link(ob); me.materials.append(m_t); return ob
sol=grille('sol',20,380); BASE=np.empty(len(sol.data.vertices)*3); sol.data.vertices.foreach_get('co',BASE); BASE=BASE.reshape(-1,3).copy(); loin=grille('loin',58,240,bas=-.3)
# mottes : des grains de terre de toutes tailles, plus nombreux près de la pousse
rnd=random.Random(11); m_g,t,o=mat('grains'); b=t.nodes.new('ShaderNodeBsdfPrincipled'); d=img(t,'farm_soil_Diffuse.jpg',echelle=.12,coord='Object'); oi=t.nodes.new('ShaderNodeObjectInfo'); hs=t.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value=.78; mr=t.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value=.36; mr.inputs['To Max'].default_value=.85; t.links.new(oi.outputs['Random'],mr.inputs['Value']); t.links.new(mr.outputs[0],hs.inputs['Value']); t.links.new(d.outputs[0],hs.inputs['Color']); t.links.new(hs.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.88
nt=t.nodes.new('ShaderNodeTexNoise'); nt.inputs['Scale'].default_value=9; nt.inputs['Detail'].default_value=8; bu=t.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.7; bu.inputs['Distance'].default_value=.12; tc=t.nodes.new('ShaderNodeTexCoord'); t.links.new(tc.outputs['Object'],nt.inputs['Vector']); t.links.new(nt.outputs['Fac'],bu.inputs['Height']); t.links.new(bu.outputs[0],b.inputs['Normal']); t.links.new(b.outputs[0],o.inputs[0])
formes=[]
for k in range(9):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=1); ob=bpy.context.object; me=ob.data
    for v in me.vertices:
        p=v.co.copy(); q=p+Vector((k*5,0,0)); s=1+.42*noise.noise(q*1.1)+.24*noise.noise(q*2.7)+.11*noise.noise(q*6)+.05*noise.noise(q*14); v.co=Vector((p.x*s,p.y*s*.88,p.z*s*.72))
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.materials.append(m_g); formes.append(me); bpy.data.objects.remove(ob)
GR=[]
for i in range(5200):
    r_=abs(rnd.gauss(0,1))*4.6+.12; an=rnd.random()*6.283; x,y=r_*math.cos(an),r_*math.sin(an); s=.028+.15*rnd.random()**5+(.2*rnd.random() if rnd.random()<.02 else 0)
    if r_<.45: s=min(s,.09)
    ob=bpy.data.objects.new('g',rnd.choice(formes)); sc.collection.objects.link(ob); ob.scale=(s,)*3; ob.rotation_euler=[rnd.random()*6.28 for _ in range(3)]; z=rel(x,y); ob.location=(x,y,z+s*.32); GR.append((ob,x,y,z+s*.32,r_,s,ob.rotation_euler.copy()))
# --- la plante
def feuille(nom,c1,c2,trans,nerv):
    m,t,o=mat(nom); uv=t.nodes.new('ShaderNodeUVMap'); sx=t.nodes.new('ShaderNodeSeparateXYZ'); t.links.new(uv.outputs[0],sx.inputs[0])
    M=lambda op,A,B=None:(lambda n:(setattr(n,'operation',op),[t.links.new(q,n.inputs[k]) if hasattr(q,'links') else setattr(n.inputs[k],'default_value',q) for k,q in enumerate([A]+([B] if B is not None else []))],n.outputs[0])[2])(t.nodes.new('ShaderNodeMath'))
    av=M('ABSOLUTE',M('SUBTRACT',sx.outputs[1],.5)); mid=M('SUBTRACT',1,M('MULTIPLY',av,22)); mid=M('MAXIMUM',mid,0)
    onde=M('SINE',M('MULTIPLY',M('SUBTRACT',sx.outputs[0],M('MULTIPLY',av,.55)),nerv)); vei=M('MAXIMUM',M('SUBTRACT',M('MULTIPLY',onde,8),7),0); vei=M('MAXIMUM',M('MULTIPLY',vei,.55),mid)
    nz=t.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=2.2; nz.inputs['Detail'].default_value=6; tc=t.nodes.new('ShaderNodeTexCoord'); t.links.new(tc.outputs['Object'],nz.inputs['Vector'])
    mx=t.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=(*c1,1); mx.inputs[7].default_value=(*c2,1); t.links.new(nz.outputs['Fac'],mx.inputs[0]); mv=t.nodes.new('ShaderNodeMix'); mv.data_type='RGBA'; mv.inputs[7].default_value=(.30,.44,.10,1); t.links.new(M('MULTIPLY',vei,.6),mv.inputs[0]); t.links.new(mx.outputs[2],mv.inputs[6])
    b=t.nodes.new('ShaderNodeBsdfPrincipled'); b.inputs['Roughness'].default_value=.42; b.inputs['Specular IOR Level'].default_value=.3; b.inputs['Sheen Weight'].default_value=.04; t.links.new(mv.outputs[2],b.inputs['Base Color'])
    fin=t.nodes.new('ShaderNodeTexNoise'); fin.inputs['Scale'].default_value=26; fin.inputs['Detail'].default_value=3; t.links.new(tc.outputs['Object'],fin.inputs['Vector']); bu=t.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.35; bu.inputs['Distance'].default_value=.03; t.links.new(M('SUBTRACT',M('MULTIPLY',fin.outputs['Fac'],.5),vei),bu.inputs['Height']); t.links.new(bu.outputs[0],b.inputs['Normal'])
    tr=t.nodes.new('ShaderNodeBsdfTranslucent'); g=t.nodes.new('ShaderNodeHueSaturation'); g.inputs['Hue'].default_value=.475; g.inputs['Saturation'].default_value=1.1; g.inputs['Value'].default_value=2.2; t.links.new(mv.outputs[2],g.inputs['Color']); t.links.new(g.outputs[0],tr.inputs[0]); mi=t.nodes.new('ShaderNodeMixShader'); mi.inputs[0].default_value=trans; t.links.new(b.outputs[0],mi.inputs[1]); t.links.new(tr.outputs[0],mi.inputs[2]); t.links.new(mi.outputs[0],o.inputs[0]); return m
m_c=feuille('coty',(.045,.135,.018),(.085,.21,.028),.42,52); m_f=feuille('vraie',(.04,.12,.02),(.07,.18,.03),.38,46)
m_s,t,o=mat('tige'); b=t.nodes.new('ShaderNodeBsdfPrincipled'); tc=t.nodes.new('ShaderNodeUVMap'); sx=t.nodes.new('ShaderNodeSeparateXYZ'); cr=t.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color=(.30,.17,.13,1); cr.color_ramp.elements[1].color=(.20,.36,.075,1); cr.color_ramp.elements[1].position=.62; t.links.new(tc.outputs[0],sx.inputs[0]); t.links.new(sx.outputs[0],cr.inputs[0]); t.links.new(cr.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.4; b.inputs['Subsurface Weight'].default_value=.6; b.inputs['Subsurface Radius'].default_value=(.12,.16,.04); b.inputs['Subsurface Scale'].default_value=.6; t.links.new(b.outputs[0],o.inputs[0])
m_p,t,o=mat('poil'); b=t.nodes.new('ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value=(.82,.88,.74,1); b.inputs['Roughness'].default_value=.3; b.inputs['Transmission Weight'].default_value=.5; t.links.new(b.outputs[0],o.inputs[0])
m_e,t,o=mat('eau'); b=t.nodes.new('ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value=(1,1,1,1); b.inputs['Roughness'].default_value=0; b.inputs['IOR'].default_value=1.33; b.inputs['Transmission Weight'].default_value=1; t.links.new(b.outputs[0],o.inputs[0])
VIVANT=[]; CL=[]
def objet(nom,vs,fs,uvs,mm,ep=0,sub=1):
    me=bpy.data.meshes.new(nom); me.from_pydata([tuple(v) for v in vs],[],fs); u=me.uv_layers.new()
    for lo in me.loops: u.data[lo.index].uv=uvs[lo.vertex_index]
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.materials.append(mm); ob=bpy.data.objects.new(nom,me); sc.collection.objects.link(ob); VIVANT.append(ob)
    if ep: q=ob.modifiers.new('e','SOLIDIFY'); q.thickness=ep; q.offset=0
    if sub: q=ob.modifiers.new('s','SUBSURF'); q.levels=q.render_levels=sub
    return ob
def poils(pts): # segments (origine, pointe)
    cu=bpy.data.curves.new('poils','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.0042; cu.bevel_resolution=0
    for p,q,r_ in pts:
        s=cu.splines.new('POLY'); s.points.add(2); m_=(p+q)/2+r_; 
        for k,(P,R) in enumerate(((p,1),(m_,.7),(q,.15))): s.points[k].co=(*P,1); s.points[k].radius=R
    cu.materials.append(m_p); ob=bpy.data.objects.new('poils',cu); sc.collection.objects.link(ob); VIVANT.append(ob)
def limbe(nom,O,T,D,Lg,La,ouv,mm,profil,ep,fold,graine,pte=0): # T : axe de la tige, D : côté où la feuille s'ouvre
    B=T.cross(D).normalized(); NU,NV=34,12; vs=[];uv=[]; P=O.copy(); ds=Lg/NU; rr=random.Random(graine); ph=[]
    for i in range(NU+1):
        u=i/NU; an=ouv*(.35+.65*S(u,0,.45))+.32*(ouv/1.3)*S(u,.5,1); dr=(T*math.cos(an)+D*math.sin(an)).normalized(); no=(D*math.cos(an)-T*math.sin(an)).normalized()
        w_=La*profil(u)
        for j in range(NV+1):
            v=j/NV*2-1; cr=fold*abs(v)**1.3; ond=.035*La*math.sin(u*17+graine)*abs(v)**2
            Q=P+B*(v*w_*math.cos(cr))-no*(w_*abs(v)*math.sin(cr)+ond-.05*w_*(1-abs(v)**.5)); vs.append(Q); uv.append((u,(v+1)/2))
            if pte and rr.random()<pte and u>.08 and w_>.02: ph.append((Q,Q-no*(.05+.05*rr.random())*(1 if rr.random()<.5 else -1)+B*(v*.05)+dr*.02,Vector((0,0,0))))
        P=P+dr*ds
    fs=[(i*(NV+1)+j,i*(NV+1)+j+1,(i+1)*(NV+1)+j+1,(i+1)*(NV+1)+j) for i in range(NU) for j in range(NV)]
    objet(nom,vs,fs,uv,mm,ep); return vs,ph,NV
coty=lambda u:(.10+.0*u if u<.10 else .10+.90*(math.sin(math.pi*min(1,(u-.10)/.90)**.86))**.82) if u<.995 else .02
def lobe(u):
    if u<.22: return .07
    q=(u-.22)/.78; return max(.02,(math.sin(math.pi*q**.72))**.9*(.72+.28*abs(math.sin(q*9.2+.5))**.7))

# --- les images de l'animation : chacune seule, sur fond transparent, sous la même lumière
rx=sc.render; cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); sc.collection.objects.link(cam); sc.camera=cam; cd.clip_end=2000
def viser(oeil,vers): cam.location=Vector(oeil); cam.rotation_euler=(Vector(vers)-Vector(oeil)).to_track_quat('-Z','Y').to_euler()
def rendre(n,l,h): rx.resolution_x,rx.resolution_y=l,h; rx.filepath=f'{SORTIE}/{n}.png'; bpy.ops.render.render(write_still=True)
def ortho(cx,cz,larg,l,h,n): cd.type='ORTHO'; cd.ortho_scale=larg*max(1,h/l); cd.dof.use_dof=False; viser((cx,-40,cz+40*math.tan(math.radians(9))),(cx,0,cz)); rendre(n,l,h)
if 'fond' in QUOI: # la terre et le jardin flou derrière ; le pied de la plante est en (0, 0)
    cd.lens=85; cd.sensor_fit='VERTICAL'; cd.sensor_height=36; cd.dof.use_dof=True; cd.dof.aperture_fstop=.11; D_=26; el=math.radians(13); vz=2.35
    viser((0,-D_*math.cos(el),vz+D_*math.sin(el)),(0,0,vz)); cd.dof.focus_distance=D_-.1; sc.view_settings.exposure=.8; rendre('fond',TAILLE,TAILLE); sc.view_settings.exposure=.55
    from bpy_extras.object_utils import world_to_camera_view as wv; q=wv(sc,cam,Vector((0,0,rel(0,0)))); h=wv(sc,cam,Vector((0,0,5))); print('PIED',q.x,1-q.y,'5cm',q.y-h.y)
sol.hide_render=loin.hide_render=True; rx.film_transparent=True; rx.image_settings.color_mode='RGBA'
for g in GR: g[0].hide_render=True
def photo(nom,f,teinte,trans=.45):
    m,t,o=mat(nom); i=t.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(TEX+f,check_existing=True); uv=t.nodes.new('ShaderNodeUVMap'); t.links.new(uv.outputs[0],i.inputs[0])
    mu=t.nodes.new('ShaderNodeMix'); mu.data_type='RGBA'; mu.blend_type='MULTIPLY'; mu.inputs[0].default_value=1; mu.inputs[7].default_value=(*teinte,1); t.links.new(i.outputs[0],mu.inputs[6])
    b=t.nodes.new('ShaderNodeBsdfPrincipled'); b.inputs['Roughness'].default_value=.45; b.inputs['Specular IOR Level'].default_value=.35; t.links.new(mu.outputs[2],b.inputs['Base Color']); bu=t.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.5; bu.inputs['Distance'].default_value=.05; t.links.new(i.outputs[0],bu.inputs['Height']); t.links.new(bu.outputs[0],b.inputs['Normal'])
    tr=t.nodes.new('ShaderNodeBsdfTranslucent'); g=t.nodes.new('ShaderNodeHueSaturation'); g.inputs['Hue'].default_value=.475; g.inputs['Saturation'].default_value=1.1; g.inputs['Value'].default_value=2.4; t.links.new(mu.outputs[2],g.inputs['Color']); t.links.new(g.outputs[0],tr.inputs[0]); mi=t.nodes.new('ShaderNodeMixShader'); mi.inputs[0].default_value=trans; t.links.new(b.outputs[0],mi.inputs[1]); t.links.new(tr.outputs[0],mi.inputs[2])
    tp=t.nodes.new('ShaderNodeBsdfTransparent'); al=t.nodes.new('ShaderNodeMixShader'); t.links.new(i.outputs[1],al.inputs[0]); t.links.new(tp.outputs[0],al.inputs[1]); t.links.new(mi.outputs[0],al.inputs[2]); t.links.new(al.outputs[0],o.inputs[0]); return m
def lame(nom,m,Lg,La,monte,tombe,penche,creux,onde=.02): # part de (0,0,0) vers la droite ; monte puis retombe ; penche : la face tournée vers nous
    N,V_=40,16; vs=[];uv=[];p=Vector((0,0,0)); an=monte
    for i in range(N+1):
        u=i/N; an=monte-(monte+tombe)*u**1.25; d=Vector((math.cos(an),-.12,math.sin(an))).normalized(); 
        if i: p=p+d*Lg/N
        B=(Vector((0,math.cos(penche),math.sin(penche)))).normalized(); no=d.cross(B).normalized()
        for j in range(V_+1):
            v=j/V_*2-1; vs.append(p+B*(v*La/2)+no*(creux*La*(v*v)+onde*Lg*math.sin(u*14+v*2)*abs(v))); uv.append((u,(v+1)/2))
    fs=[(i*(V_+1)+j,i*(V_+1)+j+1,(i+1)*(V_+1)+j+1,(i+1)*(V_+1)+j) for i in range(N) for j in range(V_)]; n0=len(VIVANT); objet(nom,vs,fs,uv,m,0); return VIVANT[n0:]
def seul(obs): 
    for o_ in VIVANT: o_.hide_render=o_ not in obs
PX=TAILLE//2
if 'feuilles' in QUOI:
    T1=(.17,.36,.045); T2=(.14,.31,.05); mt,mp=photo('ft','f-tomate.png',T1),photo('fp','f-pdt.png',T2); mo=photo('fo','f-ovale2.png',(.2,.42,.05))
    for n,(m_,la,mo_,to,pe,cr) in dict(f1=(mp,.66,.55,.35,1.05,.10),f2=(mt,.66,.7,.75,.95,.12),f3=(mp,.62,.95,.2,1.25,.08),f4=(mt,.6,.3,.6,.8,.1)).items():
        seul(lame(n,m_,4.,4*la,mo_,to,pe,cr)); ortho(2,.7,4.6,PX,PX,n)
if 'coty' in QUOI:
    n0=len(VIVANT); limbe('c1',Vector((0,0,0)),Vector((0,0,1)),Vector((1,-.25,0)).normalized(),2.9,.62,math.radians(68),m_c,coty,.05,.16,1.3); seul(VIVANT[n0:]); [setattr(o_,'rotation_euler',(math.radians(-38),0,0)) for o_ in VIVANT[n0:]]; ortho(1.35,.5,3.4,PX,PX*3//4,'coty')
if 'tige' in QUOI:
    n0=len(VIVANT); N=60; vs=[];uv=[];pl=[];rr=random.Random(5); R=.16
    for i in range(N+1):
        for j in range(20): an=j/20*2*math.pi; vs.append(Vector((math.cos(an)*R,math.sin(an)*R,i/N*4-2))); uv.append((.85,j/20))
        for _ in range(26): an=rr.random()*6.283; o_=Vector((math.cos(an),math.sin(an),0)); q=Vector((0,0,i/N*4-2+rr.random()*.07)); pl.append((q+o_*R*.95,q+o_*(R+.04+.07*rr.random()**1.5)+Vector((0,0,(rr.random()-.35)*.05)),Vector((0,0,.004))))
    fs=[(i*20+j,i*20+(j+1)%20,(i+1)*20+(j+1)%20,(i+1)*20+j) for i in range(N) for j in range(20)]; objet('tg',vs,fs,uv,m_s); poils(pl); seul(VIVANT[n0:]); cd.ortho_scale=1; cd.type='ORTHO'; viser((0,-40,0),(0,0,0)); cd.dof.use_dof=False; cd.ortho_scale=3.2; rendre('tige',PX//5,PX)
def tomate(n,c1,c2,sss):
    m,t,o=mat(n); b=t.nodes.new('ShaderNodeBsdfPrincipled'); g=t.nodes.new('ShaderNodeTexCoord'); sx=t.nodes.new('ShaderNodeSeparateXYZ'); cr=t.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color=(*c1,1); cr.color_ramp.elements[1].color=(*c2,1); cr.color_ramp.elements[0].position=.55; t.links.new(g.outputs['Generated'],sx.inputs[0]); t.links.new(sx.outputs[2],cr.inputs[0]); t.links.new(cr.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.3; b.inputs['Specular IOR Level'].default_value=.38; b.inputs['Coat Weight'].default_value=.12; b.inputs['Coat Roughness'].default_value=.12; b.inputs['Subsurface Weight'].default_value=.35; b.inputs['Subsurface Radius'].default_value=sss; b.inputs['Subsurface Scale'].default_value=.3; t.links.new(b.outputs[0],o.inputs[0])
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=64,radius=1); ob=bpy.context.object
    for v in ob.data.vertices:
        p=v.co; an=math.atan2(p.y,p.x); r_=math.hypot(p.x,p.y); k=1+.035*math.cos(an*5+.7)*r_*max(0,p.z+.4); p.x*=k*1.06; p.y*=k*1.06; p.z*=.86; p.z-=.24*math.exp(-(r_/.3)**2)*(1 if p.z>0 else -.25)
    ob.data.polygons.foreach_set('use_smooth',[True]*len(ob.data.polygons)); ob.data.materials.append(m); VIVANT.append(ob); ob.rotation_euler=(math.radians(14),math.radians(-6),0); return ob
if 'tomates' in QUOI:
    obs=[]; n0=len(VIVANT); mc=feuille('calice',(.05,.14,.02),(.08,.2,.03),.35,30)
    for k in range(5): an=k*1.2566+.35; limbe('cal',Vector((0,-.1,.72)),Vector((0,0,1)),Vector((math.cos(an),math.sin(an),0)),.72,.17,math.radians(98),mc,lambda u:max(.02,(1-u)**.7*min(1,u*6+.3)),.03,.3,k)
    n1=len(VIVANT); vs=[];uv=[]
    for i in range(13):
        for j in range(12): an=j/12*6.283; vs.append(Vector((math.cos(an)*.075+.05*(i/12)**2,math.sin(an)*.075-.1,.66+i/12*.62))); uv.append((.85,j/12))
    objet('queue',vs,[(i*12+j,i*12+(j+1)%12,(i+1)*12+(j+1)%12,(i+1)*12+j) for i in range(12) for j in range(12)],uv,m_s); cal=VIVANT[n0:]
    for n,c1,c2,s_ in (('tomate-verte',(.16,.30,.05),(.10,.22,.035),(.1,.16,.04)),('tomate-rouge',(.62,.022,.010),(.50,.03,.010),(.3,.05,.02))): seul([tomate(n,c1,c2,s_)]+cal); ortho(0,.12,2.7,PX,PX,n)
def grains(cond,dz=lambda d:0):
    L_=[]
    for ob,x,y,z,r_,s,ro in GR:
        ob.hide_render=True
        if cond(x,y,s): ob.hide_render=False; ob.location=(x,y,z+dz(math.hypot(x,y))); L_.append(ob)
    return L_
if 'terre' in QUOI: # la motte que la pousse soulève, et des mottes isolées qui roulent
    seul([]); rm=random.Random(3); plus=[]
    for i in range(900):
        an=rm.random()*6.283; d=1.05*rm.random()**.55; h=.62*(1-(d/1.08)**2)**1.0*rm.random()**.35 if d<1.08 else 0; s=.045+.12*rm.random()**3
        ob=bpy.data.objects.new('m',rm.choice(formes)); sc.collection.objects.link(ob); ob.scale=(s,)*3; ob.rotation_euler=[rm.random()*6.28 for _ in range(3)]; ob.location=(d*math.cos(an),d*math.sin(an)*.8,h); plus.append(ob)
    ortho(0,.2,2.6,PX,PX//2,'motte')
    for ob in plus: ob.hide_render=True
    l.energy=1.2; sc.view_settings.exposure=1.5 # éclairées de face : pas de liseré clair
    for k in range(3):
        ob=bpy.data.objects.new('m',formes[k*2]); sc.collection.objects.link(ob); ob.rotation_euler=(k,k*2,k*3); ortho(0,0,2.9,96,96,f'grain{k}'); ob.hide_render=True
