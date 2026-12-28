from natura import *
import sys,json,os
from bpy_extras.object_utils import world_to_camera_view
V=sys.argv[1]=='v';q=float(sys.argv[2]);spp=int(sys.argv[3]);FU=float(sys.argv[5]) if len(sys.argv)>5 else 1.;W,H=(900,1600) if V else (1728,1080)
s=reset(int(W*q),int(H*q),spp,exp=.55,bou=8);r=np.random.default_rng(4)
LIG=bool(os.environ.get('Z')) or q<.6 # versión ligera: mapa de profundidad y pruebas
R0,R1,HP=1.22,.70,1.30   # boca, fondo, hondura
Rz=lambda z:np.interp(-np.asarray(z),[0,.12,HP-.1,HP],[R0,R0-.03,R1+.03,R1-.10])
im=fbm(1024,8,6,.55,31);im2=fbm(1024,7,18,.6,32)
def no(u,v,k=1.,I=im):return I[(np.abs(v*k*160)%1023).astype(int),(np.abs(u*k*160)%1023).astype(int)]-.5
g=lambda X,Y:.05*(no(X+9,Y+9))+.012*(no(X+9,Y+9,2.5,im2))+.03*np.clip(Y,0,50)*.4
# cara del corte
def mat_corte():
    # corte de tierra: estratos fotografiados; oscuro y húmedo arriba, tostado junto al horno
    m=M('corte');co=m.co();p=m.sep(co);z=p[2];n=m.ruido(co,1.6,9,.65);zz=m.ma('ADD',z,m.ma('MULTIPLY',m.ma('SUBTRACT',n,.5),.34))
    c1,r1,no1,h1=foto(m,'cliff_side',4.7,'Z',None,'#8a5a34',.35,1.05,d=.05);c2,r2_,no2,h2=foto(m,'coast_land_rocks_01',1.5,'Z',None,'#7a4c2c',.85,1.1,d=.03)
    k=m.rango(m.ruido(co,1.3,6,.6),.50,.66);foto_c=m.mix(k,c1,c2);es=m.rampa(m.rango(zz,-1.95,.02,0,1,'LINEAR'),(0,'#a88a72'),(.45,'#e8cdb0'),(.80,'#d8b796'),(.93,'#8a6a54'),(1,'#5a4236'))
    c=m.mix(1,m.mix(.42,m.mix(1,foto_c,(1.35,1.28,1.22,1),'MULTIPLY'),'#8c7462'),es,'MULTIPLY')
    ra=m.ma('ABSOLUTE',p[0]);d=m.ma('MAXIMUM',m.ma('SUBTRACT',ra,m.rango(p[2],-1.3,0,.70,1.22,'LINEAR')),m.ma('MULTIPLY',m.ma('SUBTRACT',-1.34,m.ma('ADD',z,m.ma('MULTIPLY',m.ma('SUBTRACT',n,.5),.30))),.75));c=m.mix(m.ma('MULTIPLY',m.rango(d,.0,.30,1,0),.85),c,'#1e0d08')
    return m.fin(m.mat(Base_Color=c,Roughness=.96,Specular_IOR_Level=.15,Normal=m.bump(m.mix(k,h1,h2),1.,.05)))
def mat_suelta():
    # tierra floja, recién echada con pala: grano fino y terrones, más oscura donde sigue húmeda
    m=M('suelta');co=m.co();rz=m.n('ShaderNodeAttribute',attribute_name='az').outputs[2];n=m.ruido(co,2.2,8,.66);f=m.ruido(co,34,8,.72);g_=m.ruido(co,150,4,.7);v=m.voro(co,85)
    t=m.ma('ADD',m.ma('ADD',m.ma('MULTIPLY',n,.62),m.ma('MULTIPLY',f,.34)),m.ma('MULTIPLY',m.ma('SUBTRACT',rz,.5),.10));c=m.rampa(t,(.30,'#2e190d'),(.46,'#5e3a20'),(.60,'#8a5c36'),(.78,'#b98a5a'));c=m.mix(m.ma('MULTIPLY',m.rango(g_,.52,.74),.5),c,'#c9a077');c=m.mix(m.ma('MULTIPLY',m.rango(g_,.30,.44,1,0),.45),c,'#24130a')
    h=m.ma('ADD',m.ma('ADD',m.ma('MULTIPLY',f,.9),m.ma('MULTIPLY',g_,.45)),m.ma('MULTIPLY',v,.35));return m.fin(m.mat(Base_Color=c,Roughness=.98,Specular_IOR_Level=.10,Normal=m.bump(h,1.,.016)))
