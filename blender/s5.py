from natura import *
import sys,os
V=sys.argv[1]=='v';q=float(sys.argv[2]);spp=int(sys.argv[3]);FU=float(sys.argv[5]) if len(sys.argv)>5 else 1.;W,H=(900,1600) if V else (1728,1080)
s=reset(int(W*q),int(H*q),spp,exp=.4,bou=12);r=np.random.default_rng(9)
# cobre martillado con pátina
def cobre(n='cobre',a='#d9824a',b='#a8522a',c='#4a2417',mar=26):
    m=M(n);co=m.co();no=m.ruido(co,3.2,8,.66);v=m.voro(co,mar,'SMOOTH_F1');fi=m.ruido(co,60,4,.7);col=m.rampa(no,(.30,c),(.46,b),(.62,a));col=m.mix(m.ma('MULTIPLY',m.rango(fi,.55,.75),.25),col,'#3a1c12');return m.fin(m.mat(Base_Color=col,Metallic=1,Roughness=m.rango(no,.3,.65,.42,.17),Normal=m.bump(v,.35,.010)))
cu=cobre();cu2=cobre('cobre2','#e2905a','#b05e34','#5a2c1c',60)
OX=-.62
# olla y montera
pr=[(0,.62),(.30,.625),(.42,.66),(.50,.74),(.535,.85),(.535,.95),(.50,1.05),(.43,1.115),(.33,1.15),(.235,1.165),(.232,1.185),(.245,1.192),(.245,1.215),(.232,1.222)]
o=torno(pr,160,cu,'olla');o.location=(OX,.35,0)
pm=[(.226,1.215),(.25,1.23),(.27,1.27),(.30,1.36),(.305,1.44),(.28,1.52),(.225,1.585),(.15,1.63),(.095,1.665),(.075,1.70),(.072,1.72)];o=torno(pm,160,cu,'montera');o.location=(OX,.35,0)
for z,rr in ((1.10,.462),(1.225,.250),(1.665,.100)):o=torno([(rr-.004,z-.012),(rr+.008,z-.010),(rr+.012,z),(rr+.008,z+.010),(rr-.004,z+.012)],120,cu2,'aro');o.location=(OX,.35,0)
for k in range(28):
    a=2*np.pi*k/28;bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=.011,location=(OX+.468*np.cos(a),.35+.468*np.sin(a),1.098));bpy.context.object.data.materials.append(cu2)
def tubo(P,ro,mat,nombre='tubo',res=10,radios=None):
    c=bpy.data.curves.new(nombre,'CURVE');c.dimensions='3D';c.bevel_depth=ro;c.bevel_resolution=8;c.resolution_u=res;sp=c.splines.new('BEZIER');sp.bezier_points.add(len(P)-1)
    for i,(b,p) in enumerate(zip(sp.bezier_points,P)):b.co=p;b.handle_left_type=b.handle_right_type='AUTO';b.radius=radios[i] if radios else 1
    o=link(bpy.data.objects.new(nombre,c));c.materials.append(mat);return o
BX=.62;BY=.32
tubo([(OX,.35,1.69),(OX+.02,.35,1.84),(OX+.15,.35,1.945),(OX+.36,.348,1.95),(OX+.62,.342,1.84),(OX+.86,.335,1.62),(BX-.235,.33,1.40),(BX-.20,.36,1.24),(BX-.17,.42,1.16)],.062,cu,'cuello',24,[1.15,1.1,1.02,.92,.80,.70,.62,.55,.45])
# serpentín
P=[(BX-.17,.42,1.16)];vu=5.25
for i in range(int(vu*10)+1):a=2.6-2*np.pi*i/10;P.append((BX+.265*np.cos(a),BY+.02+.215*np.sin(a)+.02,1.08-.80*i/(vu*10)))
P+=[(BX+.30,BY-.02,.265),(BX+.44,BY-.05,.255),(BX+.56,BY-.06,.24),(BX+.60,BY-.06,.215)];tubo(P,.0285,cu2,'serpentin',20)
# tina con agua, en corte
def tina(x0,y0,R0,R1,HT,ND,mats,z0=0,lleno=False):
    RR=lambda z:np.interp(z,[0,HT],[R0,R1])
    for i in range(ND):
        a0=np.pi*i/ND;a1=np.pi*(i+1)/ND;V_=[];g=.006;zz=np.linspace(-.04,HT+.04+.008*r.normal(),14);n=6;aa=np.linspace(a0+g,a1-g,n)
        for z in zz:
            for rr in (0,.045):
                for a in aa:k=RR(z)+rr;V_.append((x0+k*np.cos(a),y0+k*np.sin(a),z0+z))
        F=[];m=2*n
        for j in range(len(zz)-1):
            for k in range(n-1):b=j*m;F.append((b+k,b+k+1,b+m+k+1,b+m+k));b+=n;F.append((b+k+1,b+k,b+m+k,b+m+k+1))
            for k in (0,n-1):b=j*m;f=(b+k,b+n+k,b+m+n+k,b+m+k);F.append(f if k else f[::-1])
        b=(len(zz)-1)*m;F+=[(b+k,b+k+1,b+n+k+1,b+n+k) for k in range(n-1)];o=malla('duela',V_,F,mats[i%3],False)
    a=np.linspace(0,np.pi,40);malla('fondo',[(x0+R0*1.02*np.cos(t),y0+R0*1.02*np.sin(t),z0+z) for z in (.0,.045) for t in a],[tuple(range(39,-1,-1)),tuple(range(40,80)),(0,39,79,40)]+[(i,i+1,41+i,40+i) for i in range(39)],mats[0],False)
    return RR
