# el llenado, cuadro por cuadro: s6llena.py v|h escala muestras [desde hasta paso]
#   el mezcal cae por un embudo de cobre, sube el nivel, las hojuelas entran con el chorro, giran y se asientan; al final baja la tapa.
#   El último cuadro es la misma toma fija de s6.py: la página puede pasar del video a la placa sin que se note.
import sys,os,json,math
_A=sys.argv[:];_OR=_A[1];sys.argv=['s6.py',_OR,_A[2],_A[3],'x']
src=open('s6.py').read();src=src.replace("fi=.62 if q<.6 else 1.","fi=1.");i=src.rindex('render(');i=src.rindex('\n',0,i)+1;exec(compile(src[:i],'s6','exec'))
from producto import anillos,densifica
PC=2;M_=100;N,FPS=M_*PC,12*PC; # el guion está escrito a 12 por segundo; se calcula a 24
F0,F1=7,72;LLENO=1.33;FONDO=.078
bot=bpy.data.objects['botella_oro'];hij={o.name.split('.')[0]:o for o in bot.children}
liq,hoj=hij['liquido'],hij['hojuelas'];tapa=[hij[k] for k in ('tapa','corcho','banda')]
za,aa,ba,na=anillos();ok=np.argsort(za);za,aa,ba,na=za[ok],aa[ok],ba[ok],na[ok]
A_=lambda z:np.interp(z,za,aa)-.036;B_=lambda z:np.interp(z,za,ba)-.036;N_=lambda z:np.interp(z,za,na)
# nivel a caudal constante: en los hombros sube más rápido
zz_=np.linspace(FONDO,LLENO,400);vol=np.r_[0,np.cumsum((A_(zz_)*B_(zz_))[:-1]*np.diff(zz_))];vol/=vol[-1]
def nivel(f):u=np.clip((f-F0)/(F1-F0),0,1);return float(np.interp(u,vol,zz_))
# líquido: los anillos por arriba del nivel se juntan en la superficie
nv=len(liq.data.vertices);V0=np.empty(nv*3);liq.data.vertices.foreach_get('co',V0);V0=V0.reshape(-1,3)
nu=int(760*fi);K=(nv-2)//nu;L0=V0[:nu*K].reshape(nu,K,3);cen=V0[nu*K:].copy();zr=L0[0,:K-2,2];assert abs(cen[1,2]-LLENO)<.01,(cen,nu,K,nv)
rz_=np.random.default_rng(3);fase=rz_.random(6)*6.28
def pon_liquido(f):
    n=nivel(f);L=L0.copy();R_=L0[:,:K-2]
    if n<LLENO-1e-4:
        k=int(np.clip(np.searchsorted(zr,n),1,K-3));u=np.clip((n-zr[k-1])/(zr[k]-zr[k-1]+1e-9),0,1);an=R_[:,k-1]*(1-u)+R_[:,k]*u;an[:,2]=n
        L[:,k:K-2]=an[:,None];L[:,K-2]=an;L[:,K-2,2]=n+.012;L[:,K-1]=an*np.array([.975,.94,1]);L[:,K-1,2]=n
    # la superficie se mueve mientras cae el chorro
    am=.010*np.clip((f-F0)/6,0,1)*np.clip((F1+16-f)/18,0,1)**1.5
    if am>0:
        x,y=L[:,K-1,0],L[:,K-1,1];o=am*(np.sin(9*x+f*1.1+fase[0])+.6*np.sin(17*x-7*y-f*1.7+fase[1])+.5*np.sin(23*y+f*2.1));L[:,K-1,2]+=o*.6;L[:,K-2,2]+=o*.6
    c=cen.copy();c[1,2]=n+(-.012*np.clip((F1-f)/3,0,1) if f>F0 else 0)
    liq.data.vertices.foreach_set('co',np.vstack([L.reshape(-1,3),c]).ravel());liq.data.update();liq.hide_render=bool(n<FONDO+.004)
