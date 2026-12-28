# la fermentación, vista desde la orilla de la tina:  s4.py v|h escala muestras salida   ·   s4.py video escala muestras [desde hasta paso]
#   mosto turbio, bagazo mojado y espuma. En el video las burbujas suben, crecen y revientan; da la vuelta sin que se note.
#   Las dos tomas comparten mundo y cámara, así que un solo video sirve para ambas.
from natura import *
import sys,os,json,bmesh
VID=sys.argv[1]=='video';V=sys.argv[1]=='v';q=float(sys.argv[2]);spp=int(sys.argv[3]);W,H=(900,1600) if V else (1728,1080)
s=reset(int(W*q),int(H*q),spp,exp=.30,bou=10);r=np.random.default_rng(8);FPS,N=24,96
R0,HT,NI=.56,.92,.775;RB=.50;RR=lambda z:np.interp(z,[0,HT],[RB,R0]) # radio de adentro
# ── tina de duelas
mats=[mat_madera(*c,5,'Z',.5) for c in (('#5b3318','#9b6a3a','#2a140a'),('#6b3f20','#ac7a48','#34190c'),('#4d2b15','#8a5c32','#23100a'))]
def tina(x,y,k=1.,sem=1,nd=30,sup=True):
    rr=np.random.default_rng(sem)
    for i in range(nd):
        a0=2*np.pi*i/nd;a1=2*np.pi*(i+1)/nd;g_=.004;n=6;aa=np.linspace(a0+g_,a1-g_,n);top=HT+.010*rr.normal();zz=np.r_[np.linspace(-.02,top-.012,14),top-.004,top];V_=[]
        for j,z in enumerate(zz):
            re=.006 if j==len(zz)-1 else .002 if j==len(zz)-2 else 0
            for e in (re,.046-re):
                for a in aa:kk=RR(z)+e+.003*math.sin((a-a0)/(a1-a0)*np.pi)*(1 if e>.02 else 0);V_.append((kk*np.cos(a)*k,kk*np.sin(a)*k,z*k))
        F=[];m=2*n
        for j in range(len(zz)-1):
            for c in range(n-1):b=j*m;F.append((b+c+1,b+c,b+m+c,b+m+c+1));b+=n;F.append((b+c,b+c+1,b+m+c+1,b+m+c))
            for c in (0,n-1):b=j*m;f=(b+c,b+n+c,b+m+n+c,b+m+c);F.append(f if c==0 else f[::-1])
        b=(len(zz)-1)*m;F+=[(b+c,b+c+1,b+n+c+1,b+n+c) for c in range(n-1)];o=malla('duela',V_,F,mats[int(rr.integers(3))]);o.location=(x,y,0);o.data.polygons.foreach_set('use_smooth',np.zeros(len(o.data.polygons),bool))
    for z in (.10,.46,.76):
        a=torno([(RR(z)+.047,z),(RR(z)+.0515,z+.002),(RR(z+.04)+.0515,z+.040),(RR(z+.04)+.047,z+.042)],140,mh,'aro');a.scale=(k,)*3;a.location=(x,y,0)
mh=M('hierro');no=mh.ruido(mh.co(),18,8,.7);mh=mh.fin(mh.mat(Base_Color=mh.rampa(no,(.3,'#1c1613'),(.55,'#4a3a30'),(.75,'#7a4a2c')),Metallic=.75,Roughness=mh.rango(no,.3,.7,.35,.75),Normal=mh.bump(no,.4,.004)))
tina(0,0)
# ── superficie: dónde hay espuma, dónde bagazo y dónde se asoma el mosto
im=[fbm(1024,8,b,.55,k) for b,k in ((3,5),(4,17),(7,29),(24,41))]
def en(i,x,y):return im[i][np.clip(((np.asarray(y)+.62)/1.24*1023),0,1023).astype(int),np.clip(((np.asarray(x)+.62)/1.24*1023),0,1023).astype(int)]
def espuma_en(x,y):
    d=np.hypot(x,y)/RR(NI);return np.clip((en(0,x,y)*.62+en(2,x,y)*.38-.435)*7+ss(d,.72,.96)*1.2-.05,0,1)