mats=[mat_madera(*c,6,'Z',.55) for c in (('#5b3318','#9b6a3a','#2a140a'),('#6b3f20','#ac7a48','#34190c'),('#4d2b15','#8a5c32','#23100a'))]
HT=1.12;RR=tina(BX,BY-.12,.42,.49,HT,20,mats,.10)
mh=M('hierro');no=mh.ruido(mh.co(),18,8,.7);mh=mh.fin(mh.mat(Base_Color=mh.rampa(no,(.3,'#1c1613'),(.55,'#4a3a30'),(.75,'#7a4a2c')),Metallic=.75,Roughness=mh.rango(no,.3,.7,.35,.75),Normal=mh.bump(no,.4,.004)))
for z in (.14,.86):
    a=np.linspace(-.02,np.pi+.02,80);n=80;V_=[(BX+k*np.cos(t),BY-.12+k*np.sin(t),.10+z+dz) for dz in (0,.045) for k in (RR(z+dz)+.049,RR(z+dz)+.054) for t in a];F=[]
    for i in range(n-1):F+=[(n+i,n+i+1,3*n+i+1,3*n+i),(2*n+i,2*n+i+1,3*n+i+1,3*n+i)]
    malla('aro',V_,F,mh)
# agua
def esfera_(c,r_,mat):
    v=[];n=8
    for j in range(1,n):
        for k in range(n*2):v.append((c[0]+r_*np.sin(np.pi*j/n)*np.cos(np.pi*k/n),c[1]+r_*np.sin(np.pi*j/n)*np.sin(np.pi*k/n),c[2]+r_*np.cos(np.pi*j/n)))
    return malla('burbuja',v,[(j*2*n+k,j*2*n+(k+1)%(2*n),(j+1)*2*n+(k+1)%(2*n),(j+1)*2*n+k) for j in range(n-2) for k in range(2*n)],mat)
NA=1.0;ag=vidrio('agua','#f6fdfd',1.33,0,.97,abso=os.environ.get('AB','#8ed3ea'),den=float(os.environ.get('DE','.25')))
# la cara del corte va lisa (si ondula, muerde el serpentín); solo se mueve la superficie de arriba
t_=ag.node_tree;k_=M.__new__(M);k_.m=ag;k_.t=t_;gz_=k_.sep(k_.n('ShaderNodeNewGeometry').outputs[1])[2]
on=k_.bump(k_.ma('MULTIPLY',k_.rango(gz_,.6,.9),k_.ma('ADD',k_.ruido(k_.co(esc=(1,1,1)),9,3,.5),k_.ma('MULTIPLY',k_.ruido(k_.co(),26,3,.5),.4))),.5,.03)
for n_ in t_.nodes:
    if 'Normal' in n_.inputs and n_.type in ('BSDF_GLASS','BSDF_PRINCIPLED','BSDF_REFRACTION','BSDF_GLOSSY'):t_.links.new(on,n_.inputs['Normal'])
