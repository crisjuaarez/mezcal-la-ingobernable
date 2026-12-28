from lib import *
import cv2
def fbm(n,oct=7,base=4,rug=.5,sem=0,asp=1):
    r=np.random.default_rng(sem);o=np.zeros((n,n),np.float32);a=1;t=0
    for i in range(oct):
        k=min(base*2**i,n)
        g=r.random((k+3,k+3)).astype(np.float32);G=cv2.resize(g,(int(n*(k+3)/k),)*2,interpolation=cv2.INTER_CUBIC)[:n,:n];o+=a*G;t+=a;a*=rug
        if k>=n:break
    return o/t
def bruma(m,sh,col,d0,d1,mx=1,p=1.):
    """neblina por distancia, sin volumen"""
    v=m.n('ShaderNodeCameraData').outputs['View Distance'];f=m.ma('MULTIPLY',m.ma('POWER',m.rango(v,d0,d1,0,1,'LINEAR'),p),mx);lp=m.n('ShaderNodeLightPath').outputs[0];f=m.ma('MULTIPLY',f,lp)
    return m.mezs(f,sh,m.n('ShaderNodeEmission',{0:col,1:1}).outputs[0])
# ── maguey cupreata
def mat_penca(claro='#93b795',osc='#4c7350',seco=0):
    # verde cenizo con cera, huellas de las hojas vecinas, orilla delgada cobriza, polvo y cicatrices
    m=M('penca');u=m.sep(m.n('ShaderNodeTexCoord').outputs[2]);x,y=u[0],u[1];co=m.co();rz=m.n('ShaderNodeAttribute',attribute_name='az').outputs[2];ax=m.ma('ABSOLUTE',m.ma('SUBTRACT',m.ma('MULTIPLY',x,2),1))
    no=m.ruido(co,5,8,.65);me=m.ruido(co,17,7,.68);fino=m.ruido(co,95,5,.7);largo=m.ruido(m.n('ShaderNodeCombineXYZ',{0:m.ma('MULTIPLY',x,30),1:m.ma('MULTIPLY',y,2.6),2:m.ma('MULTIPLY',rz,40)}).outputs[0],1,6,.7)
    base=m.mix(m.ma('ADD',m.ma('MULTIPLY',m.rango(no,.30,.68),.62),m.ma('MULTIPLY',rz,.38)),osc,claro);base=m.mix(m.ma('MULTIPLY',m.rango(rz,.55,1.),.45),base,'#7f9a56');base=m.mix(m.rango(y,.0,.24,.80,0),base,'#cfd9a2')
    # cera blanquecina, más en el canal; se borra a manchas
    ce=m.ma('MULTIPLY',m.rango(me,.38,.60),m.rango(ax,.95,.15,.15,.55));base=m.mix(ce,base,'#b4cbb6')
    # huella: la orilla dentada de la hoja vecina quedó marcada
    on=m.ma('ADD',.60,m.ma('MULTIPLY',.045,m.ma('SINE',m.ma('MULTIPLY',y,104))));hu=m.ma('MULTIPLY',m.ma('SUBTRACT',1,m.rango(m.ma('ABSOLUTE',m.ma('SUBTRACT',ax,m.ma('SUBTRACT',on,m.ma('MULTIPLY',y,.18)))),.0,.035)),m.ma('MULTIPLY',m.rango(y,.18,.40),m.rango(me,.40,.55)));base=m.mix(m.ma('MULTIPLY',hu,.38),base,'#c4d8b8')
    base=m.mix(m.ma('MULTIPLY',m.rango(largo,.46,.74),.30),base,'#6b8a55');base=m.mix(m.ma('MULTIPLY',m.rango(fino,.50,.72),.22),base,'#d9e2c4')
    ci=m.rango(m.ruido(m.co(esc=(1,1,1.6)),3.4,10,.78,1.4),.585,.66);base=m.mix(m.ma('MULTIPLY',ci,.80),base,'#7a6038');pu=m.ma('MULTIPLY',m.rango(m.voro(co,70),.0,.15,1,0),m.rango(no,.50,.62));base=m.mix(m.ma('MULTIPLY',pu,.70),base,'#4a3822')
    qu=m.rango(m.ma('SUBTRACT',m.ma('ADD',y,m.ma('MULTIPLY',m.ma('SUBTRACT',me,.5),.30)),m.ma('MULTIPLY',m.ma('SUBTRACT',1,rz),.16)),.86,.95);base=m.mix(m.ma('MULTIPLY',qu,.85),base,'#6a4a2c')
    bor=m.rango(m.ma('ADD',ax,m.ma('MULTIPLY',m.ma('SUBTRACT',me,.5),.03)),.965,.992);base=m.mix(bor,base,'#6d3f22');base=m.mix(m.rango(y,.965,.99),base,'#33201a')
    pol=m.rango(m.sep(m.geo('Normal'))[2],.35,.95);base=m.mix(m.ma('MULTIPLY',m.ma('MULTIPLY',pol,m.rango(me,.42,.66)),.34),base,'#b08f6c')
    h=m.ma('ADD',m.ma('ADD',m.ma('MULTIPLY',fino,.35),m.ma('MULTIPLY',hu,.9)),m.ma('ADD',m.ma('MULTIPLY',largo,.8),m.ma('ADD',m.ma('MULTIPLY',ci,-.9),m.ma('MULTIPLY',me,.5))))
    p=m.mat(Base_Color=base,Roughness=m.ma('ADD',m.rango(me,.3,.7,.36,.56),m.ma('MULTIPLY',ci,.3)),Normal=m.bump(h,.40,.0045),Specular_IOR_Level=.42,Coat_Weight=.10,Coat_Roughness=.35,Subsurface_Weight=.16,Subsurface_Radius=(.012,.022,.006),Subsurface_Scale=.6)
    return m.fin(p)
