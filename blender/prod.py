from cajas import *
import sys
# prod.py botella|macro|llavero|caballitos|botana ed q spp salida
cual,ed,q,spp,sal=sys.argv[1],sys.argv[2],float(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
if cual=='botella':
    s=reset(int(900*q),int(1200*q),spp,exp=.12);botella(ed,fino=.7 if q<.6 else 1,hojas=2600);mundo('interior',.35,rot=1.2);mesa();fondo(ed);bokeh(ed);luces(ed,1.15);camara((0.62,-8.6,1.55),(0,0,.90),98,.34,(0,-.3,.8));ET.update(cuerpo=[(-.655,-.12,.1),(.655,-.12,.1),(.655,-.12,1.12),(.60,-.12,1.30),(-.60,-.12,1.30),(-.655,-.12,1.12)],escudo=[(q[0],-.29,q[1]) for q in [(0,1.42),(.45,1.32),(.52,1.21),(.465,.87),(.55,.51),(.34,.36),(0,.22),(-.34,.36),(-.55,.51),(-.465,.87),(-.52,1.21),(-.45,1.32)]])
elif cual=='macro':
    s=reset(int(1200*q),int(900*q),spp,exp=.2,bou=10);r=np.random.default_rng(11);k=420;A=[lamina(r,25) for _ in range(12)]
    def fina(rr,seg=25,K=0):
        t=np.linspace(-1,1,seg);X,Y=np.meshgrid(t,t,indexing='ij');R=np.hypot(X,Y);A_=np.arctan2(Y,X);kk=np.maximum(np.abs(X),np.abs(Y));f=np.where(R>0,kk/np.maximum(R,1e-6),1);X,Y=X*f,Y*f;p=rr.random(9)*6.28;q_=.70+.13*np.sin(2*A_+p[0])+.10*np.sin(3*A_+p[1])+.07*np.sin(5*A_+p[2])+.05*np.sin(9*A_+p[3])+.035*np.sin(17*A_+p[4])+.02*np.sin(31*A_+p[5]);X,Y=X*q_,Y*q_*.82;Z=0*X
        for e,a in ((1.6,.20),(3.4,.10),(7,.045),(14,.018)):
            for i in range(3):d=rr.normal(size=2);d/=np.linalg.norm(d);Z+=a*(np.abs(np.sin((X*d[0]+Y*d[1])*e+rr.random()*6.28))-.6)
        return np.stack([X,Y,Z],-1).reshape(-1,3),rejilla(seg,seg)
    def donde(n):p=np.stack([(r.random(n)*2-1)*2.6,-2.2+r.random(n)*7.5,(r.random(n)*2-1)*2.0],-1);p[0]=(-.28,-.05,.05);p[1]=(.95,.35,-.62);p[2]=(1.15,.9,.72);p[3]=(-1.45,.8,-.75);return p
    import producto
    old=producto.lamina;producto.lamina=lambda rr,seg=25:old(rr,25);m=mat_hoja(ed);h=producto.hojuelas(k,ed,r,donde,tam=(.03,.34),mat=m,pot=2.2)
    v=h.data.vertices;co=np.empty(len(v)*3,np.float32);v.foreach_get('co',co);co=co.reshape(k,-1,3);
    for j,(P_,N_,T_) in enumerate((((-1.9,3.5,1.4),(.35,-.80,.48),.30),((.98,.30,-.55),(-.5,-.7,.5),.34),((1.05,.8,.75),(.2,-.75,-.6),.30),((-1.55,.7,-.80),(.6,-.6,.5),.32))):
        w=fina(np.random.default_rng(40+j))[0];w=w/np.abs(w).max()*T_;w[:,2]*=.75;N_=np.array(N_)/np.linalg.norm(N_);a_=np.cross([0,0,1.],N_);a_/=np.linalg.norm(a_);b_=np.cross(N_,a_);co[j]=w@np.stack([a_,b_,N_])+np.array(P_);v.foreach_set('co',co.reshape(-1));h.data.update()
    hv,hf=fina(np.random.default_rng(77),121);hv=hv/np.abs(hv).max()*.66;N_=np.array((.30,-.86,.42));N_/=np.linalg.norm(N_);a_=np.cross([0,0,1.],N_);a_/=np.linalg.norm(a_);b_=np.cross(N_,a_);malla('hero',hv@np.stack([a_,b_,N_])+np.array((-.36,-.35,.06)),hf,m)
    # burbujas finas
    import bmesh;bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=3,radius=1);sv=np.array([x.co[:] for x in bm.verts]);sf=np.array([[l.vert.index for l in f.loops] for f in bm.faces]);bm.free()
    from natura import esparce;n=90;esparce([(sv,sf)],np.stack([(r.random(n)*2-1)*2.2,-1.5+r.random(n)*4,(r.random(n)*2-1)*1.6],-1),.012+.03*r.random(n)**2,vidrio('bu','#ffffff',1.25,0,.97),'bur',1,1.,attr=False)
    fondo(ed,y=9,cx=.6,cz=.5,r=5.2,k=.75);mundo('studio',.9,.7,sat=.35)
    luz('a',(-3.5,-3.5,3.5),(0,0,0),210,2.2,'#fff6e8');luz('b',(3.6,-.5,2.2),(0,0,0),260,1.0,TONO[ed][1],tam2=3);luz('c',(0,3.0,3.8),(0,0,0),260,2.2,'#fff5e6');luz('d',(1.0,-4.5,-2.8),(0,0,0),120,2.4,TONO[ed][1])
    camara((.25,-6.2,.2),(.08,0,-.02),70,.24,(-.36,-.42,.06))
