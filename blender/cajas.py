from estudio import *
from natura import mat_madera,fbm
LM=.0
def mat_oro_pintado():
    # madera de verdad (chapa de roble escaneada) con pintura dorada: la veta se marca y la pintura se gasta en los poros
    from natura import foto
    m=M('oropint');co=m.co();rz=m.azar();cw,rw,nw,hw=foto(m,'rough_wood',7.5,'X',rz,None,0,1.,d=.07,f=.7);g=m.ruido(co,160,3,.7);n=m.ruido(m.co(esc=(.35,1,1)),3,6,.6);lu=m.rango(m.n('ShaderNodeRGBToBW',{0:cw}).outputs[0],.10,.42)
    po=m.rango(hw,.34,.52,1,0);c=m.mix(n,'#c99a44','#e8c26c');c=m.mix(m.ma('MULTIPLY',m.ma('SUBTRACT',1,lu),.7),c,'#7d5418');c=m.mix(m.ma('MULTIPLY',po,.55),c,'#3a230b');return m.fin(m.mat(Base_Color=c,Metallic=m.rango(po,0,1,.80,.35),Roughness=m.ma('ADD',m.rango(g,.3,.7,.28,.40),m.ma('MULTIPLY',po,.25)),Normal=nw))
def mat_logo_negro(col='#080606',rug=.55,co_=0.):
    m=M('laca');return m.fin(m.mat(Base_Color=col,Roughness=rug,Coat_Weight=co_,Coat_Roughness=.05,Specular_IOR_Level=.35))
def logo3d(alto,grueso,mat,nombre='logo',res=6):
    """logo de la marca extruido desde el trazo vectorial"""
    import re
    d=open(BASE+'tex/logo.txt').read();c=bpy.data.curves.new(nombre,'CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=grueso/2;c.bevel_depth=grueso*.12;c.bevel_resolution=2;c.resolution_u=res;k=alto/1000
    for sub in re.findall(r'M([^Z]+)Z',d):
        t=re.findall(r'([MLC]?)\s*(-?[\d.]+),(-?[\d.]+)','M'+sub);P=[(a,float(x),float(y)) for a,x,y in t];pts=[];i=0;cur=None;segs=[]
        toks=re.findall(r'[MLC]|-?[\d.]+,-?[\d.]+','M'+sub);j=0;cmd=None;co=None
        while j<len(toks):
            if toks[j] in 'MLC':cmd=toks[j];j+=1;continue
            if cmd=='M':co=tuple(map(float,toks[j].split(',')));pts=[[co,co,co]];j+=1
            elif cmd=='L':q=tuple(map(float,toks[j].split(',')));pts[-1][2]=co;pts.append([q,q,q]);co=q;j+=1
            else:a,b,q=[tuple(map(float,x.split(','))) for x in toks[j:j+3]];pts[-1][2]=a;pts.append([q,b,q]);co=q;j+=3
        if math.dist(pts[0][0],pts[-1][0])<.8:pts[0][1]=pts[-1][1];pts.pop()
        s=c.splines.new('BEZIER');s.bezier_points.add(len(pts)-1);s.use_cyclic_u=True
        for b,(p,l,r) in zip(s.bezier_points,pts):
            b.handle_left_type=b.handle_right_type='FREE'
            f=lambda q:((q[0]-391)*k,(500-q[1])*k,0);b.co=f(p);b.handle_left=f(l);b.handle_right=f(r)
    o=link(bpy.data.objects.new(nombre,c));c.materials.append(mat);return o
BASE=os.path.dirname(os.path.abspath(__file__))+'/'
def cinta_mat(col='#8d0716',osc='#4a030b'):
    # raso: hilos finos a lo ancho que estiran el brillo, orilla tejida y arruguitas
    m=M('raso');u=m.sep(m.n('ShaderNodeTexCoord').outputs[2]);co=m.co();hi=m.ma('SINE',m.ma('MULTIPLY',u[1],520));n=m.ruido(co,14,6,.6);n2=m.ruido(m.n('ShaderNodeCombineXYZ',{0:m.ma('MULTIPLY',u[0],3.2),1:m.ma('MULTIPLY',u[1],2.2),2:0}).outputs[0],1.6,3,.5);ori=m.rango(m.ma('ABSOLUTE',m.ma('SUBTRACT',u[0],.5)),.455,.475)
    c=m.mix(m.rango(n2,.25,.70,.55,1),osc,col);c=m.mix(m.ma('MULTIPLY',ori,.45),c,osc);tg=m.n('ShaderNodeTangent',direction_type='UV_MAP').outputs[0]
    return m.fin(m.mat(Base_Color=c,Roughness=m.rango(n,.3,.7,.36,.42),Sheen_Weight=.18,Sheen_Roughness=.45,Sheen_Tint='#c03040',Anisotropic=.72,Anisotropic_Rotation=.25,Tangent=tg,Normal=m.bump(m.ma('ADD',m.ma('MULTIPLY',n2,.10),m.ma('ADD',m.ma('MULTIPLY',hi,.02),m.ma('MULTIPLY',ori,.12))),.55,.012),Specular_IOR_Level=.42))
def tira(P,N,w,mat,nombre='cinta',onda=0,grueso=.004,plis=0):
    """cinta que sigue la línea P con normal N y ancho w"""
    P=np.array(P,float);N=np.array(N,float);k=len(P);T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]+1e-9;L=np.cross(T,N);L/=np.linalg.norm(L,axis=1)[:,None]+1e-9;N=np.cross(L,T);s=np.linspace(-1,1,25);t=np.linspace(0,1,k);w=np.broadcast_to(w,(k,));V=[]
    for q in s:V.append(P+L*(q*w/2)[:,None]+N*((onda*np.sin(q*4.4+t*9+1.3*np.sin(t*4))*np.sin(np.pi*t)**.5)+plis*np.cos(q*np.pi*3.2+t*2)*(1-np.sin(np.pi*t)**.45))[:,None]*1.)
    V=np.stack(V,1);o=malla(nombre,V.reshape(-1,3),rejilla(k,25),mat,uv=np.stack(np.broadcast_arrays((s*.5+.5)[None],(np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))])[:,None]),-1).reshape(-1,2));sd=o.modifiers.new('g','SOLIDIFY');sd.thickness=grueso;return o
