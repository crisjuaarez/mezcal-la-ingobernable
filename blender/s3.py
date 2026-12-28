from natura import *
import sys
V=sys.argv[1]=='v';q=float(sys.argv[2]);spp=int(sys.argv[3]);A0=float(sys.argv[5]) if len(sys.argv)>5 else -.62;W,H=(900,1600) if V else (1728,1080)
s=reset(int(W*q),int(H*q),spp,exp=.35,bou=8);r=np.random.default_rng(6)
R=1.32;RW=.56;GW=.17 # radio del foso, radio y grosor de la rueda
# foso circular de piedra: muro, canal
ms=mat_roca('#77685a','#b3a594','#43372e',5,.8);mp=mat_roca('#6a5c4f','#a59683','#392e27',4,.85)
B=[roca_base(i,4,.9) for i in range(14)];P=[];S=[]
im=fbm(1024,8,8,.55,31)
def anillo(rad,z0,k,esc,mat,n,sx=1.5,al=1.):
    V=[];F=[];A=[];o=0
    for i in range(k):
        a=2*np.pi*(i+.5)/k;v,f=roca_base(200+i%17+n*31,3,.4);sc=np.array([2*np.pi*rad/k*.54,esc,esc*al]);L=np.max(np.abs(v),0);v=np.sign(v/L)*np.abs(v/L)**.62*sc;c,s_=np.cos(a-np.pi/2),np.sin(a-np.pi/2);v=np.stack([v[:,0]*c-v[:,1]*s_,v[:,0]*s_+v[:,1]*c,v[:,2]],-1)+[rad*np.cos(a),rad*np.sin(a),z0+r.normal()*.008];V.append(v);F.append(f+o);A.append(np.full(len(v),r.random()));o+=len(v)
    m=malla('muro',np.vstack(V),np.vstack(F),mat);at=m.data.attributes.new('az','FLOAT','POINT');at.data.foreach_set('value',np.concatenate(A).astype(np.float32))
anillo(R+.52,.13,30,.135,ms,0);anillo(R+.50,-.08,28,.13,ms,1)
def disco(r0,r1,f,na,nr,mat,nombre='disco'):
    a=np.linspace(0,2*np.pi,na,endpoint=False);rr=np.linspace(r0,r1,nr);Aa,Rr=np.meshgrid(a,rr,indexing='ij');X,Y=Rr*np.cos(Aa),Rr*np.sin(Aa);return malla(nombre,np.stack([X,Y,f(X,Y)],-1).reshape(-1,3),rejilla(na,nr,cu=True)[:, ::-1],mat)
no=lambda X,Y,k=1.:im[(np.abs(Y+9)*k*110%1023).astype(int),(np.abs(X+9)*k*110%1023).astype(int)]-.5
# cama de maguey molido: fibra y jugo
mb=M('bagazo');co=mb.co();n=mb.ruido(co,7,8,.68);g=mb.ruido(co,40,6,.75);c=mb.rampa(mb.ma('ADD',mb.ma('MULTIPLY',n,.6),mb.ma('MULTIPLY',g,.4)),(.32,'#2c0f05'),(.5,'#7a3512'),(.66,'#b7692a'));mb=mb.fin(mb.mat(Base_Color=c,Roughness=mb.rango(n,.35,.6,.10,.55),Coat_Weight=.5,Coat_Roughness=.08,Normal=mb.bump(mb.ma('ADD',n,g),.9,.03)))
disco(.0,R+.45,lambda X,Y:.035+.10*no(X,Y)+.05*no(X,Y,4),420,260,mb,'cama')
# fibras
def fibra(sem,L=.16,k=1):
    q=np.random.default_rng(sem);V=[];F=[];o=0;n=9
    for i in range(k):
        t=np.linspace(0,1,n);l=L*(.5+q.random());a=q.normal()*1.2;w=.0016+.0022*q.random();x=(t-.5)*l;y=l*.25*np.sin(t*3+q.random()*6)*q.normal();z=.02*q.random()+l*.22*np.sin(t*np.pi)*q.random();c,s_=np.cos(a),np.sin(a);P_=np.stack([x*c-y*s_,x*s_+y*c,z],-1)+[q.normal()*.03,q.normal()*.03,0];N=np.array([-s_,c,.2]);V.append(np.stack([P_-N*w,P_+N*w],1).reshape(-1,3));j=np.arange(n-1)*2;F.append(np.stack([j,j+1,j+3,j+2],1)+o);o+=2*n
    return np.vstack(V),np.vstack(F)
