# entrecuadros.py carpeta n : completa los cuadros que faltan entre dos vecinos con flujo óptico (el llenado se renderiza uno de cada cuatro)
import cv2,numpy as np,sys,os
d,n=sys.argv[1],int(sys.argv[2]);dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
def medio(a,b):
    ga,gb=[cv2.cvtColor(x,cv2.COLOR_BGR2GRAY) for x in (a,b)];h,w=ga.shape;X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32));f=dis.calc(ga,gb,None);g=dis.calc(gb,ga,None)
    va=lambda i,q:cv2.remap(i,X-q[...,0]/2,Y-q[...,1]/2,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);return cv2.addWeighted(va(a,f),.5,va(b,g),.5,0)
hay=lambda k:os.path.exists(f'{d}/{k:03d}.png');lee=lambda k:cv2.imread(f'{d}/{k:03d}.png');c=0
for paso in (2,1): # primero el de en medio de cada cuatro, luego los nones
    for k in range(paso,n,2*paso):
        if not hay(k) and hay(k-paso) and k+paso<n and hay(k+paso):cv2.imwrite(f'{d}/{k:03d}.png',medio(lee(k-paso),lee(k+paso)));c+=1
for k in range(1,n): # al final la toma ya está quieta
    if not hay(k):
        if any(hay(j) for j in range(k,n)):sys.exit(f'faltan cuadros seguidos en {k}')
        cv2.imwrite(f'{d}/{k:03d}.png',lee(k-1));c+=1
print(d,c,'cuadros intermedios')
