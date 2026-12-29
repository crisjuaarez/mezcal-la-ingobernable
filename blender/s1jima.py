# la jima, cuadro por cuadro: s1jima.py escala muestras [desde hasta paso]   ·   s1jima.py placa v|h escala muestras
#   el jimador está parado a la derecha: la coa baja a la base de las pencas de enfrente, sigue por los lados y acaba en el cogollo.
#   Cada golpe corta solo las pencas que toca. Un solo video sirve para la toma vertical y la horizontal: comparten mundo y cámara.
import sys,os,json,math
_A=sys.argv[:];PLACA=_A[1]=='placa';_OR=_A[2] if PLACA else 'h';_q,_n=(_A[3],_A[4]) if PLACA else (_A[1],_A[2]);sys.argv=['s1.py',_OR,_q,_n,'x']
src=open('s1.py').read();i=src.rindex('render(');i=src.rindex('\n',0,i)+1;exec(compile(src[:i],'s1','exec'))
from mathutils import Matrix,Quaternion
from bpy_extras.object_utils import world_to_camera_view as w2c
FPS=24;borra=lambda o:[bpy.data.objects.remove(c,do_unlink=True) for c in list(o.children)+[o]]
borra(h);borra(co_);ESC=1.12;C=Vector((P[0],P[1],g(P[0],P[1])-.015));L=maguey(ESC,4,46,junta=False);R_=.165*ESC
rj=np.random.default_rng(77);cort=[x for x in L if not x[3]]
for e,_,_,seca in L:
    if seca:e.location=C
FR=math.atan2(-2.75-P[1],.05-P[0]) # hacia dónde está la cámara
rel=lambda a:(a-FR+math.pi)%(2*math.pi)-math.pi;gr=math.radians
nucleo=pina(R_,3,0,None,260,200);nucleo.rotation_euler=(.03,.05,.4)
# golpes: (de qué ángulo a cuál, de qué altura a cuál, segundos que dura). 0° es el frente, + es a la derecha
G_=[(-14,52,-1,.50,.80),(-58,-14,-1,.50,.74),(52,112,-1,.50,.70),(-118,-58,-1,.50,.62),(112,242,-1,.50,.54),(0,180,.50,.76,.54),(-180,0,.50,.76,.54),(-180,180,.76,2,.66)]
INI=.50;libre=set(range(len(cort)));plan=[];t=INI
for a0,a1,k0,k1,du in G_:
    ix=[i for i in libre if (a0<=math.degrees(rel(cort[i][1]))<a1 or a0<=math.degrees(rel(cort[i][1]))+360<a1) and k0<=cort[i][2]<k1];libre-=set(ix);am=(gr(a0+a1)/2)+FR;plan.append((t,du,ix,am,k0,k1));t+=du
assert not libre,libre
FINC=t;T=FINC+1.05;N=int(round(T*FPS));s.render.fps=FPS;s.frame_start,s.frame_end=0,N-1;print('CUADROS',N,'golpes',[len(p[2]) for p in plan])
def clave(o,f,loc,quat=None,esc=None):
    o.location=loc;o.keyframe_insert("location",frame=f)
    if quat is not None:o.rotation_mode='QUATERNION';o.rotation_quaternion=quat;o.keyframe_insert('rotation_quaternion',frame=f)
    if esc is not None:o.scale=(esc,)*3;o.keyframe_insert('scale',frame=f)