def mono(mat,esc=1.):
    """moño de raso: dos lazos, nudo y dos colas; base en el origen, sobre z"""
    L=[];t=np.linspace(0,1,90)
    for sg in (1,-1):
        for (lx,lz,gy,w) in ((.62,.30,.0,.30),(.50,.40,.16,.27)):
            a=t*2*np.pi-np.pi/2;x=sg*lx*.5*(1+np.sin(a))*1.0;z=.05+lz*.55*np.cos(a)*np.sin(np.pi*t)**.35*(.35+.65*(x*sg/lx))+.09*(x*sg/lx);y=gy*(x*sg/lx)+.03*np.sin(t*9)
            P=np.stack([x,y,z],-1);T=np.gradient(P,axis=0);N=np.stack([-T[:,2],0*t,T[:,0]],-1);ww=w*(.30+.70*np.sin(np.pi*np.clip(t,0,1))**.55);L.append(tira(P,N,ww,mat,'lazo',.022,plis=.028))
        # cola
        q=np.linspace(0,1,70);x=sg*(.05+.62*q);y=-(.02+.60*q**1.2);z=.05+.10*np.sin(q*5.5+sg)*np.exp(-q*1.2)*(1-q)+.012+.018*np.sin(q*11+sg);P=np.stack([x,y,z],-1);N=np.tile([0,0,1.],(70,1));o=tira(P,N,.05+.23*np.clip(q*4,0,1),mat,'cola',.018,plis=.012);L.append(o)
        me=o.data;v=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',v);v=v.reshape(70,25,3);s=np.abs(np.linspace(-1,1,25));Tn=v[-1,12]-v[-6,12];
        for i in range(60,70):v[i]-=(Tn/6*((i-59)/10)*(1-s)[:,None]*3.2)
        me.vertices.foreach_set('co',v.reshape(-1));me.update()
    n=60;a=np.linspace(0,2*np.pi,n);P=np.stack([0*a,.075*np.cos(a),.07+.085*np.sin(a)],-1);N=np.stack([0*a,np.cos(a),np.sin(a)],-1);L.append(tira(P,N,.15,mat,'nudo',.010,.008,plis=.0));e=une(L,'mono');e.scale=(esc,)*3;return e