# lo que se ve detrás del agua: honda y fría abajo, clara arriba, con las líneas de luz que hace la superficie
def fondo_agua():
    m=M('fondo_agua');wp=m.n('ShaderNodeNewGeometry').outputs[0];z=m.sep(wp)[2];col=m.rampa(m.rango(z,.10,1.10),(0,'#1f2d2b'),(.45,'#3e5450'),(.8,'#6f8b84'),(1,'#a3bab0'))
    w=m.n('ShaderNodeVectorMath',{0:wp,1:m.n('ShaderNodeTexNoise',{'Scale':3.1,'Detail':3}).outputs[1]},operation='ADD').outputs[0]
    v1=m.n('ShaderNodeTexVoronoi',{'Vector':w,'Scale':6.5},feature='DISTANCE_TO_EDGE').outputs[0];v2=m.n('ShaderNodeTexVoronoi',{'Vector':w,'Scale':11},feature='DISTANCE_TO_EDGE').outputs[0]
    li=m.ma('ADD',m.rango(v1,.0,.10,1,0),m.ma('MULTIPLY',m.rango(v2,.0,.07,1,0),.5));li=m.ma('MULTIPLY',m.ma('MULTIPLY',li,li),m.rango(z,.05,1.05,.01,.16))
    p_=m.sep(wp);an=m.ma('ARCTAN2',m.ma('SUBTRACT',p_[1],BY-.12),m.ma('SUBTRACT',p_[0],BX));ta=m.ma('FRACT',m.ma('MULTIPLY',an,20/np.pi));ju=m.ma('MULTIPLY',m.rango(ta,.03,.10),m.rango(ta,.97,.90));tono=m.ruido(m.n('ShaderNodeCombineXYZ',{0:m.ma('FLOOR',m.ma('MULTIPLY',an,20/np.pi)),1:0,2:0}).outputs[0],3.7,1,.5);col=m.mix(1,col,m.rampa(m.ma('MULTIPLY',ju,m.rango(tono,.3,.7,.72,1.)),(0,.22),(1,1.)),'MULTIPLY');col=m.mix(1,col,m.rampa(m.ruido(m.co('Object',esc=(9,9,.9)),6,5,.6),(.3,.68),(.7,1.12)),'MULTIPLY')
    return m.fin(m.mat(Base_Color=m.mix(m.ma('MINIMUM',li,1),col,'#dfeee6'),Roughness=.8,Specular_IOR_Level=.1,Emission_Color=m.mix(m.ma('MINIMUM',li,1),col,'#dfeee6'),Emission_Strength=.07))
_a=np.linspace(0,np.pi,60);_z=np.linspace(.05,NA-.004,20)
if os.environ.get('FA','0')=='1':malla('fondo_agua',[(BX+(RR(z)-.012)*np.cos(t),BY-.12+(RR(z)-.012)*np.sin(t),.10+z) for z in _z for t in _a],[(j*60+i,j*60+i+1,(j+1)*60+i+1,(j+1)*60+i) for j in range(19) for i in range(59)],fondo_agua(),False)
# el agua se ve porque vela lo de atrás, le baila luz encima y tiene orilla: velo frío que crece hacia el fondo, líneas de luz y menisco
def velo_agua():
    m=M('velo_agua');wp=m.n('ShaderNodeNewGeometry').outputs[0];p=m.sep(wp);z=p[2]
    w=m.n('ShaderNodeVectorMath',{0:wp,1:m.n('ShaderNodeVectorMath',{0:m.n('ShaderNodeTexNoise',{'Vector':wp,'Scale':4.5,'Detail':2}).outputs[1],3:.16},operation='SCALE').outputs[0]},operation='ADD').outputs[0]
    e=m.n('ShaderNodeVectorMath',{0:w,1:(1,1,.55)},operation='MULTIPLY').outputs[0]
    v1=m.n('ShaderNodeTexVoronoi',{'Vector':e,'Scale':7},feature='SMOOTH_F1').outputs[0];v2=m.n('ShaderNodeTexVoronoi',{'Vector':e,'Scale':12},feature='SMOOTH_F1').outputs[0]
    li=m.ma('ADD',m.rango(v1,.34,.62),m.ma('MULTIPLY',m.rango(v2,.36,.60),.5));li=m.ma('MULTIPLY',li,m.rango(z,.25,1.08,.05,1))
    haz=m.n('ShaderNodeEmission',{'Color':m.rampa(m.rango(z,.12,1.10),(0,'#0f3a44'),(.55,'#2c6a72'),(1,'#7fb9b6')),'Strength':float(os.environ.get('VE','.55'))}).outputs[0]
    luz_=m.n('ShaderNodeEmission',{'Color':'#d9f4ec','Strength':1.0}).outputs[0];tr=m.n('ShaderNodeBsdfTransparent').outputs[0]
    a_=m.mezs(m.rango(z,.10,1.10,float(os.environ.get('VF','.50')),.34),tr,haz);return m.fin(m.mezs(m.ma('MULTIPLY',li,float(os.environ.get('LI','.20'))),a_,luz_))
