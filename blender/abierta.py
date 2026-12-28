from cajas import *
from s6fn import caballito
from natura import mata_pasto,mat_pasto,esparce
from bpy_extras.object_utils import world_to_camera_view
import json,sys
CX=3.10 # más ancha que la cerrada de lejos: cada pieza cabe en su hueco sin tocar la pared
r=np.random.default_rng(3)
def llavero(mat,loc=(0,0,0),rot=(0,0,0),esc=1.):
    L=[];l=logo3d(.52,.045,mat);l.location=(0,0,.03);L.append(l);pr=torno([(.40-.018,0),(.40,-.018),(.418,0),(.40,.018)],90,mat,'marco');
    a=np.linspace(0,2*np.pi,90)
    fo=M('esm');fo=fo.fin(fo.mat(Base_Color='#070505',Roughness=.5,Specular_IOR_Level=.12));d=cilindro(.395,.022,0,90,fo,.006,'disco');L.append(d);pr.location=(0,0,.012);L.append(pr)
    # argolla y eslabones
    def aro(R,ro,c,e):
        t=np.linspace(0,2*np.pi,60,endpoint=False);p=np.linspace(0,2*np.pi,14,endpoint=False);T,P=np.meshgrid(t,p,indexing='ij');o=malla('aro',np.stack([(R+ro*np.cos(P))*np.cos(T),(R+ro*np.cos(P))*np.sin(T),ro*np.sin(P)],-1).reshape(-1,3),rejilla(60,14,cu=True,cv=True),mat);o.location=c;o.rotation_euler=e;return o
    for i in range(5):L.append(aro(.058,.014,(0,.455+i*.082,.016+.004*(i%2)),(0,(math.pi/2 if i%2 else .25),0)))
    L.append(aro(.27,.017,(.02,1.10,.016),(.04,0,0)));L.append(aro(.27,.017,(.025,1.105,.046),(.05,.02,0)));e=une(L,'llavero');e.location=loc;e.rotation_euler=rot;e.scale=(esc,)*3;return e
def frasco(x,y,z,rot):
    vg=vidrio('fr','#fbfffd',1.5);L=[torno([(0,0),(.40,0),(.44,.04),(.45,.10),(.45,.60),(.42,.68),(.38,.70),(.38,.80),(.355,.80),(.355,.70),(.40,.66),(.42,.60),(.42,.10),(.40,.05),(0,.045)],100,vg,'frasco')]
    # tapa dorada con sello de la marca (visible en la foto real)
    me=metal('tapaoro','#e8b43c',.2);L.append(torno([(0,.838),(.20,.838),(.22,.832),(.30,.832),(.32,.842),(.405,.842),(.43,.835),(.44,.81),(.44,.72),(.432,.71),(.425,.715),(.425,.80)],140,me,'tapaf'))
    m=M('sello');u=m.n('ShaderNodeTexCoord').outputs[2];t=m.tex('tex/sello.png',u);c=t.outputs[0];s_=m.n('ShaderNodeSeparateColor',{0:c}).outputs;lum=m.ma('MAXIMUM',s_[0],m.ma('MAXIMUM',s_[1],s_[2]));p=m.mat(Base_Color=c,Roughness=.5);sm=m.fin(m.mezs(m.ma('GREATER_THAN',lum,.05),m.n('ShaderNodeBsdfTransparent').outputs[0],p));k=.43;n=40;g=np.linspace(-1,1,n);X,Y=np.meshgrid(g,g,indexing='ij');R=np.hypot(X,Y)*k;ok=1;Z=np.where(R<.405,.8445,.8445-.6*np.clip(R-.405,0,1));o=malla('sello',np.stack([X*k,Y*k,Z],-1).reshape(-1,3),rejilla(n,n),sm,uv=np.stack([(X+1)/2,(Y+1)/2],-1).reshape(-1,2));L.append(o)
    # contenido oculto tras papel de china arrugado: es sorpresa
    pa=M('papelk');co=pa.co();v1=pa.voro(co,6.5,'DISTANCE_TO_EDGE');v2=pa.voro(pa.co(rot=(.6,.3,1.1)),13,'DISTANCE_TO_EDGE');n_=pa.ruido(co,3.2,5,.6);ar=pa.ma('ADD',pa.ma('MULTIPLY',pa.rango(v1,0,.5),1.),pa.ma('MULTIPLY',pa.rango(v2,0,.4),.45));cr=pa.rango(v1,.0,.03,1,0)
    pa=pa.fin(pa.mat(Base_Color=pa.mix(pa.ma('MULTIPLY',cr,.5),pa.mix(n_,'#4c0a0d','#7d1416'),'#b8484a'),Roughness=.7,Specular_IOR_Level=.3,Normal=pa.bump(ar,.9,.05)))
    # bola de papel arrugada: planos quebrados, no pliegues parejos
    from natura import fbm;I_=fbm(512,6,6,.6,int(abs(x)*90)+5);t=np.linspace(0,2*np.pi,300,endpoint=False);zz=np.linspace(.055,.70,70);T,Zz=np.meshgrid(t,zz,indexing='ij');no_=lambda k,o:I_[(np.abs(Zz*k*90+o)%511).astype(int),(np.abs((np.cos(T)*1.3+np.sin(2*T)*.4+2.2)*k*46+o)%511).astype(int)]-.5
    Rp=.402-.10*np.abs(no_(1.,7))-.05*np.abs(no_(2.3,90))-.07*np.clip((Zz-.56)/.14,0,1)**1.5;L.append(malla('papel',np.stack([Rp*np.cos(T),Rp*np.sin(T),Zz],-1).reshape(-1,3),rejilla(300,70,cu=True),pa,False))
    e=une(L,'frasco');e.location=(x,y,z);e.rotation_euler=(0,0,rot);return e