def mat_penca_seca():
    m=M('penca_seca');u=m.sep(m.n('ShaderNodeTexCoord').outputs[2]);co=m.co();n=m.ruido(co,8,8,.7);fi=m.ruido(m.n('ShaderNodeCombineXYZ',{0:m.ma('MULTIPLY',u[0],60),1:m.ma('MULTIPLY',u[1],3),2:0}).outputs[0],1,6,.7);c=m.mix(m.rango(n,.32,.66),'#4d3420','#a58257');c=m.mix(m.ma('MULTIPLY',m.rango(fi,.45,.68),.55),c,'#2c1b10');return m.fin(m.mat(Base_Color=c,Roughness=.85,Normal=m.bump(m.ma('ADD',fi,n),.9,.006),Specular_IOR_Level=.2))
def mat_diente():
    m=M('diente');u=m.sep(m.n('ShaderNodeTexCoord').outputs[2]);return m.fin(m.mat(Base_Color=m.rampa(u[1],(0,'#8f5a36'),(.35,'#7a4022'),(1,'#2c1a14')),Roughness=.38,Specular_IOR_Level=.5))
def penca(L=.62,W=.085,a0=.5,curva=.55,sem=0,nt=90,ns=17,dientes=17,torsion=0,punta=.45,grosor=1.):
    """hoja en el plano xz creciendo hacia +x; W = medio ancho, a0 = ángulo inicial sobre el horizonte, curva = cuánto se arquea, punta = cuánto vuelve a subir"""
    r=np.random.default_rng(sem);t=np.linspace(0,1,nt);s=np.linspace(-1,1,ns)
    # lanza carnosa: cuello un poco angosto, panza a media hoja y punta larga
    w=np.interp(t,np.linspace(0,1,400),cv2.GaussianBlur(np.interp(np.linspace(0,1,400),[0,.07,.20,.46,.64,.79,.90,.965,1],[1.02,.90,.76,1.0,.93,.67,.36,.13,.02]).astype(np.float32).reshape(1,-1),(0,0),9)[0])*W;w=w*np.clip((1-t)/.02,0,1)**.6;w[-1]=0
    fa=r.random()*6.28;td=np.sort(np.clip(.10+.86*(np.arange(dientes)+.5)/dientes*(1+.0*t[0])+r.normal(size=dientes)*.008,.08,.95))
    hump=sum(np.exp(-((t-q)/(.32/dientes))**2) for q in td);w=w+W*.05*hump*np.clip((1-t)*4,0,1)-W*.02
    w=np.maximum(w,0.0006)
    ang=a0-curva*(t**1.25)*1.25+punta*t**3.2+.09*np.sin(t*4.2+fa)*r.random();dx=np.cos(ang)*L/(nt-1);dz=np.sin(ang)*L/(nt-1);cx=np.r_[0,np.cumsum(dx[:-1])];cz=np.r_[0,np.cumsum(dz[:-1])]
    Nx,Nz=-np.sin(ang),np.cos(ang);T,S=np.meshgrid(np.arange(nt),s,indexing='ij');con=(.74-.40*t+.25*t**3)[T];tw=torsion*t[T]
    # canal al centro, orillas que se alzan y ondulan
    cur=con*w[T]*(np.abs(S)**1.75)+.0065*(L/.62)*np.sin(t[T]*17+fa+np.sign(S)*1.1)*np.abs(S)**3*np.sin(np.pi*t[T]);lat=S*w[T]*np.cos(con*np.abs(S)*.62)
    gu=(.040*np.exp(-t*3.4)+.0135*(1-t)**.7+.0014)*grosor*(L/.62);gr=gu[T]*np.clip(1-np.abs(S)**2.4,0,1)**.8+.0016
    def cara(off):
        n=cur+off;return np.stack([cx[T]+Nx[T]*n,lat*np.cos(tw)-n*np.sin(tw)*.5,cz[T]+Nz[T]*n+lat*np.sin(tw)],-1).reshape(-1,3)
    A=cara(gr*.22),cara(-gr*.78);v=np.vstack(A);f=rejilla(nt,ns);F=np.vstack([f,f[:, ::-1]+nt*ns]);uv=np.stack([(S+1)/2,t[T]],-1).reshape(-1,2);uv=np.vstack([uv,uv])
    # costuras laterales y punta
    q=np.arange(nt-1);o=nt*ns
    for c in (0,ns-1):
        a=q*ns+c;b=a+ns;e=np.stack([a,b,b+o,a+o],1);F=np.vstack([F,e if c else e[:, ::-1]])
    # dientes: ganchos cónicos
    dv=[];df=[];du=[];k=0
    def gancho(p,dirx,tang,nor,h,rad):
        nonlocal k
        m=7;n=8;a=np.linspace(0,2*np.pi,m,endpoint=False)
        for j in range(n):
            y=j/(n-1);c=p+dirx*h*y+tang*h*.42*y*y;rr=rad*(1-y)**.85*(1+.5*(1-y)**4)+.0002
            for x in a:dv.append(c+tang*np.cos(x)*rr*1.45+nor*np.sin(x)*rr*.8);du.append((0,y))
        for j in range(n-1):
            for i in range(m):df.append((k+j*m+i,k+j*m+(i+1)%m,k+(j+1)*m+(i+1)%m,k+(j+1)*m+i))
        for z_ in range(1,m-1):df.append((k,k+z_,k+z_+1,k+z_+1))
        k+=m*n
    G=A[0].reshape(nt,ns,3)
    for q_ in td:
        i=min(int(q_*(nt-1)),nt-2)
        for c,sg in ((0,-1),(ns-1,1)):
            p=(G[i,c]+A[1].reshape(nt,ns,3)[i,c])/2;inn=G[i,ns//2];d=p-inn;d/=np.linalg.norm(d)+1e-9;tg=G[i+1,c]-G[i,c];tg/=np.linalg.norm(tg)+1e-9;no=np.cross(d,tg);h=(.0105+.0075*r.random()**1.5)*(L/.62)*(1.15-.5*q_);gancho(p-d*.0035,d,tg*(1 if r.random()>.3 else -.7),no,h,h*.34)
    p=G[-1,ns//2];tg=G[-1,ns//2]-G[-4,ns//2];tg/=np.linalg.norm(tg);gancho(p-tg*.022,tg,np.array([0,1.,0])*.05+tg*0,np.array([0,0,1.]),.034*(L/.62),.0034);
    return v,F,uv,np.array(dv),np.array(df),np.array(du)
def giro(v,g,inc=0):
    c,s=np.cos(g),np.sin(g);R=np.array([[c,-s,0],[s,c,0],[0,0,1]]);return v@R.T
def maguey(esc=1,sem=1,hojas=38,nt=90,ns=17,quita=None,pina=False,junta=True,secas=5):
    """roseta abierta; con junta=False devuelve cada penca por separado, de afuera hacia el cogollo"""
    r=np.random.default_rng(sem);V=[];F=[];U=[];Z=[];DV=[];DF=[];DU=[];o=od=0;suelta=[]
    for i in range(hojas+secas):
        seca=i<secas;k=max(0,i-secas)/(hojas-1) # 0 = afuera, 1 = cogollo
        g=i*2.39996+r.normal()*.13;a0=np.interp(k,[0,.18,.45,.75,1],[.34,.62,.98,1.30,1.54])+r.normal()*.07;L=np.interp(k,[0,.3,.7,1],[.56,.66,.58,.42])*(1+r.normal()*.08);W=np.interp(k,[0,.4,.8,1],[.078,.088,.066,.036])*(1+r.normal()*.07);cu=np.interp(k,[0,.35,.7,1],[.62,.72,.42,.04])+r.normal()*.12;pu=np.interp(k,[0,.5,1],[.60,.50,.05])+r.normal()*.15
        if seca:a0,L,W,cu,pu=.10+.10*r.random(),.44+.12*r.random(),.060,.42+.2*r.random(),.1
        if quita and quita(k,g):continue
        v,f,u,dv,df,du=penca(L,W,a0,cu,sem*100+i,nt,ns,int(np.interp(k,[0,1],[17,11])),r.normal()*.30*(2.2 if seca else 1),pu,.45 if seca else 1.)
        if seca:v=v+np.stack([0*v[:,0],.012*np.sin(v[:,0]*31+i),.010*np.sin(v[:,0]*23+2*i)*np.clip(v[:,0]*4,0,1)],-1)
        q=np.array([np.interp(k,[0,1],[.070,.008]),0,np.interp(k,[0,1],[.03 if not seca else .02,.19])]);v=v+q;dv=dv+q
        az=np.full(len(v),r.random());v=giro(v,g);dv=giro(dv,g)
        if not junta or seca:
            mt=(bpy.data.materials.get('penca_seca') or mat_penca_seca()) if seca else (bpy.data.materials.get('penca') or mat_penca());a=malla('penca_',v*esc,f,mt,uv=u);at=a.data.attributes.new('az','FLOAT','POINT');at.data.foreach_set('value',az.astype(np.float32));b=malla('dientes_',dv*esc,df,bpy.data.materials.get('diente') or mat_diente(),uv=du);e=une([a,b],'penca_%02d'%i);suelta.append((e,g,k,seca));continue
        V.append(v);F.append(f+o);U.append(u);Z.append(az);o+=len(v);DV.append(dv);DF.append(df+od);DU.append(du);od+=len(dv)
    if not junta:return suelta
    a=malla('pencas',np.vstack(V)*esc,np.vstack(F),bpy.data.materials.get('penca') or mat_penca(),uv=np.vstack(U));at=a.data.attributes.new('az','FLOAT','POINT');at.data.foreach_set('value',np.concatenate(Z).astype(np.float32))
    b=malla('dientes',np.vstack(DV)*esc,np.vstack(DF),bpy.data.materials.get('diente') or mat_diente(),uv=np.vstack(DU));return une([a,b]+[c for e,_,_,_ in suelta for c in [e]],'maguey')
# ── piedras, pasto, terreno
def roca_base(sem,sub=3,ang=.5):
    import bmesh;bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1);v=np.array([x.co[:] for x in bm.verts]);f=np.array([[l.vert.index for l in q.loops] for q in bm.faces]);bm.free();r=np.random.default_rng(sem)
    for k in range(9):
        d=r.normal(size=3);d/=np.linalg.norm(d);h=.62+.32*r.random();q=v@d;v=v-np.outer(np.maximum(q-h,0)*(.75+.25*ang),d)
    for e,a in ((2.1,.10),(4.7,.05),(11,.018)):
        p=r.random(3)*9;w=r.normal(size=(3,3))*e;v=v*(1+a*np.sin(v@w[0]+p[0])*np.sin(v@w[1]+p[1])[...]).reshape(-1,1) if False else v*(1+a*(np.sin(v@w[0]+p[0])*np.sin(v@w[1]+p[1])+np.sin(v@w[2]+p[2])*.5))[:,None]
    return v,f
def esparce(bases,P,S,mat,nombre='esp',sem=0,plano=.75,tilt=1.,suave=True,attr=True,yaw=False):
    r=np.random.default_rng(sem);V=[];F=[];A=[];o=0
    for i in range(len(P)):
        v,f=bases[i%len(bases)]
        if yaw:a=r.random()*6.28;c,s=math.cos(a),math.sin(a);R=np.array([[c,-s,0],[s,c,0],[0,0,1]])
        else:
            q=r.normal(size=4)*[1,tilt,tilt,1];q/=np.linalg.norm(q);w,x,y,z=q;R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
        V.append((v@R.T)*(np.array([1,1,plano])*S[i])+P[i]);F.append(f+o);A.append(np.full(len(v),r.random()));o+=len(v)
    m=malla(nombre,np.vstack(V),np.vstack(F),mat,suave)
    if attr:at=m.data.attributes.new('az','FLOAT','POINT');at.data.foreach_set('value',np.concatenate(A).astype(np.float32))
    return m
def mat_roca(a='#6d5a49',b='#a48f78',c='#3b2f27',esc=6,rug=.88,br=None,moj=0):
    m=M('roca');co=m.co();rz=m.n('ShaderNodeAttribute',attribute_name='az').outputs[2];n=m.ruido(co,esc,9,.68);g=m.ruido(co,esc*9,5,.7);v=m.voro(co,esc*3.5)
    col=m.rampa(m.ma('ADD',m.ma('MULTIPLY',n,.72),m.ma('MULTIPLY',rz,.3)),(.28,c),(.5,a),(.78,b));col=m.mix(m.ma('MULTIPLY',m.rango(g,.45,.75),.35),col,'#c8b8a0');h=m.ma('ADD',m.ma('MULTIPLY',n,.6),m.ma('ADD',m.ma('MULTIPLY',g,.25),m.ma('MULTIPLY',v,.15)));k=dict(Base_Color=col,Roughness=rug,Normal=m.bump(h,.7,.06/esc*2))
    if br:k['Emission_Color']=br[0];k['Emission_Strength']=br[1](m,co)
    return m.fin(m.mat(**k))
def mat_tierra(a='#5a3520',b='#9a6a41',c='#33190d',esc=2,haze=None):
    m=M('tierra');co=m.co();n=m.ruido(co,esc,10,.66);g=m.ruido(co,esc*14,6,.7);v=m.voro(co,esc*22);col=m.rampa(n,(.3,c),(.5,a),(.72,b));col=m.mix(m.ma('MULTIPLY',m.rango(g,.4,.75),.45),col,'#b98d62');h=m.ma('ADD',m.ma('MULTIPLY',g,.6),m.ma('MULTIPLY',v,.4));p=m.mat(Base_Color=col,Roughness=.95,Specular_IOR_Level=.2,Normal=m.bump(h,.8,.03/esc*2))
    if haze:p=bruma(m,p,*haze)
    return m.fin(p)
def terreno(f,x0,x1,y0,y1,nx,ny,mat,nombre='terreno',py=1.):
    x=np.linspace(x0,x1,nx);y=y0+(y1-y0)*np.linspace(0,1,ny)**py;X,Y=np.meshgrid(x,y,indexing='ij');return malla(nombre,np.stack([X,Y,f(X,Y)],-1).reshape(-1,3),rejilla(nx,ny),mat)
def suelo(sem=3,amp=.05,ext=6.):
    N=1024;R=fbm(N,8,5,.52,sem)-.5;D=fbm(N,6,40,.6,sem+1)-.5
    def f(X,Y):
        es=lambda a:1-np.abs((np.asarray(a)/ext+.5)%2-1);u=(es(X)*(N-1)).astype(np.float32);v=(es(Y)*(N-1)).astype(np.float32);sh=u.shape;u=u.reshape(-1);v=v.reshape(-1)
        return ((R[v.astype(int),u.astype(int)]*amp*4+D[v.astype(int),u.astype(int)]*amp*.55)).reshape(sh)
    return f
def mata_pasto(sem,k=46,h=.22,ab=.5):
    r=np.random.default_rng(sem);V=[];F=[];o=0;n=7
    for i in range(k):
        g=r.random()*6.28;L=h*(.45+.75*r.random());a=1.5-ab*r.random()**.8;c=.5+.9*r.random();w=.0011+.0012*r.random();t=np.linspace(0,1,n);an=a-c*t**1.6;x=np.r_[0,np.cumsum(np.cos(an[:-1]))]*L/(n-1);z=np.r_[0,np.cumsum(np.sin(an[:-1]))]*L/(n-1);ww=w*(1-t**2*.93);bx,by=r.normal(size=2)*h*.10
        d=np.array([np.cos(g),np.sin(g)]);p=np.array([-d[1],d[0]])
        P=np.stack([bx+d[0]*x,by+d[1]*x,z],-1);q=np.stack([p[0]*ww,p[1]*ww,ww*0],-1);V.append(np.stack([P-q,P+q],1).reshape(-1,3));j=np.arange(n-1)*2;F.append(np.stack([j,j+1,j+3,j+2],1)+o);o+=2*n
    return np.vstack(V),np.vstack(F)
def mat_pasto(a='#c9a357',b='#7d7a38',haze=None):
    m=M('pasto');rz=m.n('ShaderNodeAttribute',attribute_name='az').outputs[2];col=m.mix(m.rango(m.ma('ADD',rz,m.ma('MULTIPLY',m.ruido(m.co(),1.2,3),.4)),.45,1.1),a,b);p=m.mezs(.35,m.mat(Base_Color=col,Roughness=.6),m.n('ShaderNodeBsdfTranslucent',{0:col}).outputs[0])
    if haze:p=bruma(m,p,*haze)
    return m.fin(p)
def mat_pina(coc=0,q=0):
    m=M('pina%d'%coc);u=m.sep(m.n('ShaderNodeTexCoord').outputs[2]);co=m.co();n=m.ruido(co,9,7,.6);g=m.ruido(co,45,5,.7);a=m.n('ShaderNodeAttribute',attribute_name='bor').outputs[2]
    if coc>=3:c1,c2,c3=(('#5a2a10','#a45c26','#1c0b05'),('#74421c','#bd8242','#2a1208'))[coc-3]
    elif coc==2:c1,c2,c3='#a5682f','#e3bd7e','#5e3212'
    elif coc:c1,c2,c3='#7e4018','#c47d38','#3a190a'
    else:c1,c2,c3='#dccb94','#f3ebc8','#8aa05a'
    rz=m.n('ShaderNodeAttribute',attribute_name='az').outputs[2];col=m.mix(m.ma('ADD',m.ma('MULTIPLY',n,.6),m.ma('MULTIPLY',rz,.5)),c1,c2);fi=m.ruido(m.co(esc=(1,1,.12)),70,4,.7);col=m.mix(m.ma('MULTIPLY',m.rango(fi,.45,.7),.5),col,'#5a2408' if coc else '#a88a52');st=m.rango(m.ruido(co,4.5,8,.7,1),.55,.72);col=m.mix(m.ma('MULTIPLY',st,.5),col,'#2a0d05' if coc else '#8a5a30');col=m.mix(m.rango(a,.35,.98,0,.85),col,c3);col=m.mix(m.ma('MULTIPLY',m.rango(g,.5,.75),.4),col,'#3a1a0a' if coc else '#b48a4c');return m.fin(m.mat(Base_Color=col,Roughness=.46 if coc else .55,Normal=m.bump(m.ma('ADD',m.ma('ADD',g,n),fi),.6,.012),Subsurface_Weight=.15,Subsurface_Radius=(.02,.01,.004),Subsurface_Scale=.5,Coat_Weight=.18 if coc else .05,Coat_Roughness=.3))
def pina(R=.17,sem=0,coc=0,mat=None,nu=220,nv=170,cara=False,media=None):
    """corazón jimado: rombos de los cortes de cada penca, en espiral"""
    r=np.random.default_rng(sem);th=np.linspace(0,2*np.pi,nu,endpoint=False);ph=np.linspace(.0,np.pi,nv);T,PH=np.meshgrid(th,ph,indexing='ij')
    n1,n2=8,13;y=1-np.cos(PH);lat=np.log(np.tan(np.clip(PH,.12,np.pi-.12)/2))
    w1=.10*np.sin(3*T+2.1*PH+sem)+.07*np.sin(5*T-3*PH+2*sem)+.05*np.sin(9*T+7*PH);w2=.10*np.sin(4*T-1.7*PH+sem*3)+.06*np.sin(7*T+4*PH+sem);a=(n1*T/(2*np.pi)+lat*1.55+w1)%1;b=(n2*T/(2*np.pi)-lat*1.75+w2)%1;da=np.minimum(a,1-a);db=np.minimum(b,1-b);d=np.minimum(da,db);bor=1-np.clip(d/.16,0,1)
    amp=np.sin(PH)**.5;rr=R*(1+.075*(1-bor**2)*amp+.02*np.sin(3*T+sem)*np.sin(PH)+.012*r.normal(size=(1,1)))
    cel=np.floor(n1*T/(2*np.pi)+lat*1.55+w1)*7+np.floor(n2*T/(2*np.pi)-lat*1.75+w2)*13;caz=np.modf(np.abs(np.sin(cel*12.9898+sem)*43758.5))[0];rr=rr*(1+.10*(caz-.5)*(1-bor)+.05*(a-.5)*(1-bor))
    if cara: # cocida: pencas cortadas encimadas como escamas; el labio de cada una tapa el arranque de la siguiente
        ss=lambda q,u,v_:np.clip((q-u)/(v_-u),0,1)**2*(3-2*np.clip((q-u)/(v_-u),0,1))
        bor=np.maximum(ss(a,.84,.97),ss(1-b,.84,.97));lab=np.minimum(ss(a,.0,.10),1)*ss(1-b,.0,.10);alt=np.clip((b-a+1)/2,0,1);med=np.abs(a+b-1)
        rr=R*(1+amp*(.17*(alt-.5)*(.7+.6*caz)-.06*med**2+.05*(caz-.5)-.035*(1-lab)-.07*bor)+.025*np.sin(3*T+sem)*np.sin(PH)+.02*np.sin(2*T+4*PH+sem*2))
    v=np.stack([rr*np.sin(PH)*np.cos(T),rr*np.sin(PH)*np.sin(T),rr*np.cos(PH)*1.10],-1);cor=np.zeros_like(rr)
    if media is not None: # partida a la mitad con hacha: cara fibrosa casi plana
        tope=R*(media+.035*np.sin(9*v[...,2]/R+sem)+.03*np.sin(7*v[...,1]/R+2*sem)+.02*np.sin(23*v[...,1]/R+5*v[...,2]/R));cor=(v[...,0]>tope).astype(float);v[...,0]=np.minimum(v[...,0],tope)
    o=malla('pina',v.reshape(-1,3),rejilla(nu,nv,cu=True)[:, ::-1],mat or mat_pina(coc),uv=np.stack([T/6.2832,PH/np.pi],-1).reshape(-1,2));ak=o.data.attributes.new('cor','FLOAT','POINT');ak.data.foreach_set('value',cor.ravel().astype(np.float32));ac=o.data.attributes.new('az','FLOAT','POINT');ac.data.foreach_set('value',caz.ravel().astype(np.float32));at=o.data.attributes.new('bor','FLOAT','POINT');at.data.foreach_set('value',bor.ravel().astype(np.float32));return o
def mat_madera(a='#5b3318',b='#9b6a3a',c='#2a140a',esc=1.,eje='Z',rug=.6,var=0,moj=0):
    m=M('madera');e={'X':(.08,1,1),'Y':(1,.08,1),'Z':(1,1,.08)}[eje];rz=m.azar();lo=m.n('ShaderNodeVectorMath',{0:m.co(esc=tuple(q*esc for q in e)),1:m.n('ShaderNodeCombineXYZ',{0:m.ma('MULTIPLY',rz,37),1:m.ma('MULTIPLY',rz,19),2:0}).outputs[0]},operation='ADD').outputs[0]
    n=m.ruido(lo,7,8,.62,1.2);w=m.onda(lo,9,7,4,1.2,'DIAGONAL');f=m.ruido(lo,60,4,.7);t=m.ma('ADD',m.ma('ADD',m.ma('MULTIPLY',n,.55),m.ma('MULTIPLY',w,.28)),m.ma('ADD',m.ma('MULTIPLY',f,.17),m.ma('MULTIPLY',m.ma('SUBTRACT',rz,.5),.3)));col=m.rampa(t,(.25,c),(.5,a),(.78,b));return m.fin(m.mat(Base_Color=col,Roughness=m.rango(n,.3,.7,rug-.12,rug+.12),Normal=m.bump(t,.55,.012/esc)))
def cielo_grad(ab,me,hor,sol=None,f=1,yh=0.):
    """cielo propio: degradado + resplandor del sol; ilumina y se ve"""
    w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;m=M.__new__(M);m.m=w;m.t=w.node_tree;m.t.nodes.clear();m.out=m.n('ShaderNodeOutputWorld');d=m.n('ShaderNodeTexCoord').outputs[0];z=m.sep(d)[2]
    col=m.rampa(m.rango(z,yh-.02,.75,0,1,'LINEAR'),(0,hor),(.16,me),(.8,ab));nu=m.ruido(m.n('ShaderNodeMapping',{0:d,'Scale':(1.6,1.6,7)}).outputs[0],2.2,8,.58,.4);cl=m.ma('MULTIPLY',m.rango(nu,.52,.74),m.rango(z,.02,.22));col=m.mix(m.ma('MULTIPLY',cl,.55),col,hor)
    if sol:
        v=Vector(sol[0]).normalized();dt=m.n('ShaderNodeVectorMath',{0:d,1:tuple(v)},operation='DOT_PRODUCT').outputs[1];g=m.ma('POWER',m.ma('MAXIMUM',dt,0),sol[2]);col=m.mix(m.ma('MINIMUM',m.ma('MULTIPLY',g,sol[3]),1),col,sol[1],'ADD');g2=m.ma('POWER',m.ma('MAXIMUM',dt,0),900);col=m.mix(m.ma('MINIMUM',m.ma('MULTIPLY',g2,1.),1),col,'#fff2c8','ADD')
    m.t.links.new(m.n('ShaderNodeBackground',{0:col,1:f}).outputs[0],m.out.inputs[0]);return w
def sol(dir,e,ang=1.2,col='#ffcf8a',grupo=None):
    d=bpy.data.lights.new('sol','SUN');d.energy=e;d.angle=math.radians(ang);d.color=hexa(col)[:3];o=link(bpy.data.objects.new('sol',d));o.rotation_euler=(-Vector(dir)).to_track_quat('-Z','Y').to_euler();
    if grupo:o.lightgroup=grupo
    return o

# ───────── materiales con fotogrametría (Poly Haven, CC0) ─────────
_IM={}
def _img(n,lin=False):
    if n not in _IM:
        i=bpy.data.images.load(B+'foto/'+n+'_2k.jpg',check_existing=True)
        if lin:i.colorspace_settings.name='Non-Color'
        import cv2 as _cv;f=_cv.resize(_cv.imread(B+'foto/'+n+'_2k.jpg'),(64,64),interpolation=_cv.INTER_AREA)[...,::-1]/255.
        f=np.where(f<=.04045,f/12.92,((f+.055)/1.055)**2.4);_IM[n]=(i.name,f.reshape(-1,3).mean(0))
    i,md=_IM[n]
    if i not in bpy.data.images:_IM.pop(n);return _img(n,lin)
    return bpy.data.images[i],md
def foto(m,n,tam=2.,eje='Z',rz=None,tinte=None,cuanto=.6,cont=1.,d=.02,f=.9,mez=.3,v=None,rot=0):
    """devuelve color, rugosidad, normal y altura de un material escaneado, proyectado en caja; tam = metros por mosaico"""
    v0_=v;v=v or m.co(rot=(0,0,rot));x,y,z=m.sep(v)[:3]
    pro='BOX'
    if eje in 'XY' and v0_ is None:
        # veta a lo largo de X o Y: la coordenada transversal depende de hacia dónde mira la cara
        N=m.sep(m.n('ShaderNodeTexCoord').outputs['Normal']);ab=lambda q:m.ma('ABSOLUTE',q);pro='FLAT'
        if eje=='X':k_=m.ma('GREATER_THAN',ab(N[1]),ab(N[2]));tr=m.ma('ADD',m.ma('MULTIPLY',k_,z),m.ma('MULTIPLY',m.ma('SUBTRACT',1,k_),y));lo_=x
        else:k_=m.ma('GREATER_THAN',ab(N[0]),ab(N[2]));tr=m.ma('ADD',m.ma('MULTIPLY',k_,z),m.ma('MULTIPLY',m.ma('SUBTRACT',1,k_),x));lo_=y
        v=m.n('ShaderNodeCombineXYZ',{0:tr,1:lo_,2:0}).outputs[0]
    v=m.n('ShaderNodeVectorMath',{0:v,1:(1/tam,)*3},operation='MULTIPLY').outputs[0]
    if rz is not None:v=m.n('ShaderNodeVectorMath',{0:v,1:m.n('ShaderNodeCombineXYZ',{0:m.ma('MULTIPLY',rz,17.3),1:m.ma('MULTIPLY',rz,9.7),2:m.ma('MULTIPLY',rz,5.1)}).outputs[0]},operation='ADD').outputs[0]
    def t(k,l):
        i,md=_img(n+'_'+k,l);x=m.n('ShaderNodeTexImage',{0:v},projection=pro,projection_blend=mez);x.image=i;return x.outputs[0],md
    c,md=t('diff',False);r,_=t('rough',True);h,_=t('disp',True)
    if cont!=1:
        ml_=float(md@np.array([.2126,.7152,.0722]));g_=m.ma('POWER',m.ma('DIVIDE',m.n('ShaderNodeRGBToBW',{0:c}).outputs[0],ml_),cont-1);c=m.mix(1,c,m.n('ShaderNodeCombineXYZ',{0:g_,1:g_,2:g_}).outputs[0],'MULTIPLY')
    if tinte:
        T=np.array(hexa(tinte)[:3]);k=T/np.maximum(md,.01);c=m.mix(cuanto,c,m.mix(1,c,(*k,1),'MULTIPLY'))
    lu=m.n('ShaderNodeRGBToBW',{0:c}).outputs[0]
    return c,r,m.bump(m.ma('ADD',h,m.ma('MULTIPLY',lu,.25)),f,d),h
def _med(a,b):x,y=hexa(a),hexa(b);return '#'+''.join('%02x'%int(round(255*(((x[i]+y[i])/2)**(1/2.2)))) for i in range(3))
def mat_madera(a='#5b3318',b='#9b6a3a',c='#2a140a',esc=1.,eje='Z',rug=.6,var=0,moj=0,foto_='rough_wood',tam=1.1,d=.006,cuanto=.8,brillo=0):
    m=M('madera');rz=m.azar();col,r,no,h=foto(m,foto_,tam,eje,rz,_med(a,b),cuanto,d=d)
    col=m.mix(1,col,m.rampa(rz,(0,.72),(.5,1.),(1,1.22)),'MULTIPLY')
    k=dict(Base_Color=col,Roughness=m.ma('ADD',m.ma('MULTIPLY',r,.6),rug*.35),Normal=no)
    if brillo:k.update(Coat_Weight=brillo,Coat_Roughness=.18)
    return m.fin(m.mat(**k))
def mat_roca(a='#6d5a49',b='#a48f78',c='#3b2f27',esc=6,rug=.88,br=None,moj=0,foto_='rock_08',tam=.7,d=.02,cuanto=.55):
    m=M('roca');co=m.co();rz=m.n('ShaderNodeAttribute',attribute_name='az').outputs[2];col,r,no,h=foto(m,foto_,tam,'Z',rz,_med(a,b),cuanto,d=d)
    col=m.mix(1,col,m.rampa(rz,(0,.62),(.5,.95),(1,1.25)),'MULTIPLY');k=dict(Base_Color=col,Roughness=m.ma('ADD',m.ma('MULTIPLY',r,.7),rug*.25),Normal=no)
    if br:k['Emission_Color']=br[0];k['Emission_Strength']=br[1](m,co)
    return m.fin(m.mat(**k))
def mat_tierra(a='#5a3520',b='#9a6a41',c='#33190d',esc=2,haze=None,foto_='embedded_rock_floor',tam=1.6,d=.03,cuanto=.8):
    m=M('tierra');co=m.co();col,r,no,h=foto(m,foto_,tam,'Z',None,_med(a,b),cuanto,d=d);n=m.ruido(co,.55,6,.6);n2=m.ruido(co,2.3,6,.6)
    c2,_,_,_=foto(m,'rock_08',tam*1.7,'Z',None,_med(a,b),cuanto,rot=.7);col=m.mix(m.rango(n2,.42,.6),col,c2);col=m.mix(1,col,m.rampa(n,(.3,.62),(.7,1.25)),'MULTIPLY')
    p=m.mat(Base_Color=col,Roughness=.95,Specular_IOR_Level=.2,Normal=no)
    if haze:p=bruma(m,p,*haze)
    return m.fin(p)
def mat_muro(foto_='rough_plaster_brick_02',tam=2.4,tinte=None,cuanto=.5,d=.05,cont=1.):
    m=M('muro');col,r,no,h=foto(m,foto_,tam,'Z',None,tinte,cuanto,cont,d=d);n=m.ruido(m.co(),.7,5,.6);col=m.mix(1,col,m.rampa(n,(.3,.7),(.7,1.15)),'MULTIPLY');return m.fin(m.mat(Base_Color=col,Roughness=m.ma('ADD',m.ma('MULTIPLY',r,.5),.45),Normal=no,Specular_IOR_Level=.25))