# caja: 28 cm ancho × 24 fondo(alto en la foto) × 9; 1 unidad = 10 cm. Echada: x ancho, y alto de la foto, z grosor
CX,CY,CZ=2.75,2.45,.86
def herraje(mat,x,y,z,rot=(0,0,0)):
    a=caja(.20,.012,.16,(0,0,.075),mat,.006,2,'placa1');b=caja(.16,.012,.12,(0,0,-.075),mat,.006,2,'placa2');c=torno([(.022,-.09),(.03,-.09),(.03,.09),(.022,.09)],24,mat,'bis');c.rotation_euler=(0,math.pi/2,0);d=caja(.055,.03,.15,(0,-.014,-.01),mat,.012,3,'gancho');e=une([a,b,c,d],'broche');e.location=(x,y,z);e.rotation_euler=rot;return e
def caja_cerrada(logo=True,mono_=True,placa=False):
    g=mat_oro_pintado();L=[caja(CX,CY,CZ*.62,(0,0,CZ*.31),g,.022,4,'base'),caja(CX,CY,CZ*.36,(0,0,CZ*.62+.012+CZ*.18),g,.022,4,'tapa')];la=metal('laton','#e0a94a',.24)
    for x in (-.62,.62):L.append(herraje(la,x,-CY/2-.008,CZ*.63))
    if logo:l=logo3d(1.45 if not placa else 1.12,.016,mat_logo_negro('#050404',.50,.0));l.location=(-.50 if mono_ else 0,-.18 if mono_ else (.42 if placa else 0),CZ+.012);L.append(l)
    if mono_:
        rj=cinta_mat();w=.24;xx=.82;zt=CZ+.018;k=120;t=np.linspace(0,1,k)
        def banda(ax,c):
            h=(CY if ax=='y' else CX)/2+.012;pts=[(-h,0.02),(-h,zt-.02),(-h+.02,zt),(h-.02,zt),(h,zt-.02),(h,.02)];d=np.r_[0,np.cumsum([math.dist(a,b) for a,b in zip(pts,pts[1:])])];u=np.interp(np.linspace(0,d[-1],k),d,[p[0] for p in pts]);z=np.interp(np.linspace(0,d[-1],k),d,[p[1] for p in pts]);P=np.stack([0*u+c,u,z],-1) if ax=='y' else np.stack([u,0*u+c,z],-1);c0=np.array([c if ax=='y' else 0,0 if ax=='y' else c,CZ*.45]);N=np.where((np.abs(u)>=h-.012)[:,None],np.stack([0*u,np.sign(u),0*u],-1) if ax=='y' else np.stack([np.sign(u),0*u,0*u],-1),np.array([0,0,1.]));return tira(P,N,w,rj,'banda',0,.006)
        L+= [banda('y',xx),banda('x',.80)];m=mono(rj,1.05);m.location=(xx,.80,CZ+.03);m.rotation_euler=(0,0,.28);L.append(m)
    if placa:
        b=caja(2.1,.60,.03,(0,-.74,CZ+.012),mat_logo_negro('#100b09',.42,.12),.02,4,'placa');fi=metal('filete','#e9b75a',.22);L.append(b)
        for sx in (-1,1):
            for sy in (-1,1):h=torno([(0,0),(.030,0),(.030,.008),(.018,.018),(0,.020)],24,fi,'tachuela');h.location=(sx*.97,-.74+sy*.22,CZ+.026);L.append(h)
    return une(L,'caja')
if __name__=='__main__':
    import sys,json
    from bpy_extras.object_utils import world_to_camera_view
    q=float(sys.argv[2]);spp=int(sys.argv[3]);cual=sys.argv[1];s=reset(int(1200*q),int(900*q),spp,exp=.35);mundo('interior',.45,.8);mesa(('#0c0706','#2a160d'),(.16,.34));fondo('oro',y=14,cz=3,k=.8)
    caja_cerrada(True,cual=='caja',cual=='pers')
    luz('a',(-4,-3,5.5),(0,0,.4),420,2.2,'#fff3e2');luz('b',(4.2,2.6,3.2),(0,0,.4),380,1.4,'#ffcf8a',tam2=3);luz('c',(0,-5.5,2.2),(0,0,.5),120,3,'#ffe9cf');luz('d',(-2.5,4.5,3.5),(0,0,.6),260,1.6,'#ffb45a')
    c=camara((1.35,-5.6,5.4),(0.02,-.10,.40),72,.55,(0,-.6,.8));render(sys.argv[4] if len(sys.argv)>4 else f'out/caja_{cual}.png')
    json.dump([[round(a,5) for a in world_to_camera_view(s,c,Vector((x,y,CZ+.028)))[:2]] for x,y in ((-.90,-.47),(.90,-.47),(.90,-1.01),(-.90,-1.01))],open(BASE+f'out/caja_{cual}.json','w'))
