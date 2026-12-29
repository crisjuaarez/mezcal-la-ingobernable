# convierte renders a WebP y escribe las coordenadas para la página
import cv2,numpy as np,json,os,glob,base64,sys
from PIL import Image
SITIO=os.environ.get('SITIO',os.path.dirname(os.path.abspath(__file__))+'/../public/');D=SITIO+'img/';prov='--prov' in sys.argv
def web(i,p,q=80):Image.fromarray(cv2.cvtColor(i,cv2.COLOR_BGRA2RGBA if i.shape[2]==4 else cv2.COLOR_BGR2RGB)).save(D+p,'WEBP',quality=q,method=6)
LQ={};AN={}
def dora(i,meta=40,k=.38):
    """gradación: los naranjas del rebote de oro sobre oro vuelven al amarillo del oro de 24K"""
    h=cv2.cvtColor(i.astype(np.float32)/255,cv2.COLOR_BGR2HSV);H=h[...,0].copy();H=np.where(H>200,H-360,H);N=np.where(H<meta,meta-(meta-H)*k,H);h[...,0]=np.where(N<0,N+360,N);h[...,1]*=np.where(H<30,.92,1)
    o=cv2.cvtColor(h,cv2.COLOR_HSV2BGR)*255;y=lambda x:(x*[.0722,.7152,.2126]).sum(-1,keepdims=True);return np.clip(o*(y(i.astype(float))+4)/(y(o)+4)*.5+o*.5,0,255).astype(np.uint8)