def viruta(sem):
    q=np.random.default_rng(sem);V=[];F=[];o=0;n=26
    for i in range(7):
        t=np.linspace(0,1,n);R=.05+.05*q.random();vu=1.2+1.6*q.random();a=t*vu*6.28+q.random()*6;x=R*np.cos(a)+t*.18*q.normal();y=R*np.sin(a)+t*.18*q.normal();z=.10*t*q.random()+.03*np.sin(a*1.3);w=.011+.006*q.random();P=np.stack([x,y,z],-1);V.append(np.stack([P-[0,0,w],P+[w*.4,0,w]],1).reshape(-1,3));j=np.arange(n-1)*2;F.append(np.stack([j,j+1,j+3,j+2],1)+o);o+=2*n
    return np.vstack(V),np.vstack(F)
def caja_abierta(ed='oro',tapa=True):
    g=mat_oro_pintado();mi=mat_madera('#c99a62','#e8c896',eje='X',rug=.6,foto_='oak_veneer_01',tam=6,d=.004,cuanto=.7);mi2=mat_madera('#c99a62','#e8c896',eje='Y',rug=.6,foto_='oak_veneer_01',tam=6,d=.004,cuanto=.7);h=.80;e=.07;L=[]
    L+=[caja(CX,CY,.06,(0,0,.03),g,.015,3,'fondo')]
    for sg in (-1,1):L+=[caja(CX,e,h,(0,sg*(CY-e)/2,h/2),g,.018,3,'pared'),caja(e,CY-2*e,h,(sg*(CX-e)/2,0,h/2),g,.018,3,'pared'),caja(CX-2*e,.03,h-.05,(0,sg*(CY/2-e-.016),h/2),mi,.006,2,'forro'),caja(.03,CY-2*e,h-.05,(sg*(CX/2-e-.016),0,h/2),mi2,.006,2,'forro')]
    L.append(caja(CX-2*e,CY-2*e,.03,(0,0,.075),mi2,.004,1,'piso'))
    x1=.47
    for sg in (-1,1):L.append(caja(.045,CY-2*e-.03,.62,(sg*(x1+.29),0,.39),mi2,.008,2,'div'))
    L.append(caja(CX/2-e-x1-.35,.045,.62,(-(CX/2-e+x1+.31)/2,.08,.39),mi,.008,2,'div'));L.append(caja(CX/2-e-x1-.35,.045,.62,((CX/2-e+x1+.31)/2,.12,.39),mi,.008,2,'div'))
    return une(L,'abierta')