mc=mat_corte();nz=200;Z=np.linspace(.0,-HP,nz)
x=np.linspace(-6,6,900);z_=np.linspace(-HP,-3,200);A,Zz=np.meshgrid(x,z_,indexing='ij');malla('corte0',np.stack([A,-.10*no(np.abs(A)+5,Zz+9)-.05*no(np.abs(A)+5,Zz+9,4,im2)-.02,Zz],-1).reshape(-1,3),rejilla(900,200)[:, ::-1],mc)
a=np.linspace(0,np.pi,60);malla('piso',np.vstack([[[0,-.03,-HP+.01]],np.stack([.8*np.cos(a),.8*np.sin(a)-.03,0*a-HP+.01],-1)]),[(0,i+1,i+2) for i in range(59)],mc)
for sg in (-1,1):
    nx=420;t=np.linspace(0,1,nx)**1.6;X=[];
    E=Rz(Z)+.02*no(Z+3,Z*0+sg+4,2);X=E[:,None]+(6-E[:,None])*t[None];ZZ=np.repeat(Z[:,None],nx,1);top=g(X,0*X);ZZ=ZZ+top*np.clip(1+Z[:,None]/.4,0,1);Y=-.10*no(X+5,ZZ+9)-.05*no(X+5,ZZ+9,4,im2)-.02;Xs=X*sg
    f=rejilla(nz,nx);malla('corte',np.stack([Xs,Y,ZZ],-1).reshape(-1,3),f if sg>0 else f[:, ::-1],mc)
# pozo: media pared interior y piedras que la forran
th=np.linspace(0,np.pi,120);zz=np.linspace(0,-HP,60);T,Zz=np.meshgrid(th,zz,indexing='ij');Rr=Rz(Zz)+.03;malla('pared',np.stack([Rr*np.cos(T),Rr*np.sin(T)-.01,Zz],-1).reshape(-1,3),rejilla(120,60),mc)
B=[roca_base(i,4,.7) for i in range(12)];P=[];S=[]
for j,z in enumerate(np.arange(-HP+.08,-.02,.135)):
    Rr=float(Rz(z));k=int(np.pi*Rr/.155)
    for i in range(k+1):
        a=(i+.5*(j%2))/k*np.pi;
        if a>np.pi:continue
        P.append((Rr*np.cos(a)*.985,max(Rr*np.sin(a)*.985,.02),z+r.normal()*.012));S.append(.078+.018*r.random())
esparce(B,np.array(P),np.array(S),mat_roca('#5a463b','#86705f','#2a1c17',9,cuanto=.8),'forro',5,.85)
# piedras embebidas en el corte
n=170;X=(r.random(n)*2-1)*3.4;Zp=-.12-r.random(n)*2.;S=.018+.085*r.random(n)**3;ok=(np.abs(X)>Rz(np.clip(Zp,-HP,0))+.12+S)|(Zp<-HP-.1);esparce(B,np.stack([X[ok],0*X[ok]+.02+.35*S[ok],Zp[ok]],-1),S[ok],mat_roca('#6e4e3a','#8f7058','#3f2a20',10,cuanto=.85),'emb',6,.8)
# raíces
rm=M('raiz');rm=rm.fin(rm.mat(Base_Color='#7a5636',Roughness=.8))
for i in range(26):
    x=(r.random()*2-1)*3;
    if abs(x)<1.35:continue
    c=bpy.data.curves.new('r','CURVE');c.dimensions='3D';c.bevel_depth=.0035+.004*r.random();sp=c.splines.new('NURBS');k=7;sp.points.add(k-1);L=.15+.4*r.random();a=r.normal()*.5
    for j in range(k):t=j/(k-1);sp.points[j].co=(x+a*L*t+.03*math.sin(j*2+i),-.045-.012*r.random(),-.03-L*t,1);sp.points[j].radius=1-t*.8
    sp.use_endpoint_u=True;o=link(bpy.data.objects.new('r',c));c.materials.append(rm)
