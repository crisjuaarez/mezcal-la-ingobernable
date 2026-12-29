# une_coa.py : pega en cada cuadro del corte la ventana de la coa, renderizada aparte sin barrido (s1jima.py con SOLO=1 y SAL=out/jima2).
#   Así la hoja se ve de metal al pausar, sin volver a renderizar el cuadro completo. Deja el original en out/jima0 y el resultado en out/jima.
import cv2,numpy as np,json,glob,os,shutil,sys
J=json.load(open('out/jima_h.json'));X0,X1,Y0,Y1=J['caja'];VER='--ver' in sys.argv
if not os.path.isdir('out/jima0'):shutil.copytree('out/jima','out/jima0')
n=0
for f in sorted(glob.glob('out/jima2/*.png')):
    b=json.load(open(f+'.json'))
    if not b:continue
    o=cv2.imread(f.replace('jima2','jima0'));v=cv2.imread(f);h,w=o.shape[:2];W,H=w/(X1-X0),h/(Y1-Y0)
    x0,y0=b[0]*W-X0*W,(1-b[3])*H-Y0*H;x1,y1=b[1]*W-X0*W,(1-b[2])*H-Y0*H
    # la ventana, en su tamaño dentro del cuadro, con la orilla difuminada
    ix0,iy0,ix1,iy1=[int(round(q)) for q in (x0,y0,x1,y1)];v=cv2.resize(v,(ix1-ix0,iy1-iy0),interpolation=cv2.INTER_AREA)
    a,c,d,e=max(ix0,0),max(iy0,0),min(ix1,w),min(iy1,h);v=v[c-iy0:e-iy0,a-ix0:d-ix0];hh,ww=v.shape[:2]
    # encaje fino: las dos traen el mismo fondo
    m=np.ones((hh,ww),np.float32);k=max(6,min(hh,ww)//14)
    r=lambda L,s,t:np.minimum(np.minimum(1,(np.arange(L)+1)/k) if s else np.ones(L),np.minimum(1,(L-np.arange(L))/k) if t else np.ones(L))
    m*=np.outer(r(hh,c>0,e<h),r(ww,a>0,d<w)).astype(np.float32);m=m[...,None]
    z=o[c:e,a:d].astype(np.float32);print(os.path.basename(f),(a,c,d,e),'fondo',round(float(np.median(np.abs(z-v))),2)) if n%12==0 else 0
    o[c:e,a:d]=(v*m+z*(1-m)).round().astype(np.uint8);cv2.imwrite(('/tmp/une_%s' if VER else 'out/jima/%s')%os.path.basename(f),o);n+=1
print('pegados',n)