# hojuelas: cada una entra con el chorro, gira con el remolino y termina donde está en la toma fija
nh=len(hoj.data.vertices);H0=np.empty(nh*3);hoj.data.vertices.foreach_get('co',H0);H0=H0.reshape(-1,3);k_=4200;m_=nh//k_;assert nh==k_*m_,(nh,k_)
H0=H0.reshape(k_,m_,3);Pf=H0.mean(1);Rl=H0-Pf[:,None]
rh=np.random.default_rng(12);te=F0+2+(F1-F0-6)*np.sort(rh.random(k_))[rh.permutation(k_)];giros=(.9+.8*rh.random(k_))*rh.choice([1,1,1,-1],k_);baja_=3.2+1.5*rh.random(k_)
eje=rh.normal(size=(k_,3));eje/=np.linalg.norm(eje,axis=1)[:,None];rueda=rh.normal(size=k_)*9
def rmax(p,n):return (np.abs(np.cos(p))**n+np.abs(np.sin(p))**n)**(-1/n)
af,bf,nf=A_(Pf[:,2]),B_(Pf[:,2]),N_(Pf[:,2]);phf=np.arctan2(Pf[:,1]/bf,Pf[:,0]/af);rof=np.minimum(np.hypot(Pf[:,0]/af,Pf[:,1]/bf)/rmax(phf,nf),.97)
FIN=M_-6
def pon_hojuelas(f):
    n=nivel(f);u=np.clip((f-te)/(FIN-te),0,1);resta=(1-u)**2.2;top=1.86
    z=FONDO+.012+(Pf[:,2]-FONDO)*(n-FONDO-.03)/(LLENO-FONDO)
    z=np.clip(z+.10*(n-FONDO)*np.sin(giros*5+f*.35+eje[:,0]*6)*resta*np.clip((f-te)/6,0,1),FONDO+.006,n-.012)
    fin=f>=FIN;z=Pf[:,2] if fin else z*(1-u**6)+Pf[:,2]*u**6 if n>=LLENO-1e-4 else z
    ph=phf+giros*4.2*resta+.25*np.sin(f*.21+eje[:,1]*5)*resta;ro=rof*(1-.35*resta*np.abs(eje[:,2]))
    a,b,e=A_(z),B_(z),N_(z);R=np.minimum(ro,.965)*rmax(ph,e);P_=np.stack([a*R*np.cos(ph),b*R*np.sin(ph),z],-1)
    # la caída: del embudo a la superficie, y de ahí se reparte
    c=np.clip((f-te)/baja_,0,1);cae=np.stack([.012*np.sin(te*3),.012*np.cos(te*5),top-(top-n+.05)*c**1.7],-1);w=np.clip((f-te-baja_)/7,0,1);w=(w*w*(3-2*w))[:,None];P_=cae*(1-w)+P_*w
    if fin:P_=Pf
    an=rueda*resta;c_,s_=np.cos(an)[:,None,None],np.sin(an)[:,None,None];E_=eje[:,None];V=Rl*c_+np.cross(np.broadcast_to(E_,Rl.shape),Rl)*s_+E_*(Rl*E_).sum(-1,keepdims=True)*(1-c_)
    V=V*np.where(f>=te,1,0)[:,None,None]+P_[:,None]
    hoj.data.vertices.foreach_set('co',V.reshape(-1,3).ravel());hoj.data.update()