malla('velo_agua',[(BX+(RR(z)-.03)*np.cos(t),BY-.12+(RR(z)-.03)*np.sin(t),.10+z) for z in np.linspace(.05,NA-.004,20) for t in np.linspace(.02,np.pi-.02,60)],[(j*60+i,j*60+i+1,(j+1)*60+i+1,(j+1)*60+i) for j in range(19) for i in range(59)],velo_agua(),False)
mb=M('menisco');mb=mb.fin(mb.mat(Base_Color='#d8f2ee',Roughness=.08,Emission_Color='#cfeee8',Emission_Strength=.55));mbu=M('burbuja');mbu=mbu.fin(mbu.mat(Base_Color='#cfe9e6',Roughness=.1,Emission_Color='#bfe3de',Emission_Strength=.28))
rm=RR(NA)-.003;tubo([(BX-rm,BY-.122,.10+NA),(BX-.3*rm,BY-.122,.0985+NA),(BX+.35*rm,BY-.122,.1005+NA),(BX+rm,BY-.122,.10+NA)],.0042,mb,'menisco',8)
rb=np.random.default_rng(5)
for i in range(26):
    a_=rb.uniform(0,2*np.pi);h_=rb.uniform(.10,.98)**.8;q_=esfera_((BX+.265*np.cos(a_)+rb.normal(0,.02),BY-.08+.10*rb.random(),.12+h_*(NA-.06)),rb.uniform(.0016,.0042),mbu)
pts=[];aa=np.linspace(0,np.pi,60);V_=[];zz=np.linspace(.046,NA,24)
for z in zz:V_+= [(BX+(RR(z)-.002)*np.cos(t),BY-.12+(RR(z)-.002)*np.sin(t),.10+z) for t in aa]
F=[(j*60+i,(j+1)*60+i,(j+1)*60+i+1,j*60+i+1) for j in range(23) for i in range(59)]+[(j*60,(j)*60+59,(j+1)*60+59,(j+1)*60) for j in range(23)]+[tuple(range(60)),tuple(range(23*60+59,23*60-1,-1))];malla('agua',V_,F,ag,False)
# descansa sobre piedras de río
rc=np.random.default_rng(31);pc=[];sc=[]
for y_ in (-.13,.18,.42):
    for x_ in (-.31,-.02,.29):pc.append((BX+x_+.03*rc.normal(),BY+y_+.02*rc.normal(),-.035));sc.append(.112+.018*rc.random())
esparce([roca_base(300+i,4,.45) for i in range(6)],np.array(pc),np.array(sc),mat_roca('#5d5048','#8d7c6c','#2e2620',9,cuanto=.8),'calzo',9,.80)
# hornilla de adobe con boca de fuego
def adobe_(tam,ti):
    m=M('adobe');co=m.co('Object');wp=m.n('ShaderNodeNewGeometry').outputs[0];rz=m.azar();col,ru,no_,hh=foto(m,'clay_plaster',tam,'Z',rz,ti,1.,1.35,d=.02);p=m.sep(wp);dx=m.ma('MAXIMUM',m.ma('SUBTRACT',m.ma('ABSOLUTE',m.ma('SUBTRACT',p[0],OX)),.27),0);dz=m.ma('MAXIMUM',m.ma('SUBTRACT',p[2],.42),0);d_=m.ma('SQRT',m.ma('ADD',m.ma('MULTIPLY',dx,dx),m.ma('MULTIPLY',m.ma('MULTIPLY',dz,dz),.45)));ho=m.ma('MULTIPLY',m.rango(m.ma('ADD',d_,m.ma('MULTIPLY',m.ma('SUBTRACT',m.ruido(wp,6,7,.65),.5),.22)),.0,.24,1,0),.88)
    col=m.mix(1,col,m.rampa(rz,(0,.74),(1,1.15)),'MULTIPLY');col=m.mix(m.ma('MULTIPLY',m.rango(m.ruido(wp,2.5,7,.7),.5,.7),.45),col,'#4a3022');col=m.mix(ho,col,'#0d0806');return m.fin(m.mat(Base_Color=col,Roughness=.95,Normal=no_,Specular_IOR_Level=.2))
def lodo_():
    # enjarre de lodo a mano sobre adobe: vetas de paja, hollín alrededor de la boca, humedad abajo
    m=M('lodo');co=m.co('Object');wp=m.n('ShaderNodeNewGeometry').outputs[0];p=m.sep(wp);c1,r1,_,h1=foto(m,'clay_plaster',1.7,'Z',None,'#8a6244',.9,1.25,d=.02);c2,r2_,_,h2=foto(m,'clay_floor_001',1.3,'Z',None,'#7c5638',.95,1.1,d=.02,rot=.6);n=m.ruido(wp,2.2,8,.65);k=m.rango(n,.44,.60);col=m.mix(k,c1,c2)
    col=m.mix(1,col,m.rampa(m.ruido(wp,1.1,6,.6),(.3,.72),(.7,1.18)),'MULTIPLY');pj=m.rango(m.ruido(m.co('Object',esc=(1,1,.22)),75,3,.6),.64,.72);col=m.mix(m.ma('MULTIPLY',pj,.45),col,'#c79f62')
    dx=m.ma('MAXIMUM',m.ma('SUBTRACT',m.ma('ABSOLUTE',m.ma('SUBTRACT',p[0],OX)),.20),0);dz=m.ma('MAXIMUM',m.ma('SUBTRACT',p[2],.30),0);d_=m.ma('SQRT',m.ma('ADD',m.ma('MULTIPLY',dx,dx),m.ma('MULTIPLY',m.ma('MULTIPLY',dz,dz),.40)));ho=m.ma('MULTIPLY',m.rango(m.ma('ADD',d_,m.ma('MULTIPLY',m.ma('SUBTRACT',m.ruido(wp,5,8,.7),.5),.34)),.02,.30,1,0),.93)
    col=m.mix(m.ma('MULTIPLY',m.rango(p[2],-.10,.10,1,0),.55),col,'#3a2417');ti=m.rango(m.ma('ADD',p[2],m.ma('MULTIPLY',n,.12)),.66,.78,0,.55);col=m.mix(ti,col,'#2a1a12');col=m.mix(ho,col,'#0c0706');h=m.ma('ADD',m.mix(k,h1,h2),m.ma('ADD',m.ma('MULTIPLY',m.ruido(wp,30,6,.7),.35),m.ma('MULTIPLY',pj,.25)));return m.fin(m.mat(Base_Color=col,Roughness=.95,Normal=m.bump(h,1.,.022),Specular_IOR_Level=.2))
