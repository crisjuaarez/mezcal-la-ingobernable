from natura import *
import sys,os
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
# mosto: líquido de verdad. Un volumen turbio que dispersa la luz: lo que está cerca del vidrio se ve nítido y lo de atrás se pierde
NI=.90;NIVEL=NI-.012;FR=-.0285
def mosto():
    m=M('mosto');co=m.co();x,y,z=m.sep(co)[:3]
    ve=m.ruido(m.co(esc=(1,1,.55)),2.6,5,.6,1.4);zz=m.rango(z,.05,NI,0,1,'LINEAR');x_=m.rango(m.ma('ADD',x,m.ma('MULTIPLY',m.ma('SUBTRACT',ve,.5),1.5)),-.45,.45,0,1,'LINEAR')
    # de un lado miel espesa, del otro ya aclarado; abajo se asienta lo turbio
    den=m.ma('MULTIPLY',m.rampa(ve,(.32,.45),(.68,1.7)),m.rampa(zz,(0,2.1),(.35,1.),(1,.75)))
    c=m.mix(x_,'#f4ad52','#ffd998');ab=m.mix(x_,'#9a4a14','#d08a34')
    v=m.n('ShaderNodeVolumePrincipled',{'Color':c,'Density':m.ma('MULTIPLY',den,float(os.environ.get('DEN','5.5'))),'Absorption Color':ab,'Anisotropy':.55}).outputs[0]
    o=m.n('ShaderNodeBsdfTransparent').outputs[0];m.fin(o);m.t.links.new(v,m.out.inputs[1]);return m.m
na=90;aa=np.linspace(0,np.pi,na);zs=np.linspace(.056,NIVEL,40);V_=[];k_=.004
for z in zs:
    R_=RR(z)-k_;V_+=[(-R_,FR,z)]+[(-R_*np.cos(t),max(R_*np.sin(t),FR+.001),z) for t in aa]+[(R_,FR,z)]
