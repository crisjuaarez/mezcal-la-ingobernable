from natura import *
import sys
V=sys.argv[1]=='v';q=float(sys.argv[2]);spp=int(sys.argv[3]);W,H=(900,1600) if V else (1728,1080)
s=reset(int(W*q),int(H*q),spp,exp=.15,bou=10)
HZ=('#a98068',10,120,.7,.8)
f=suelo(3,.045,6);cerro=fbm(1024,8,4,.5,11);cerro2=fbm(1024,8,5,.52,23)
def g(X,Y):
    b=f(X,Y);y=np.asarray(Y);x=np.asarray(X);r=np.hypot(x,y);b=b*(.35+.65*ss(r,.3,1.6));return b+.05*np.clip(y,0,60)**1.05*.55+.25*np.sin(x*.18+1)*ss(y,3,16)
terreno(g,-6,6,-2.8,3.2,1000,520,mat_tierra('#6a4630','#a87f58','#3a2114',3.2,haze=HZ),'cerca')
terreno(lambda X,Y:g(X,Y)-.03,-30,30,3.1,60,420,420,mat_tierra('#6e4a26','#a98246','#40240f',.7,haze=HZ),'medio',1.8)
def sierra(d,x0,x1,h,im,mt,dy=0):
    n=500;X=np.linspace(x0,x1,n);Y=np.linspace(0,1,120);A,Bb=np.meshgrid(X,Y,indexing='ij');u=((A-x0)/(x1-x0)*1000).astype(int);v=(Bb*400+dy).astype(int);z=im[v,u];z=(z-.36)*h*2.6*np.sin(np.pi*np.clip(Bb*.62+.02,0,1))**1.2;malla('sierra',np.stack([A,d+Bb*d*.6,z+2],-1).reshape(-1,3),rejilla(n,120),mt)
def mcerro(a,b,hz):
    m=M('cerro');co=m.co();n=m.ruido(co,.09,10,.7);v=m.voro(co,.55);col=m.rampa(m.ma('ADD',m.ma('MULTIPLY',n,.7),m.ma('MULTIPLY',v,.35)),(.3,a),(.7,b));return m.fin(bruma(m,m.mat(Base_Color=col,Roughness=1,Normal=m.bump(m.ma('ADD',n,v),1,3)),*hz))
sierra(150,-230,230,30,cerro,mcerro('#26301a','#8a7040',('#a07a6a',60,520,.72,.8)),60)
sierra(420,-620,620,105,cerro2,mcerro('#2a2f22','#5a4a30',('#b98f7c',60,1100,.86,.6)),200)
# plantas
P=(-.42,0) # el mismo mundo y la misma cámara para las dos tomas: solo cambia el encuadre. Así un solo video sirve para ambas
h=maguey(1.12,4,46);h.location=(P[0],P[1],g(P[0],P[1])-.015)
base=maguey(.95,9,30,44,9,secas=3);base.location=(0,0,-50);col=[c for c in base.children]
r=np.random.default_rng(12)
for i in range(16):
    for j in range(-9,10):
        y=2.6+i*1.75+r.normal()*.18;x=j*1.75+(i%2)*.85+r.normal()*.2
        if abs(x)>y*.75+2 or (y<4 and abs(x-P[0])<.55):continue
        e=link(bpy.data.objects.new('i',None));e.location=(x,y,g(x,y)-.02);e.scale=(.82+.35*r.random(),)*3;e.rotation_euler=(r.normal()*.06,r.normal()*.06,r.random()*6.28)
        for c in col:k=link(bpy.data.objects.new('ic',c.data));k.parent=e
# piña jimada y coa
px,py=.52,-.42;p=pina(.145,3,0);p.location=(px,py,g(px,py)+.115);p.rotation_euler=(.12,.16,.4)
r2=np.random.default_rng(5)
for i in range(7):
    v_,f_,u_,dv,df,du=penca(.44*(.8+.4*r2.random()),.070,.10,.12,700+i,60,11,13,punta=.1);a=r2.random()*6.28;x,y=px+(.24+.24*r2.random())*math.cos(a),py+(.20+.16*r2.random())*math.sin(a)*.7
    if math.hypot(x-px,y-py)<.17:continue
    m1=malla('cortada',v_,f_,bpy.data.materials['penca'],uv=u_);m2=malla('cd',dv,df,bpy.data.materials['diente'],uv=du);e=une([m1,m2],'c');m1.data.attributes.new('az','FLOAT','POINT');e.location=(x,y,g(x,y)+.012);e.rotation_euler=(r2.normal()*.15,-.12,r2.random()*6.28)
