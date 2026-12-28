from cajas import *
from natura import penca as hoja_ag,mat_penca,mat_diente,pina,esparce,roca_base,mat_roca,mat_tierra,mata_pasto,mat_pasto,fbm
import sys
cual,sal,N,px,spp=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]);r=np.random.default_rng(5)
def base(w,h,esc,alfa=True):
    s=reset(w,h,spp,exp=-.55,alfa=alfa,bou=12);d=bpy.data.cameras.new('c');d.type='ORTHO';d.ortho_scale=esc;c=link(bpy.data.objects.new('c',d));c.location=(0,-20,0);c.rotation_euler=(math.pi/2,0,0);s.camera=c
    mundo('interior',.9,1.4,sat=.6);luz('k',(-4,-7,6),(0,0,0),900,2.2,'#fff0d8');luz('r',(5,3,5),(0,0,0),1100,2,'#ffc27a');luz('l',(-5,3,-2),(0,0,0),420,2,'#ffb070');luz('f',(3,-8,-2),(0,0,0),220,3,'#ffe2c4');return s
def rotY(v,a):c,s=np.cos(a),np.sin(a);return v@np.array([[c,0,-s],[0,1,0],[s,0,c]])
def pelo(c,rad,n,L,mat,sem=0,dirz=-.55,w=.006):
    q=np.random.default_rng(sem);d=q.normal(size=(n,3));d/=np.linalg.norm(d,axis=1)[:,None];p=c+d*rad;g=d+np.array([0,0,dirz]);g/=np.linalg.norm(g,axis=1)[:,None];t=np.cross(g,q.normal(size=(n,3)));t/=np.linalg.norm(t,axis=1)[:,None];l=L*(.6+.7*q.random(n))[:,None];a=p+t*w;b=p-t*w;m1=p+d*l*.45+g*l*.25;a1=m1+t*w*.8;b1=m1-t*w*.8;e=p+d*l*.62+g*l*.75;V=np.stack([a,b,b1,a1,e],1).reshape(-1,3);k=np.arange(n)*5;F=[(i,i+1,i+2,i+3) for i in k]+[(i+3,i+2,i+4) for i in k];o=malla('pelo',V,F,mat);at=o.data.attributes.new('az','FLOAT','POINT');at.data.foreach_set('value',np.repeat(q.random(n),5).astype(np.float32));return o
def esf(c,rad,mat,seg=48,nombre='esf'):bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,radius=1,location=c);o=bpy.context.object;o.scale=rad if hasattr(rad,'__len__') else (rad,)*3;o.data.materials.append(mat);o.data.polygons.foreach_set('use_smooth',np.ones(len(o.data.polygons),bool));return o
def tubo(P,ro,mat,rad=None):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=ro;c.bevel_resolution=5;s=c.splines.new('BEZIER');s.bezier_points.add(len(P)-1)
    for i,(b,p) in enumerate(zip(s.bezier_points,P)):b.co=p;b.handle_left_type=b.handle_right_type='AUTO';b.radius=rad[i] if rad else 1
    o=link(bpy.data.objects.new('t',c));c.materials.append(mat);return o