mf=M('fibra');rz=mf.n('ShaderNodeAttribute',attribute_name='az').outputs[2];cf=mf.rampa(rz,(.0,'#8a4a1c'),(.5,'#d09a55'),(1,'#f0d49a'));mf=mf.fin(mf.mezs(.25,mf.mat(Base_Color=cf,Roughness=.4),mf.n('ShaderNodeBsdfTranslucent',{0:cf}).outputs[0]))
B2=[fibra(i,.17,14) for i in range(12)];n=1500;a=r.random(n)*6.283;rr=.35+(R+.05)*r.random(n)**.75;X,Y=rr*np.cos(a),rr*np.sin(a);esparce(B2,np.stack([X,Y,.05+.10*no(X,Y)+.05*no(X,Y,4)+.01*r.random(n)],-1),.6+.7*r.random(n),mf,'fibras',4,1,yaw=True)
# trozos de maguey cocido
mc_=mat_pina(1);mk=M('cocido');rz=mk.n('ShaderNodeAttribute',attribute_name='az').outputs[2];col,ru,no_,hh=foto(mk,'rough_wood',.42,'X',rz,'#8a4a1c',.9,1.2,d=.02);col=mk.mix(1,col,mk.rampa(rz,(0,'#5a2c12'),(.35,'#b06a34'),(.75,'#ffb468'),(1,'#ffd9a0')),'MULTIPLY');mk=mk.fin(mk.mat(Base_Color=col,Roughness=mk.ma('ADD',mk.ma('MULTIPLY',ru,.35),.18),Normal=no_,Coat_Weight=.35,Coat_Roughness=.16,Subsurface_Weight=.2,Subsurface_Radius=(.02,.008,.002),Subsurface_Scale=1.))
def trozo(sem):
    # penca cocida y rota: tablilla curva, fibrosa, con puntas deshilachadas
    q=np.random.default_rng(sem);n,m_=34,12;u=np.linspace(-1,1,n);w=np.linspace(-1,1,m_);U,W_=np.meshgrid(u,w,indexing='ij');L_=1.25+.9*q.random();an=.34+.22*q.random();pf=an*(1-.55*np.abs(U)**3+.10*np.sin(U*5+q.random()*6));fl=q.normal(size=m_)*.22;X=U*L_+np.where(np.abs(U)>.8,np.sign(U)*fl[None]*(np.abs(U)-.8)*5,0);Y=W_*pf+.06*np.sin(U*9+W_*3);cu=.35*q.normal()*U**2+.16*W_**2*(1+q.random());gr=(.13+.07*q.random())*(1-.75*np.abs(U)**4)*(1-.35*W_**2)
    ru=.035*np.sin(W_*17+q.random()*6)+.02*q.normal(size=U.shape);T=np.stack([X,Y,cu+gr/2+ru],-1);B_=np.stack([X,Y,cu-gr/2-ru],-1);v=np.concatenate([T.reshape(-1,3),B_.reshape(-1,3)]);f=rejilla(n,m_);k=n*m_;F=[list(x) for x in np.asarray(f)]+[[y+k for y in x][::-1] for x in np.asarray(f)]
    id_=lambda i,j:i*m_+j
    for i in range(n-1):F+=[[id_(i,0)+k,id_(i,0),id_(i+1,0),id_(i+1,0)+k],[id_(i,m_-1),id_(i,m_-1)+k,id_(i+1,m_-1)+k,id_(i+1,m_-1)]]
    for j in range(m_-1):F+=[[id_(0,j),id_(0,j)+k,id_(0,j+1)+k,id_(0,j+1)],[id_(n-1,j)+k,id_(n-1,j),id_(n-1,j+1),id_(n-1,j+1)+k]]
    return v,np.array(F)