def postigo(i,o):
    # las rendijas de la ventana del molino: luz tibia de tarde con su resplandor, no un blanco plano
    H,W=i.shape[:2];x0,x1,y0,y1=(.26,.46,.0,.30) if o=='h' else (.0,.42,.18,.42);m=np.zeros((H//4,W//4),np.float32);m[int(y0*H/4):int(y1*H/4),int(x0*W/4):int(x1*W/4)]=1;m=cv2.resize(cv2.GaussianBlur(m,(0,0),9),(W,H))
    f=i.astype(np.float32);l=f.min(2);k=np.clip((l-60)/50,0,1)*m;e=max(3,round(W/2300*5)|1);d=cv2.GaussianBlur(cv2.dilate(k,np.ones((e,e))),(0,0),W/2300*1.2)
    r=f*(1-d[...,None]*np.array([.44,.13,.0],np.float32)) # el blanco pasa a luz de tarde
    g=sum(cv2.resize(cv2.GaussianBlur(cv2.resize(k,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),s*W/2300),(W,H))*a for s,a in ((5,.7),(18,1.1),(60,1.3)))
    r=255-(255-r)*(1-np.clip(g,0,1)[...,None]*np.array([.08,.30,.68],np.float32));return np.clip(r,0,255).astype(np.uint8)
VENTANA={'h':[(.5278,.5474),(.6571,.5474),(.6488,.7479),(.5348,.7479)],'v':[(.5631,.6198),(.7953,.6198),(.7828,.7500),(.5723,.7500)]} # el corte de la tina en cada toma de s5.py
def agua(i,o):
    # el agua fría: el render la da verdosa por la madera de atrás; se aclara y se enfría, sin tocar el serpentín
    H,W=i.shape[:2];h=cv2.cvtColor(i.astype(np.float32)/255,cv2.COLOR_BGR2HSV);H_=np.where(h[...,0]>300,h[...,0]-360,h[...,0]);m=np.zeros((H,W),np.uint8);cv2.fillConvexPoly(m,np.array([(round(x*W),round(y*H)) for x,y in VENTANA[o]],np.int32),1)
    cobre=cv2.dilate(cv2.morphologyEx(((H_<34)&(h[...,1]>.40)).astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8)),np.ones((3,3),np.uint8));k=cv2.GaussianBlur((m*(1-cobre)).astype(np.float32),(0,0),W/2300*1.3)[...,None]
    l=cv2.GaussianBlur(h[...,2],(0,0),W/2300*10);v=np.clip((h[...,2]*.70+l*.30)*1.30+.02,0,1);n=cv2.cvtColor(np.dstack([np.full_like(v,190),np.clip(.36-.24*v,.06,1),v]).astype(np.float32),cv2.COLOR_HSV2BGR)*255;return np.clip(i*(1-k*.80)+n*k*.80,0,255).astype(np.uint8)
def fuente(e,o):
    for p in (f'out/F{e}_{o}.png',f'out/s{e}_{o}.png'):
        if os.path.exists(p):return p
for e in range(1,7):
    for o in 'vh':
        p=fuente(e,o);W,H=(900,1600) if o=='v' else (1728,1080);i=cv2.imread(p)
        if i.shape[1]<W:i=cv2.resize(i,(W,H),interpolation=cv2.INTER_CUBIC) # las tomas grandes se quedan a su tamaño: así se ven nítidas en pantallas densas
        if e==3:i=postigo(i,o)
        if e==5:i=agua(i,o)
        n=f'e{e}-{o}';web(i,n+'.webp',86 if e in (1,6) else 78);t=cv2.GaussianBlur(cv2.resize(i,(W//60,H//60),interpolation=cv2.INTER_AREA),(0,0),.7);Image.fromarray(t[...,::-1]).save('/tmp/l.webp','WEBP',quality=40,method=6);LQ[n]=base64.b64encode(open('/tmp/l.webp','rb').read()).decode()
        z=cv2.resize(cv2.imread(f'out/Z{e}_{o}.png'),(W//4,H//4),interpolation=cv2.INTER_AREA)
        if e==1:z=cv2.GaussianBlur(cv2.dilate(z,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(23,23))),(0,0),5) # el mango de la coa es delgado: se mueve entero, sin doblarse
        web(z,n+'-z.webp',70);AN[n]=json.load(open(f'out/Z{e}_{o}.json'))
        b=f'out/G{e}_{o}.png'
        if os.path.exists(b):g=cv2.imread(b);g=agua(g,o) if e==5 else g;web(cv2.resize(g,(W//2,H//2),interpolation=cv2.INTER_AREA),n+'-b.webp',74)
for o in 'vh': # la tahona sin piedra, para que el video la haga girar encima
    if os.path.exists(f'out/F3p_{o}.png'):
        i=postigo(cv2.imread(f'out/F3p_{o}.png'),o);H,W=i.shape[:2];web(i,f'e3-{o}-b.webp',78);web(cv2.resize(cv2.imread(f'out/Z3p_{o}.png'),(W//4,H//4),interpolation=cv2.INTER_AREA),f'e3-{o}-bz.webp',70)
for o in 'vh': # la jima terminada, sin coa: es donde acaba el video
    if os.path.exists(f'out/F1p_{o}.png'):
        i=cv2.imread(f'out/F1p_{o}.png');W,H=(900,1600) if o=='v' else (1728,1080);web(i,f'e1-{o}-b.webp',86);z=cv2.resize(cv2.imread(f'out/Z1p_{o}.png'),(W//4,H//4),interpolation=cv2.INTER_AREA);web(cv2.GaussianBlur(cv2.dilate(z,np.ones((9,9))),(0,0),3),f'e1-{o}-bz.webp',70)
        J=json.load(open(f'out/jima_{o}.json'));AN[f'e1-{o}'].update(via=J['via'],corazon=J['corazon'])
for o in 'vh':
    if os.path.exists(f'out/M_{o}.png'):
        m=cv2.imread(f'out/M_{o}.png');m=cv2.erode(cv2.resize(m,(360,640) if o=='v' else (690,432),interpolation=cv2.INTER_AREA),np.ones((3,3)));Image.fromarray(m[...,::-1]).save(D+f'e6-{o}-m.webp','WEBP',lossless=True,method=6)
i=cv2.imread(fuente(6,'h'));i=cv2.GaussianBlur(cv2.resize(i[0:900],(960,500),interpolation=cv2.INTER_AREA),(0,0),9);web((i*.55).astype(np.uint8),'ambiente.webp',60)
i=cv2.resize(cv2.imread(fuente(6,'h')),(1728,1080));Image.fromarray(cv2.resize(i[70:977],(1200,630),interpolation=cv2.INTER_AREA)[...,::-1]).save(D+'og.jpg',quality=84,optimize=True,progressive=True)
def pon(src,dst,w=None,q=80,crop=None,tono=lambda i:i):
    if not os.path.exists(src):return
    i=cv2.imread(src,-1)
    if crop:x0,y0,x1,y1=crop;h,w0=i.shape[:2];i=i[int(y0*h):int(y1*h),int(x0*w0):int(x1*w0)]
    if w and w!=i.shape[1]:i=cv2.resize(i,(w,round(i.shape[0]*w/i.shape[1])),interpolation=cv2.INTER_AREA)
    web(tono(i),dst,q)
for ed in ('oro','plata','rosa'):
    pon(f'out/P_bot_{ed}.png' if os.path.exists(f'out/P_bot_{ed}.png') else f'out/p2_{ed}.png',f'bot-{ed}.webp',720,82);pon(f'out/P_mac_{ed}.png' if os.path.exists(f'out/P_mac_{ed}.png') else 'out/t_a.png',f'mac-{ed}.webp',840,78,tono=dora if ed=='oro' else (lambda i:i));pon(f'out/P_ab_{ed}.png' if os.path.exists(f'out/P_ab_{ed}.png') else 'out/abierta_oro.png',f'ab-{ed}.webp',1080,80)
for a,b,c in (('llavero','llavero','t_b'),('caballitos','caballitos','t_c'),('botana','botana','t_d')):pon(f'out/P_{a}.png' if os.path.exists(f'out/P_{a}.png') else f'out/{c}.png',b+'.webp',400,80)
for a in ('caja','pers'):pon(f'out/P_{a}.png' if os.path.exists(f'out/P_{a}.png') else f'out/caja_{a}.png',a+'.webp',1080,80)
for n,e in (('jima',1),('fer',4),('llena',6)):
    for o in 'vh':
        if os.path.exists(f'out/zona_{n}_{o}.json'):AN[f'e{e}-{o}']['zona']=json.load(open(f'out/zona_{n}_{o}.json'))
for o in 'vh': # donde se ven caer las hojuelas, abajo a un lado de la etiqueta
    q=AN[f'e6-{o}']['oro'];AN[f'e6-{o}']['entran']=[q[0][k]*.27+q[1][k]*.73+.075*(q[2][k]-q[1][k]) for k in (0,1)]
if os.path.exists('out/via.json'):
    for o,l in json.load(open('out/via.json')).items():AN[f'e3-{o}']['via']=l
AN['bot']=json.load(open('out/Zbot.json'))
# fermentación: puestas a mano sobre la toma ya cocida, para que cada etiqueta caiga en lo que nombra (burbuja, fibra, jugo)
AN['e4-v'].update(espuma=[.5926,.5658],bagazo=[.72,.597],azucar=[.43,.622],alcohol=[.56,.652])
AN['e4-h'].update(espuma=[.559,.374],bagazo=[.37,.443],azucar=[.43,.508],alcohol=[.56,.555])
if os.path.exists('out/caja_pers.json'):AN['pers']=[[x,round(1-y,5)] for x,y in json.load(open('out/caja_pers.json'))]
R=lambda v:[R(x) for x in v] if isinstance(v,list) else {k:R(x) for k,x in v.items()} if isinstance(v,dict) else round(v,4)
open(SITIO+'js/datos3d.js','w').write('/* Generado por blender/empaca.py: miniaturas borrosas (LQ) y anclas 3D proyectadas a cada toma (ANC). */\nconst LQ='+json.dumps(LQ,separators=(',',':'))+',\nANC='+json.dumps(R({k:({a:b for a,b in v.items()} if isinstance(v,dict) else v) for k,v in AN.items()}),separators=(',',':'))+';')
print(sum(os.path.getsize(f) for f in glob.glob(D+'*'))//1024,'KB','');[print(os.path.basename(f),os.path.getsize(f)//1024) for f in sorted(glob.glob(D+'*')) if '-z' not in f]
