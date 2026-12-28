from natura import *
import sys
V=sys.argv[1]=='v';q=float(sys.argv[2]);spp=int(sys.argv[3]);W,H=(900,1600) if V else (1728,1080)
s=reset(int(W*q),int(H*q),spp,exp=.35,bou=12);r=np.random.default_rng(8)
# tina de madera en corte: medio cilindro de duelas; al frente un plano deja ver el mosto
R0,R1,HT=.62,.78,1.18;RR=lambda z:np.interp(z,[0,HT],[R0,R1]);ND=26
mats=[mat_madera(*c,5,'Z',.55) for c in (('#5b3318','#9b6a3a','#2a140a'),('#6b3f20','#ac7a48','#34190c'),('#4d2b15','#8a5c32','#23100a'))]
for i in range(ND):
    a0=np.pi*i/ND-.0;a1=np.pi*(i+1)/ND;V_=[];g=.006;zz=np.linspace(-.05,HT+.07+.012*r.normal(),16);n=6;aa=np.linspace(a0+g,a1-g,n)
    for z in zz:
        for rr in (0,.058):
            for a in aa:k=RR(z)+rr+.004*math.sin((a-a0)/(a1-a0)*np.pi)*(1 if rr else 0);V_.append((k*np.cos(a),k*np.sin(a),z))
    F=[];m=2*n
    for j in range(len(zz)-1):
        for k in range(n-1):b=j*m;F.append((b+k,b+k+1,b+m+k+1,b+m+k));b+=n;F.append((b+k+1,b+k,b+m+k,b+m+k+1))
        for k in (0,n-1):b=j*m;f=(b+k,b+n+k,b+m+n+k,b+m+k);F.append(f if k else f[::-1])
    b=(len(zz)-1)*m;F+=[(b+k,b+k+1,b+n+k+1,b+n+k) for k in range(n-1)];F+=[(k+1,k,n+k,n+k+1) for k in range(n-1)];o=malla('duela',V_,F,mats[i%3]);o.data.polygons.foreach_set('use_smooth',np.zeros(len(o.data.polygons),bool))
fo=malla('fondo',[(R0*1.02*np.cos(a),R0*1.02*np.sin(a),z) for z in (.0,.055) for a in np.linspace(0,np.pi,40)],[tuple(range(39,-1,-1)),tuple(range(40,80)),(0,39,79,40)]+[(i,i+1,41+i,40+i) for i in range(39)],mats[0],False)
mh=M('hierro');no=mh.ruido(mh.co(),18,8,.7);mh=mh.fin(mh.mat(Base_Color=mh.rampa(no,(.3,'#1c1613'),(.55,'#4a3a30'),(.75,'#7a4a2c')),Metallic=.75,Roughness=mh.rango(no,.3,.7,.35,.75),Normal=mh.bump(no,.4,.004)))
for z in (.13,.52,.93):
    a=np.linspace(-.02,np.pi+.02,90);V_=[(k*np.cos(t),k*np.sin(t),z+dz) for dz in (0,.055) for k in (RR(z+dz)+.0635,RR(z+dz)+.068) for t in a];n=90;F=[]
    for i in range(n-1):F+=[(n+i,n+i+1,3*n+i+1,3*n+i),(2*n+i,2*n+i+1,3*n+i+1,3*n+i),(i,i+1,n+i+1,n+i)]
    malla('aro',V_,F,mh)
# mosto: volumen ámbar con burbujas
NI=.90
def mosto():
    m=M('mosto');co=m.co();X_,_y,z=m.sep(co)[:3];zz=m.rango(z,.05,NI,0,1,'LINEAR')
    ve=m.ruido(m.co(esc=(1,1,.42)),3.4,9,.66,1.6);nu=m.ruido(m.co(esc=(1,1,.8)),7.5,8,.7,2.2);gr=m.ruido(co,120,3,.7)
    d=m.ma('ADD',m.ma('ADD',m.ma('MULTIPLY',ve,.62),m.ma('MULTIPLY',nu,.34)),m.ma('MULTIPLY',m.ma('SUBTRACT',zz,.5),.62))
    c=m.rampa(d,(.16,'#3a1504'),(.34,'#8a3d0a'),(.52,'#cf7d1c'),(.70,'#f2b448'),(.9,'#ffe19a'));c=m.mix(m.ma('MULTIPLY',m.rango(gr,.58,.72),.35),c,'#5a2408')
    bx=m.rango(m.ma('ABSOLUTE',X_),.10,.74,1,.12);lz=m.ma('MULTIPLY',bx,m.rango(z,.0,NI,.22,1,'LINEAR'))
    em=m.n('ShaderNodeEmission',{0:c,1:m.ma('ADD',.10,m.ma('MULTIPLY',1.25,lz))}).outputs[0];df=m.mat(Base_Color=c,Roughness=.35,Subsurface_Weight=.4,Subsurface_Radius=(.06,.03,.01),Subsurface_Scale=1.)
    return m.fin(m.n('ShaderNodeAddShader',{0:df,1:em}).outputs[0])