def murcielago(f):
    ph=2*math.pi*f/N;di=.52*math.cos(ph)+.12;pl=.30*math.sin(ph)
    mp=M('pelaje');rz=mp.n('ShaderNodeAttribute',attribute_name='az').outputs[2];mp=mp.fin(mp.mat(Base_Color=mp.rampa(rz,(0,'#3a1d10'),(.6,'#7a4526'),(1,'#b5794a')),Roughness=.6,Sheen_Weight=.4));mb=M('piel');co=mb.co();n=mb.ruido(co,14,6);mb=mb.fin(mb.mezs(.38,mb.mat(Base_Color=mb.mix(n,'#2a1512','#4d251c'),Roughness=.45,Normal=mb.bump(n,.3,.02)),mb.n('ShaderNodeBsdfTranslucent',{0:'#8a3418'}).outputs[0]));mo=M('ojo');mo=mo.fin(mo.mat(Base_Color='#050303',Roughness=.03,Coat_Weight=1));mh=M('oreja');mh=mh.fin(mh.mezs(.35,mh.mat(Base_Color='#8a4a34',Roughness=.5),mh.n('ShaderNodeBsdfTranslucent',{0:'#e8805a'}).outputs[0]));mk=M('dedo');mk=mk.fin(mk.mat(Base_Color='#5a2c20',Roughness=.45))
    L=[esf((0,0,-.06),(.155,.15,.25),mp),pelo(np.array([0,0,-.06]),np.array([.155,.15,.25]),9000,.075,mp,1,-.8,.005),esf((.0,-.06,.25),(.135,.14,.135),mp),pelo(np.array([0,-.06,.25]),np.array([.135,.14,.135]),5200,.030,mp,2,-.35,.004),esf((0,-.20,.215),(.062,.12,.055),mh),esf((0,-.31,.222),(.030,.02,.022),mk),tubo([(-.045,-.275,.196),(0,-.318,.186),(.045,-.275,.196)],.004,mk)]
    # hoja nasal
    L.append(malla('nasal',[(-.028,-.29,.222),(.028,-.29,.222),(.018,-.285,.262),(0,-.28,.30),(-.018,-.285,.262),(0,-.305,.245)],[(0,1,5),(1,2,5),(2,3,5),(3,4,5),(4,0,5)],mh))
    for sg in (-1,1):
        L.append(esf((sg*.078,-.165,.288),.030,mo,24));t=np.linspace(0,1,14);s_=np.linspace(-1,1,9);T,S=np.meshgrid(t,s_,indexing='ij');w=.098*np.sin(np.pi*np.clip(T*.86+.12,0,1))**.7;X=S*w;Y=-.05*(1-S**2)*(1-T)+.0;Z=T*.31;v=np.stack([X,-Y*.8,Z],-1).reshape(-1,3);v=rotY(v,sg*.45)+[sg*.088,-.05,.335];L.append(malla('oreja',v,rejilla(14,9),mh))
        for k in range(2):L.append(tubo([(sg*.05,-.02,-.29),(sg*.065,-.05,-.36),(sg*.06,-.09,-.385+.01*k)],.012,mk))
        # ala: hombro, codo, muñeca y dedos
        def W(x,z,y=0):
            a=di*(1 if x<.5 else 1)+pl*max(0,x-.35);c,s__=math.cos(a),math.sin(a);xx=x;zz=z+.10*0;return np.array([sg*(.11+xx*c-zz*s__*.55),y+.10*x*math.sin(ph),.12+xx*s__+zz*c])
        sh=W(0,.02);el=W(.30,-.06);mu=W(.52,.16);p1=W(.60,.24);tips=[W(1.18,.22),W(1.10,-.12),W(.84,-.36),W(.50,-.42)];pie=np.array([sg*.07,.02,-.30])
        nod=[W(.86,.27),W(.84,.06),W(.70,-.12),W(.52,-.16)]
        L.append(tubo([sh,el,mu],.022,mk,[1.2,1,.8]));L.append(tubo([mu,(mu+p1)/2+[0,-.02,.02],p1],.010,mk,[1,1,.4]))
        dd=[]
        for a,b in zip(nod,tips):L.append(tubo([mu,a,b],.0095,mk,[1,.8,.35]));dd.append((a,b))
        # membrana por abanicos entre líneas
        def lin(P,n=14):
            P=np.array(P);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];u=np.linspace(0,d[-1],n);q=np.stack([np.interp(u,d,P[:,i]) for i in range(3)],-1)
            for _ in range(3):q[1:-1]=(q[:-2]+2*q[1:-1]+q[2:])/4
            return q
        R_=[lin([mu,a,b]) for a,b in dd]+[lin([el*.35+mu*.65,(el+pie)/2+W(.12,-.18)*0,pie])]
        for A,Bq in zip(R_,R_[1:]):
            m=12;t=np.linspace(0,1,m)[:,None,None];G=A[None]*(1-t)+Bq[None]*t;u=np.linspace(0,1,14)[None,:,None];co_=(np.sin(np.pi*t)*(u**2.2))*.20;cen=mu[None,None];G=G+(cen-G)*co_;G[...,1:2]+=(np.sin(np.pi*t)*np.sin(np.pi*u)*.05);L.append(malla('memb',G.reshape(-1,3),rejilla(m,14),mb))
        hb=lin([sh,el,mu],14);cu=lin([np.array([sg*.12,.02,.05]),np.array([sg*.12,.02,-.12]),pie],14);z_=lin([el*.35+mu*.65,(el+pie)/2,pie],14);m=12;t=np.linspace(0,1,m)[:,None,None];G=cu[None]*(1-t)+z_[None]*t;G[...,1:2]+=np.sin(np.pi*t)*.04;L.append(malla('memb',G.reshape(-1,3),rejilla(m,14),mb))
        G=np.stack([hb*(1-q)+np.vstack([lin([sh,(sh+mu)/2*.6+el*.4,mu],14)])*q for q in np.linspace(0,1,4)]);L.append(malla('memb',G.reshape(-1,3),rejilla(4,14),mb))
    q=np.random.default_rng(3);n=46;d=q.normal(size=(n,3));d[:,1]=-np.abs(d[:,1]);d/=np.linalg.norm(d,axis=1)[:,None];P=np.where((q.random(n)<.5)[:,None],np.array([0,-.06,.25])+d*[.17,.19,.17],np.array([0,0,-.02])+d*[.20,.21,.26]);L.append(hojuelas(n,'oro',q,lambda k:P,tam=(.012,.034),pot=1.2))
    e=une(L,'mur');e.rotation_euler=(-.06,.0,.34);e.scale=(1.06,)*3;e.location=(0,0,.02+.05*math.sin(ph))
