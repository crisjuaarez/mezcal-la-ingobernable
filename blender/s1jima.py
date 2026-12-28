# la jima, cuadro por cuadro: s1jima.py v|h escala muestras [desde hasta]   ·   s1jima.py v|h escala muestras placa
#   la coa corta las pencas de afuera hacia el cogollo y queda la piña. Mismo maguey, misma luz y misma cámara que la toma fija.
import sys,os,json,math
_A=sys.argv[:];_OR=_A[1];sys.argv=['s1.py',_OR,_A[2],_A[3],'x']
src=open('s1.py').read();i=src.rindex('render(');i=src.rindex('\n',0,i)+1;exec(compile(src[:i],'s1','exec'))
from mathutils import Matrix,Quaternion
from bpy_extras.object_utils import world_to_camera_view as w2c
N,FPS=112,12;borra=lambda o:[bpy.data.objects.remove(c,do_unlink=True) for c in list(o.children)+[o]]
borra(h);borra(co_);ESC=1.12;C=Vector((P[0],P[1],g(P[0],P[1])-.015));L=maguey(ESC,4,46,junta=False)
rj=np.random.default_rng(77);cort=[x for x in L if not x[3]];cort.sort(key=lambda x:x[2]);tz=np.random.default_rng(5)
for e,_,_,seca in L:
    if seca:e.location=C
GOL=15;INI=6;PER=5 # golpes, primer golpe, cuadros entre golpe y golpe
grupos=np.array_split(np.arange(len(cort)),GOL);R_=.165*ESC
nucleo=pina(.165*ESC,3,0,None,260,200);nucleo.rotation_euler=(.03,.05,.4)
s.render.fps=FPS;s.frame_start,s.frame_end=0,N-1;pila={}
def clave(o,f,loc,quat=None,esc=None):
    o.location=loc;o.keyframe_insert("location",frame=fr)
    if quat is not None:o.rotation_mode='QUATERNION';o.rotation_quaternion=quat;o.keyframe_insert('rotation_quaternion',frame=f)
    if esc is not None:o.scale=(esc,)*3;o.keyframe_insert('scale',frame=f)
dirp=math.atan2(py-P[1],px-P[0])
for k_,gr in enumerate(grupos):
    tg=INI+k_*PER+2
    for n_,ix in enumerate(gr):
        e,ga,k,_=cort[ix];q=np.array([np.interp(k,[0,1],[.070,.008]),0,np.interp(k,[0,1],[.03,.19])])*ESC;b=Vector((q[0]*math.cos(ga),q[0]*math.sin(ga),q[2]));t0=tg+n_*.7;D_=8+2*rj.random()
        a0=float(np.interp(k,[0,.18,.45,.75,1],[.34,.62,.98,1.30,1.54]))-.22 # inclinación media: es lo que gira para quedar acostada
        dg=(ga-dirp+math.pi)%(2*math.pi)-math.pi;gf=ga+rj.normal()*.35+(.75*math.copysign(1,dg)*(1-abs(dg)/.8) if abs(dg)<.8 else 0);sec=int(((gf%(2*math.pi))/(2*math.pi))*9);pila[sec]=pila.get(sec,0)+1
        eje=Vector((-math.sin(ga),math.cos(ga),0));dist=R_*(.95+.55*rj.random());fin=Vector((math.cos(gf)*dist,math.sin(gf)*dist,0));fin.z=g(P[0]+fin.x+.3*math.cos(gf),P[1]+fin.y+.3*math.sin(gf))-C.z+.020+.017*(pila[sec]-1)
        for fr in range(int(t0)-1,int(t0+D_)+3):
            u=min(max((fr-t0)/D_,0),1);ca=u*u*(3-2*u) if False else u**1.8;rb=.05*math.sin(min(max((fr-t0-D_*.8)/3,0),1)*math.pi)
            q_=Quaternion(Vector((0,0,1)),(gf-ga)*u)@Quaternion(eje,(a0+rj.normal()*0)*ca+rb);p_=b.lerp(fin,u**.7);p_.z=b.z+(fin.z-b.z)*u**2.1+.05*math.sin(math.pi*u)*(1-k*.5)
            clave(e,fr,C+p_-(q_@b),q_)