x=np.linspace(-1,1,160);z=np.linspace(.056,NI,120);A,Z=np.meshgrid(x,z,indexing='ij');X=A*(RR(Z)-.002);malla('mosto',np.stack([X,0*X+.012+.004*np.sin(X*9+Z*4),Z],-1).reshape(-1,3),rejilla(160,120),mosto())
# vidrio frontal del corte
vg=vidrio('luna','#fffdf8',1.45,0,.97);k=.03;malla('luna',[(-(R0+.0),-k,.0),(R0,-k,.0),(R1,-k,HT-.02),(-R1,-k,HT-.02),(-R0,-k-.014,0),(R0,-k-.014,0),(R1,-k-.014,HT-.02),(-R1,-k-.014,HT-.02)],[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],vg,False)
# burbujas dentro (esferas de aire) y espuma arriba
import bmesh
bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=3,radius=1);sv=np.array([v.co[:] for v in bm.verts]);sf=np.array([[l.vert.index for l in f.loops] for f in bm.faces]);bm.free()
mbu=vidrio('burb','#fff6dc',1.32,0,.97)
n=420;Zb=.08+(NI-.1)*r.random(n)**.8;Xb=(r.random(n)*2-1)*(RR(Zb)-.03);cl=r.random(n)<.5;Xb=np.where(cl,np.sin(np.floor(r.random(n)*9)*2.4)*.55*RR(Zb)+r.normal(size=n)*.022,Xb);S=.0025+.007*r.random(n)**2.6
esparce([(sv,sf)],np.stack([Xb,-.010+.012*r.random(n),Zb],-1),S,mbu,'burbujas',1,1.,attr=False)
mes=M('espuma');co=mes.co();rz_=mes.n('ShaderNodeAttribute',attribute_name='az').outputs[2];n_=mes.ruido(co,14,6);vo=mes.voro(co,95);c_=mes.mix(n_,'#e2bd80','#fff4d8');mes=mes.fin(mes.mezs(.22,mes.mat(Base_Color=c_,Roughness=.28,Subsurface_Weight=.75,Subsurface_Radius=(.03,.022,.012),Subsurface_Scale=1.,Coat_Weight=.5,Coat_Roughness=.05,Normal=mes.bump(vo,.6,.004),Emission_Color='#ffe2ac',Emission_Strength=.16),mes.mat(Base_Color='#fffaf0',Roughness=.05,Transmission_Weight=.8,IOR=1.2)))
im=fbm(512,6,6,.55,5);alt=lambda X,Y:(im[((np.abs(Y)+.2)*400).astype(int)%511,((X+1)*230).astype(int)%511]-.35)*.13
x=np.linspace(-1,1,260);y=np.linspace(-.012,.70,120);A,Y_=np.meshgrid(x,y,indexing='ij');X=A*np.sqrt(np.clip((R1-.045)**2-np.clip(Y_,0,9)**2,1e-4,9));Z=NI-.006+np.clip(alt(X,Y_),0,1)*.75;v=np.stack([X,Y_,Z],-1);v0=v[:,:1].copy();v0[...,2]=NI-.03;v=np.concatenate([v0,v],1);malla('cuerpo',v.reshape(-1,3),rejilla(260,121),mes)
n=26000;a=r.random(n)*np.pi;rr=(R1-.05)*np.sqrt(r.random(n));X=rr*np.cos(a);Y=rr*np.sin(a);fr=r.random(n)<.6;X=np.where(fr,(r.random(n)*2-1)*(RR(NI)-.02),X);Y=np.where(fr,-.014+.05*r.random(n)**2,Y);S=.0014+.0085*r.random(n)**5
Zs=NI-.022+np.where(fr,r.random(n),1)*(.022+np.clip(alt(X,Y),0,1)*.75)
def ico(k):b=bmesh.new();bmesh.ops.create_icosphere(b,subdivisions=k,radius=1);v=np.array([q_.co[:] for q_ in b.verts]);f=np.array([[l.vert.index for l in q_.loops] for q_ in b.faces]);b.free();return v,f
for k,(l0,l1,lv) in enumerate(((0,.0035,1),(.0035,9,2))):i_=(S>=l0)&(S<l1);esparce([ico(lv)],np.stack([X[i_],Y[i_],Zs[i_]],-1),S[i_],mes,'espuma%d'%k,2+k,.9)
# fibra y bagazo flotando
from importlib import util
def fibra(sem,k=16,L=.13):
    q=np.random.default_rng(sem);V=[];F=[];o=0;n=9
    for i in range(k):
        t=np.linspace(0,1,n);l=L*(.5+q.random());a=q.normal()*1.;w=.0014+.0018*q.random();x=(t-.5)*l;y=l*.25*np.sin(t*3+q.random()*6)*q.normal();z=l*.25*np.sin(t*np.pi)*q.normal();c,s_=np.cos(a),np.sin(a);P_=np.stack([x*c-y*s_,x*s_+y*c,z],-1);N=np.array([-s_,c,.4]);V.append(np.stack([P_-N*w,P_+N*w],1).reshape(-1,3));j=np.arange(n-1)*2;F.append(np.stack([j,j+1,j+3,j+2],1)+o);o+=2*n
    return np.vstack(V),np.vstack(F)
