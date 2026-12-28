from natura import *
import sys,json
from bpy_extras.object_utils import world_to_camera_view
V=sys.argv[1]=='v';q=float(sys.argv[2]);spp=int(sys.argv[3]);FU=float(sys.argv[5]) if len(sys.argv)>5 else 1.;W,H=(900,1600) if V else (1728,1080)
s=reset(int(W*q),int(H*q),spp,exp=.55,bou=8);r=np.random.default_rng(4)
R0,R1,HP=1.22,.70,1.30   # boca, fondo, hondura
Rz=lambda z:np.interp(-np.asarray(z),[0,.12,HP-.1,HP],[R0,R0-.03,R1+.03,R1-.10])
im=fbm(1024,8,6,.55,31);im2=fbm(1024,7,18,.6,32)
def no(u,v,k=1.,I=im):return I[(np.abs(v*k*160)%1023).astype(int),(np.abs(u*k*160)%1023).astype(int)]-.5
g=lambda X,Y:.05*(no(X+9,Y+9))+.012*(no(X+9,Y+9,2.5,im2))+.03*np.clip(Y,0,50)*.4
# cara del corte
def mat_corte():
    m=M('corte');co=m.co();z=m.sep(co)[2];n=m.ruido(co,1.6,9,.65);zz=m.ma('ADD',z,m.ma('MULTIPLY',m.ma('SUBTRACT',n,.5),.34))
    c1,r1,no1,h1=foto(m,'embedded_rock_floor',1.15,'Z',None,None,0,1.1,d=.03);c2,r2_,no2,h2=foto(m,'rock_08',1.7,'Z',None,None,0,1.1,d=.03,rot=0)
    k=m.rango(m.ruido(co,2.1,7,.65),.40,.60);foto_c=m.mix(k,c1,c2);es=m.rampa(m.rango(zz,-1.95,.02,0,1,'LINEAR'),(0,'#a8725a'),(.30,'#d8a488'),(.52,'#ffcfa4'),(.70,'#ffd9ae'),(.86,'#b98a70'),(.97,'#6a463a'))
    c=m.mix(1,m.mix(1,foto_c,(1.55,1.25,1.0,1),'MULTIPLY'),es,'MULTIPLY')
    # tierra quemada junto al horno
    p=m.sep(co);ra=m.ma('ABSOLUTE',p[0]);d=m.ma('SUBTRACT',ra,m.rango(p[2],-1.3,0,.70,1.22,'LINEAR'));c=m.mix(m.ma('MULTIPLY',m.rango(d,.0,.22,1,0),.8),c,'#25120c')
    return m.fin(m.mat(Base_Color=c,Roughness=.96,Specular_IOR_Level=.15,Normal=m.bump(m.mix(k,h1,h2),1.,.035)))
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
esparce(B,np.array(P),np.array(S),mat_roca('#5c4a40','#9a8676','#2a1c17',9),'forro',5,.85)
# piedras embebidas en el corte
n=170;X=(r.random(n)*2-1)*3.4;Zp=-.12-r.random(n)*2.;S=.018+.085*r.random(n)**3;ok=(np.abs(X)>Rz(np.clip(Zp,-HP,0))+.12+S)|(Zp<-HP-.1);esparce(B,np.stack([X[ok],0*X[ok]-.02,Zp[ok]],-1),S[ok],mat_roca('#7a5f4c','#b09a84','#3f2a20',10),'emb',6,.8)
# raíces
rm=M('raiz');rm=rm.fin(rm.mat(Base_Color='#7a5636',Roughness=.8))
for i in range(26):
    x=(r.random()*2-1)*3;
    if abs(x)<1.35:continue
    c=bpy.data.curves.new('r','CURVE');c.dimensions='3D';c.bevel_depth=.0035+.004*r.random();sp=c.splines.new('NURBS');k=7;sp.points.add(k-1);L=.15+.4*r.random();a=r.normal()*.5
    for j in range(k):t=j/(k-1);sp.points[j].co=(x+a*L*t+.03*math.sin(j*2+i),-.045-.012*r.random(),-.03-L*t,1);sp.points[j].radius=1-t*.8
    sp.use_endpoint_u=True;o=link(bpy.data.objects.new('r',c));c.materials.append(rm)
# superficie, montículo de tierra que tapa
gm=mat_tierra('#5c3a22','#94663c','#2f1a0e',1.8,haze=('#8c6a5c',14,120,.7,.8))
def sup(X,Y):
    d=np.hypot(X,Y*.92);return g(X,Y)+.40*np.clip(1-(d/1.5)**2,0,1)**.85*(1+.25*no(X+4,Y+4,1.6,im2)*2)
