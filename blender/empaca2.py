# sprites del juego y hojuelas
import cv2,numpy as np,os
from PIL import Image
SITIO=os.environ.get('SITIO',os.path.dirname(os.path.abspath(__file__))+'/../public/');D=SITIO+'img/'
def web(i,p,q=82):Image.fromarray(cv2.cvtColor(i,cv2.COLOR_BGRA2RGBA if i.shape[2]==4 else cv2.COLOR_BGR2RGB)).save(D+p,'WEBP',quality=q,method=6,alpha_quality=90)
def lee(n,f):
    for a in (f'out/J_{n}_{f}.png',f'out/j_{n}_{f}.png',f'out/j_{n}_0.png'):
        if os.path.exists(a):return cv2.imread(a,-1)
def limpia(i): # color bajo alfa cero para que no se vean halos
    a=i[...,3:].astype(np.float32)/255;return i
for n,k,px in (('mur',6,280),('mar',6,240),('pap',4,260),('bot',4,280)):
    fr=[cv2.resize(lee(n,f),(px,px),interpolation=cv2.INTER_AREA) for f in range(k)];web(np.hstack(fr),f'j-{n}.webp')
    ic=fr[0] if n!='mur' else fr[0];a=ic[...,3]>8;y,x=np.where(a);c=ic[y.min():y.max()+1,x.min():x.max()+1];s=max(c.shape[:2]);o=np.zeros((s,s,4),np.uint8);o[(s-c.shape[0])//2:(s-c.shape[0])//2+c.shape[0],(s-c.shape[1])//2:(s-c.shape[1])//2+c.shape[1]]=c;web(o,{'mur':'i-murcielago','mar':'i-mariposa','pap':'i-papalote','bot':'i-botella'}[n]+'.webp')
def costura(i,k):
    # deja la imagen lista para repetirse: funde la orilla derecha con la izquierda
    w=i.shape[1]-k;a=np.linspace(0,1,k,dtype=np.float32)[None,:,None];o=i[:,:w].copy();o[:,:k]=(i[:,w:].astype(np.float32)*(1-a)+i[:,:k].astype(np.float32)*a).astype(np.uint8);return o
fr=[]
for f in range(3):
    i=lee('fra',f) if os.path.exists(f'out/J_fra_{f}.png') else lee('bot',0);fr.append(cv2.resize(i,(260,260),interpolation=cv2.INTER_AREA))
web(np.hstack(fr),'j-fra.webp')
for f in range(3):web(lee('pen',f),f'j-pen-{f}.webp')
for f,ed in enumerate(('plata','oro','rosa')):i=lee('hoj',f);web(cv2.resize(i,(480,120),interpolation=cv2.INTER_AREA),f'hoj-{ed}.webp',88)
s=cv2.imread('out/J_sue.png' if os.path.exists('out/J_sue.png') else 'out/j_sue.png')[...,:3];web(costura(s,260),'j-suelo.webp',78)
# la toma sin la coa clavada: en el juego parecía un poste
p='out/F1p_h.png';i=cv2.resize(cv2.imread(p),(1728,1080),interpolation=cv2.INTER_CUBIC);i=i[40:820];i=cv2.GaussianBlur(cv2.resize(i,(1772,800),interpolation=cv2.INTER_AREA),(0,0),1.6);web(costura(i,420),'j-fondo.webp',72)
print(sum(os.path.getsize(D+f) for f in os.listdir(D))//1024,'KB')