B3=[trozo(i) for i in range(12)];n=250;a=r.random(n)*6.283;rr=R*(.62+.62*r.random(n));X,Y=rr*np.cos(a),rr*np.sin(a);m=esparce(B3,np.stack([X,Y,.115+.10*no(X,Y)],-1),.05+.075*r.random(n)**1.6,mk,'trozos',5,.42)
n=420;a=r.random(n)*6.283;rr=R*(.60+.66*r.random(n));X,Y=rr*np.cos(a),rr*np.sin(a);esparce(B2,np.stack([X,Y,.13+.10*no(X,Y)+.03*r.random(n)],-1),.5+.6*r.random(n),mf,'fibras_arriba',9,.6)
# rueda (tahona)
mt=M('tahona');co=mt.co();X_,Y_,_z=mt.sep(co)[:3];col,ru,no_,hh=foto(mt,'worn_rock_natural_01',.95,'Z',None,'#978d84',1.,1.4,d=.035);rad=mt.ma('SQRT',mt.ma('ADD',mt.ma('MULTIPLY',X_,X_),mt.ma('MULTIPLY',Y_,Y_)));bor=mt.rango(mt.ma('ADD',rad,mt.ma('MULTIPLY',mt.ma('SUBTRACT',mt.ruido(co,9,6,.65),.5),.16)),RW-.13,RW-.01)
col=mt.mix(mt.ma('MULTIPLY',bor,.78),col,'#4a2410');col=mt.mix(mt.ma('MULTIPLY',mt.rango(mt.ruido(co,3,6,.7),.52,.7),.35),col,'#5e4a3a');mt=mt.fin(mt.mat(Base_Color=col,Roughness=mt.ma('SUBTRACT',mt.ma('ADD',mt.ma('MULTIPLY',ru,.5),.42),mt.ma('MULTIPLY',bor,.42)),Normal=no_))
def rueda():
    n=200;pr=[];z=np.linspace(-GW/2,GW/2,24);pf=[(0.075,-GW/2+.0)]+[(x,-GW/2-.012*np.sin(x*9)) for x in np.linspace(.09,RW-.045,26)]+[(RW-.045+.045*np.sin(t),-GW/2+.045-.045*np.cos(t)) for t in np.linspace(.1,np.pi/2,7)]+[(RW,x) for x in np.linspace(-GW/2+.06,GW/2-.06,10)]+[(RW-.045+.045*np.cos(t),GW/2-.045+.045*np.sin(t)) for t in np.linspace(0,np.pi/2-.1,7)]+[(x,GW/2+.012*np.sin(x*9)) for x in np.linspace(RW-.045,.09,26)]+[(.075,GW/2)]
    pf=np.array(pf);a=np.linspace(0,2*np.pi,n,endpoint=False);A,I=np.meshgrid(a,np.arange(len(pf)),indexing='ij');rr=pf[I,0];zz=pf[I,1];X=rr*np.cos(A);Y=rr*np.sin(A);d=im[(np.abs(Y+2)*230%1023).astype(int),(np.abs(X+2)*230%1023).astype(int)]-.5;d2=im[(np.abs(A)*150%1023).astype(int),(np.abs(zz+1)*400%1023).astype(int)]-.5;cara=np.abs(zz)>GW/2-.03;k=1+.05*np.where(cara,0,d2)*(rr>.5);zz=zz+np.sign(zz)*np.where(cara,.055*d,0);return malla('tahona',np.stack([X*k,Y*k,zz],-1).reshape(-1,3),rejilla(n,len(pf),cu=True),mt)