n=na+2;V_=np.array(V_);F_=[tuple(q) for q in rejilla(len(zs),n,cv=True).tolist()]+[tuple(range(n)),tuple(range((len(zs)-1)*n+n-1,(len(zs)-1)*n-1,-1))]
import bmesh
o_=malla('mosto',V_,F_,mosto(),False);bm=bmesh.new();bm.from_mesh(o_.data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o_.data);bm.free()
# vidrio frontal del corte
vg=vidrio('luna','#fffdf8',1.45,0,.97);k=.03;malla('luna',[(-(R0+.0),-k,.0),(R0,-k,.0),(R1,-k,HT-.02),(-R1,-k,HT-.02),(-R0,-k-.014,0),(R0,-k-.014,0),(R1,-k-.014,HT-.02),(-R1,-k-.014,HT-.02)],[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],vg,False)
# burbujas dentro (esferas de aire) y espuma arriba
import bmesh
bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=3,radius=1);sv=np.array([v.co[:] for v in bm.verts]);sf=np.array([[l.vert.index for l in f.loops] for f in bm.faces]);bm.free()
mbu=vidrio('burb','#fff6dc',1.32,0,.97)
n=1500;Zb=.08+(NI-.1)*r.random(n)**.7;Xb=(r.random(n)*2-1)*(RR(Zb)-.03);cl=r.random(n)<.5;Xb=np.where(cl,np.sin(np.floor(r.random(n)*11)*2.4)*.62*RR(Zb)+r.normal(size=n)*.030,Xb);S=.0022+.010*r.random(n)**3.4
esparce([(sv,sf)],np.stack([Xb,FR+.004+S+.16*r.random(n)**3,Zb],-1),S,mbu,'burbujas',1,1.,attr=False)
mes=M('espuma');co=mes.co();rz_=mes.n('ShaderNodeAttribute',attribute_name='az').outputs[2];n_=mes.ruido(co,14,6);vo=mes.voro(co,95);c_=mes.mix(n_,'#e2bd80','#fff4d8');mes=mes.fin(mes.mezs(.22,mes.mat(Base_Color=c_,Roughness=.28,Subsurface_Weight=.75,Subsurface_Radius=(.03,.022,.012),Subsurface_Scale=1.,Coat_Weight=.5,Coat_Roughness=.05,Normal=mes.bump(vo,.6,.004),Emission_Color='#ffe2ac',Emission_Strength=.16),mes.mat(Base_Color='#fffaf0',Roughness=.05,Transmission_Weight=.8,IOR=1.2)))
im=fbm(512,6,6,.55,5);alt=lambda X,Y:(im[((np.abs(Y)+.2)*400).astype(int)%511,((X+1)*230).astype(int)%511]-.35)*.13
BORDE=lambda X:NI-.045-.055*im[170,((X+1)*250).astype(int)%511]-.030*im[300,((X+1)*1300).astype(int)%511]
x=np.linspace(-1,1,520);y=np.linspace(-.012,.70,120);A,Y_=np.meshgrid(x,y,indexing='ij');X=A*np.sqrt(np.clip((R1-.045)**2-np.clip(Y_,0,9)**2,1e-4,9));Z=NI-.006+np.clip(alt(X,Y_),0,1)*1.15;v=np.stack([X,Y_-.012,Z],-1);v0=v[:,:1].copy();v0[...,2]=BORDE(X[:,:1]);v=np.concatenate([v0,v],1);malla('cuerpo',v.reshape(-1,3),rejilla(520,121),mes)
n=34000;a=r.random(n)*np.pi;rr=(R1-.05)*np.sqrt(r.random(n));X=rr*np.cos(a);Y=rr*np.sin(a);fr=r.random(n)<.6;X=np.where(fr,(r.random(n)*2-1)*(RR(NI)-.02),X);Y=np.where(fr,-.024+.03*r.random(n)**2,Y);S=.0013+.0135*r.random(n)**6
Yt=np.clip(alt(X,Y),0,1)*1.15;Zlo=BORDE(X)-.012*r.random(n)**2;Zs=np.where(fr,Zlo+(NI+Yt-Zlo)*r.random(n),NI+Yt)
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
n=230;X=(r.random(n)*2-1)*.62;Zf=.09+.76*r.random(n)**.8;esparce([fibra(i+20,3,.10) for i in range(9)],np.stack([X,FR+.006+.20*r.random(n)**1.6,Zf],-1),.6+.6*r.random(n),mf,'fibras2',5,1.)
# cuarto: piso, muro, tinas al fondo
mt=mat_tierra('#4a2e1c','#80603f');im2=fbm(512,7,6,.55,9);terreno(lambda X,Y:.03*(im2[(np.abs(Y*40)%511).astype(int),(np.abs(X*40)%511).astype(int)]-.5)-.07,-8,8,-8,7,300,300,mt)
def muro_():
    # dos enjarres fotografiados, a distinta escala y giro, repartidos con manchas grandes para que no se note el mosaico
    m=M('muro');c1,r1,_,h1=foto(m,'rough_plaster_broken',4.3,'Z',None,'#64483a',.75,1.,d=.05);c2,r2_,_,h2=foto(m,'clay_plaster',3.1,'Z',None,'#6e4e3c',.85,1.1,d=.03,rot=.0);c3,_,_,h3=foto(m,'rough_plaster_broken',6.7,'Z',None,'#6a4a38',.8,.9,d=.05,v=m.co(rot=(0,.9,0)));co=m.co();k=m.rango(m.ruido(co,.55,6,.6),.47,.55);k2=m.rango(m.ruido(co,.42,5,.6,.4),.50,.60)
    col=m.mix(k2,m.mix(k,c1,c2),c3);h=m.mix(k2,m.mix(k,h1,h2),h3);col=m.mix(1,col,m.rampa(m.ruido(co,.8,7,.65),(.3,.62),(.7,1.18)),'MULTIPLY');z=m.sep(co)[2];col=m.mix(m.rango(m.ma('ADD',z,m.ma('MULTIPLY',m.ruido(co,1.7,6,.6),.7)),.25,.95,.7,0),col,'#2e1c12');return m.fin(m.mat(Base_Color=col,Roughness=.9,Specular_IOR_Level=.2,Normal=m.bump(h,1.,.045)))