terreno(sup,-6,6,-.03,3.4,760,260,gm,'sup',1.2);terreno(lambda X,Y:g(X,Y)-.02,-90,90,3.3,190,300,300,gm,'lejos',1.8)
# cara cortada del montículo
nx=500;x=np.linspace(-1.47,1.47,nx);t=np.linspace(0,1,40);A,Tt=np.meshgrid(x,t,indexing='ij');hi=sup(A,0*A-.02);malla('mcorte',np.stack([A,-.03-.05*no(A+4,Tt*.4+3,3,im2),-.05+(hi+.05)*Tt],-1).reshape(-1,3),rejilla(nx,40),mat_tierra('#7a4e2e','#b07a48','#4a2b18',2.6))
# petate / pencas secas entre piñas y tierra
B2=[mata_pasto(40+i,60,.5,1.3) for i in range(6)];n=130;X=(r.random(n)*2-1)*1.13;Y=r.random(n)*.75+.0;esparce(B2,np.stack([X,Y,-.065+r.random(n)*.07],-1),.55+.4*r.random(n),mat_pasto('#a9823f','#5a401e'),'palma',9,.32,yaw=True)
# leña carbonizada con brasa
def brasa(m,co):return m.ma('MULTIPLY',m.rango(m.ruido(co,8,6,.7),.50,.66),1.4*FU)
BR=lambda m,co,e1,e2,a,b:(m.rampa(m.rango(m.ruido(co,e1,7,.68),a,b,0,1,'LINEAR'),(0,'#000000'),(.4,'#7a1c00'),(.72,'#f0560a'),(1,'#ffc068')))
ml=M('lena');co=ml.co();nn=ml.ruido(co,16,8,.72);vv=ml.voro(ml.co(esc=(1,1,.45)),30,'DISTANCE_TO_EDGE');cen=ml.rango(ml.ruido(co,9,7,.7),.44,.60);gr_=ml.rango(vv,.0,.05,1,0);ce_=BR(ml,co,5.5,0,.45,.72);ml=ml.fin(ml.mat(Base_Color=ml.mix(cen,'#0b0807','#8c8078'),Roughness=.95,Normal=ml.bump(ml.ma('ADD',nn,ml.rango(vv,0,.10)),1.,.025),Emission_Color=ce_,Emission_Strength=ml.ma('MULTIPLY',FU,ml.ma('ADD',.8,ml.ma('MULTIPLY',gr_,2.4)))))
for i in range(15):
    ro=.05+.035*r.random();L=.9+.5*r.random();c=torno([(0,-L/2),(ro*.8,-L/2),(ro,-L/2+.02),(ro*1.05,-L*.2),(ro*.95,L*.2),(ro,L/2-.02),(ro*.8,L/2),(0,L/2)],28,ml,'leno');v=c.data.vertices
    for q_ in v:k=1+.14*math.sin(q_.co.z*11+i)+.1*math.sin(math.atan2(q_.co.y,q_.co.x)*3+i*2+q_.co.z*4);q_.co.x*=k;q_.co.y*=k
    c.rotation_euler=(r.normal()*.10,math.pi/2+r.normal()*.12,r.normal()*.45);c.location=(r.normal()*.12,.13+.42*r.random(),-HP+.07+.17*(i/15))
# piedra al rojo
mr=M('rojas');co=mr.co();rz=mr.n('ShaderNodeAttribute',attribute_name='az').outputs[2];col,ru,no_,hh=foto(mr,'rock_08',.5,'Z',rz,'#4a3a34',.9,1.2,d=.02);zz=mr.sep(co)[2];ba=mr.rango(zz,-1.12,-.86,1,.0);ho=mr.ma('MULTIPLY',ba,mr.rango(mr.ruido(co,6,7,.65),.40,.62));mr=mr.fin(mr.mat(Base_Color=col,Roughness=.9,Normal=no_,Emission_Color=mr.rampa(ho,(0,'#000000'),(.35,'#7a1c00'),(.8,'#f0560a'),(1,'#ffb050')),Emission_Strength=1.1*FU))
P=[];S=[]
for k in range(120):
    a=r.random()*np.pi;rr=(r.random()**.6)*(float(Rz(-1.0))-.10);P.append((rr*np.cos(a),max(rr*np.sin(a),.05),-1.03+.13*r.random()+.02*(k%2)));S.append(.075+.045*r.random())