for fr in range(0,N,4):
    u=min(max((fr-INI)/(GOL*PER),0),1);clave(nucleo,fr,C+Vector((0,0,R_*(.62+.18*u))),None,.62+.38*u**.8)
# la coa: el mango sale del cuadro, como si la trajera el jimador
c2=coa(0,0,0,0,0,2.1);c2.rotation_mode='QUATERNION';via=[]
sw=[1.,.55,.0,.22,.72]
for fr in range(N):
    j=min(max((fr-INI)//PER,0),GOL-1);fa=(fr-INI)-j*PER if fr>=INI else 0;k=j/(GOL-1);an=-1.18+.95*math.sin(j*2.1)+.12*math.sin(j*5.3)
    obj=Vector((math.cos(an)*R_*(1.02-.55*k),math.sin(an)*R_*(1.02-.55*k),R_*(.22+1.35*k)))
    d=Vector((.52+.10*math.sin(j*1.7),-.30,.80)).normalized();x_=Vector((d.y,-d.x,0)).normalized();y_=d.cross(x_);m_=Matrix((x_,y_,d)).transposed().to_quaternion()
    ret=(sw[fa] if 0<=fa<PER else 1.) if fr>=INI else 1.
    if j<GOL-1 and fa>=3 and fr>=INI: # se acomoda para el siguiente golpe
        kk=(j+1)/(GOL-1);a2=-1.18+.95*math.sin((j+1)*2.1)+.12*math.sin((j+1)*5.3);o2=Vector((math.cos(a2)*R_*(1.02-.55*kk),math.sin(a2)*R_*(1.02-.55*kk),R_*(.22+1.35*kk)));obj=obj.lerp(o2,(fa-2)/3)
    sale=max(0,fr-(INI+GOL*PER-2))/9;ent=max(0,(INI-fr)/INI)
    pos=C+obj+d*(.20*ret+1.6*sale**1.6+.55*ent**1.5);clave(c2,fr,pos,m_);via.append(pos+d*.10)
    c2.keyframe_insert("location",frame=fr)
for a_ in bpy.data.actions:
    for fc in getattr(a_,'fcurves',[]) or []:
        for kp in fc.keyframe_points:kp.interpolation='LINEAR'
s.render.use_motion_blur=True;s.render.motion_blur_shutter=.45
CAJA=(.0,.97,.16,.82) if _OR=='v' else (.20,.74,.02,.86) # x0,x1 y de arriba a abajo y0,y1
json.dump({'n':N,'fps':FPS,'caja':CAJA,'via':[(round(v.x,4),round(1-v.y,4)) for v in (w2c(s,s.camera,q) for q in via)],'corazon':(lambda v:(round(v.x,4),round(1-v.y,4)))(w2c(s,s.camera,C+Vector((0,-R_*.6,R_*1.15))))},open(f'out/jima_{_OR}.json','w'))
r_=s.render
if len(_A)>4 and _A[4]=='placa':
    s.render.use_motion_blur=False;s.frame_set(N-1);borra(c2);render(f'out/F1p_{_OR}.png');sys.exit()
r_.use_border=True;r_.use_crop_to_border=True;r_.border_min_x,r_.border_max_x=CAJA[0],CAJA[1];r_.border_min_y,r_.border_max_y=1-CAJA[3],1-CAJA[2]
os.makedirs(f'out/jima_{_OR}',exist_ok=True);d0,d1=(int(_A[4]),int(_A[5])) if len(_A)>5 else (0,N);pa=int(_A[6]) if len(_A)>6 else 1
for fr in range(d0,d1,pa):
    p=f'out/jima_{_OR}/{fr:03d}.png'
    if os.path.exists(p) and not os.environ.get('OTRA'):continue
    s.frame_set(fr);render(p)