# superficie, montículo de tierra que tapa
gm=mat_tierra('#5c3a22','#94663c','#2f1a0e',1.8,haze=('#8c6a5c',14,120,.7,.8),foto_='coast_land_rocks_01',tam=2.2);gs=mat_suelta()
def sup(X,Y):
    d=np.hypot(X,Y*.92);return g(X,Y)+.40*np.clip(1-(d/1.5)**2,0,1)**.85*(1+.25*no(X+4,Y+4,1.6,im2)*2)
HZ=('#8d6358',9,120,.74,.8)
LJ=lambda X,Y:g(X,np.minimum(Y,3.3))+.055*np.clip(Y-2.2,0,80)**1.04+.16*np.sin(np.asarray(X)*.22+1)*np.clip((Y-3)/12,0,1)+.05*no(X*.3+7,Y*.3+3,1.)
def sup2(X,Y):return sup(X,Y)+(LJ(X,Y)-g(X,Y))*np.clip((np.asarray(Y)-1.6)/1.2,0,1)
terreno(sup2,-6,6,-.03,3.4,560,200,gm,'sup',1.2);terreno(lambda X,Y:LJ(X,Y)-.02,-60,60,3.3,75,300,300,mat_tierra('#6a4626','#a07a42','#3a2110',.7,haze=HZ),'lejos',1.8)
# frente del montículo: tierra suelta que se derrama, no una losa; abajo sigue el contorno de las piñas y se adelgaza en las orillas
nx,nt=700,70;x=np.linspace(-1.50,1.50,nx);t=np.linspace(0,1,nt);A,Tt=np.meshgrid(x,t,indexing='ij');hi=sup(A,0*A-.02)
borde=np.clip((np.abs(A)-1.08)/.30,0,1);fle=(.12*no(A+8,0*A+5,7,im2)+.05*no(A+2,0*A+1,22,im2))*(1-borde);base=(-.075+.16*no(A+4,0*A+2,2.3))*(1-borde)+(g(A,0*A)-.004)*borde
gor=np.sin(np.pi*np.clip(Tt,0,1))**.7*np.clip(hi-base,0,1)*.42;gr=.07*(no(A+4,Tt*.5+3,2.2))+.045*no(A+4,Tt*.5+3,7,im2)+.02*no(A+1,Tt*.9+3,16,im2)
malla('mcorte',np.stack([A,-.045-gor-gr*(1-.6*borde),base+(hi+.004-base)*Tt+fle*(1-Tt)**7+.012*no(A+6,Tt*.7+2,9,im2)],-1).reshape(-1,3),rejilla(nx,nt),gs)
# terrones y piedritas que se ruedan
n=900;X=(r.random(n)*2-1)*1.42;Tn=r.random(n)**1.3;hh_=sup(X,0*X-.02);bb_=np.where(np.abs(X)>1.1,g(X,0*X),-.03);Yf=-.05-np.sin(np.pi*Tn)**.7*np.clip(hh_-bb_,0,1)*.42;Sz=.005+.030*r.random(n)**5;BT=[roca_base(60+i,2 if LIG else 3,1.05) for i in range(10)]
esparce(BT,np.stack([X,Yf-.4*Sz,bb_+(hh_-bb_)*Tn],-1),Sz,gs,'terron',15,.85);
# grano: miles de terrones chicos, que son los que hacen que se vea tierra y no un tapiz
rg=np.random.default_rng(77);n=3000 if LIG else 15000;X=(rg.random(n)*2-1)*1.46;Tn=rg.random(n);hh_=sup(X,0*X-.02);bb_=np.where(np.abs(X)>1.1,g(X,0*X),-.05);Yf=-.045-np.sin(np.pi*Tn)**.7*np.clip(hh_-bb_,0,1)*.42-.07*no(X+4,Tn*.5+3,2.2);Sz=.0030+.012*rg.random(n)**3.2
esparce([roca_base(90+i,1,1.1) for i in range(10)],np.stack([X,Yf-.25*Sz,bb_+(hh_-bb_)*Tn],-1),Sz,gs,'grano',25,.85)
n=4000;X=(rg.random(n)*2-1)*1.5;Y=rg.random(n)*1.3;ok=np.hypot(X,Y*.92)<1.55;X,Y=X[ok],Y[ok];Sz=.003+.014*rg.random(len(X))**3;esparce([roca_base(90+i,1,1.1) for i in range(10)],np.stack([X,Y,sup(X,Y)+.2*Sz],-1),Sz,gs,'grano2',26,.85)
n=70;X=(r.random(n)*2-1)*1.4;Tn=r.random(n);hh_=sup(X,0*X-.02);bb_=np.where(np.abs(X)>1.1,g(X,0*X),-.03);Sz=.010+.026*r.random(n)**2;esparce(BT,np.stack([X,-.05-np.sin(np.pi*Tn)**.7*np.clip(hh_-bb_,0,1)*.42-.4*Sz,bb_+(hh_-bb_)*Tn],-1),Sz,mat_roca('#6a5040','#94785f','#42312a',12,cuanto=.8),'guija',16,.85)
# petate / pencas secas entre piñas y tierra
B2=[mata_pasto(40+i,60,.5,1.3) for i in range(6)];n=46;X=(r.random(n)*2-1)*1.10;esparce(B2,np.stack([X,-.075+0*X,-.045+.03*r.random(n)],-1),.42+.4*r.random(n),mat_pasto('#a9823f','#5a401e'),'fleco',21,.9);n=210;X=(r.random(n)*2-1)*1.15;Y=r.random(n)*.80-.05;esparce(B2,np.stack([X,Y,-.085+r.random(n)*.07],-1),.55+.45*r.random(n),mat_pasto('#a9823f','#5a401e'),'palma',9,.32,yaw=True)
# leña carbonizada con brasa
def brasa(m,co):return m.ma('MULTIPLY',m.rango(m.ruido(co,8,6,.7),.50,.66),1.4*FU)
BR=lambda m,co,e1,e2,a,b:(m.rampa(m.rango(m.ruido(co,e1,7,.68),a,b,0,1,'LINEAR'),(0,'#000000'),(.4,'#7a1c00'),(.72,'#f0560a'),(1,'#ffc068')))
ml=M('lena');co=ml.co();nn=ml.ruido(co,16,8,.72);vv=ml.voro(ml.co(esc=(1,1,.45)),30,'DISTANCE_TO_EDGE');cen=ml.rango(ml.ruido(co,9,7,.7),.44,.60);gr_=ml.rango(vv,.0,.05,1,0);ce_=BR(ml,co,5.5,0,.45,.72);ml=ml.fin(ml.mat(Base_Color=ml.mix(cen,'#0b0807','#8c8078'),Roughness=.95,Normal=ml.bump(ml.ma('ADD',nn,ml.rango(vv,0,.10)),1.,.025),Emission_Color=ce_,Emission_Strength=ml.ma('MULTIPLY',FU,ml.ma('ADD',.8,ml.ma('MULTIPLY',gr_,2.4)))))
for i in range(15):
    ro=.05+.035*r.random();L=.9+.5*r.random();c=torno([(0,-L/2),(ro*.8,-L/2),(ro,-L/2+.02),(ro*1.05,-L*.2),(ro*.95,L*.2),(ro,L/2-.02),(ro*.8,L/2),(0,L/2)],28,ml,'leno');v=c.data.vertices
    for q_ in v:k=1+.14*math.sin(q_.co.z*11+i)+.1*math.sin(math.atan2(q_.co.y,q_.co.x)*3+i*2+q_.co.z*4);q_.co.x*=k;q_.co.y*=k
    c.rotation_euler=(r.normal()*.10,math.pi/2+r.normal()*.12,r.normal()*.45);c.location=(r.normal()*.12,.13+.42*r.random(),-HP+.07+.17*(i/15))