def mariposa(f):
    ph=2*math.pi*f/N;a=.62+.62*math.cos(ph);m=M('ala');u=m.n('ShaderNodeTexCoord').outputs[2];t=m.tex('tex/ala.png',u);c=t.outputs[0];sh=m.mezs(.38,m.mat(Base_Color=c,Roughness=.42,Sheen_Weight=.5),m.n('ShaderNodeBsdfTranslucent',{0:c}).outputs[0]);m=m.fin(m.mezs(m.ma('GREATER_THAN',t.outputs[1],.5),m.n('ShaderNodeBsdfTransparent').outputs[0],sh));mk=M('cu');rz=mk.ruido(mk.co(),30,4);mk=mk.fin(mk.mat(Base_Color=mk.mix(rz,'#140907','#3a1a12'),Roughness=.5,Sheen_Weight=.8));L=[esf((0,0,.02),(.045,.045,.15),mk),esf((0,0,-.20),(.032,.032,.17),mk),esf((0,-.01,.19),(.045,.045,.045),mk),pelo(np.array([0,0,.03]),np.array([.045,.045,.13]),1500,.035,mk,4,-.3,.004)]
    for sg in (-1,1):
        L.append(tubo([(sg*.012,-.01,.22),(sg*.09,-.03,.36),(sg*.17,-.02,.47)],.005,mk));L.append(esf((sg*.17,-.02,.475),.013,mk,16));n=46;g=np.linspace(0,1,n);U,V=np.meshgrid(g,g,indexing='ij');X=(U-.02)*1.0;Z=(V-.47)*.86;Y=.05*np.sin(U*3)*(1-V)+.02*np.sin(V*9+U*4)*U;c_,s_=math.cos(a),math.sin(a);v=np.stack([sg*(.02+X*c_),-(X*s_)+Y,Z+.02],-1).reshape(-1,3);L.append(malla('ala',v,rejilla(n,n),m,uv=np.stack([U,V],-1).reshape(-1,2)))
    e=une(L,'mar');e.rotation_euler=(-.55,.30,.12);e.location=(0,0,.03*math.sin(ph));e.scale=(1.05,)*3