w=rueda();mw=mat_madera('#5a3218','#9a6636','#29130a',3,'Z',.55);eje=torno([(0,-1.75),(.052,-1.75),(.062,-1.6),(.060,-.3),(.075,-.25),(.075,.25),(.055,.3),(.05,1.),(0,1.)],40,mw,'eje')
g=link(bpy.data.objects.new('giro',None));br=link(bpy.data.objects.new('brazo',None));br.parent=g;br.location=(R-.12,0,RW+.055);br.rotation_euler=(0,math.pi/2,0);sp=link(bpy.data.objects.new('spin',None));sp.parent=br;w.parent=sp;eje.parent=br;g.rotation_euler=(0,0,A0);sp.rotation_euler=(0,0,-A0*(R-.12)/RW)
for z in (-.12,.12):k=torno([(.055,-.02),(.11,-.02),(.11,.02),(.055,.02)],32,mw,'collar');k.parent=br;k.location=(0,0,z*1.0)
poste=torno([(0,-.1),(.10,-.1),(.105,.4),(.095,.95),(.085,1.6),(.08,2.9),(.075,9),(0,9)],40,mw,'poste')
# piso, techo de palma y muros en penumbra
mt2=mat_tierra('#5a3a24','#8f6844','#2f1b10',1.6);terreno(lambda X,Y:.03*no(X,Y)-.10,-7,7,-6,7,300,300,mt2)
# muro de adobe viejo con aplanado caído, con ventana
ma=mat_muro('rough_plaster_brick_02',2.7,'#a0744c',.55,.07)
for x0,x1,z0,z1 in ((-7,-2.75,-.2,9),(-1.05,7,-.2,9),(-2.75,-1.05,-.2,.88),(-2.75,-1.05,2.07,9)):
    nx,nz=int((x1-x0)*40),int((z1-z0)*40);xx=np.linspace(x0,x1,nx);zz=np.linspace(z0,z1,nz);Xg,Zg=np.meshgrid(xx,zz,indexing='ij');Yg=4.40+.10*(im[(np.abs(Zg+3)*70%1023).astype(int),(np.abs(Xg+9)*50%1023).astype(int)]-.5);malla('muro',np.stack([Xg,Yg,Zg],-1).reshape(-1,3),rejilla(nx,nz)[:,::-1],ma)
for (a,b_,c_,d_) in ((-2.77,-2.73,.86,2.09),(-1.07,-1.03,.86,2.09)):caja(b_-a,.44,d_-c_,((a+b_)/2,4.62,(c_+d_)/2),ma,.015,2)
caja(1.78,.46,.05,(-1.9,4.60,.865),ma,.015,2);caja(1.9,.30,.10,(-1.9,4.48,2.12),mw,.01,2,'dintel')
mc3=M('cie');u=mc3.sep(mc3.co())[2];n=mc3.ruido(mc3.co(esc=(.5,1,2.4)),1.6,6);mc3=mc3.fin(mc3.n('ShaderNodeEmission',{0:mc3.mix(mc3.ma('MULTIPLY',mc3.rango(n,.45,.7),.5),mc3.rampa(mc3.rango(u,.4,4,0,1,'LINEAR'),(0,'#ffcf86'),(.35,'#d98a4e'),(1,'#5a4a58')),'#ffe0ae'),1:.9}).outputs[0]);malla('cielo',[(-14,12,-1),(8,12,-1),(8,12,9),(-14,12,9)],[(0,1,2,3)],mc3,False)
# postigo de tablas: tapa el cielo en cámara y deja pasar la luz de la ventana
mp=mat_madera('#4a2c18','#7d5232','#1f0f07',3,'Z',.75,foto_='rough_wood');rp=np.random.default_rng(5);xp=-2.74
while xp<-1.10:
    a_=min(.21+.07*rp.random(),-1.05-xp);o=caja(a_-.014,.04,1.24-.05*rp.random(),(xp+a_/2,4.50+.02*rp.random(),1.475+.01*rp.normal()),mp,.006,2,'tabla');o.rotation_euler=(0,.012*rp.normal(),0);xp+=a_