# piedra al rojo
mr=M('rojas');co=mr.co();rz=mr.n('ShaderNodeAttribute',attribute_name='az').outputs[2];col,ru,no_,hh=foto(mr,'rock_08',.42,'Z',rz,'#5a4a44',.85,1.35,d=.02);nz_=mr.sep(mr.geo('Normal'))[2];zz=mr.sep(co)[2]
abajo=mr.rango(nz_,-.95,.10,1,0);alto=mr.rango(zz,-1.06,-.84,1,.12);gri=mr.rango(mr.voro(co,9,'DISTANCE_TO_EDGE'),.0,.045,1,0);ho=mr.ma('MULTIPLY',alto,mr.ma('MAXIMUM',mr.ma('MULTIPLY',abajo,mr.rango(mr.ruido(co,7,7,.65),.34,.62)),mr.ma('MULTIPLY',gri,mr.rango(mr.ruido(co,3.5,5,.6),.50,.66,0,.35))))
mr=mr.fin(mr.mat(Base_Color=mr.mix(mr.rango(mr.ruido(co,5,6,.6),.4,.65,.0,.65),col,'#15100e'),Roughness=.92,Normal=mr.bump(hh,1.,.03),Emission_Color=mr.rampa(ho,(0,'#000000'),(.30,'#6a1400'),(.75,'#e8480a'),(1,'#ffa040')),Emission_Strength=1.25*FU))
BR_=[roca_base(80+i,4,.95) for i in range(12)];P=[];S=[]
for _ in range(9000):
    a=r.random()*np.pi;rr=(r.random()**.5)*(float(Rz(-1.0))-.09);e_=.078+.050*r.random();q_=np.array((rr*np.cos(a),max(rr*np.sin(a),.02),-1.005+.16*r.random()))
    if all(np.linalg.norm((q_-p_)*(1,1,1.15))>(e_+s_)*.90 for p_,s_ in zip(P,S)):P.append(q_);S.append(e_)
    if len(P)>46:break
