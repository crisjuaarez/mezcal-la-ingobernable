# giro.py v|h : arma el video de la tahona. Arriba va el color, abajo la máscara: silueta exacta de la piedra y el eje, más la sombra que echan sobre la placa
import cv2,numpy as np,subprocess,sys,glob,os,json
SITIO=os.environ.get('SITIO',os.path.dirname(os.path.abspath(__file__))+'/../public/')
o=sys.argv[1];X,Y,W,H={'v':(0,.38,1,.46),'h':(.06,.22,.92,.64)}[o];FPS=20
f=sorted(glob.glob(f'out/giro_{o}/*.png'));n=int(sys.argv[2]) if len(sys.argv)>2 else len(f);S=json.load(open(f'out/giro_{o}.json')) if os.path.exists(f'out/giro_{o}.json') else None
h0,w0=cv2.imread(f[0]).shape[:2];P=cv2.resize(cv2.imread(f'out/F3p_{o}.png'),(w0,h0),interpolation=cv2.INTER_AREA)
x0,y0=round(X*w0),round(Y*h0);w,h=round(W*w0)//2*2,round(H*h0)//2*2;x0=min(x0,w0-w)
p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{w}x{2*h}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','slow','-crf','24','-pix_fmt','yuv420p','-movflags','+faststart','-an',f'{SITIO}img/tahona-{o}.mp4'],stdin=subprocess.PIPE)
lum=lambda i:cv2.GaussianBlur(i.astype(np.float32),(0,0),13*h0/864) # la sombra es suave: se compara sin el detalle de la paja
Pl=lum(P)
for k in range(n):
    F=cv2.imread(f[k]);hay=cv2.erode((F.max(2)>0).astype(np.uint8),np.ones((3,3)));hay=cv2.morphologyEx(cv2.copyMakeBorder(hay,9,9,9,9,cv2.BORDER_REPLICATE),cv2.MORPH_CLOSE,np.ones((9,9)))[9:-9,9:-9];F=np.where(hay[...,None]>0,F,P)
    g=np.zeros((h0,w0),np.uint8)
    for Q in S[str(k)]:
        q=cv2.convexHull((np.array(Q,np.float32)*(w0,h0)*16).astype(np.int32));cv2.fillConvexPoly(g,q,255,cv2.LINE_AA,4)
    g=cv2.dilate(g,np.ones((3,3)));d=np.abs(lum(F)-Pl).max(2);s=np.clip((d-4)/10,0,1)*255;s=s*cv2.GaussianBlur(cv2.erode(hay,np.ones((25,25))).astype(np.float32),(0,0),6)
    m=np.maximum(g,s).clip(0,255).astype(np.uint8)
    F=np.where(cv2.dilate(m,np.ones((9,9)))[...,None]>0,F,P) # lo que no se mueve queda quieto
    q=np.vstack([F[y0:y0+h,x0:x0+w],cv2.cvtColor(m[y0:y0+h,x0:x0+w],cv2.COLOR_GRAY2BGR)]);p.stdin.write(q[...,::-1].tobytes())
    if k==int(os.environ.get('VER',-1)):cv2.imwrite('/tmp/giro.png',q)
p.stdin.close();p.wait();print(n,w,h,os.path.getsize(f'{SITIO}img/tahona-{o}.mp4')//1024,'KB')