def papalote(f):
    ph=2*math.pi*f/N;m=M('china');co=m.co();n=m.ruido(co,6,8,.7);p=m.sep(co);s_=m.ma('ADD',m.ma('GREATER_THAN',p[0],0),m.ma('MULTIPLY',m.ma('GREATER_THAN',p[2],.12),2));c=m.mix(m.ma('GREATER_THAN',m.ma('MULTIPLY',m.ma('SUBTRACT',p[2],.12),p[0]),0),'#c8102c','#f0a51e');c=m.mix(m.ma('MULTIPLY',n,.3),c,'#ffffff');m=m.fin(m.mezs(.5,m.mat(Base_Color=c,Roughness=.55,Normal=m.bump(n,.6,.02)),m.n('ShaderNodeBsdfTranslucent',{0:c}).outputs[0]));mw=mat_madera('#b98850','#e6c28a','#7a4f28',6,'Z',.6);L=[];A,Bq,C,D=np.array([0,.72]),np.array([.46,.12]),np.array([0,-.62]),np.array([-.46,.12]);k=24;g=np.linspace(0,1,k);U,V=np.meshgrid(g,g,indexing='ij');P=(1-U)[...,None]*(1-V)[...,None]*A+U[...,None]*(1-V)[...,None]*Bq+U[...,None]*V[...,None]*C+(1-U)[...,None]*V[...,None]*D;Y=.10*np.abs(P[...,0])/.46*.8+.02*np.sin(P[...,1]*12+ph)*np.abs(P[...,0]);L.append(malla('papel',np.stack([P[...,0],Y,P[...,1]],-1).reshape(-1,3),rejilla(k,k),m));L.append(tubo([(0,.012,.74),(0,.0,0),(0,.012,-.65)],.011,mw));L.append(tubo([(-.48,.09,.12),(0,.02,.12),(.48,.09,.12)],.010,mw))
    hi=M('hilo');hi=hi.fin(hi.mat(Base_Color='#f3e6c8',Roughness=.8));t=np.linspace(0,1,40);T=[(0+.13*q*math.sin(q*9-ph)+.05*q,.02,-.62-1.02*q) for q in t];L.append(tubo(T[::3],.006,hi));cols=[metal('mp',MET['plata'][0],.25),metal('mo',MET['oro'][0],.25),metal('mr',MET['rosa'][0],.25)]
    for i,q in enumerate((.24,.52,.80)):
        x=.13*q*math.sin(q*9-ph)+.05*q;z=-.62-1.02*q
        for sg in (-1,1):k_=16;g=np.linspace(0,1,k_);U,V=np.meshgrid(g,np.linspace(-1,1,9),indexing='ij');v=np.stack([sg*(.01+.17*U),.03*np.sin(U*5+V*2)-.01,V*(.015+.075*U)+.02*np.sin(U*7+i)],-1).reshape(-1,3);v=rotY(v,.35*math.cos(q*9-ph))+[x,.0,z];L.append(malla('mono',v,rejilla(k_,9),cols[i]))
    L.append(tubo([(0,-.02,.12),(-.05,-.10,-.05),(-.16+.03*math.sin(ph),-.14,-.10),(-.24+.05*math.sin(ph),-.12,-.26),(-.20+.05*math.sin(ph+1),-.12,-.36)],.006,hi))
    e=une(L,'pap');e.rotation_euler=(.05,.66+.05*math.sin(ph),.22);e.scale=(.80,)*3;e.location=(.26,0,.20)
def botellin(f,alas=True,ed='oro'):
    ph=2*math.pi*f/N;b=botella(ed,fino=.6,hojas=1500,semilla=3+f);b.scale=(.62,)*3
    if alas:
        a=.55*math.cos(ph);md,mt=mat_penca(),mat_diente()
        for sg in (-1,1):
            for j,(L_,W_,an) in enumerate(((.86,.21,.42),(.70,.18,-.02))):
                v,F,u,dv,dF,du=hoja_ag(L_,W_,0,.12,30+j,60,13,9);R=lambda q:np.stack([q[:,0],-q[:,2],q[:,1]],-1);A_=malla('p',R(v),F,md,uv=u);A_.data.attributes.new('az','FLOAT','POINT');B_=malla('d',R(dv),dF,mt,uv=du);e=une([A_,B_],'ala')
                e.scale=(sg,1,1);e.rotation_euler=(0,-sg*(an+a),0);e.location=(sg*.36,.10,.52-j*.05)
    p=link(bpy.data.objects.new('p',None))
    for o in list(bpy.data.objects):
        if o.parent is None and o.type=='EMPTY' and o is not p:o.parent=p
    p.location=(0,0,-.52+.02*math.sin(ph));p.rotation_euler=(.04,.10,.24)
if cual in ('murcielago','mariposa','papalote','botella','frasco'):
    for f in range(N):
        s=base(px,px,{'murcielago':2.5,'mariposa':1.95,'papalote':2.35,'botella':2.3,'frasco':1.36}[cual])
        dict(murcielago=murcielago,mariposa=mariposa,papalote=papalote,botella=botellin,frasco=lambda f:botellin(f,False,('oro','plata','rosa')[f]))[cual](f);render(f'{sal}_{f}.png')