# embudo de cobre y chorro
em=torno([(.052,1.62),(.060,1.62),(.062,1.80),(.075,1.86),(.125,1.93),(.330,2.21),(.345,2.215),(.345,2.228),(.322,2.225),(.112,1.945),(.062,1.872),(.050,1.80)],140,metal('embudo','#c9743f',.24,0,.12,30),'embudo')
fl=mezcal_claro() if 'mezcal_claro' in globals() else __import__('s6fn').mezcal_claro()
def tubo(nombre,z0,z1,r0,r1,f,seg=40,nz=60):
    z=np.linspace(z0,z1,nz);t=np.linspace(0,1,nz);r=r0+(r1-r0)*t**.6;r=r*(1+.10*np.sin(z*26+f*2.6)+.07*np.sin(z*61+f*4.1));a=np.linspace(0,2*np.pi,seg,endpoint=False);dx=.006*np.sin(z*7+f*.9)*t;dy=.006*np.cos(z*5+f*1.3)*t
    v=np.stack([np.outer(np.cos(a),r)+dx,np.outer(np.sin(a),r)+dy,np.tile(z,(seg,1))],-1).reshape(-1,3);o=bpy.data.objects.get(nombre)
    if not o:o=malla(nombre,v,rejilla(seg,nz,cu=True),fl)
    else:o.data.vertices.foreach_set('co',v.ravel());o.data.update()
    return o
def pon_chorro(f):
    n=nivel(f);ar=np.clip((f-1)/4,0,1);ab=np.clip((f-(F1-5))/5,0,1) # el frente del chorro baja; al final se corta desde arriba
    zt=4.6-(4.6-2.02)*ab**1.5;zb=4.6-(4.6-2.02)*ar
    c1=tubo('chorro1',zt,min(zb,zt-.01),.040,.030,f);c1.hide_render=bool(ab>=1 or ar<=0)
    a2=np.clip((f-4)/4,0,1);b2=np.clip((f-(F1-1))/3,0,1);z0=1.66-(1.66-n)*b2**1.5;z1=1.66-(1.66-(n-.02))*a2;c2=tubo('chorro2',z0,min(z1,z0-.01),.026,.017,f);c2.hide_render=bool(b2>=1 or a2<=0)
    # mezcal dentro del embudo
    h=np.clip((f-3)/6,0,1)*np.clip((F1+1-f)/6,0,1);cc=bpy.data.objects.get('charco');zs=1.90+.17*h;rs=np.interp(zs,[1.87,1.945,2.225],[.062,.112,.322])
    v=np.stack([np.outer(np.cos(np.linspace(0,2*np.pi,80,endpoint=False)),np.linspace(0,rs,14)),np.outer(np.sin(np.linspace(0,2*np.pi,80,endpoint=False)),np.linspace(0,rs,14)),np.zeros((80,14))],-1);v[...,2]=zs+.006*np.sin(np.linspace(0,14,14)-f*1.6)*h;v=v.reshape(-1,3)
    if not cc:cc=malla('charco',v,rejilla(80,14,cu=True),fl)
    else:cc.data.vertices.foreach_set('co',v.ravel());cc.data.update()
    cc.hide_render=bool(h<=.02)
def pon_todo(f):
    pon_liquido(f);pon_hojuelas(f);pon_chorro(f)
    u=np.clip((f-(F1+3))/7,0,1);em.location=(.0,0,2.6*u**2.2);em.hide_render=bool(u>=1) # el embudo sale
    v=np.clip((f-(F1+8))/12,0,1);v=1-(1-v)**3;alza=(1-v)*1.9
    for o in tapa:o.location.z=alza;o.hide_render=bool(v<=0)
CAJA=(.24,.76,.10,.86) if _OR=='v' else (.345,.655,.0,.82)
json.dump({'n':N,'fps':FPS,'caja':CAJA},open(f'out/llena_{_OR}.json','w'))
for o in (bot,):o.location
r_=s.render;r_.use_border=True;r_.use_crop_to_border=True;r_.border_min_x,r_.border_max_x=CAJA[0],CAJA[1];r_.border_min_y,r_.border_max_y=1-CAJA[3],1-CAJA[2]
r_.use_persistent_data=True
os.makedirs(f'out/llena_{_OR}',exist_ok=True);d0,d1=(int(_A[4]),int(_A[5])) if len(_A)>5 else (0,N);pa=int(_A[6]) if len(_A)>6 else 1
for f in range(d0,d1,pa):
    p=f'out/llena_{_OR}/{f:03d}.png'
    if os.path.exists(p) and not os.environ.get('OTRA'):continue
    pon_todo(f/PC);render(p)