else:
    s=reset(int(600*q),int(600*q),spp,exp=.25,bou=14);mundo('interior',.45,.8);mesa(('#0c0706','#2a160d'),(.14,.32));fondo(ed,y=12,cz=2.4,k=.9);bokeh(ed,16,10,4,(.2,3.4),4.5,4)
    from s6fn import caballito
    if cual=='caballitos':caballito(-.27,.12,ed,contra=1.);caballito(.27,-.12,ed,contra=1.);c=((.25,-4.6,1.25),(0,0,.31),105,1.1,(.27,-.34,.32))
    if cual=='llavero':
        from abierta import llavero
        o=llavero(metal('llav',MET[ed][0],.36),(0,-.30,.02),(0,0,-.35),1.);q_=luz('soft',(-.4,3.9,3.7),(0,-.1,0),300,5.0,'#ffe6b8');cl=bpy.data.collections.new('solo');[cl.objects.link(x) for x in bpy.data.objects if x.type=='MESH' and x.name.split('.')[0] not in ('mesa','fondo')];q_.light_linking.receiver_collection=cl;b_=cilindro(.9,.05,-.001,80,mat_madera('#3a2113','#6e4526',eje='X',rug=.3,foto_='wood_table_worn',tam=13,d=.05,cuanto=.6,brillo=.25),.01);b_.location=(9,9,0);c=((.35,-3.6,3.3),(.06,.10,.03),92,.40,(0,-.30,.05))
    if cual=='botana':
        from abierta import frasco
        frasco(-.36,.25,0,.3);frasco(.42,-.15,0,-.5);c=((.35,-4.4,2.5),(0,.02,.40),92,.40,(.42,-.45,.8))
    luz('a',(-2.6,-2.6,3.6),(0,0,.3),130,1.3,'#fff3e2');luz('b',(2.6,1.4,2.2),(0,0,.3),120,.8,'#ffcf8a',tam2=2.4);luz('c',(0,-3.4,1.6),(0,0,.3),30,1.8,'#ffe9cf');q_=luz('at',(0,1.6,.3),(0,0,.3),16,.9,TONO[ed][1]);q_.visible_transmission=False;q_.visible_glossy=False
    camara(*c)
render(sal)
