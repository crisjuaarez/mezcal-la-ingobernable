import cv2,numpy as np,potrace
m=cv2.imread('ref/mask.png',0)
n,l,s,_=cv2.connectedComponentsWithStats(m)
out=np.zeros_like(m)
for k in range(1,n):
    c=(l==k).astype(np.uint8)*255
    if s[k,4]>300000: # G y caballo: cerrar muescas
        r=41 if s[k,2]>1000 else 5
        ker=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(r,r))
        c=cv2.morphologyEx(cv2.copyMakeBorder(c,60,60,60,60,cv2.BORDER_CONSTANT),cv2.MORPH_CLOSE,ker)[60:-60,60:-60] if s[k,2]>1000 else c
    out=np.maximum(out,c)
out=cv2.GaussianBlur(out,(0,0),4);out=out>127
ys,xs=np.where(out);x0,y0,h=xs.min(),ys.min(),ys.max()-ys.min();k=1000/h
p=potrace.Bitmap(~out).trace(turdsize=200,alphamax=1.15,opttolerance=1.2)
f=lambda q:f'{(q.x-x0)*k:.1f},{(q.y-y0)*k:.1f}'
d=''
for c in p:
    d+='M'+f(c.start_point)
    for g in c.segments: d+=('L'+f(g.c)+'L'+f(g.end_point)) if g.is_corner else ('C'+f(g.c1)+' '+f(g.c2)+' '+f(g.end_point))
    d+='Z'
w=(xs.max()-x0)*k
open('tex/logo.txt','w').write(d);open('tex/logo.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} 1000"><path d="{d}"/></svg>');print(len(d),w)
