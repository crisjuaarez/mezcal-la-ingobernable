# une_izq.py: la franja de la izquierda, donde también caen pencas, se renderiza aparte (CAJA=.10,.235,.46,.875 SAL=out/jizq python3 s1jima.py .9 8 20 161)
#   y aquí se pega a los cuadros de la jima; más arriba nada se mueve y va la toma fija.
import cv2,numpy as np,json,os,glob
J=json.load(open('out/jima_h.json'));X0,X1,Y0,Y1=.215,.735,0,.875;x0,x1,y0,y1=.10,.235,.46,.875
ch=cv2.imread('out/jimac/160.png');E=ch.shape[1]/(X1-X0);F=ch.shape[0]/(Y1-Y0);W=round((X1-x0)*E);H=ch.shape[0]
P=cv2.imread('out/F1p_h.png');P=cv2.resize(P,(round(E),round(F)),interpolation=cv2.INTER_AREA).astype(np.float32);px=round(x0*E);base=P[:H,px:px+W]
os.makedirs('out/jima',exist_ok=True);ox=W-ch.shape[1];h0=round(y0*F)
s=lambda q:np.clip(q,0,1)**2*(3-2*np.clip(q,0,1))
for k in range(J['n']):
    c=cv2.imread(f'out/jimac/{k:03d}.png').astype(np.float32);t=cv2.imread(f'out/jizq/{max(k,20):03d}.png').astype(np.float32);f=base.copy();th,tw=t.shape[:2];th=min(th,H-h0)
    a=s((np.arange(th)/th)/.10)[:,None,None];f[h0:h0+th,:tw]=f[h0:h0+th,:tw]*(1-a)+t[:th]*a
    n=tw-ox;m=np.ones((H,ch.shape[1],1),np.float32);m[:,:n]=s(np.linspace(0,1,n))[None,:,None];f[:,ox:]=f[:,ox:]*(1-m)+c*m
    cv2.imwrite(f'out/jima/{k:03d}.png',f.clip(0,255).astype(np.uint8))
J['caja']=[x0,X1,Y0,Y1];json.dump(J,open('out/jima_h.json','w'));print(f.shape)
