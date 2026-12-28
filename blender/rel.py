import cv2,numpy as np
hj=cv2.imread('tex/hojas.png');h=hj[...,2];nv=hj[...,0].astype(np.float32)/255;l=cv2.imread('tex/lineas.png',0).astype(np.float32)/255;e=cv2.imread('tex/escudo.png',0)
d=cv2.distanceTransform((h>127).astype(np.uint8),cv2.DIST_L2,5);d=np.clip(d/46,0,1);dome=np.sqrt(1-(1-d)**2)*.9-.38*cv2.GaussianBlur(nv,(0,0),3)
R=np.maximum(dome,cv2.GaussianBlur(l,(0,0),5)*.75);R=cv2.GaussianBlur(R,(0,0),2.2)
R=R-.28*cv2.GaussianBlur((e>127).astype(np.float32),(0,0),9);R=(R+.3)/1.35;cv2.imwrite('tex/relieve.png',(np.clip(R,0,1)*65535).astype(np.uint16))