def bagazo_en(x,y):return np.clip((en(1,x,y)*.7+en(2,y,x)*.3-.50)*8,0,1)*(1-ss(np.hypot(x,y)/RR(NI),.80,.97))
RS=RR(NI)-.001
def disco(n,m,f,mat,nombre,rmax=RS):
    a=np.linspace(0,2*np.pi,n,endpoint=False);ra=rmax*np.linspace(0,1,m)**.8;A,Q=np.meshgrid(a,ra,indexing='ij');X,Y=Q*np.cos(A),Q*np.sin(A);return malla(nombre,np.stack([X,Y,f(X,Y)],-1).reshape(-1,3),rejilla(n,m,cu=True),mat)
# mosto: turbio, dorado, con piel brillante
m=M('mosto');co=m.co();a_=m.ruido(co,3.2,7,.6,1.2);b_=m.ruido(co,60,5,.7);c=m.rampa(a_,(.32,'#5e3610'),(.5,'#94672a'),(.68,'#bd9654'));c=m.mix(m.ma('MULTIPLY',m.rango(b_,.52,.7),.35),c,'#e6c78a')
mosto=m.fin(m.mat(Base_Color=c,Roughness=.07,IOR=1.36,Subsurface_Weight=.55,Subsurface_Radius=(.030,.020,.009),Subsurface_Scale=.5,Normal=m.bump(m.ruido(co,17,4,.5),.10,.010)))
alza=lambda X,Y:NI+.006*(en(2,X,Y)-.5)
disco(420,240,alza,mosto,'mosto')
# espuma fina: un cuerpo cremoso con poros de muchos tamaños
m=M('crema');co=m.co();v1=m.voro(co,120);v2=m.voro(co,300);v3=m.voro(co,55,f='SMOOTH_F1');n1=m.ruido(co,9,7,.65);cc=m.mix(m.rango(n1,.32,.66),'#b98444','#ecd3a0');cc=m.mix(m.ma('MULTIPLY',m.rango(v1,.0,.30,1,0),.35),cc,'#9c6526')
crema=m.fin(m.mat(Base_Color=cc,Roughness=.30,Subsurface_Weight=.8,Subsurface_Radius=(.012,.008,.004),Subsurface_Scale=1.,Specular_IOR_Level=.45,Normal=m.bump(m.ma('ADD',m.ma('MULTIPLY',v3,.7),m.ma('ADD',m.ma('MULTIPLY',v1,.5),m.ma('MULTIPLY',v2,.22))),.75,.007)))
disco(900,420,lambda X,Y:NI-.012+.030*espuma_en(X,Y)**.7+.022*(en(3,X,Y)-.35)*espuma_en(X,Y),crema,'crema')
# ── bagazo mojado
def fibra(sem,k=26,L=.10,w0=.0005,w1=.0011,al=.12):
    q_=np.random.default_rng(sem);V_=[];F=[];o=0;n=12;m_=5;a=np.linspace(0,2*np.pi,m_,endpoint=False)
    for i in range(k):
        t=np.linspace(0,1,n);l=L*(.35+.9*q_.random());g=q_.normal()*.55;w=(w0+w1*q_.random())*(1-.55*np.abs(2*t-1)**2);x=(t-.5)*l;y=l*(.11*np.sin(t*3.2+q_.random()*6)*q_.normal()+.022*np.sin(t*9+q_.random()*6));z=l*al*np.sin(t*np.pi+q_.random()*2)*q_.normal()*.5+.004*q_.random();c_,s_=np.cos(g),np.sin(g);ox,oy=q_.normal(size=2)*.012
        P_=np.stack([x*c_-y*s_+ox,x*s_+y*c_+oy,z],-1);d=np.gradient(P_,axis=0);d/=np.linalg.norm(d,axis=1)[:,None];N1=np.cross(d,[0,0,1.]);N1/=np.linalg.norm(N1,axis=1)[:,None]+1e-9;N2=np.cross(N1,d)
        V_.append((P_[:,None]+(N1[:,None]*np.cos(a)[None,:,None]*1.5+N2[:,None]*np.sin(a)[None,:,None]*.75)*w[:,None,None]).reshape(-1,3));F.append(rejilla(n,m_,cv=True)+o);o+=n*m_
    return np.vstack(V_),np.vstack(F)