ma=adobe_(.9,'#9a7458');mo_=lodo_();import bmesh
def cuerpo_horno():
    # bloque de orillas redondeadas, hueco por dentro, con boca de arco; se remalla y se le da el relieve de la mano
    o=caja(1.50,1.46,.86,(OX,.36,.28),mo_,.11,4,'horno');
    ar=[(-.27,-.6)]+[(.27*-math.cos(a),.22+.25*math.sin(a)) for a in np.linspace(0,math.pi,18)]+[(.27,-.6)];n=len(ar);V_=[(OX+x_,y_,z_) for y_ in (-.8,.80) for x_,z_ in ar];h=malla('hueco',V_,[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,(i+1)%n,n+(i+1)%n,n+i)[::-1] for i in range(n)],None,False)
    bm=bmesh.new();bm.from_mesh(h.data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(h.data);bm.free()
    m_=o.modifiers.new('b','BOOLEAN');m_.object=h;m_.operation='DIFFERENCE';m_.solver='EXACT';r_=o.modifiers.new('r','REMESH');r_.mode='VOXEL';r_.voxel_size=.0135;r_.use_smooth_shade=True;su=o.modifiers.new('s','SMOOTH');su.factor=.5;su.iterations=6
    bpy.context.view_layer.update();me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));me.name='horno';print('horno',len(me.vertices));mw_=o.matrix_world.copy();bpy.data.objects.remove(h);bpy.data.objects.remove(o)
    k=len(me.vertices);co=np.empty(k*3,np.float32);no_=np.empty(k*3,np.float32);me.vertices.foreach_get('co',co);me.vertices.foreach_get('normal',no_);co=co.reshape(-1,3);no_=no_.reshape(-1,3)
    f1=fbm(512,5,6,.55,71);f2=fbm(512,24,5,.6,72);sm=lambda I,u,v,e:I[(np.abs(v*e+300)%511).astype(int),(np.abs(u*e+300)%511).astype(int)]-.5
    w=np.abs(no_)**3;w/=w.sum(1,keepdims=True);tri=lambda I,e:w[:,0]*sm(I,co[:,1],co[:,2],e)+w[:,1]*sm(I,co[:,0],co[:,2],e)+w[:,2]*sm(I,co[:,0],co[:,1],e)
    co=co+no_*(.055*tri(f1,150)+.020*tri(f2,150))[:,None];me.vertices.foreach_set('co',co.ravel());me.update();q=link(bpy.data.objects.new('horno',me));q.matrix_world=mw_
    if not me.materials:me.materials.append(mo_)
    me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool));return q
cuerpo_horno();r2=np.random.default_rng(3)
# dovelas de adobe alrededor de la boca, medio tapadas por el lodo
for i in range(9):
    a=math.pi*(i+.5)/9;o=caja(.165,.20,.088,(OX-.355*math.cos(a),-.325+r2.normal()*.006,.22+.335*math.sin(a)),ma,.018,3,'dovela');o.rotation_euler=(r2.normal()*.03,a-math.pi,r2.normal()*.03)
for sg in (-1,1):
    for k in range(2):o=caja(.165,.20,.135,(OX+sg*.350,-.325+r2.normal()*.006,.135-.145*k),ma,.018,3,'jamba');o.rotation_euler=(r2.normal()*.02,r2.normal()*.03,r2.normal()*.03)
