# vuelta completa de la tahona, cuadro por cuadro: s3loop.py v|h cuadros escala muestras [color|placa]
#   color: solo el recuadro donde anda la piedra, y su silueta exacta en out/giro_*.json · placa: la toma sin piedra, a tamaño completo
import sys,os
_OR,_N,q,spp=sys.argv[1],int(sys.argv[2]),sys.argv[3],sys.argv[4];_Q=sys.argv[5] if len(sys.argv)>5 else 'color';sys.argv=['s3.py',_OR,q,spp,'x']
src=open('s3.py').read();i=src.rindex('render(');i=src.rindex('\n',0,i)+1;exec(compile(src[:i],'s3','exec'))
from bpy_extras.object_utils import world_to_camera_view as w2c
r_=s.render;s.render.use_persistent_data=True;s.cycles.seed=3
def de_g(o):
    while o.parent:o=o.parent
    return o==g
mueve=[o for o in bpy.data.objects if o.type=='MESH' and de_g(o)]
if _Q=='placa':
    if os.environ.get('PARCHE'): # solo el recuadro de los aros
        P=[w2c(s,s.camera,o.matrix_world@Vector(b)) for o in mueve if o not in (w,eje) for b in o.bound_box];r_.use_border=True;r_.border_min_x,r_.border_max_x=min(v.x for v in P)-.03,max(v.x for v in P)+.03;r_.border_min_y,r_.border_max_y=min(v.y for v in P)-.05,max(v.y for v in P)+.03
    for o in mueve:o.hide_render=True
    render(os.environ.get('PARCHE') or f'out/F3p_{_OR}.png');sys.exit()
r_.use_border=True;r_.use_crop_to_border=False
import json;import numpy as np;S_={};VE={o.name:np.array([v.co[:] for v in o.data.vertices]+[]) for o in mueve}
D_=f'out/giro_{_OR}';os.makedirs(D_,exist_ok=True)
for _f in range(_N):
    p=f'{D_}/{_f:03d}.png';a=A0-2*math.pi*_f/_N;g.rotation_euler=(0,0,a);sp.rotation_euler=(0,0,-A0*(R-.12)/RW+2*2*math.pi*_f/_N);bpy.context.view_layer.update()
    P=[w2c(s,s.camera,o.matrix_world@Vector(b)) for o in mueve for b in o.bound_box]+[w2c(s,s.camera,Vector((x_,y_,.05))) for x_,y_ in [((R-.12)*math.cos(a)+dx,(R-.12)*math.sin(a)+dy) for dx in (-.75,.75) for dy in (-.75,.75)]]
    m_=.02;r_.border_min_x,r_.border_max_x=max(0,min(v.x for v in P)-m_),min(1,max(v.x for v in P)+m_);r_.border_min_y,r_.border_max_y=max(0,min(v.y for v in P)-m_),min(1,max(v.y for v in P)+m_)
    S_[_f]=[[(round(v.x,5),round(1-v.y,5)) for v in (w2c(s,s.camera,o.matrix_world@Vector(c)) for c in VE[o.name][::max(1,len(VE[o.name])//900)])] for o in mueve]
    if not os.path.exists(p):render(p)
json.dump(S_,open(f'out/giro_{_OR}.json','w'))