esparce(BR_,np.array(P),np.array(S),mr,'rojas',8,.88)
# ceniza y carbones en el fondo, tapan la junta del piso
mz=M('ceniza');co=mz.co();mz=mz.fin(mz.mat(Base_Color=mz.mix(mz.rango(mz.ruido(co,9,7,.7),.42,.62),'#1a1311','#7d726a'),Roughness=1.,Normal=mz.bump(mz.ruido(co,40,6,.7),.8,.02),Emission_Color='#e8480a',Emission_Strength=mz.ma('MULTIPLY',mz.rango(mz.ruido(co,14,6,.65),.62,.70),1.2*FU)))
xx=np.linspace(-.72,.72,260);tt=np.linspace(0,1,24);Aa,Tt=np.meshgrid(xx,tt,indexing='ij');malla('camaceniza',np.stack([Aa,-.060+.60*Tt,-HP-.10+(.075+.06*np.sin(np.pi*np.clip(Tt*1.2,0,1))+.05*no(Aa+3,Tt+2,3)+.05*np.clip((np.abs(Aa)-.45)/.25,0,1))*np.clip(Tt*9,0,1)+.06],-1).reshape(-1,3),rejilla(260,24)[:, ::-1],mz)
n=520;X=(r.random(n)*2-1)*.76;esparce(BT,np.stack([X,-.075+.42*r.random(n)**1.6,-HP+.015+.055*r.random(n)],-1),.008+.040*r.random(n)**2.4,mz,'carbon',18,.7);n=500;X=(r.random(n)*2-1)*.80;esparce(BT,np.stack([X,-.055-.03*r.random(n),-HP+.012-.035*r.random(n)**2],-1),.006+.022*r.random(n)**2,mz,'carbon2',19,.8)
# piñas apiladas: tres hiladas que se apoyan una en otra; unas enteras y otras partidas a la mitad
def mat_cocida(q):
    c1,c2,c3=(('#4a220d','#9a5522','#120603'),('#6b3d1a','#b5793a','#1e0c05'))[q];m=M('cocida%d'%q);co=m.co();at=lambda k:m.n('ShaderNodeAttribute',attribute_name=k).outputs[2];bo=at('bor');az=at('az');cor=at('cor');oz=m.azar()
    n=m.ruido(co,16,8,.68);fi=m.ruido(m.co(esc=(1,1,.10)),130,5,.7);gr=m.ruido(co,90,5,.7);col=m.mix(m.ma('ADD',m.ma('MULTIPLY',n,.55),m.ma('MULTIPLY',az,.45)),c1,c2);col=m.mix(m.ma('MULTIPLY',m.rango(fi,.42,.66),.55),col,c1);tz=m.rango(m.ruido(co,7,8,.7,1),.52,.66);col=m.mix(m.ma('MULTIPLY',tz,.75),col,'#170905');col=m.mix(m.rango(bo,.05,.9,0,.95),col,c3);col=m.mix(1,col,m.rampa(oz,(0,.64),(1,1.1)),'MULTIPLY')
    # cara partida: centro claro y fibroso, orillas tostadas, arranques de penca en abanico
    p=m.sep(co);ra=m.ma('POWER',m.ma('ADD',m.ma('MULTIPLY',p[1],p[1]),m.ma('MULTIPLY',p[2],p[2])),.5);an=m.ma('ARCTAN2',p[2],p[1]);fa=m.ruido(m.n('ShaderNodeCombineXYZ',{0:m.ma('MULTIPLY',an,9),1:m.ma('MULTIPLY',ra,7),2:oz}).outputs[0],2.2,6,.7);fb=m.ruido(m.n('ShaderNodeCombineXYZ',{0:m.ma('MULTIPLY',an,34),1:m.ma('MULTIPLY',ra,16),2:oz}).outputs[0],1.6,5,.7);fv=m.ruido(m.co(esc=(1,1,.07)),190,4,.7)
    ki=m.rango(ra,.030,.150);co2=m.rampa(m.ma('ADD',ki,m.ma('MULTIPLY',m.ma('SUBTRACT',fa,.5),.7)),(0,'#d9a45e'),(.35,'#bd7c38'),(.7,'#8a4a1c'),(1,'#3a1709'));co2=m.mix(m.ma('MULTIPLY',m.rango(fb,.48,.62),.6),co2,'#4a200c');co2=m.mix(m.ma('MULTIPLY',m.rango(fv,.5,.66),.4),co2,'#6b3414');col=m.mix(cor,col,co2)
    h=m.mix(cor,m.ma('ADD',m.ma('ADD',m.ma('MULTIPLY',n,.8),m.ma('MULTIPLY',fi,.5)),m.ma('MULTIPLY',gr,.35)),m.ma('ADD',m.ma('ADD',fa,m.ma('MULTIPLY',fb,.8)),m.ma('MULTIPLY',fv,.6)))
    return m.fin(m.mat(Base_Color=col,Roughness=m.rango(n,.35,.65,.42,.72),Specular_IOR_Level=.4,Normal=m.bump(h,.9,.010),Subsurface_Weight=.10,Subsurface_Radius=(.02,.01,.004),Subsurface_Scale=.5))