o=torno([(.50,.60),(.70,.62),(.72,.66),(.68,.71),(.58,.745),(.53,.75),(.50,.72)],120,mo_,'collar');o.location=(OX,.35,0)
neg=M('hollin');neg=neg.fin(neg.mat(Base_Color='#0a0605',Roughness=1));malla('fo',[(OX-.6,-.30,-.093),(OX+.6,-.30,-.093),(OX+.6,.9,-.093),(OX-.6,.9,-.093)],[(0,1,2,3)],neg,False)
# leña y flamas
ml=M('lena');co=ml.co();nn=ml.ruido(co,16,8,.72);vv=ml.voro(ml.co(esc=(1,1,.45)),30,'DISTANCE_TO_EDGE');cen=ml.rango(ml.ruido(co,9,7,.7),.44,.60);gr_=ml.rango(vv,.0,.05,1,0);ce_=ml.rampa(ml.rango(ml.ruido(co,6,7,.68),.46,.72,0,1,'LINEAR'),(0,'#000000'),(.4,'#7a1c00'),(.72,'#f0560a'),(1,'#ffc068'));ml=ml.fin(ml.mat(Base_Color=ml.mix(cen,'#0b0807','#8c8078'),Roughness=.95,Normal=ml.bump(ml.ma('ADD',nn,ml.rango(vv,0,.10)),1.,.02),Emission_Color=ce_,Emission_Strength=ml.ma('MULTIPLY',FU,ml.ma('ADD',.8,ml.ma('MULTIPLY',gr_,2.4)))))
mw=mat_madera('#5a3a22','#8a6440','#2f190d',7,'Z',.8,foto_='rough_wood',tam=.7)
# leña apilada junto a la hornilla y ceniza regada frente a la boca
r3=np.random.default_rng(12);bm_=[]
for f_,n_ in enumerate((5,4,3)):
    for i in range(n_):
        ro=.052+.014*r3.random();L=.62+.10*r3.random();t_=np.linspace(0,2*np.pi,30,endpoint=False);zz=np.linspace(-L/2,L/2,26);T_,Z_=np.meshgrid(t_,zz,indexing='ij');R_=ro*(1+.10*np.sin(3*T_+i*2+f_)+.05*np.sin(7*T_+Z_*9+i)+.04*np.sin(Z_*13+i*3+T_*2));P_=np.stack([R_*np.cos(T_)+.02*np.sin(Z_*4+i),R_*np.sin(T_),Z_],-1);V_=np.vstack([P_.reshape(-1,3),[[.02*np.sin(-L*2+i),0,-L/2]],[[.02*np.sin(L*2+i),0,L/2]]]);b0=30*26;F_=[tuple(q_) for q_ in rejilla(30,26,cu=True)]+[(((k+1)%30)*26,k*26,b0) for k in range(30)]+[(k*26+25,((k+1)%30)*26+25,b0+1) for k in range(30)]
        o=malla('leno',V_,F_,mw);o.rotation_euler=(math.pi/2+r3.normal()*.02,r3.random()*6,r3.normal()*.05);o.location=(OX-1.62+(i+.5*f_)*.128,.55+r3.normal()*.03,-.045+f_*.108)
ce=M('ceniza');co=ce.co();ce=ce.fin(ce.mat(Base_Color=ce.mix(ce.rango(ce.ruido(co,9,7,.7),.42,.62),'#1a1311','#8a7d74'),Roughness=1.,Normal=ce.bump(ce.ruido(co,40,6,.7),.8,.02)));BT=[roca_base(60+i,3,.7) for i in range(8)];n=260;an=r3.normal(size=n)*.22;esparce(BT,np.stack([OX+an,-.36-.30*r3.random(n)**1.6,-.098+0*an],-1),.004+.020*r3.random(n)**3,ce,'cenizas',3,.6)
for i in range(9):
    ro=.032+.022*r.random();L=.75+.3*r.random();c=torno([(0,-L/2),(ro*.8,-L/2),(ro,-L/2+.02),(ro*1.05,-L*.2),(ro*.95,L*.2),(ro,L/2-.02),(ro*.8,L/2),(0,L/2)],24,ml if i<6 else mw,'leno')
    for q_ in c.data.vertices:k=1+.14*math.sin(q_.co.z*11+i)+.1*math.sin(math.atan2(q_.co.y,q_.co.x)*3+i*2+q_.co.z*4);q_.co.x*=k;q_.co.y*=k
    if i<6:c.rotation_euler=(math.pi/2+r.normal()*.10,0,r.normal()*.5);c.location=(OX+r.normal()*.10,.22,-.045+.055*i*.6)
    else:c.rotation_euler=(math.pi/2+(.13,.12,.20)[i-6],0,(.30,-.34,.04)[i-6]);c.location=(OX+(.11,-.13,.0)[i-6],-.46,-.10+ro+(.062,.058,.12)[i-6])