malla('muro',[(-9,4.2,-.2),(9,4.2,-.2),(9,4.2,12),(-9,4.2,12)],[(0,1,2,3)],muro_(),False)
for (x,y) in ((-2.0,2.5),(2.1,2.7),(-3.6,2.9),(3.7,2.6)):
    for i in range(30):
        a=2*np.pi*i/30;w=2*np.pi*.76/30*.96;o=caja(w,.05,1.28,(x+.74*np.cos(a),y+.74*np.sin(a),.58),mats[i%3],.008,1,'d2');o.rotation_euler=(0,0,a+np.pi/2)
    for z in (.18,.9):k=torno([(.772,z),(.778,z),(.778,z+.05),(.772,z+.05)],60,mh,'aro2');k.location=(x,y,0)
    k=torno([(0,1.0),(.72,1.0)],40,mes,'esp');k.location=(x,y,0)
vi=mat_madera('#3d2414','#6d4526','#1b0d07',2,'Z',.7)
for x in (-1.25,1.35):o=torno([(0,-.1),(.08,-.1),(.075,11),(0,11)],24,vi,'poste');o.location=(x,3.2,0)
mundo(col='#2a2018',f=.10)
s.cycles.volume_step_rate=2.;s.cycles.volume_max_steps=64;s.cycles.volume_bounces=3
LV=float(os.environ.get('LV','1.25'))
# reflejo de una puerta abierta en el vidrio: es lo que dice que ahí hay un cristal
solo=bpy.data.collections.new('solo_luna');solo.objects.link(bpy.data.objects['luna'])
for x_,an_,e_ in ((-.98,.20,1.5),(-.66,.07,.45)):q_=luz('reflejo',(x_,-4.7,.15),(x_*.48,0,.6),e_,an_,'#fff1dc',tam2=1.5);q_.light_linking.receiver_collection=solo
for q_ in (luz('dentro',(.05,.20,NI-.02),(.0,.12,0),5.5*LV,1.15,'#ffd08a',tam2=.42),luz('tras',(0,.60,.45),(0,-1,.42),4.*LV,.9,'#ffb458',tam2=.7)):q_.visible_transmission=q_.visible_glossy=q_.visible_camera=False
luz('sol',(-3.4,-.8,4.0),(0,.4,.7),420,.9,'#ffdcaa',tam2=1.5);luz('frente',(1.8,-3.8,2.4),(0,0,.6),95,2.4,'#ffe8cf');luz('canto',(2.8,2.6,2.2),(0,0,.8),170,1.0,'#ffb765');luz('pared',(-2.6,1.8,3.6),(-1.8,4.2,1.2),110,1.2,'#ffcf92');luz('espuma',(0,.1,2.3),(0,.1,.9),70,.8,'#fff0d8',tam2=.6)
if V:c=camara((0,-4.6,1.20),(0,0,.70),54,3.2,(0,0,.6));c.data.lens=59;c.data.shift_y=.105
else:c=camara((0,-4.3,1.12),(0,0,.62),52,3.2,(0,0,.6));c.data.shift_y=.085
ET.update(liquido=[(-.60,-.03,.06),(.60,-.03,.06),(.74,-.03,.88),(-.74,-.03,.88)],azucar=(-.30,-.03,.34),alcohol=(.30,-.03,.46),espuma=(.18,-.03,.92),tina=(-.76,.0,1.02))
encuadra([(-.84,0,1.24),(.84,0,1.24),(-.64,0,-.07),(.64,0,-.07)],V,rx=(.12,.88) if V else None)
render(sys.argv[4] if len(sys.argv)>4 else f'out/s4_{sys.argv[1]}.png')