def escena(ed='oro'):
    caja_abierta();b=botella(ed,fino=FI,hojas=3600,nivel=1.30);b.rotation_euler=(-math.pi/2,0,0);b.scale=(1.0,)*3;b.location=(0,-1.02,.44)
    # acostada: el frente mira hacia arriba
    b.rotation_euler=(math.radians(-90),0,0);b.location=(0,-.98,.42)
    vm=mat_pasto('#d9b98a','#b58a55')
    def cama(n,x0,x1,y0,y1,alto,sem,tam): # viruta dentro de su hueco: lo que toca la pared se dobla contra ella
        P=np.stack([x0+(x1-x0)*r.random(n),y0+(y1-y0)*r.random(n),.10+alto*r.random(n)],-1);o=esparce([viruta(sem*10+i) for i in range(8)],P,tam*(.75+.5*r.random(n)),vm,'viruta',sem,1.);v=o.data.vertices;c=np.empty(len(v)*3,np.float32);v.foreach_get('co',c);c=c.reshape(-1,3)
        for k,(a,b) in enumerate(((x0,x1),(y0,y1),(.094,.12+alto+.12))):
            m=.03 if k<2 else .02;c[:,k]=np.where(c[:,k]<a+m,a+m*np.exp((c[:,k]-a-m)/m*.7),np.where(c[:,k]>b-m,b-m*np.exp((b-m-c[:,k])/m*.7),c[:,k]))
        v.foreach_set('co',c.ravel());o.data.update()
    yi=CY/2-.105;xi=CX/2-.105;xd=.79
    cama(170,-.73,.73,-yi,yi,.15,1,1.);cama(80,-xi,-xd,.11,yi,.13,2,.75);cama(90,-xi,-xd,-yi,.05,.13,3,.75);cama(46,xd,xi,.15,yi,.05,4,.7);cama(95,xd,xi,-yi,.09,.15,5,.8)
    xl=-(xi+xd)/2;xr=-xl
    # caballitos acostados sobre la viruta, con el sello hacia arriba
    for (x,y,a) in ((xl+.01,.27,-.07),(xl-.005,-.86,.09)):
        c=une(caballito(0,0,ed,False),'cab');c.rotation_euler=(-math.pi/2+.05,0,a);c.location=(x,y,.43);c.scale=(1.08,)*3
    f=frasco(xr,.64,.12,.4);f.scale=(.62,.62,.72)
    llavero(metal('llav',MET[ed][0],.18),(xr,-.765,.41),(.05,.0,.05),.585)
if __name__=='__main__':
    ed=sys.argv[1] if len(sys.argv)>1 else 'oro';q=float(sys.argv[2]);spp=int(sys.argv[3]);FI=.7 if q<.7 else 1.
    s=reset(int(1200*q),int(900*q),spp,exp=.45,bou=14);mundo('interior',.55,.8);mesa(('#0c0706','#2a160d'),(.16,.34));fondo(ed,y=14,cz=3,k=.8);escena(ed)
    luz('a',(-3.4,-2.2,5.8),(0,0,.4),470,2.0,'#fff6ea');luz('b',(4.0,2.6,4.2),(0,0,.4),330,1.6,'#ffe0b0',tam2=3);luz('c',(0,-5.5,3.2),(0,0,.5),120,3,'#fff0dc');luz('d',(-1.0,3.6,5.2),(0,0,.4),220,1.8,'#fff1dc')
    c=camara((.45,-3.1,7.0),(0.0,-.08,.35),63,.8,(0,-.2,.6));render(sys.argv[4] if len(sys.argv)>4 else f'out/abierta_{ed}.png')
    json.dump({k:[round(a,4) for a in world_to_camera_view(s,c,Vector(p))[:2]] for k,p in {'botella':(0,0,.7),'caballitos':(-1.12,.62,.70),'llavero':(1.12,-.76,.44),'botana':(1.12,.64,.7)}.items()},open(BASE+f'out/abierta_{ed}.json','w'))
