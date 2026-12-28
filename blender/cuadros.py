# cuadros.py jima|llena v|h : arma el video que corre una vez sobre la placa. Arriba va el color, abajo la máscara.
#   La máscara tiene la orilla difuminada para que no se note el recorte, y al final se apaga: queda la toma fija, a toda su nitidez.
import cv2,numpy as np,subprocess,sys,glob,os,json
SITIO=os.environ.get('SITIO',os.path.dirname(os.path.abspath(__file__))+'/../public/')
n,o=sys.argv[1:3];J=json.load(open(f'out/{n}_{o}.json'));x0,x1,y0,y1=J['caja'];f=sorted(glob.glob(f'out/{n}_{o}/*.png'));N=J['n']
assert len(f)==N or '--prueba' in sys.argv,(len(f),N)
h,w=(k//2*2 for k in cv2.imread(f[0]).shape[:2]);D=10 # cuadros que tarda en apagarse
def orilla(L,a,b,k):t=np.arange(L)/L;s=lambda q:np.clip(q,0,1)**2*(3-2*np.clip(q,0,1));return (s(t/k) if a else np.ones(L))*(s((1-t)/k) if b else np.ones(L))
m=np.outer(orilla(h,y0>.001,y1<.999,.07),orilla(w,x0>.001,x1<.999,.08))
if n=='llena' and o=='v':m*=np.clip((np.arange(h)/h-.24)/.16,0,1)[:,None] # en el teléfono el chorro pasaría por detrás del título
# dónde cae el recorte, al pixel: se busca el último cuadro dentro de la toma fija para que al apagarse no se vea doble
P=cv2.imread({'jima':f'out/F1p_{o}.png','llena':f'out/F6_{o}.png'}[n]);W8,H8=(720,1280) if o=='v' else (1382,864);P=cv2.resize(P,(W8,H8),interpolation=cv2.INTER_AREA);u=cv2.imread(f[-1])[:h,:w]
_,ok,_,(px,py)=cv2.minMaxLoc(cv2.matchTemplate(P,u,cv2.TM_CCOEFF_NORMED));print('encaje',n,o,round(ok,4),(px,py),(round(x0*W8,1),round(y0*H8,1)))
json.dump([round(px/W8,5),round(py/H8,5),round(w/W8,5),round(h/H8,5)],open(f'out/zona_{n}_{o}.json','w'))
p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{w}x{2*h}','-r',str(J['fps']),'-i','-','-c:v','libx264','-preset','slow','-crf','23','-g','12','-pix_fmt','yuv420p','-movflags','+faststart','-an',f'{SITIO}img/{n}-{o}.mp4'],stdin=subprocess.PIPE)
for k,q in enumerate(f):
    i=cv2.imread(q)[:h,:w];a=np.clip((len(f)-1-k)/D,0,1);g=(m*255*a).astype(np.uint8);p.stdin.write(np.vstack([i,cv2.cvtColor(g,cv2.COLOR_GRAY2BGR)])[...,::-1].tobytes())
p.stdin.close();p.wait();print(n,o,len(f),w,h,os.path.getsize(f'{SITIO}img/{n}-{o}.mp4')//1024,'KB')