mf=M('fibra');rz=mf.n('ShaderNodeAttribute',attribute_name='az').outputs[2];co=mf.co();nf=mf.ruido(co,70,5,.7);mf=mf.fin(mf.mat(Base_Color=mf.mix(mf.ma('MULTIPLY',mf.rango(nf,.4,.7),.5),mf.rampa(rz,(0,'#4a270f'),(.35,'#80522a'),(.7,'#b08a52'),(1,'#d6b985')),'#5a2e10'),Roughness=.26,Subsurface_Weight=.2,Subsurface_Radius=(.004,.002,.001),Coat_Weight=.35,Coat_Roughness=.14,Normal=mf.bump(nf,.35,.002)))
def tira(n,f,sem,lim=.94):
    q_=np.random.default_rng(sem);o=[]
    while sum(map(len,o))<n:
        a=q_.random(n)*6.283;d=RR(NI)*lim*np.sqrt(q_.random(n));X,Y=d*np.cos(a),d*np.sin(a);ok=q_.random(n)<f(X,Y);o.append(np.stack([X,Y],-1)[ok])
    return np.vstack(o)[:n]
P_=tira(900,lambda x,y:bagazo_en(x,y)**1.3,3,.88);hz=NI+.004+.020*bagazo_en(P_[:,0],P_[:,1])*r.random(len(P_));esparce([fibra(i) for i in range(16)],np.column_stack([P_,hz]),.75+.6*r.random(len(P_)),mf,'bagazo',3,.5,yaw=True)
P_=tira(420,lambda x,y:.25+0*x,4,.93);esparce([fibra(40+i,3,.09) for i in range(12)],np.column_stack([P_,NI+.004+.020*espuma_en(P_[:,0],P_[:,1])]),.7+.6*r.random(len(P_)),mf,'sueltas',5,.5,yaw=True)
# pedazos de maguey cocido: planos, con hebra
def pedazo(sem):
    q_=np.random.default_rng(sem);n=26;m_=18;t=np.linspace(0,2*np.pi,n,endpoint=False);v_=np.linspace(0,np.pi,m_);A,Q=np.meshgrid(t,v_,indexing='ij');L_,B_=1.,.42+.25*q_.random();ra=1+.12*np.sin(3*A+q_.random()*6)+.07*np.sin(7*A+q_.random()*6);X=L_*np.cos(A)*np.sin(Q)**.5*ra;Y=B_*np.sin(A)*np.sin(Q)**.5*ra;Z=.17*np.cos(Q)+.05*np.sin(X*3+q_.random()*6)+.018*np.sin(Y*46+3*np.sin(X*3))*np.sin(Q);return np.stack([X,Y,Z],-1).reshape(-1,3),rejilla(n,m_,cu=True)
