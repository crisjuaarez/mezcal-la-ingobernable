from lib import *
import cv2
# Botella: 1 unidad = 10 cm. Frente hacia -Y. Perfil medido sobre las fotos de la marca.
MET={'oro':('#ffe08c','#ffca4a'),'plata':('#eef2f5','#c9d1d8'),'rosa':('#f8c8ba','#e8a898')}
def perfil(n=260):
    z=[];a=[]
    for t in np.linspace(0,1,14)[1:]:z.append(.05*(1-math.cos(t*math.pi/2)));a.append(.62+.08*math.sin(t*math.pi/2)-.02*(1-t))
    for t in np.linspace(0,1,120)[1:]:z.append(.05+t*1.11);a.append(.70)
    for t in np.linspace(0,1,90)[1:]:
        f=t*math.pi/2;z.append(1.16+.325*math.sin(f)**(2/2.25));a.append(.215+.485*math.cos(f)**(2/2.25))
    return np.array(z),np.array(a)
def cuello():
    # radio, z: del hombro al labio
    return [(.185,1.497),(.166,1.515),(.157,1.54),(.154,1.57),(.155,1.605),(.160,1.625),(.172,1.636),(.177,1.65),(.177,1.675),(.170,1.69),(.160,1.695),(.158,1.71),(.158,1.735),(.152,1.742)]
def anillos(off=0,zb=0,fondo=0):
    z,a=perfil();b=.155+(.29-.155)*np.clip((a-.215)/.485,0,1)**.55;b=np.where(z<.05,.29-(.70-a)*.9,b);n=2+2.6*ss(-z,-1.45,-1.12)
    c=np.array(cuello());z=np.r_[z,c[:,1]];a2=np.r_[a,c[:,0]];b=np.r_[b,c[:,0]];n=np.r_[n,np.full(len(c),2.)]
    return z,a2-off,b-off,n