base=lambda k,ga:Vector((np.interp(k,[0,1],[.070,.008])*ESC*math.cos(ga),np.interp(k,[0,1],[.070,.008])*ESC*math.sin(ga),np.interp(k,[0,1],[.03,.19])*ESC))
dirp=rel(math.atan2(py-P[1],px-P[0]));pila={};BAJA=.52 # fracción del golpe en que el filo toca
for t0,du,ix,am,k0,k1 in plan:
    tc=t0+du*BAJA-(.055 if k0<0 and abs(rel(am))<1.2 else 0);orden=sorted(ix,key=lambda i:abs(rel(cort[i][1])-rel(am)))
    for n_,i in enumerate(orden):
        e,ga,k,_=cort[i];b=base(k,ga);ti=tc+.028*n_;D_=.46+.16*rj.random()+.10*(k>.5)
        a0=float(np.interp(k,[0,.18,.45,.75,1],[.34,.62,.98,1.30,1.54]))-.22 # inclinación media: es lo que gira para quedar acostada
        ra=rel(ga)+rj.normal()*.32
        if abs(ra)<.80:ra=math.copysign(.80+.55*rj.random(),ra) # el frente queda despejado: ahí se ve la piña
        if abs(ra-dirp)<.42:ra=dirp+math.copysign(.42+.25*rj.random(),ra-dirp)
        gf=FR+ra;sec=int(((gf%(2*math.pi))/(2*math.pi))*11);pila[sec]=pila.get(sec,0)+1;giro_=(ra-rel(ga)+math.pi)%(2*math.pi)-math.pi
        eje=Vector((-math.sin(ga),math.cos(ga),0));dist=R_*(1.0+.65*rj.random());fin=Vector((math.cos(gf)*dist,math.sin(gf)*dist,0));fin.z=g(P[0]+fin.x+.3*math.cos(gf),P[1]+fin.y+.3*math.sin(gf))-C.z+.018+.015*(pila[sec]-1);rol=rj.normal()*.35
        f0,f1=int(ti*FPS)-1,int((ti+D_+.22)*FPS)+2
        for fr in range(f0,min(f1,N)+1):
            v=fr/FPS-ti;u=min(max(v/D_,0),1);rb=.045*math.sin(min(max((v-D_)/.2,0),1)*math.pi) # al caer rebota un poco
            salto=.055*min(max(v/.10,0),1)*(1-u) # el golpe la avienta tantito hacia afuera
            q_=Quaternion(Vector((0,0,1)),giro_*u**1.2)@Quaternion(eje,a0*u**2.0-rb)@Quaternion(Vector((math.cos(ga),math.sin(ga),0)),rol*u);p_=b.lerp(fin,u**.85);p_.z=b.z+(fin.z-b.z)*u**2.2+.06*math.sin(math.pi*u)*(1-k*.6);p_+=Vector((math.cos(ga),math.sin(ga),.3))*salto
            clave(e,fr,C+p_-(q_@b),q_)
# la piña se descubre conforme se van las pencas
for fr in range(0,N,3):
    u=min(max((fr/FPS-INI-.3)/(FINC-INI-.5),0),1);clave(nucleo,fr,C+Vector((0,0,R_*(.62+.18*u))),None,.62+.38*u**.8)
# la coa: las manos quedan casi quietas y el filo busca la base de las pencas
c2=coa(0,0,0,0,0,2.4);c2.rotation_mode='QUATERNION';via=[];MANO=C+Vector((.60,-.62,1.22));cam=(Vector(s.camera.location)-C).normalized()
def meta(p): # dónde pega el filo en este golpe
    t0,du,ix,am,k0,k1=p;km=float(np.mean([cort[i][2] for i in ix]));ra=max(-1.25,min(1.35,rel(am)));a=FR+ra;esc=float(np.interp(km,[0,.6,1],[1.14,.74,.20]));z=float(np.interp(km,[.1,.3,.6,.9],[.30,.55,1.15,1.62]))
    if abs(rel(am))>1.9:z+=.75;esc=.5 # las de atrás se cortan por encima de la piña
    return C+Vector((math.cos(a)*R_*esc*1.02,math.sin(a)*R_*esc*1.02,R_*z))
metas=[meta(p) for p in plan];su=lambda u:u*u*(3-2*u)
def filo(t):
    """punta del filo, y cuánto está jalada hacia atrás"""
    if t<INI:u=su(max(0,t)/INI);return metas[0]+Vector((.10,-.06,.0))*(1-u),.30+.75*(1-u)
    for j,(t0,du,*_) in enumerate(plan):
        if t<t0+du:
            v=(t-t0)/du;act=metas[j];sig=metas[j+1] if j+1<len(plan) else act
            if v<BAJA*.62:return act,.30*su(min(1,v/(BAJA*.62)))*.25+.225 # levanta
            if v<BAJA:return act,.30*(1-((v-BAJA*.62)/(BAJA*.38))**2)-.0 # baja con fuerza
            if v<BAJA+.16:return act,-.03 # se queda clavada
            w=su((v-BAJA-.16)/(1-BAJA-.16));return act.lerp(sig,w),-.03+.255*w
    v=t-FINC;return metas[-1],.225+1.7*v**1.6
for fr in range(N):
    p_,ret=filo(fr/FPS);d=(MANO-p_).normalized();y_=(cam-d*cam.dot(d)).normalized();x_=y_.cross(d);m_=Matrix((x_,y_,d)).transposed().to_quaternion()
    if via and c2.rotation_quaternion.dot(m_)<0:m_.negate()
    pos=p_+d*ret;clave(c2,fr,pos,m_);via.append(pos+d*.09)