esparce(B,np.array(P),np.array(S),mr,'rojas',8,.85)
# piñas apiladas
k=0
for z,n,off in ((-.76,5,0),(-.50,5,.5),(-.27,6,0),(-.10,5,.5)):
    Rr=float(Rz(z))-.17
    for fila in (0,1):
        for i in range(n):
            x=(i-(n-1)/2)*(2*Rr/(n-1))*(1 if fila==0 else .8)*(1+.02*r.normal())+(.06 if off else -.03);y=.14+fila*.30+r.random()*.05
            if math.hypot(x,y)>Rr+.10:continue
            p=pina(.158+.034*r.random(),k,0,mat_pina(1 if z<-.6 else (1 if k%2 else 0)) if k<0 else MP[(0 if z<-.6 else 1)] if 'MP' in globals() else globals().setdefault('MP',[mat_pina(1),mat_pina(2)])[0 if z<-.6 else 1],150,120);p.location=(x+r.normal()*.015,y+r.normal()*.02,z+r.normal()*.018);p.rotation_euler=(r.normal()*.8,r.normal()*.8,r.random()*6.28);p.scale=(1+.12*r.normal(),1+.05*r.normal(),1+.12*r.normal());k+=1
# luces
for x,y,z,e in ((-.42,.22,-1.0,20),(.36,.25,-1.0,20),(0,.12,-1.12,16),(-.1,.4,-.75,12)):punto('f',(x,y,z),e*FU,.13,'#ff5a1a')
luz('salida',(0,-.35,-1.2),(0,.4,-.6),6*FU,.9,'#ff6a24')
cielo_grad('#161a2c','#4b3a4a','#d98a4a',((.5,1,.03),'#ff8a3a',10,.5),.55,-.01);luz('luna',(-3.5,-4.5,3.2),(0,0,-.5),260,2.4,'#ffe6cc');luz('monte',(-1.7,-2.6,1.5),(0,0,.16),17,.8,'#ffcf9c',tam2=.35);luz('luna2',(4,-3,2.5),(0,0,-.8),70,2.,'#9fb6ff')
cerro=fbm(1024,8,4,.5,11);n=400;X=np.linspace(-260,260,n);A,Bb=np.meshgrid(X,np.linspace(0,1,60),indexing='ij');z=(cerro[(Bb*300+80).astype(int),((A+260)/520*1000).astype(int)]-.36)*78*np.sin(np.pi*np.clip(Bb*.62+.02,0,1))**1.2;m=M('ce');malla('sierra',np.stack([A,170+Bb*90,z-3],-1).reshape(-1,3),rejilla(n,60),m.fin(bruma(m,m.mat(Base_Color='#2c261f',Roughness=1),'#7a5648',40,420,.8,.8)))
B3=[mata_pasto(i,40,.17) for i in range(8)];n=420;X=(r.random(n)*2-1)*5;Y=r.random(n)**.7*6;ok=np.hypot(X,Y)>1.55;esparce(B3,np.stack([X[ok],Y[ok],g(X[ok],Y[ok])],-1),.5+.8*r.random(ok.sum()),mat_pasto(haze=('#8c6a5c',14,120,.7,.8)),'pasto',2,1,yaw=True)
n=900;X=(r.random(n)*2-1)*4;Y=r.random(n)*3.2;S=.006+.035*r.random(n)**4;esparce(B,np.stack([X,Y,sup(X,Y)+S*.2],-1),S,mat_roca('#7a5a40','#b89878','#42291a',14),'pied',3,.7)
if V:c=camara((0,-7.6,.55),(0,0,.42),48,None,sy=0,sens=36);c.data.lens=55;c.data.shift_y=.085
else:c=camara((0,-6.6,.45),(0,0,-.28),50,None);c.data.shift_y=.045
ET.update(tierra=(-.80,-.05,.17),pinas=(.55,.0,-.42),piedra=(-.42,.05,-.93),lena=(.34,.05,-1.17),brasa=[(-.6,.1,-1.05),(.6,.1,-1.05)],humo=(.1,.0,.42))
encuadra([(-1.3,0,.30),(1.3,0,.30),(-.8,0,-1.28),(.8,0,-1.28)],V,rx=(.09,.91) if V else None)
render(sys.argv[4] if len(sys.argv)>4 else f'out/s2_{sys.argv[1]}.png')
et={'Tierra':(-.95,-.03,.14),'Piñas':(.62,.0,-.40),'Piedra':(-.55,.05,-.98),'Leña':(.40,.05,-1.18)}
json.dump({k:[round(a,4) for a in world_to_camera_view(s,c,Vector(p))[:2]] for k,p in et.items()},open(f'out/s2_{sys.argv[1]}.json','w'))