mp=M('cocido');co=mp.co();rz=mp.n('ShaderNodeAttribute',attribute_name='az').outputs[2];np_=mp.ruido(co,40,6,.7);mp=mp.fin(mp.mat(Base_Color=mp.mix(mp.rango(np_,.35,.68),mp.rampa(rz,(0,'#3d1a08'),(1,'#7a3d14')),'#b0702c'),Roughness=.22,Subsurface_Weight=.35,Subsurface_Radius=(.012,.005,.002),Coat_Weight=.7,Coat_Roughness=.08,Normal=mp.bump(mp.ma('ADD',np_,mp.ruido(co,160,3)),.55,.003)))
P_=tira(46,lambda x,y:.15+.85*bagazo_en(x,y),6,.80);esparce([pedazo(i) for i in range(10)],np.column_stack([P_,NI+.006+.012*r.random(len(P_))]),.014+.030*r.random(len(P_))**1.5,mp,'cocidos',9,.12)
# ── burbujas: cúpulas de película delgada, como las de verdad (no bolitas macizas)
def cupula(sub,corta=-.15):
    bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1);bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,corta),plane_no=(0,0,-1),clear_outer=True);bmesh.ops.triangulate(bm,faces=bm.faces[:]);v=np.array([x.co[:] for x in bm.verts]);f=np.array([[l.vert.index for l in g_.loops] for g_ in bm.faces]);bm.free();return v,f
def pelicula(n,tinte,turbia):
    m=M(n);rz=m.n('ShaderNodeAttribute',attribute_name='az').outputs[2];fr=m.n('ShaderNodeLayerWeight',{0:.30}).outputs['Facing'];bo=m.ma('POWER',fr,1.7);gl=m.n('ShaderNodeBsdfGlossy',{0:'#fffaf0','Roughness':.03}).outputs[0];tr=m.n('ShaderNodeBsdfTransparent',{0:tinte}).outputs[0];di=m.mat(Base_Color='#fbe9c2',Roughness=.25,Subsurface_Weight=.6,Subsurface_Radius=(.004,.003,.002))
    a=m.mezs(m.ma('ADD',m.ma('MULTIPLY',bo,.80),turbia),tr,di);re=m.n('ShaderNodeFresnel',{0:1.45}).outputs[0];return m.fin(m.mezs(m.ma('MINIMUM',m.ma('MULTIPLY',re,2.6),1.),a,gl))