for zp in (1.12,1.86):caja(1.62,.05,.10,(-1.9,4.455,zp),mp,.008,2,'travesano')
for o in bpy.data.objects:
    if o.name.split('.')[0] in ('tabla','travesano'):o.visible_diffuse=o.visible_glossy=o.visible_shadow=o.visible_transmission=False
mv=mat_madera('#3d2414','#6d4526','#1b0d07',2,'X',.7)
for y in (-1,1.2,3.4):o=torno([(0,-7),(.09,-7),(.095,0),(.085,7),(0,7)],20,mat_madera('#3d2414','#6d4526','#1b0d07',2,'Z',.7),'viga');o.rotation_euler=(0,math.pi/2,0);o.location=(0,y,2.95);o.visible_camera=False
B4=[mata_pasto(60+i,44,.9,1.2) for i in range(6)];n=900;esparce(B4,np.stack([(r.random(n)*2-1)*5,r.random(n)*8-3,3.02+.12*r.random(n)],-1),.7+.6*r.random(n),mat_pasto('#8a6a34','#4a3418'),'palma',3,.25,yaw=True).visible_camera=False
pass
# utilería: piñas cocidas, cántaro
for i,(x,y,z) in enumerate(((-2.35,1.3,.08),(-2.68,1.05,.06),(-2.45,.92,.05),(-2.52,1.15,.33),(-2.05,1.62,.06),(2.55,1.9,.07),(2.8,1.6,.05))):p=pina(.18,i,1,mc_);p.location=(x,y,z);p.rotation_euler=(r.normal()*.6,r.normal()*.6,i)
mb2=M('barro');co=mb2.co();n=mb2.ruido(co,4,8,.65);mb2=mb2.fin(mb2.mat(Base_Color=mb2.rampa(n,(.3,'#5a2814'),(.6,'#a4552c')),Roughness=.7,Normal=mb2.bump(n,.3,.02)))
c=torno([(0,0),(.15,0),(.24,.09),(.29,.25),(.27,.42),(.17,.54),(.125,.58),(.125,.64),(.15,.67),(.135,.675),(.11,.64),(.11,.58),(0,.5)],80,mb2,'cantaro');c.location=(2.15,1.15,-.08)
mundo(col='#2a2018',f=.12)
luz('sol',(-3.6,1.2,4.2),(0,.2,.2),1,1.0,'#ffd9a0',tam2=1.6);luz('alto',(-1.5,-1,5.2),(-.5,4.4,5.0),120,3,'#ffc890');luz('puerta',(4.2,-1.8,2.4),(0,0,.4),170,1.8,'#ffc98a',tam2=2.4);luz('frente',(-1.2,-4.4,2.6),(0,0,.3),130,2.6,'#ffe6c8');luz('contra',(1.4,3.9,2.4),(0,0,.5),190,1.4,'#ffb765');luz('ventana',(-1.9,4.9,1.6),(-1.2,0,.4),260,1.5,'#ffe3b0',tam2=1.1)
bpy.data.lights['sol'].spread=math.radians(60)
if V:c=camara((.3,-7.4,3.3),(.02,.05,.30),44,4,(.6,-.8,.5));c.data.lens=58;c.data.shift_y=.105
else:c=camara((.35,-4.6,1.95),(.05,.05,.52),42,3.2,(.9,-.6,.5));c.data.shift_y=.05
_a=A0;_r=R-.12;ET.update(piedra=(_r*math.cos(_a),_r*math.sin(_a),RW+.40),cocido=(-.95,-.72,.16),fibra=(-.15,-.55,.10))
encuadra([(-1.9,.4,.05),(1.75,.4,.05),(0,-1.75,.15),(1.0,-.6,1.16)],V,rx=(.06,.96) if V else (.17,.83))
render(sys.argv[4] if len(sys.argv)>4 else f'out/s3_{sys.argv[1]}.png')