elif cual=='penca':
    for f,(L_,sem) in enumerate(((1.2,3),(2.4,5),(4.2,8))):
        s=base(px,int(px*(L_+.5)/1.0),L_+.5);md,mt=mat_penca('#86ad78','#3f6d48'),mat_diente();import natura
        v,F,u,dv,dF,du=hoja_ag(L_,.37/1.0,0,.0,sem,150,23,int(5+L_*4.5),.0)
        # ajusta el ancho al perfil exacto con que el juego calcula los choques
        nt,ns=150,23;V_=v.reshape(2,nt,ns,3);t=np.linspace(0,1,nt);w=.37*np.sin(np.pi*t**.72)+.37*.3*(1-t);old=np.abs(V_[0,:,-1,1]);k=np.where(old>1e-4,w/np.maximum(old,1e-4),1);xs=V_[0,:,ns//2,0]
        kk=lambda x:np.interp(x,xs,np.clip(k,.2,4));v[:,1]*=kk(v[:,0]);sg=np.sign(dv[:,1]);
        dy=np.abs(dv[:,1]);wo=np.interp(dv[:,0],xs,old);dv[:,1]=np.where(dv[:,0]<L_*.985,sg*(dy-wo+wo*kk(dv[:,0])),dv[:,1])
        # luz rasante y canal profundo: la penca se lee como volumen aunque se vea de frente
        for o_ in [o_ for o_ in bpy.data.objects if o_.type=='LIGHT']:bpy.data.objects.remove(o_)
        s.world.node_tree.nodes  # el ambiente se queda, muy bajo
        for n_ in s.world.node_tree.nodes:
            if n_.type=='BACKGROUND':n_.inputs[1].default_value*=.45
        luz('k',(-6,-2.2,L_*.35+1.5),(0,0,0),1000,1.4,'#ffe3b8');luz('r',(5,2.2,1),(0,0,0),620,1.6,'#ff9a4a');luz('f',(1.5,-8,-3),(0,0,0),60,4,'#bcd0e8')
        m_=float(np.abs(v[:,2]).max());ff=1-np.abs(v[:,1])/np.maximum(np.interp(v[:,0],xs,w),1e-3);v[:,2]=v[:,2]*1.0-.20*np.clip(ff,0,1)**.8*np.interp(v[:,0],xs,w)/.37
        for n_ in md.node_tree.nodes:
            if n_.type=='BUMP':n_.inputs['Distance'].default_value=.02
        R=lambda q:np.stack([q[:,1],-q[:,2],q[:,0]-L_/2],-1);A_=malla('p',R(v),F,md,uv=u);A_.data.attributes.new('az','FLOAT','POINT');malla('d',R(dv),dF,mt,uv=du);render(f'{sal}_{f}.png')
elif cual=='hoja':
    for f,ed in enumerate(('plata','oro','rosa')):
        s=base(px*4,px,8);q=np.random.default_rng(8)
        for i in range(4):v,F=lamina(q,25);v=v/np.abs(v).max()*.86;a=q.random()*6;c,z=np.cos(.5*i-.6),np.sin(.5*i-.6);v=v@np.array([[1,0,0],[0,0,1],[0,-1,0]]);v=v@np.array([[c,-z,0],[z,c,0],[0,0,1]]);o=malla('h',v,F,mat_hoja(ed));o.location=(-3+2*i,0,0)
        render(f'{sal}_{f}.png')
elif cual=='suelo':
    s=base(1536,192,8.,False);bpy.data.worlds[0].node_tree.nodes['Background'].inputs[1].default_value=.7;im=fbm(1024,8,8,.55,3);g=lambda X,Z:.10*(im[(np.abs(Z+3)*160%1023).astype(int),(np.abs(X+9)*60%1023).astype(int)]-.5);mt=mat_tierra('#6a4630','#a87f58','#3a2114',3);x=np.linspace(-4.2,4.2,900);z=np.linspace(-.7,.7,160);X,Z=np.meshgrid(x,z,indexing='ij');malla('s',np.stack([X,g(X,Z)-.35*ss(Z,.38,.6)*0,Z],-1).reshape(-1,3),rejilla(900,160),mt);n=1500;X=(r.random(n)*2-1)*4.2;Z=(r.random(n)*2-1)*.55;S=.010+.11*r.random(n)**5;esparce([roca_base(i,3) for i in range(9)],np.stack([X,g(X,Z)-S*.3,Z],-1),S,mat_roca('#7a5a40','#b89878','#42291a',9),'p',1,1.);render(f'{sal}.png')
