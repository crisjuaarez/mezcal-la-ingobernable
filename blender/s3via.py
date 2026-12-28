# trayectoria de la tahona en pantalla, para que la etiqueta la siga: s3via.py → out/via.json {v:[24 puntos], h:[…]}
import sys,json,subprocess,os
if len(sys.argv)==1:
    d={}
    for o in 'vh':subprocess.run(['python3','s3via.py',o],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);d[o]=json.load(open(f'/tmp/via_{o}.json'))
    json.dump(d,open('out/via.json','w'));print(d['v'][:3],d['h'][:3]);sys.exit()
_OR=sys.argv[1];sys.argv=['s3.py',_OR,'.1','1','x'];src=open('s3.py').read();i=src.rindex('render(');i=src.rindex('\n',0,i)+1;exec(compile(src[:i],'s3','exec'))
from bpy_extras.object_utils import world_to_camera_view as w2c
bpy.context.view_layer.update();l=[]
for k in range(24):
    a=A0-2*math.pi*k/24;p=w2c(s,s.camera,Vector(((R-.12)*math.cos(a),(R-.12)*math.sin(a),RW+.40)));l.append([round(p[0],4),round(1-p[1],4)])
json.dump(l,open(f'/tmp/via_{_OR}.json','w'))