def flama(x,y,z,h,sem):
    m=bpy.data.materials.get('flama')
    if not m:
        k=M('flama');u=k.sep(k.n('ShaderNodeTexCoord').outputs[2]);lw=k.n('ShaderNodeLayerWeight',{0:.35}).outputs[1];c=k.rampa(u[1],(0,'#ff9a30'),(.35,'#ff7a1a'),(1,'#ff3c08'));al=k.ma('MULTIPLY',k.ma('POWER',k.ma('SUBTRACT',1,lw),1.6),k.rango(u[1],1,.35));al=k.ma('MULTIPLY',al,k.rango(u[1],0,.12));m=k.fin(k.mezs(k.ma('MULTIPLY',al,.55),k.n('ShaderNodeBsdfTransparent').outputs[0],k.n('ShaderNodeEmission',{0:c,1:1.5*FU}).outputs[0]));m.name='flama'
    q_=np.random.default_rng(sem);n,k_=28,20;t=np.linspace(0,1,n);a=np.linspace(0,2*np.pi,k_+1);T,A=np.meshgrid(t,a,indexing='ij');R_=h*.20*np.sin(np.pi*np.clip(T*.9+.10,0,1))**.8*(1-T**2.2)*(1+.25*np.sin(3*A+T*7+q_.random()*6));p1,p2=q_.random(2)*6
    X=R_*np.cos(A)+h*.12*T**1.4*np.sin(T*5+p1);Y=R_*np.sin(A)*.7+h*.06*T*np.sin(T*6+p2);o=malla('flama',np.stack([X+x,Y+y,T*h+z],-1).reshape(-1,3),rejilla(n,k_+1),m,uv=np.stack([A/6.283,T],-1).reshape(-1,2));o.visible_shadow=False
for i in range(0):flama(OX+r.normal()*.13,.12+.24*r.random(),.10+.04*r.random(),.20+.24*r.random(),i)
for x,y,z,e in ((OX-.12,.1,.24,9),(OX+.13,.15,.24,9),(OX,-.18,.18,4)):punto('f',(x,y,z),e*FU,.10,'#ff7a28')
# jarro receptor
mb=M('barro');co=mb.co();rz=mb.azar();col,ru,no_,hh=foto(mb,'clay_floor_001',.55,'Z',rz,'#9a4e2a',1.,1.3,d=.01);n=mb.ruido(co,5,8,.65);zz=mb.sep(co)[2];col=mb.mix(mb.ma('MULTIPLY',mb.rango(n,.48,.68),.65),col,'#5e2a16');col=mb.mix(mb.ma('MULTIPLY',mb.rango(mb.ruido(co,3,5,.6),.55,.68),.45),col,'#cf9268');col=mb.mix(mb.rango(zz,.0,.12,.6,0),col,'#3a2016');mb=mb.fin(mb.mat(Base_Color=col,Roughness=mb.rango(n,.3,.7,.5,.8),Normal=mb.bump(mb.onda(co,24,1.4,3,1.5,'Z'),.12,.004,no_)))
def suave_(p,n=70):
    p=np.array(p,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];m_=np.gradient(p,d,axis=0);t=np.linspace(0,d[-1],n);k=np.clip(np.searchsorted(d,t,'right')-1,0,len(d)-2);h_=(d[k+1]-d[k])[:,None];u=((t-d[k])[:,None])/h_;return [(max(a_,0),b_) for a_,b_ in (2*u**3-3*u**2+1)*p[k]+(u**3-2*u**2+u)*h_*m_[k]+(-2*u**3+3*u**2)*p[k+1]+(u**3-u**2)*h_*m_[k+1]]
JX=BX+.603;jy=BY-.06;o=torno(suave_([(0,-.10),(.070,-.10),(.112,-.05),(.135,.02),(.125,.085),(.085,.13),(.070,.15),(.080,.172),(.070,.174),(.058,.150),(.073,.128),(.113,.08),(.12,.02),(.10,-.05),(0,-.07)]),120,mb,'jarro');o.location=(JX+.012,jy,-.015);o.scale=(1.12,1.12,1.0)
# cuarto
mt=mat_tierra('#4a2e1c','#80603f','#241309',1.6);im2=fbm(512,7,6,.55,9);terreno(lambda X,Y:.03*(im2[(np.abs(Y*40)%511).astype(int),(np.abs(X*40)%511).astype(int)]-.5)-.10,-8,8,-8,7,300,300,mt)
def muro_():
    # dos enjarres fotografiados, a distinta escala y giro, repartidos con manchas grandes para que no se note el mosaico
    m=M('muro');c1,r1,_,h1=foto(m,'rough_plaster_broken',4.3,'Z',None,'#64483a',.75,1.,d=.05);c2,r2_,_,h2=foto(m,'clay_plaster',3.1,'Z',None,'#6e4e3c',.85,1.1,d=.03,rot=.0);c3,_,_,h3=foto(m,'rough_plaster_broken',6.7,'Z',None,'#6a4a38',.8,.9,d=.05,v=m.co(rot=(0,.9,0)));co=m.co();k=m.rango(m.ruido(co,.55,6,.6),.47,.55);k2=m.rango(m.ruido(co,.42,5,.6,.4),.50,.60)
    col=m.mix(k2,m.mix(k,c1,c2),c3);h=m.mix(k2,m.mix(k,h1,h2),h3);col=m.mix(1,col,m.rampa(m.ruido(co,.8,7,.65),(.3,.62),(.7,1.18)),'MULTIPLY');z=m.sep(co)[2];col=m.mix(m.rango(m.ma('ADD',z,m.ma('MULTIPLY',m.ruido(co,1.7,6,.6),.7)),.25,.95,.7,0),col,'#2e1c12');return m.fin(m.mat(Base_Color=col,Roughness=.9,Specular_IOR_Level=.2,Normal=m.bump(h,1.,.045)))