k=0;PM=[mat_cocida(0),mat_cocida(1)]
for hil,(z,n) in enumerate(((-.735,4),(-.455,5),(-.185,5))):
    Rr=float(Rz(z))-.175
    for fila in (0,1,2):
        m_=n-(fila>0)
        for i in range(m_):
            x=(i-(m_-1)/2)*(2*Rr/(n-1))+.018*r.normal();y=.135+fila*.27;zf=z+.02*fila
            if math.hypot(x,max(y-.1,0))>Rr+.06:continue
            me=fila==0 and (i*2+hil*3)%5 in (1,4);R_=.150+.014*r.random();rx=r.normal(size=6);p=pina(R_,k*7+hil,0,PM[0 if hil==0 else 1],*((90,70) if LIG else (240,190)),True,.12 if me else None)
            p.location=(x,y+.012*rx[0]+(-.045 if me else 0),zf+.012*rx[1]);p.scale=(1+.04*rx[2],1+.04*rx[3],1.0+.07*rx[4]);k+=1
            p.rotation_mode='XYZ';p.rotation_euler=((.55*rx[5],.12+.10*rx[0],-math.pi/2+.35*rx[2]) if me else (-1.05+.5*rx[5],.5*rx[2],r.random()*6.28))
# luces
for x,y,z,e in ((-.42,.22,-1.0,20),(.36,.25,-1.0,20),(0,.12,-1.12,16),(-.1,.4,-.75,12)):punto('f',(x,y,z),e*FU,.13,'#ff5a1a')
luz('salida',(0,-.35,-1.2),(0,.4,-.6),6*FU,.9,'#ff6a24')
cielo_grad('#1f2740','#6a4650','#f0a860',((-.62,1,.07),'#ff9a4a',9,.5),.62,-.01);sol((-.80,.62,.20),3.6,1.2,'#ffc890');luz('luna',(-3.5,-4.5,3.2),(0,0,-.5),260,2.4,'#ffe6cc');luz('monte',(-1.7,-2.6,1.5),(0,0,.16),17,.8,'#ffcf9c',tam2=.35);luz('luna2',(4,-3,2.5),(0,0,-.8),70,2.,'#9fb6ff')
# cerros con monte y surcos de maguey hasta donde alcanza la vista, como en la primera toma
cerro=fbm(1024,8,4,.5,11);cerro2=fbm(1024,8,5,.52,23)
def sierra(d,x0,x1,h,im_,mt,dy=0):
    n=500;X=np.linspace(x0,x1,n);A,Bb=np.meshgrid(X,np.linspace(0,1,120),indexing='ij');z=im_[(Bb*400+dy).astype(int),((A-x0)/(x1-x0)*1000).astype(int)];z=(z-.36)*h*2.6*np.sin(np.pi*np.clip(Bb*.62+.02,0,1))**1.2;malla('sierra',np.stack([A,d+Bb*d*.6,z+2],-1).reshape(-1,3),rejilla(n,120),mt)