mf=M('fibra');rz=mf.n('ShaderNodeAttribute',attribute_name='az').outputs[2];mf=mf.fin(mf.mat(Base_Color=mf.rampa(rz,(0,'#7a3f16'),(.5,'#b9783a'),(1,'#e8c07a')),Roughness=.4))
n=260;X=(r.random(n)*2-1)*.66;Y=r.random(n)**1.5*.5;esparce([fibra(i) for i in range(9)],np.stack([X,Y,NI+.005+.05*r.random(n)],-1),.6+.6*r.random(n),mf,'fibras',3,.5,yaw=True)
n=70;X=(r.random(n)*2-1)*.6;Zf=.10+.78*r.random(n)**.7;esparce([fibra(i+20,3,.10) for i in range(9)],np.stack([X,0*X+.004,Zf],-1),.6+.6*r.random(n),mf,'fibras2',5,1.)
# cuarto: piso, muro, tinas al fondo
mt=mat_tierra('#4a2e1c','#80603f');im2=fbm(512,7,6,.55,9);terreno(lambda X,Y:.03*(im2[(np.abs(Y*40)%511).astype(int),(np.abs(X*40)%511).astype(int)]-.5)-.07,-8,8,-8,7,300,300,mt)
ma=mat_muro('rough_plaster_broken',2.6,'#6d4a30',.6);malla('muro',[(-9,4.2,-.2),(9,4.2,-.2),(9,4.2,12),(-9,4.2,12)],[(0,1,2,3)],ma,False)
for (x,y) in ((-2.0,2.5),(2.1,2.7),(-3.6,2.9),(3.7,2.6)):
    for i in range(30):
        a=2*np.pi*i/30;w=2*np.pi*.76/30*.96;o=caja(w,.05,1.28,(x+.74*np.cos(a),y+.74*np.sin(a),.58),mats[i%3],.008,1,'d2');o.rotation_euler=(0,0,a+np.pi/2)
    for z in (.18,.9):k=torno([(.772,z),(.778,z),(.778,z+.05),(.772,z+.05)],60,mh,'aro2');k.location=(x,y,0)
    k=torno([(0,1.0),(.72,1.0)],40,mes,'esp');k.location=(x,y,0)
vi=mat_madera('#3d2414','#6d4526','#1b0d07',2,'Z',.7)
for x in (-1.25,1.35):o=torno([(0,-.1),(.08,-.1),(.075,11),(0,11)],24,vi,'poste');o.location=(x,3.2,0)
mundo(col='#2a2018',f=.10)
q_=luz('tras',(0,1.7,.55),(0,-1,.45),20,1.0,'#ffb040',tam2=.8);q_.visible_transmission=False;q_.visible_glossy=False
luz('sol',(-3.4,-.8,4.0),(0,.4,.7),420,.9,'#ffdcaa',tam2=1.5);luz('frente',(1.8,-3.8,2.4),(0,0,.6),95,2.4,'#ffe8cf');luz('canto',(2.8,2.6,2.2),(0,0,.8),170,1.0,'#ffb765');luz('pared',(-2.6,1.8,3.6),(-1.8,4.2,1.2),110,1.2,'#ffcf92');luz('espuma',(0,.1,2.3),(0,.1,.9),70,.8,'#fff0d8',tam2=.6)
if V:c=camara((0,-4.6,1.20),(0,0,.70),54,3.2,(0,0,.6));c.data.lens=59;c.data.shift_y=.105
else:c=camara((0,-4.3,1.12),(0,0,.62),52,3.2,(0,0,.6));c.data.shift_y=.085
ET.update(liquido=[(-.60,-.03,.06),(.60,-.03,.06),(.74,-.03,.88),(-.74,-.03,.88)],azucar=(-.30,-.03,.34),alcohol=(.30,-.03,.46),espuma=(.18,-.03,.92),tina=(-.76,.0,1.02))
encuadra([(-.84,0,1.24),(.84,0,1.24),(-.64,0,-.07),(.64,0,-.07)],V,rx=(.12,.88) if V else None)
render(sys.argv[4] if len(sys.argv)>4 else f'out/s4_{sys.argv[1]}.png')
