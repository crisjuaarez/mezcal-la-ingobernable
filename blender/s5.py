from natura import *
import sys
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
P+=[(BX+.30,BY-.02,.265),(BX+.44,BY-.05,.255),(BX+.56,BY-.06,.24),(BX+.60,BY-.06,.215)];tubo(P,.0265,cu2,'serpentin',14)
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
NA=1.0;x=np.linspace(-1,1,2);ag=vidrio('agua','#f0fcfd',1.33,0,.97,abso='#9fd6dc',den=.10);pts=[];aa=np.linspace(0,np.pi,60);V_=[];zz=np.linspace(.046,NA,24)
for z in zz:V_+= [(BX+(RR(z)-.002)*np.cos(t),BY-.12+(RR(z)-.002)*np.sin(t),.10+z) for t in aa]
F=[(j*60+i,(j+1)*60+i,(j+1)*60+i+1,j*60+i+1) for j in range(23) for i in range(59)]+[(j*60,(j)*60+59,(j+1)*60+59,(j+1)*60) for j in range(23)]+[tuple(range(60)),tuple(range(23*60+59,23*60-1,-1))];malla('agua',V_,F,ag,False)
vg_=mat_madera('#4a2c18','#7a5030',foto_='rough_wood',tam=.8,eje='Y')
for x_ in (-.27,0,.27):caja(.12,.75,.22,(BX+x_,BY+.13,-.01),vg_,.012,2,'calzo')
# hornilla de adobe con boca de fuego
def adobe_(tam,ti):
    m=M('adobe');co=m.co('Object');wp=m.n('ShaderNodeNewGeometry').outputs[0];rz=m.azar();col,ru,no_,hh=foto(m,'clay_plaster',tam,'Z',rz,ti,1.,1.35,d=.02);p=m.sep(wp);dx=m.ma('MAXIMUM',m.ma('SUBTRACT',m.ma('ABSOLUTE',m.ma('SUBTRACT',p[0],OX)),.27),0);dz=m.ma('MAXIMUM',m.ma('SUBTRACT',p[2],.42),0);d_=m.ma('SQRT',m.ma('ADD',m.ma('MULTIPLY',dx,dx),m.ma('MULTIPLY',m.ma('MULTIPLY',dz,dz),.45)));ho=m.ma('MULTIPLY',m.rango(m.ma('ADD',d_,m.ma('MULTIPLY',m.ma('SUBTRACT',m.ruido(wp,6,7,.65),.5),.22)),.0,.24,1,0),.88)
    col=m.mix(1,col,m.rampa(rz,(0,.74),(1,1.15)),'MULTIPLY');col=m.mix(m.ma('MULTIPLY',m.rango(m.ruido(wp,2.5,7,.7),.5,.7),.45),col,'#4a3022');col=m.mix(ho,col,'#0d0806');return m.fin(m.mat(Base_Color=col,Roughness=.95,Normal=no_,Specular_IOR_Level=.2))
ma=adobe_(.9,'#9a7458');mo_=adobe_(.5,'#5e493c')
for x_,w_ in ((-.53,.44),(.53,.44)):caja(w_,.17,.88,(OX+x_*1.0,-.30,.28),mo_,.02,2,'mezcla')
caja(.84,.17,.24,(OX,-.30,.60),mo_,.02,2,'mezcla')
for x_ in (-.66,.66):caja(.17,1.30,.88,(OX+x_,.35,.28),mo_,.02,2,'mezcla')
r2=np.random.default_rng(3)
for i in range(-1,5):
    for lado in range(4):
        z=.07+i*.147
        L=[(-.62,.62),( -.62,.62)][0];k=0
        if lado in(0,2): # frente y atrás
            y=-.30 if lado==0 else 1.0;x=-.68+(i%2)*.09
            while x<.66:
                w=min(.24+.10*r2.random(),.755-x);xc=x+w/2
                if w<.09:break
                if not(lado==0 and abs(xc)<.30 and -1<i<3):
                    if lado==0 and i<3 and abs(xc)<.44:pass
                    o=caja(w-.012,.20,.138,(OX+xc,y+r2.normal()*.01,z),ma,.022,3,'ad');o.rotation_euler=(r2.normal()*.015,r2.normal()*.015,r2.normal()*.02)
                x+=w
        else:
            for j in range(4):o=caja(.20,.33,.138,(OX+(-.66 if lado==1 else .66),-.13+j*.34+(i%2)*.05,z),ma,.022,3,'ad');o.rotation_euler=(0,0,r2.normal()*.02)