mb1=pelicula('pelicula','#fff4dc',.05);mb2=pelicula('pelicula2','#fbe6bd',.34)
# reparto apretado: de grande a chica, sin encimarse más de un poco
def aprieta(n,rmin,rmax,pot,f,sem,enc=.86,lim=.985):
    q_=np.random.default_rng(sem);S=np.sort(rmin+(rmax-rmin)*q_.random(n)**pot)[::-1];cel=.012;G={};out=[]
    for z_ in S:
        for _ in range(14):
            a=q_.random()*6.283;d=(RR(NI)*lim-z_*.6)*math.sqrt(q_.random());x,y=d*math.cos(a),d*math.sin(a)
            if q_.random()>f(x,y):continue
            ci,cj=int(x//cel),int(y//cel);k_=int((z_+rmax)//cel)+1;ok=True
            if z_>.0035:
                for (x2,y2,z2) in grandes+out[:900]:
                    if (x-x2)**2+(y-y2)**2<((z_+z2)*enc)**2:ok=False;break
            else:
                for i in range(ci-2,ci+3):
                    for j in range(cj-2,cj+3):
                        for (x2,y2,z2) in G.get((i,j),()):
                            if (x-x2)**2+(y-y2)**2<((z_+z2)*enc)**2:ok=False;break
                        if not ok:break
                    if not ok:break
            if ok:out.append((x,y,z_));G.setdefault((ci,cj),[]).append((x,y,z_));break
    return out
grandes=[];fz=lambda x,y:float(espuma_en(np.array(x),np.array(y)))
# las que viven: nacen, crecen y revientan. Cada una cabe en la vuelta de N cuadros
rv=np.random.default_rng(21);vivas=[]
while len(vivas)<170:
    a=rv.random()*6.283;d=RR(NI)*.90*math.sqrt(rv.random());x,y=d*math.cos(a),d*math.sin(a);z_=.0100+.0310*rv.random()**2.0
    if rv.random()>(.30+.70*fz(x,y))*(1-.70*float(bagazo_en(np.array(x),np.array(y)))):continue
    if any((x-p[0])**2+(y-p[1])**2<((z_+p[2])*.80)**2 for p in vivas):continue
    vivas.append((x,y,z_,rv.random()*N,int(30+52*rv.random())))
grandes=[(x,y,z_*.9) for x,y,z_,_,_ in vivas]
racimo=aprieta(620,.0055,.0190,1.7,lambda x,y:fz(x,y)*(1-.8*float(bagazo_en(np.array(x),np.array(y))))*(.25+.75*float(en(2,-x,y)>.50)),33,.80);grandes=grandes+racimo;fijas=racimo+aprieta(7600,.0016,.0060,3.0,fz,31);alt_=lambda x,y:float(NI-.012+.034*espuma_en(np.array(x),np.array(y))**.7+.004)
A_=np.array(fijas);zf=np.array([alt_(x,y) for x,y in A_[:,:2]]);big=A_[:,2]>.0042
esparce([cupula(3)],np.column_stack([A_[big,:2],zf[big]-A_[big,2]*.10]),A_[big,2],mb1,'burbujas1',1,0,yaw=True);A2=A_[~big]
esparce([cupula(2)],np.column_stack([A2[:,:2],zf[~big]-A2[:,2]*.1]),A2[:,2],mb2,'burbujas2',2,0,yaw=True)
cu_v,cu_f=cupula(4);NV=len(cu_v);ob_v=malla('vivas',np.zeros((NV*len(vivas),3)),np.vstack([cu_f+NV*i for i in range(len(vivas))]),mb1);at=ob_v.data.attributes.new('az','FLOAT','POINT');at.data.foreach_set('value',np.repeat(rv.random(len(vivas)),NV).astype(np.float32));zv=np.array([NI+.003+.60*(alt_(x,y)-NI) for x,y,*_ in vivas])
def pon_vivas(f):
    o=np.zeros((len(vivas),NV,3))
    for i,(x,y,R_,na,du) in enumerate(vivas):
        e=(f-na)%N;k=0.
        if e<du:u=e/du;k=min(1,u/.55)**.55*(1+.03*math.sin(e*.9+i)) # crece rápido, tiembla y revienta de golpe
        if e<du:fl=1-.28*(1-min(1,e/6));o[i]=cu_v*np.array([k*R_*(1.06-.06*fl),k*R_*(1.06-.06*fl),k*R_*fl*.92])+np.array([x,y,zv[i]-.10*R_*k])
        else:o[i]=np.array([x,y,NI-.05])
    ob_v.data.vertices.foreach_set('co',o.astype(np.float32).ravel());ob_v.data.update()
# ── el cuarto
mt=mat_tierra('#4a2e1c','#80603f');im2=fbm(512,7,6,.55,9);terreno(lambda X,Y:.02*(im2[(np.abs(Y*60)%511).astype(int),(np.abs(X*60)%511).astype(int)]-.5)-.012,-6,6,-4,5,300,300,mt)
m=M('muro');c1,r1,_,h1=foto(m,'rough_plaster_broken',4.3,'Z',None,'#64483a',.75,1.,d=.05);c2,_,_,h2=foto(m,'clay_plaster',3.1,'Z',None,'#6e4e3c',.85,1.1,d=.03);k=m.rango(m.ruido(m.co(),.55,6,.6),.45,.57);muro=m.fin(m.mat(Base_Color=m.mix(k,c1,c2),Roughness=.9,Specular_IOR_Level=.2,Normal=m.bump(m.mix(k,h1,h2),1.,.045)))
malla('muro',[(-7,3.6,-.2),(7,3.6,-.2),(7,3.6,8),(-7,3.6,8)],[(0,1,2,3)],muro,False)
def llena(x,y,k,sem): # las otras tinas, con su espuma
    tina(x,y,k,sem);o=disco(200,90,lambda X,Y:NI-.006+.026*np.clip(espuma_en(Y,-X)+.35*(en(3,Y,X)-.2),0,1)**.7,crema,'crema2');o.scale=(k,)*3;o.location=(x,y,0);o=disco(120,60,alza,mosto,'mosto2');o.scale=(k,)*3;o.location=(x,y,0);P_=tira(260,lambda x_,y_:bagazo_en(-y_,x_),sem,.86)*k;esparce([fibra(i) for i in range(6)],np.column_stack([P_[:,0]+x,P_[:,1]+y,(NI+.012)*k+0*P_[:,0]]),1.+.6*r.random(len(P_)),mf,'bagazo2',3,.5,yaw=True)
for t_ in ((-1.62,1.30,1.12,3),(1.55,1.42,1.12,4),(-.02,2.35,1.12,5),(-3.2,1.9,1.12,6),(3.1,2.0,1.12,7)):llena(*t_)
mundo(col='#2a2018',f=.13)
luz('ventana',(-2.6,1.9,2.9),(0,0,NI),150,1.0,'#ffe2b4',tam2=1.5);luz('contra',(1.9,2.5,2.6),(0,0,NI),95,.8,'#ffc684',tam2=1.2);luz('frente',(1.4,-2.9,3.1),(0,-.1,NI),62,1.7,'#fff0dc');luz('lado',(-2.9,-1.6,1.7),(0,-.4,.5),40,1.2,'#ffcf98');luz('pared',(-1.6,2.4,3.4),(-1.0,3.6,1.2),70,1.0,'#ffcf92')
camara((0,-2.30,2.42),(0,-.03,.70),50,5.6,(0,-.10,NI))
R1=RR(HT)+.046;ET.update(azucar=(-.20,-.20,NI),alcohol=(.20,-.27,NI),espuma=(.24,.20,NI+.02),tina=(-R1*.80,-R1*.62,.70),bagazo=(-.10,.16,NI+.01),boca=[(RS*math.cos(a),RS*math.sin(a),NI) for a in np.linspace(0,2*np.pi,16,endpoint=False)])
encuadra([(-R1,0,HT),(R1,0,HT),(0,R1,HT),(0,-R1,HT)],V,rx=(.03,.97) if V else (.23,.79),ry=(.475,.755) if V else (.24,.735),kmax=5)
from bpy_extras.object_utils import world_to_camera_view as w2c
bpy.context.view_layer.update();Q=np.array([w2c(s,s.camera,Vector((RR(HT)*math.cos(a),RR(HT)*math.sin(a),z)))[:2] for a in np.linspace(0,6.283,60) for z in (NI,NI+.05)]);Q[:,1]=1-Q[:,1]
if VID:
    CAJA=[max(0,Q[:,0].min()-.005),min(1,Q[:,0].max()+.005),max(0,Q[:,1].min()-.005),min(1,Q[:,1].max()+.005)];json.dump({'n':N,'fps':FPS,'caja':CAJA},open('out/fer_h.json','w'));r_=s.render;r_.use_border=True;r_.use_crop_to_border=True;r_.border_min_x,r_.border_max_x=CAJA[0],CAJA[1];r_.border_min_y,r_.border_max_y=1-CAJA[3],1-CAJA[2]
    SAL=os.environ.get('SAL','out/fer');os.makedirs(SAL,exist_ok=True);d0,d1=(int(sys.argv[4]),int(sys.argv[5])) if len(sys.argv)>5 else (0,N);pa=int(sys.argv[6]) if len(sys.argv)>6 else 1
    for f in range(d0,d1,pa):
        p=f'{SAL}/{f:03d}.png'
        if os.path.exists(p) and not os.environ.get('OTRA'):continue
        pon_vivas(f);render(p)
else:pon_vivas(0);render(sys.argv[4] if len(sys.argv)>4 else f'out/s4_{sys.argv[1]}.png')