def coa(x,y,rot,inc,az,largo=1.):
    ma=mat_madera('#7a4a24','#b98850','#3a1c0c',14,'Z',.5);c=torno([(0,0),(.0125,0),(.0140,.3*largo),(.0125,.8*largo),(.0135,1.15*largo),(.012,1.17*largo),(0,1.175*largo)],24,ma,'cabo');c.location=(0,0,.17)
    n=40;t=np.linspace(0,2*np.pi,n,endpoint=False);X=.094*np.cos(t);Z=.094+.100*np.sin(t);Z=np.where(Z>.142,.142+(Z-.142)*.35,Z);v=np.vstack([np.stack([X,0*X+.0015,Z],-1),np.stack([X,0*X-.0015,Z],-1),np.stack([X*.96,0*X,Z*.98-.004],-1)]);i=np.arange(n);j=(i+1)%n;fa=[tuple(i.tolist()),tuple((i+n)[::-1].tolist())]+[(int(a),int(b),int(b+n),int(a+n)) for a,b in zip(i,j)]
    m=M('hoja_coa');no=m.ruido(m.co(),22,7,.65);ra_=m.ruido(m.co(esc=(9,1,1)),16,6,.7);fi_=m.rango(m.sep(m.co())[2],.006,.026,1,0);ac=m.fin(m.mat(Base_Color=m.mix(fi_,m.mix(m.ma('MULTIPLY',m.rango(no,.52,.70),.45),m.rampa(ra_,(.3,'#8b8d8e'),(.7,'#c9cbca')),'#6b4a36'),'#f2f4f3'),Metallic=.62,Roughness=m.ma('SUBTRACT',m.rango(no,.3,.7,.42,.30),m.ma('MULTIPLY',fi_,.12)),Normal=m.bump(m.ma('ADD',no,ra_),.15,.003)));l=malla('hoja_coa',v,fa,ac,False);ca=torno([(.0135,.13),(.0175,.135),(.0175,.24),(.0150,.25)],24,ac,'casq')
    e=une([c,l,ca],'coa');e.location=(x,y,g(x,y)+.0);e.rotation_euler=(inc,rot,az);return e
co_=coa(px+.30,py+.14,.17,-.10,.25)
# piedras y pasto
B=[roca_base(i,3) for i in range(9)];n=16000;X=r.random(n)*9-4.5;Y=r.random(n)*5.6-2.5;S=.0022+.036*r.random(n)**13+.009*r.random(n)**3;ok=(np.hypot(X-P[0],Y-P[1])>.12)&(np.hypot(X-px,Y-py)>.13+S);X,Y,S=X[ok],Y[ok],S[ok];mr_=mat_roca('#7a5a40','#b89878','#42291a',14)
for k,(l0,l1,lv) in enumerate(((0,.006,1),(.006,.016,2),(.016,9,3))):
    i_=(S>=l0)&(S<l1);esparce([roca_base(i,lv) for i in range(9)],np.stack([X[i_],Y[i_],g(X[i_],Y[i_])+S[i_]*.25],-1),S[i_],mr_,'piedras%d'%k,1+k,.7)
B2=[mata_pasto(i,40,.17) for i in range(8)];n=760;X=r.random(n)*9-4.5;Y=r.random(n)**.8*9-2.0;ok=(np.hypot(X-P[0],Y-P[1])>.34)&(np.hypot(X-px,Y-py)>.3)&(Y>-.9);X,Y=X[ok],Y[ok];esparce(B2,np.stack([X,Y,g(X,Y)-.005],-1),.55+.8*r.random(len(X)),mat_pasto(haze=HZ),'pasto',2,1,yaw=True)
B3=[mata_pasto(20+i,26,.3) for i in range(5)];n=2600;Y=4+r.random(n)*36;X=(r.random(n)*2-1)*(Y*.8+2);esparce(B3,np.stack([X,Y,g(X,Y)-.01],-1),.7+1.*r.random(n),mat_pasto('#b98f45','#6f6b33',haze=HZ),'pasto2',3,1,yaw=True)
hs=[mata_pasto(90+i,5,.09,1.45) for i in range(8)];n=900;X=r.random(n)*4-2;Y=r.random(n)*4-1.8;esparce(hs,np.stack([X,Y,g(X,Y)+.003],-1),.6+.8*r.random(n),mat_pasto('#b99a62','#7a5a34'),'paja',8,.5,yaw=True)
D=(-.75,.62,.30);cielo_grad('#2c3f57','#a08070','#ffcf90',((-.62,1,.10),'#ffa24a',8,.5),.85);sol(D,8.5,1.2,'#ffd6a4')
luz('relleno',(1.6,-3.2,1.7),(0,0,.3),95,2.2,'#fff2e4')
camara((.05,-2.75,.66),(.05,0,.60),44,4.,(P[0],-.2,.3))
ET.update(pencas=(P[0]+.30,P[1]-.30,.42),pina=(px,py-.14,g(px,py)+.17),coa=(px+.31,py+.13,g(px,py)+.12))
encuadra([(P[0]-.62,P[1],.05),(P[0]+.64,P[1],.05),(P[0],P[1],.62),(P[0],P[1]-.3,-.03)] if V else [(P[0]-.62,P[1],.05),(px+.20,py,.0),(P[0],P[1],.62),(px,py-.2,-.03)],V,ry=(.485,.80) if V else (.38,.86),rx=(.03,.95) if V else (.24,.78))
render(sys.argv[4] if len(sys.argv)>4 else f'out/s1_{sys.argv[1]}.png')