o=torno([(.50,.60),(.80,.60),(.81,.63),(.80,.70),(.56,.735),(.50,.72)],90,ma,'tapa');o.location=(OX,.35,0);o.scale=(.98,.98,1)
o=caja(.80,.24,.10,(OX,-.30,.475),ma,.03,3,'dintel')
neg=M('hollin');neg=neg.fin(neg.mat(Base_Color='#0a0605',Roughness=1));caja(1.1,.02,.6,(OX,.86,.3),neg,0);malla('fo',[(OX-.6,-.2,.02),(OX+.6,-.2,.02),(OX+.6,.9,.02),(OX-.6,.9,.02)],[(0,1,2,3)],neg,False)
# leña y flamas
ml=M('lena');co=ml.co();nn=ml.ruido(co,16,8,.72);vv=ml.voro(ml.co(esc=(1,1,.45)),30,'DISTANCE_TO_EDGE');cen=ml.rango(ml.ruido(co,9,7,.7),.44,.60);gr_=ml.rango(vv,.0,.05,1,0);ce_=ml.rampa(ml.rango(ml.ruido(co,6,7,.68),.46,.72,0,1,'LINEAR'),(0,'#000000'),(.4,'#7a1c00'),(.72,'#f0560a'),(1,'#ffc068'));ml=ml.fin(ml.mat(Base_Color=ml.mix(cen,'#0b0807','#8c8078'),Roughness=.95,Normal=ml.bump(ml.ma('ADD',nn,ml.rango(vv,0,.10)),1.,.02),Emission_Color=ce_,Emission_Strength=ml.ma('MULTIPLY',FU,ml.ma('ADD',.8,ml.ma('MULTIPLY',gr_,2.4)))))
mw=mat_madera('#6a4426','#a57a4c','#2f190d',7,'Z',.8)
for i in range(9):
    ro=.032+.022*r.random();L=.75+.3*r.random();c=torno([(0,-L/2),(ro*.8,-L/2),(ro,-L/2+.02),(ro*1.05,-L*.2),(ro*.95,L*.2),(ro,L/2-.02),(ro*.8,L/2),(0,L/2)],24,ml if i<6 else mw,'leno')
    for q_ in c.data.vertices:k=1+.14*math.sin(q_.co.z*11+i)+.1*math.sin(math.atan2(q_.co.y,q_.co.x)*3+i*2+q_.co.z*4);q_.co.x*=k;q_.co.y*=k
    if i<6:c.rotation_euler=(math.pi/2+r.normal()*.10,0,r.normal()*.5);c.location=(OX+r.normal()*.10,.22,.07+.055*i*.6)
    else:c.rotation_euler=(math.pi/2+.05,0,(.25,-.3,.05)[i-6]);c.location=(OX+(.12,-.14,.02)[i-6],-.42,.06+.05*(i==8))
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
JX=BX+.603;jy=BY-.06;o=torno([(0,-.10),(.075,-.10),(.115,-.05),(.135,.02),(.125,.085),(.085,.13),(.070,.15),(.078,.172),(.070,.172),(.060,.150),(.075,.13),(.115,.08),(.12,.02),(.10,-.05),(0,-.07)],80,mb,'jarro');o.location=(JX+.012,jy,-.015);o.scale=(1.12,1.12,1.0)
# cuarto
mt=mat_tierra('#4a2e1c','#80603f','#241309',1.6);im2=fbm(512,7,6,.55,9);terreno(lambda X,Y:.03*(im2[(np.abs(Y*40)%511).astype(int),(np.abs(X*40)%511).astype(int)]-.5)-.10,-8,8,-8,7,300,300,mt)
mu=mat_muro('rough_plaster_broken',2.8,'#64483a',.75);malla('muro',[(-9,3.4,-.2),(9,3.4,-.2),(9,3.4,14),(-9,3.4,14)],[(0,1,2,3)],mu,False)
vi=mat_madera('#3d2414','#6d4526','#1b0d07',2,'Z',.7)
for x in (-2.1,2.2):o=torno([(0,-.1),(.08,-.1),(.075,13),(0,13)],24,vi,'poste');o.location=(x,2.6,0)
for i,(x,y) in enumerate(((1.95,1.5),(-2.0,1.75),(2.55,1.2))):o=torno([(0,0),(.15,0),(.24,.09),(.29,.25),(.27,.42),(.17,.54),(.125,.58),(.125,.64),(.15,.67),(.135,.675),(.11,.64),(.11,.58),(0,.5)],80,mb,'cantaro');o.location=(x,y,-.09);o.scale=(1+.1*i,)*3
mundo('interior',.10,.6,sat=.6)
luz('sol',(-3.2,-1.4,4.2),(-.1,.3,1.0),300,.9,'#ffe2ba',tam2=1.6);luz('frente',(2.2,-4.2,2.6),(.2,.2,.8),62,2.2,'#ffead2');luz('canto',(2.6,2.5,2.6),(.1,.3,1.1),210,1.0,'#ffbd75');luz('pared',(-1.6,1.7,3.6),(-1.0,3.4,1.4),62,1.2,'#ffc07a')
for q_ in (luz('agua',(BX,.15,2.2),(BX,.2,.6),60,.6,'#e6fbff'),luz('agua2',(BX-.3,-1.6,1.0),(BX,.2,.6),16,.8,'#e6fbff')):q_.visible_glossy=False;q_.visible_transmission=False
luz('refl',(-1.6,-3.0,.6),(OX,.3,1.2),50,1.6,'#ffd6a0')
if V:c=camara((.12,-6.0,1.35),(.08,.1,1.0),54,4,(0,0,1));c.data.lens=53;c.data.shift_y=.055
else:c=camara((.12,-5.4,1.30),(.08,.1,.98),43,4,(0,0,1));c.data.shift_y=.045
_c=[(OX,.35,1.74),(OX+.02,.35,1.84),(OX+.15,.35,1.945),(OX+.36,.348,1.95),(OX+.62,.342,1.84),(OX+.86,.335,1.62),(BX-.235,.33,1.40),(BX-.20,.36,1.24)];ET.update(cuello=_c,serp=P,fuego=(OX-.05,-.1,.26),vapor=(OX+.36,.348,1.99),agua=(BX+.36,.0,.86),mezcal=(JX,jy-.12,.0),gota=[(BX+.60,BY-.06,.205),(JX+.01,jy,.12)],boca=[(OX-.3,-.3,.05),(OX+.3,-.3,.42)])
encuadra([(OX-.76,-.3,-.1),(OX,.35,1.98),(JX+.17,jy,-.05),(BX+.52,.1,1.2)],V,rx=(.13,.89) if V else None)
render(sys.argv[4] if len(sys.argv)>4 else f'out/s5_{sys.argv[1]}.png')