_rel=None
def relieve(x,z):
    global _rel
    if _rel is None:_rel=cv2.GaussianBlur(cv2.imread(B+'tex/relieve.png',-1).astype(np.float32)/65535,(0,0),2)
    H,W=_rel.shape;u=(x*100+70)*W/140;v=H-z*100*H/150
    n=x.size;k=1024;m=-(-n//k);p=np.zeros((2,m*k),np.float32);p[0,:n]=u.ravel();p[1,:n]=v.ravel()
    return cv2.remap(_rel,p[0].reshape(m,k),p[1].reshape(m,k),cv2.INTER_LINEAR,borderValue=.222).ravel()[:n].reshape(x.shape)
def puntos(z,a,b,n,nu,rel=0):
    t=np.linspace(0,2*np.pi,nu,endpoint=False)
    # más muestras al frente: reparametriza por longitud de arco aprox.
    T,Z=np.meshgrid(t,np.arange(len(z)),indexing='ij');c,s=np.cos(T),np.sin(T);e=2/n[Z]
    x=np.sign(c)*np.abs(c)**e*a[Z];y=np.sign(s)*np.abs(s)**e*b[Z];zz=z[Z]
    if rel:
        m=(y<0)&(zz<1.47)&(zz>.06);f=ss(np.abs(x),.695,.60);h=np.where(m,relieve(x,zz)-.222,0)*f;y=y-rel*h
    return np.stack([x,y,zz],-1)
def densifica(z,a,b,n,paso=.0065):
    d=np.r_[0,np.cumsum(np.hypot(np.diff(z),np.diff(a)))];k=np.linspace(0,d[-1],int(d[-1]/paso));return [np.interp(k,d,q) for q in (z,a,b,n)]
def param_uniforme(z,a,b,n,nu,rel):
    # ángulos por arco sobre la sección del cuerpo, para que el relieve quede nítido al frente
    t=np.linspace(0,2*np.pi,20000);e=2/4.6;x=np.sign(np.cos(t))*np.abs(np.cos(t))**e*.7;y=np.sign(np.sin(t))*np.abs(np.sin(t))**e*.29
    d=np.r_[0,np.cumsum(np.hypot(np.diff(x),np.diff(y)))];w=np.where(y[1:]<0,2.2,1.);d2=np.r_[0,np.cumsum(np.hypot(np.diff(x),np.diff(y))*w)]
    return np.interp(np.linspace(0,d2[-1],nu,endpoint=False),d2,t)
def botella(ed='oro',nivel=1.33,hojas=900,fino=1,tapa=True,etiqueta=True,semilla=3,vid=None,banda=True):
    r=np.random.default_rng(semilla);objs=[]
    z,a,b,n=densifica(*anillos(),paso=.0075/fino);nu=int(760*fino);t=param_uniforme(z,a,b,n,nu,1)
    def pts(z,a,b,n,rel):
        T,Z=np.meshgrid(t,np.arange(len(z)),indexing='ij');c,s=np.cos(T),np.sin(T);e=2/n[Z];x=np.sign(c)*np.abs(c)**e*a[Z];y=np.sign(s)*np.abs(s)**e*b[Z];zz=z[Z]
        if rel:
            m=(y<0)&(zz<1.48)&(zz>.05);f=1-ss(np.abs(x),.61,.70);y=y-rel*np.where(m,relieve(x,zz)-.222,0)*f
        return np.stack([x,y,zz],-1)
    P=pts(z,a,b,n,.030);zi,ai,bi,ni=z[z>.0],a-.036,b-.036,n
    k=z>.105;zi,ai,bi,ni=z[k],(a-.036)[k],(b-.036)[k],n[k]
    nf=12;q=np.linspace(0,1,nf)[1:];zf=.105-.0+.05*(1-np.sqrt(1-q**2))[::-1]*0
    I=pts(zi,ai,bi,ni,0)
    # redondeo interior del fondo
    fz=np.linspace(0,math.pi/2,10)[:-1];Zf=.105+.05*(1-np.sin(fz))-.05;af=ai[0]-.05*(1-np.cos(0*fz))-.05*(1-np.sin(fz+0))*0
    capas=[pts(np.array([.105-.05*math.sin(f)]),np.array([ai[0]-.05*(1-math.cos(f))]),np.array([bi[0]-.05*(1-math.cos(f))]),np.array([4.6]),0) for f in fz[1:]]
    I=np.concatenate(capas[::-1]+[I],1)
    nv,ni_=P.shape[1],I.shape[1];V=np.concatenate([P,I[:,::-1]],1);N=V.shape[1];F=rejilla(nu,N,cu=True)[:, ::-1]
    v=V.reshape(-1,3);c0=len(v);v=np.vstack([v,[[0,0,.03]],[[0,0,.075]]])
    # base con hundido (punt) y fondo interior
    extra=[]
    i=np.arange(nu);tri=np.vstack([np.stack([np.full(nu,c0),((i+1)%nu)*N,i*N],1),np.stack([np.full(nu,c0+1),i*N+N-1,((i+1)%nu)*N+N-1],1)])
    vg=vid or vidrio_laurel()
    g=malla('vidrio',v,[tuple(x) for x in F.tolist()]+[tuple(x[::-1]) for x in tri.tolist()],vg);objs.append(g)
    import bmesh
    bm=bmesh.new();bm.from_mesh(g.data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(g.data);bm.free()
    # líquido: entra apenas en el vidrio
    if nivel:
        L=I+np.where(True,0,0);o=.004;s=np.stack([1+o/np.maximum(np.abs(L[...,0]).max(0),.1),1+o/np.maximum(np.abs(L[...,1]).max(0),.1),np.ones(L.shape[1])],-1);L=L*s[None];L[...,2]-=.003;zz=L[0,:,2];m=zz<nivel;L=L[:,m]
        men=L[:,-1:].copy();men[...,2]+=.012;L=np.concatenate([L,men],1);L1=L[:,-1:]*np.array([.975,.94,1]);L1[...,2]=nivel;L=np.concatenate([L,L1],1);K=L.shape[1];lv=np.vstack([L.reshape(-1,3),[[0,0,.0715]],[[0,0,nivel]]]);c=nu*K
        lf=[tuple(x) for x in rejilla(nu,K,cu=True)[:, ::-1].tolist()]+[(c,int(((j+1)%nu)*K),int(j*K)) for j in range(nu)]+[(c+1,int(j*K+K-1),int(((j+1)%nu)*K+K-1)) for j in range(nu)]
        lq=malla('liquido',lv,lf,vidrio('liq',{'oro':'#fff4dc','plata':'#fafdff','rosa':'#fff0e8'}[ed],1.36,sombra=.97));bm=bmesh.new();bm.from_mesh(lq.data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(lq.data);bm.free();objs.append(lq)
    if hojas:objs.append(hojuelas(hojas,ed,r,lambda k:dentro(k,r,nivel)))
    if etiqueta:
        nx,nz=330,360;x=np.linspace(-.56,.56,nx);zz=np.linspace(.2,1.42,nz);X,Z=np.meshgrid(x,zz,indexing='ij');A=np.interp(Z,z,a);Bb=np.interp(Z,z,b);E=np.interp(Z,z,n);Y=-Bb*(1-np.clip(np.abs(X)/A,0,.999)**E)**(1/E);Y=Y-.030*(relieve(X,Z)-.222)*(1-ss(np.abs(X),.61,.70))-.0025
        uv=np.stack([(X+.7)/1.4,Z/1.5],-1).reshape(-1,2);objs.append(malla('etiqueta',np.stack([X,Y,Z],-1).reshape(-1,3),rejilla(nx,nz),mat_etiqueta(ed),uv=uv))
    if tapa:
        ma=madera_tapa();objs.append(cilindro(.163,.175,1.742,128,ma,.012,'tapa'));objs.append(cilindro(.128,.16,1.585,64,ma,.01,'corcho'))
        if banda:
            pr=[(.1655,1.700),(.1662,1.712),(.1662,1.858),(.1655,1.862)];pr=[(.1785,1.655),(.1788,1.70),(.1668,1.748),(.1662,1.76),(.1662,1.862)]
            m=M('banda');u=m.n('ShaderNodeTexCoord').outputs[2];c=m.tex('tex/banda.png',m.n('ShaderNodeMapping',{0:u,'Scale':(1,1,1)}).outputs[0],ext='REPEAT').outputs[0];no=m.ruido(m.co(esc=(1,1,1)),60,4)
            c=m.mix(.25,c,m.rampa(no,(.35,'#cdbf9f'),(.65,'#fffaf0')),'MULTIPLY');objs.append(torno(pr,160,m.fin(m.mat(Base_Color=c,Roughness=.62,Normal=m.bump(no,.25,.004))),'banda',uv=True))
    return une(objs,'botella_'+ed)
def dentro(k,r,nivel=1.33):
    z,a,b,n=anillos(.05);o=[]
    while len(o)<k:
        zz=.115+(nivel-.13)*r.random()**1.25;A,Bb,E=np.interp(zz,z,a),np.interp(zz,z,b),np.interp(zz,z,n);x,y=(r.random(2)*2-1)*(A-.02,Bb-.02)
        if abs(x/A)**E+abs(y/Bb)**E<.92:o.append((x,y,zz))
    return np.array(o)
def lamina(r,seg=11):
    # hojuela de metal: lámina de orilla irregular, arrugada
    t=np.linspace(-1,1,seg);X,Y=np.meshgrid(t,t,indexing='ij');R=np.hypot(X,Y);A=np.arctan2(Y,X);k=np.maximum(np.abs(X),np.abs(Y));f=np.where(R>0,k/np.maximum(R,1e-6),1);X,Y=X*f,Y*f
    p=r.random(6)*6.28;q=.62+.20*np.sin(2*A+p[0])+.14*np.sin(3*A+p[1])+.09*np.sin(7*A+p[2])+.06*np.sin(13*A+p[3]);an=.55+.45*r.random();X,Y=X*q,Y*q*an
    d=r.normal(size=(5,2))*2.2;Z=sum(.16*np.abs(np.sin(X*d[i,0]+Y*d[i,1]+p[i]))-.08 for i in range(5))*.6;return np.stack([X,Y,Z],-1).reshape(-1,3),rejilla(seg,seg)
def hojuelas(k,ed,r,donde,tam=(.0055,.045),mat=None,pot=2.7):
    base=[lamina(r) for _ in range(14)];P=donde(k);V=[];F=[];o=0
    q=r.normal(size=(k,4));q/=np.linalg.norm(q,axis=1)[:,None];w,x,y,z=q.T
    R=np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],1).reshape(-1,3,3);s=tam[0]+(tam[1]-tam[0])*r.random(k)**pot
    for i in range(k):v,f=base[i%14];V.append(v@R[i].T*s[i]+P[i]);F.append(f+o);o+=len(v)
    return malla('hojuelas',np.vstack(V),np.vstack(F),mat or mat_hoja(ed))
def vidrio_laurel():
    """vidrio con el laurel realzado pintado en ámbar, como en la botella real: foil translúcido solo en la cara de afuera"""
    m=vidrio('vidrio','#fbfffd',1.5);k=M.__new__(M);k.m=m;k.t=m.node_tree;k.out=[n for n in k.t.nodes if n.type=='OUTPUT_MATERIAL'][0];base=k.out.inputs[0].links[0].from_socket
    p=k.sep(k.co());uv=k.n('ShaderNodeCombineXYZ',{0:k.ma('DIVIDE',k.ma('ADD',p[0],.7),1.4),1:k.ma('DIVIDE',p[2],1.5)}).outputs[0];h,to,ne=k.sep(k.tex('tex/hojas.png',uv,'Non-Color').outputs[0])[:3];N=k.sep(k.geo('Normal'))[1]
    fr=k.ma('MULTIPLY',k.ma('MULTIPLY',k.rango(h,.35,.65),k.ma('LESS_THAN',N,-.05)),k.ma('LESS_THAN',p[1],0));no=k.ruido(k.co(),26,5,.6);t=k.ma('ADD',to,k.ma('MULTIPLY',k.ma('SUBTRACT',no,.5),.35));c=k.rampa(t,(.08,'#5e2009'),(.40,'#b05a16'),(.68,'#e79a22'),(1,'#ffc93c'));c=k.mix(k.ma('MULTIPLY',ne,.45),c,'#4a1a08')
    foil=k.mat(Base_Color=c,Metallic=.88,Roughness=.22,Coat_Weight=.5,Coat_Roughness=.06);tr=k.n('ShaderNodeBsdfTransparent',{0:'#ffb347'}).outputs[0];k.t.links.new(k.mezs(k.ma('MULTIPLY',fr,.94),base,k.mezs(.06,foil,tr)),k.out.inputs[0]);return m
def mat_hoja(ed):
    m=M('hoja_'+ed);no=m.ruido(m.co(),120,3);c=m.mix(m.ruido(m.co(),30,2),MET[ed][0],MET[ed][1]);return m.fin(m.mat(Base_Color=c,Metallic=1,Roughness=.16,Normal=m.bump(no,.35,.003)))
def mat_etiqueta(ed):
    m=M('etiqueta_'+ed);u=m.n('ShaderNodeTexCoord').outputs[2];t=m.tex(f'tex/et_{ed}.png',u,'Non-Color').outputs[0];s=m.n('ShaderNodeSeparateColor',{0:t}).outputs;co=m.co()
    gr=m.ruido(co,220,3);papel=m.mat(Base_Color=m.mix(gr,'#050404','#0b0807'),Roughness=.5,Specular_IOR_Level=.22,Normal=m.bump(gr,.12,.002))
    # el logo de la marca siempre va en degradado de amarillo a cobre; el filo y el nombre llevan el metal de la edición
    uv_=m.sep(u);lo=m.ma('MULTIPLY',m.ma('GREATER_THAN',uv_[1],.600),m.ma('LESS_THAN',m.ma('ABSOLUTE',m.ma('SUBTRACT',uv_[0],.504)),.150));dg=m.rampa(m.rango(uv_[1],.617,.874,0,1,'LINEAR'),(0,'#b23a14'),(.30,'#e0661c'),(.62,'#ffb01e'),(1,'#ffe14a'))
    foil=m.mat(Base_Color=m.mix(lo,m.mix(m.sep(co)[2],MET[ed][1],MET[ed][0]),dg),Metallic=1,Roughness=.2,Normal=m.bump(m.ruido(co,45,2),.10,.004))
    crema=m.mat(Base_Color='#f3ead6',Roughness=.4,Metallic=.15)
    es=m.ma('GREATER_THAN',s[2],.5);fo=m.ma('GREATER_THAN',s[1],.5);sh=m.mezs(m.ma('SUBTRACT',fo,0),m.mezs(es,papel,crema),foil)
    al=m.ma('GREATER_THAN',s[0],.5);return m.fin(m.mezs(al,m.n('ShaderNodeBsdfTransparent').outputs[0],sh))
def madera_tapa():
    m=M('tapa');v=m.co(esc=(1,1,.35));w=m.onda(m.co(esc=(1,1,.25)),14,6,4,1.5,'X');no=m.ruido(v,38,8,.7,1.5);c=m.rampa(m.ma('ADD',m.ma('MULTIPLY',w,.5),m.ma('MULTIPLY',no,.55)),(.25,'#2a0d07'),(.5,'#6b2415'),(.75,'#a34a2c'));return m.fin(m.mat(Base_Color=c,Roughness=.55,Normal=m.bump(no,.5,.01)))
