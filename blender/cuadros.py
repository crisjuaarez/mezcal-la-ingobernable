# cuadros.py jima | fer | llena v|h : arma el video que se pega sobre la toma fija. Arriba va el color, abajo la máscara.
#   La máscara deja pasar solo lo que de verdad se mueve: lo demás (la etiqueta, la madera, el cerro) se ve de la toma fija, a toda su nitidez.
#   jima y fer comparten cámara entre las dos orientaciones: es un solo video, y aquí se calcula en qué parte de cada toma cae.
import cv2,numpy as np,subprocess,sys,glob,os,json
SITIO=os.environ.get('SITIO',os.path.dirname(os.path.abspath(__file__))+'/../public/');PR='--prueba' in sys.argv
n=sys.argv[1];o=sys.argv[2] if n=='llena' else None;dir_={'jima':'out/jima','fer':'out/fer','llena':f'out/llena_{o}'}[n]
J=json.load(open(f'out/{n}_{o or "h"}.json'));x0,x1,y0,y1=J['caja'];f=sorted(glob.glob(dir_+'/*.png'));N=J['n'];assert len(f)==N or PR,(len(f),N)
h,w=(k//2*2 for k in cv2.imread(f[0]).shape[:2]);lee=lambda k:cv2.imread(f[min(max(k,0),len(f)-1)])[:h,:w];H8,W8=[round(a/(b1-b0)) for a,b0,b1 in ((cv2.imread(f[0]).shape[0],y0,y1),(cv2.imread(f[0]).shape[1],x0,x1))]
def orilla(L,a,b,k):t=np.arange(L)/L;s=lambda q:np.clip(q,0,1)**2*(3-2*np.clip(q,0,1));return (s(t/k) if a else np.ones(L))*(s((1-t)/k) if b else np.ones(L))
m=np.outer(orilla(h,y0>.001,y1<.999,.05),orilla(w,x0>.001,x1<.999,.05)).astype(np.float32)
if n=='llena' and o=='v':m*=np.clip((np.arange(h)/h-.24)/.16,0,1).astype(np.float32)[:,None] # en el teléfono el chorro pasaría por detrás del título
# lo que cambia contra el cuadro de referencia
suave=lambda i:cv2.GaussianBlur(i,(0,0),1.2)
def cambia(a,b,u):
    d=cv2.absdiff(suave(a),suave(b)).max(2);k=(d>u).astype(np.uint8)*255;k=cv2.morphologyEx(k,cv2.MORPH_OPEN,np.ones((2,2),np.uint8));k=cv2.morphologyEx(k,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11)));return cv2.dilate(k,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
ref=lee(N-1);U={'jima':9,'llena':8,'fer':9}[n]
if n=='fer':
    ref=np.mean([lee(k).astype(np.float32) for k in range(0,len(f),max(1,len(f)//16))],0).astype(np.uint8);T=np.maximum.reduce([cambia(lee(k),ref,U) for k in range(len(f))]);T=cv2.morphologyEx(T,cv2.MORPH_CLOSE,np.ones((41,41),np.uint8));C,_=cv2.findContours(T,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);cv2.drawContours(T,C,-1,255,-1);K=[T]*len(f)
else:
    K=[cambia(lee(k),ref,U) for k in range(len(f))];K=[np.maximum.reduce([K[max(k-1,0)],K[k],K[min(k+1,len(K)-1)]]) for k in range(len(K))]
# dónde cae en cada toma
def zona(oo,q):json.dump([round(float(v),5) for v in q],open(f'out/zona_{n}_{oo}.json','w'));print('zona',n,oo,[round(float(v),4) for v in q])
if n=='llena':
    P=cv2.imread(f'out/F6_{o}.png');P=cv2.resize(P,(W8,H8),interpolation=cv2.INTER_AREA);_,ok,_,(px,py)=cv2.minMaxLoc(cv2.matchTemplate(P,ref,cv2.TM_CCOEFF_NORMED));print('encaje',round(ok,4),(px,py),(round(x0*W8,1),round(y0*H8,1)));zona(o,(px/W8,py/H8,w/W8,h/H8))
else:
    P=cv2.imread({'jima':'out/F1p_h.png','fer':'out/F4_h.png'}[n]);P=cv2.resize(P,(W8,H8),interpolation=cv2.INTER_AREA);_,ok,_,(px,py)=cv2.minMaxLoc(cv2.matchTemplate(P,ref,cv2.TM_CCOEFF_NORMED));print('encaje',round(ok,4),(px,py),(round(x0*W8,1),round(y0*H8,1)));Z=(px/W8,py/H8,w/W8,h/H8);zona('h',Z)
    # misma cámara, otro encuadre: de una toma a la otra solo hay escala y corrimiento
    pts=lambda oo:np.array(json.load(open(f'out/jima_{oo}.json'))['via'] if n=='jima' else json.load(open(f'out/Z4_{oo}.json'))['boca'],float);a,b=pts('h'),pts('v')
    def ajusta(p,q):A=np.stack([p,np.ones_like(p)],1);s,r=np.linalg.lstsq(A,q,rcond=None)[0];print('  error',np.abs(A@[s,r]-q).max().round(5));return s,r
    (sx,rx),(sy,ry)=ajusta(a[:,0],b[:,0]),ajusta(a[:,1],b[:,1]);zona('v',(Z[0]*sx+rx,Z[1]*sy+ry,Z[2]*sx,Z[3]*sy))
D=0 if n=='fer' else 14 # cuadros que tarda en apagarse
nom=f'{n}-{o}' if o else n;env=dict(os.environ,SANDBOX_FFMPEG_VERYFAST_FOR_NAMED_PRESET='0')
p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{w}x{2*h}','-r',str(J['fps']),'-i','-','-c:v','libx264','-preset','slow','-crf',os.environ.get('CRF','25'),'-g',str(J['fps']),'-pix_fmt','yuv420p','-movflags','+faststart','-an',f'{SITIO}img/{nom}.mp4'],stdin=subprocess.PIPE,env=env)
for k in range(len(f)):
    i=lee(k);a=min(1,max(0,(len(f)-1-k)/D)) if D else 1;g=cv2.GaussianBlur(K[k],(0,0),3.2).astype(np.float32)*m*a;q=(cv2.GaussianBlur(cv2.dilate(K[k],np.ones((9,9),np.uint8)),(0,0),3).astype(np.float32)/255)[...,None] # lo que no se ve se queda quieto: pesa menos
    i=(i*q+ref*(1-q)).astype(np.uint8);p.stdin.write(np.vstack([i,cv2.cvtColor(g.astype(np.uint8),cv2.COLOR_GRAY2BGR)])[...,::-1].tobytes())
p.stdin.close();p.wait();print(nom,len(f),w,h,os.path.getsize(f'{SITIO}img/{nom}.mp4')//1024,'KB')