mu=muro_();malla('muro',[(-9,3.4,-.2),(9,3.4,-.2),(9,3.4,14),(-9,3.4,14)],[(0,1,2,3)],mu,False)
vi=mat_madera('#3d2414','#6d4526','#1b0d07',2,'Z',.7)
for x in (-2.1,2.2):o=torno([(0,-.1),(.08,-.1),(.075,13),(0,13)],24,vi,'poste');o.location=(x,2.6,0)
CA=suave_([(.0,.004),(.13,.004),(.215,.06),(.275,.16),(.293,.27),(.272,.40),(.205,.505),(.140,.565),(.122,.61),(.132,.655),(.158,.682),(.150,.697),(.130,.690),(.110,.65),(.106,.60),(.12,.56),(.16,.52)],90)
for i,(x,y,e_,an) in enumerate(((1.95,1.5,1.0,.4),(-2.62,2.15,1.12,2.1),(2.55,1.2,1.2,4.0))):
    o=torno([(max(a_,0),b_) for a_,b_ in CA],140,mb,'cantaro');v=o.data.vertices
    for q_ in v:q_.co.x*=1+.012*math.sin(3*q_.co.z*9+i);q_.co.y*=1+.02*math.sin(q_.co.z*7+i*2)
    o.location=(x,y,-.09);o.rotation_euler=(.012,0,an);o.scale=(e_,)*3
mundo('interior',.10,.6,sat=.6)
luz('sol',(-3.2,-1.4,4.2),(-.1,.3,1.0),300,.9,'#ffe2ba',tam2=1.6);luz('frente',(2.2,-4.2,2.6),(.2,.2,.8),62,2.2,'#ffead2');luz('canto',(2.6,2.5,2.6),(.1,.3,1.1),210,1.0,'#ffbd75');luz('pared',(-1.6,1.7,3.6),(-1.0,3.4,1.4),62,1.2,'#ffc07a')
for q_ in (luz('agua',(BX,.15,2.2),(BX,.2,.6),60,.6,'#e6fbff'),luz('agua2',(BX-.3,-1.6,1.0),(BX,.2,.6),16,.8,'#e6fbff')):q_.visible_glossy=False;q_.visible_transmission=False
luz('refl',(-1.6,-3.0,.6),(OX,.3,1.2),50,1.6,'#ffd6a0')
if V:c=camara((.12,-6.0,1.35),(.08,.1,1.0),54,4,(0,0,1));c.data.lens=53;c.data.shift_y=.055
else:c=camara((.12,-5.4,1.30),(.08,.1,.98),43,4,(0,0,1));c.data.shift_y=.045
_c=[(OX,.35,1.74),(OX+.02,.35,1.84),(OX+.15,.35,1.945),(OX+.36,.348,1.95),(OX+.62,.342,1.84),(OX+.86,.335,1.62),(BX-.235,.33,1.40),(BX-.20,.36,1.24)];ET.update(cuello=_c,serp=P,fuego=(OX-.05,-.1,.26),vapor=(OX+.36,.348,1.99),agua=(BX+.36,.0,.86),mezcal=(JX,jy-.12,.0),gota=[(BX+.60,BY-.06,.205),(JX+.01,jy,.12)],boca=[(OX-.24,-.1,-.075),(OX+.24,-.1,.40)])
encuadra([(OX-.76,-.3,-.1),(OX,.35,1.98),(JX+.17,jy,-.05),(BX+.52,.1,1.2)],V,rx=(.13,.89) if V else None)
if os.environ.get('CAJA'):
    x0,x1,y0,y1=(float(q) for q in os.environ['CAJA'].split(','));r_=s.render;r_.use_border=True;r_.use_crop_to_border=True;r_.border_min_x,r_.border_max_x,r_.border_min_y,r_.border_max_y=x0,x1,1-y1,1-y0
render(sys.argv[4] if len(sys.argv)>4 else f'out/s5_{sys.argv[1]}.png')
