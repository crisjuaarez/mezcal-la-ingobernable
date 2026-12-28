# Laurel de la botella: hojas sueltas, en punta y con nervio, sobre un tallo delgado (como el realce de la botella real).
# hojas.png → R: máscara · G: tono (0 cobre oscuro, 255 dorado) · B: nervio.   lineas.png → solo el filo del escudo.
import cv2,numpy as np
W,H=2800,3000;S=2;R=np.zeros((H*S,W*S),np.uint8);G=R.copy();B=R.copy()
bez=lambda p,t:sum(np.array(q)[None]*c[:,None] for q,c in zip(p,((1-t)**3,3*t*(1-t)**2,3*t*t*(1-t),t**3)))
tallo=[(318,2190),(228,1750),(250,1150),(322,600)]
def hoja(b,ang,L,A,cur,t0,t1):
    """b = base, ang = dirección (grados, 90 = arriba), cur = cuánto se enrosca la punta"""
    n=70;t=np.linspace(0,1,n);a=np.radians(ang+cur*t**1.4);d=np.stack([np.cos(a),-np.sin(a)],-1);P=np.array(b)+np.vstack([[0,0],np.cumsum((d[1:]+d[:-1])/2,0)])*L/(n-1)
    w=A*3.05*(np.clip(t-.06,0,1)**.85)*((1-t)**1.05)+5*(1-t);N=np.stack([-d[:,1],d[:,0]],-1);w1,w2=w*1.12,w*.88
    pol=np.vstack([P+N*w1[:,None],(P-N*w2[:,None])[::-1]]);cv2.fillPoly(R,[(pol*S).astype(np.int32)],255)
    for i in range(n-1): # degradado a lo largo
        q=np.array([P[i]+N[i]*w1[i]*1.1,P[i+1]+N[i+1]*w1[i+1]*1.1,P[i+1]-N[i+1]*w2[i+1]*1.1,P[i]-N[i]*w2[i]*1.1]);cv2.fillConvexPoly(G,(q*S).astype(np.int32),int(255*(t0+(t1-t0)*t[i])))
    for i in range(int(n*.86)):cv2.line(B,tuple((P[i]*S).astype(int)),tuple((P[i+1]*S).astype(int)),255,max(2,int(9*S*(1-t[i])**.6)),cv2.LINE_AA)
T=np.linspace(0,1,400);C=bez(tallo,T)
def en(u):i=int(np.clip(u,0,.999)*399);d=C[min(i+4,399)]-C[max(i-4,0)];return C[i],np.degrees(np.arctan2(-d[1],d[0]))
fu=[.03,.215,.40,.585,.77]
for i,u in enumerate(fu): # hacia afuera: pocas, anchas y abiertas, de cobre a dorado
    p,a=en(u);hoja(p,a+(47,50,50,47,44)[i],(330,346,346,326,282)[i],(66,70,70,64,53)[i],-(46,50,50,46,40)[i],.04,.55)
for i,u in enumerate((.135,.32,.505,.69,.865)): # hacia adentro: alternadas, más chicas y doradas
    p,a=en(u);hoja(p,a-(33,35,37,38,36)[i],(262,286,286,250,196)[i],(44,49,49,43,34)[i],34,.55,1.)
p,a=en(1);hoja(p,a+4,236,38,14,.55,1.)
for i in range(399):cv2.line(R,tuple((C[i]*S).astype(int)),tuple((C[i+1]*S).astype(int)),255,int(S*(13-7*T[i])),cv2.LINE_AA);cv2.line(G,tuple((C[i]*S).astype(int)),tuple((C[i+1]*S).astype(int)),int(40+150*T[i]),int(S*(13-7*T[i])))
r=lambda q:cv2.resize(q,(W,H),interpolation=cv2.INTER_AREA);R,G,B=r(R),r(G),r(B)
for q in (R,G,B):q[:]=np.maximum(q,q[:,::-1])
cv2.imwrite('tex/hojas.png',np.dstack([B,G,R]))
l=cv2.imread('tex/lineas.png',0);n,la,st,ce=cv2.connectedComponentsWithStats((l>40).astype(np.uint8));k=1+np.argmax(st[1:,2]);m=cv2.dilate((la==k).astype(np.uint8),np.ones((9,9)));cv2.imwrite('tex/lineas.png',l*m)