def mcerro(a,b,hz):
    m=M('cerro');co=m.co();n=m.ruido(co,.09,10,.7);v=m.voro(co,.55);col=m.rampa(m.ma('ADD',m.ma('MULTIPLY',n,.7),m.ma('MULTIPLY',v,.35)),(.3,a),(.7,b));return m.fin(bruma(m,m.mat(Base_Color=col,Roughness=1,Normal=m.bump(m.ma('ADD',n,v),1,3)),*hz))
sierra(150,-230,230,26,cerro,mcerro('#1f2716','#77602f',('#84584c',60,520,.70,.8)),60);sierra(420,-620,620,95,cerro2,mcerro('#262a20','#4e4028',('#9c6a58',60,1100,.84,.6)),200)
base=maguey(.95,9,24,26 if LIG else 40,7 if LIG else 9,secas=3);base.location=(0,0,-50);col_=[c for c in base.children];rp=np.random.default_rng(12)
for i in range(30):
    for j in range(-13,14):
        y=2.5+i*1.7+max(0,i-16)*.035*i+rp.normal()*.18;x=j*1.7+(i%2)*.85+rp.normal()*.2
        if abs(x)>y*.80+2.4 or (y<3.4 and abs(x)<1.7):continue
        e=link(bpy.data.objects.new('i',None));e.location=(x,y,float(LJ(np.array(x),np.array(y)))-.02);e.scale=(.62+.3*rp.random(),)*3;e.rotation_euler=(rp.normal()*.06,rp.normal()*.06,rp.random()*6.28)
        for c in col_:k_=link(bpy.data.objects.new('ic',c.data));k_.parent=e
B5=[mata_pasto(20+i,26,.3) for i in range(5)];n=3200;Y=3.2+rp.random(n)**1.2*62;X=(rp.random(n)*2-1)*(Y*.85+2.5);esparce(B5,np.stack([X,Y,LJ(X,Y)-.01],-1),.6+.9*rp.random(n),mat_pasto('#b08a44','#66622f',haze=HZ),'pasto2',3,1,yaw=True)
B3=[mata_pasto(i,40,.17) for i in range(8)];n=420;X=(r.random(n)*2-1)*5;Y=r.random(n)**.7*6;ok=np.hypot(X,Y)>1.55;esparce(B3,np.stack([X[ok],Y[ok],np.where(Y[ok]<3.3,sup2(X[ok],Y[ok]),LJ(X[ok],Y[ok]))],-1),.5+.8*r.random(ok.sum()),mat_pasto(haze=('#8c6a5c',14,120,.7,.8)),'pasto',2,1,yaw=True)
n=900;X=(r.random(n)*2-1)*4;Y=r.random(n)*3.2;S=.006+.035*r.random(n)**4;esparce(B,np.stack([X,Y,sup(X,Y)+S*.2],-1),S,mat_roca('#7a5a40','#b89878','#42291a',14),'pied',3,.7)
if V:c=camara((0,-7.6,.55),(0,0,.42),48,None,sy=0,sens=36);c.data.lens=55;c.data.shift_y=.085
else:c=camara((0,-6.6,.45),(0,0,-.28),50,None);c.data.shift_y=.045
ET.update(tierra=(-.80,-.05,.17),pinas=(.55,.0,-.42),piedra=(-.42,.05,-.93),lena=(.34,.05,-1.17),brasa=[(-.6,.1,-1.05),(.6,.1,-1.05)],humo=(.1,.0,.42))
encuadra([(-1.3,0,.30),(1.3,0,.30),(-.8,0,-1.28),(.8,0,-1.28)],V,rx=(.09,.91) if V else None)
render(sys.argv[4] if len(sys.argv)>4 else f'out/s2_{sys.argv[1]}.png')
et={'Tierra':(-.95,-.03,.14),'Piñas':(.62,.0,-.40),'Piedra':(-.55,.05,-.98),'Leña':(.40,.05,-1.18)}
json.dump({k:[round(a,4) for a in world_to_camera_view(s,c,Vector(p))[:2]] for k,p in et.items()},open(f'out/s2_{sys.argv[1]}.json','w'))