# astillas de penca que saltan en cada golpe
ma_=M('astilla');ma_=ma_.fin(ma_.mat(Base_Color=ma_.rampa(ma_.azar(),(0,'#dfe6bd'),(1,'#f6f3da')),Roughness=.5,Subsurface_Weight=.4,Subsurface_Radius=(.01,.01,.005)))
for j,(t0,du,*_) in enumerate(plan):
    for q in range(9):
        z_=.004+.007*rj.random();v_=np.array([[-1,-.5,0],[1,-.4,.1],[.8,.5,0],[-.9,.4,-.1],[0,0,.35],[0,0,-.3]])*z_*(1+.5*rj.random((6,3)));o=malla('astilla',v_,[(0,1,4),(1,2,4),(2,3,4),(3,0,4),(1,0,5),(2,1,5),(3,2,5),(0,3,5)],ma_,False)
        vel=Vector((rj.normal()*.55+.15,-.45-.5*rj.random(),.75+.8*rj.random()));tc=t0+du*BAJA;w_=Vector(rj.normal(size=3)).normalized();f0=int(tc*FPS)
        clave(o,max(f0-1,0),metas[j],Quaternion(w_,0),0)
        for fr in range(f0,min(f0+16,N)+1):
            v=max(0,fr/FPS-tc);x_=metas[j]+vel*v+Vector((0,0,-4.9*v*v));suelo_=g(x_.x,x_.y)+.004
            if x_.z<suelo_:x_.z=suelo_
            clave(o,fr,x_,Quaternion(w_,14*v),1 if fr>=tc*FPS else 0)
            if x_.z<=suelo_:break
for a_ in bpy.data.actions:
    for fc in getattr(a_,'fcurves',[]) or []:
        for kp in fc.keyframe_points:kp.interpolation='LINEAR'
s.render.use_motion_blur=True;s.render.motion_blur_shutter=.5
for o_ in [c2,*c2.children_recursive]:o_.cycles.use_motion_blur=False # la hoja va rápido: con barrido se ve como un disco transparente
pr=lambda q:(lambda v:(round(v.x,4),round(1-v.y,4)))(w2c(s,s.camera,q))
CAJA=(.215,.735,.0,.875) # del cuadro horizontal: x0,x1 y de arriba a abajo y0,y1
json.dump({'n':N,'fps':FPS,'caja':CAJA,'golpes':[round(p[0]+p[1]*BAJA,3) for p in plan],'via':[pr(q) for q in via],'corazon':pr(C+Vector((0,-R_*.6,R_*1.15)))},open(f'out/jima_{_OR}.json','w'))
r_=s.render
if PLACA:
    r_.use_motion_blur=False;s.frame_set(N-1);borra(c2);render(f'out/F1p_{_OR}.png');sys.exit()
r_.use_border=True;r_.use_crop_to_border=True;r_.border_min_x,r_.border_max_x=CAJA[0],CAJA[1];r_.border_min_y,r_.border_max_y=1-CAJA[3],1-CAJA[2]
if os.environ.get('CAJA'):CAJA=tuple(float(q) for q in os.environ['CAJA'].split(','));r_.border_min_x,r_.border_max_x,r_.border_min_y,r_.border_max_y=CAJA[0],CAJA[1],1-CAJA[3],1-CAJA[2] # otra parte del cuadro: a la izquierda también caen pencas
SAL=os.environ.get('SAL','out/jima');os.makedirs(SAL,exist_ok=True);d0,d1=(int(_A[3]),int(_A[4])) if len(_A)>4 else (0,N);pa=int(_A[5]) if len(_A)>5 else 1
for fr in range(d0,min(d1,N),pa):
    p=f'{SAL}/{fr:03d}.png'
    if os.path.exists(p) and not os.environ.get('OTRA'):continue
    s.frame_set(fr)
    if os.environ.get('SOLO'): # solo la ventana por donde pasa la coa; lo demás ya está renderizado (une_coa.py la pega)
        ps=[]
        for d_ in (-.3,0,.3):
            s.frame_set(fr,subframe=0) if d_==0 else s.frame_set(fr+(-1 if d_<0 else 0),subframe=(1+d_ if d_<0 else d_))
            for o_ in [c2,*c2.children_recursive]:
                if o_.type=='MESH':ps+=[w2c(s,s.camera,o_.matrix_world@Vector(b_)) for b_ in o_.bound_box]
        s.frame_set(fr);xs=[q.x for q in ps if q.z>0];ys=[q.y for q in ps if q.z>0]
        x0,x1,y0,y1=max(CAJA[0],min(xs)-.02),min(CAJA[1],max(xs)+.02),max(1-CAJA[3],min(ys)-.03),min(1-CAJA[2],max(ys)+.03)
        if x1-x0<.01 or y1-y0<.01:print('SIN COA',fr);json.dump(None,open(p+'.json','w'));continue
        r_.border_min_x,r_.border_max_x,r_.border_min_y,r_.border_max_y=x0,x1,y0,y1;json.dump([x0,x1,y0,y1],open(p+'.json','w'))
    render(p)
