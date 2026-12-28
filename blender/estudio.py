from producto import *
TONO={'oro':('#c9781a','#ffb648','#2a1205'),'plata':('#5f7684','#dcecf5','#0d1418'),'rosa':('#a8503c','#ffb59c','#260d08')}
def mesa(col=('#0b0605','#24120c'),rug=(.10,.30),z=0,esc=2.2):
    m=M('mesa');co=m.co();no=m.ruido(co,esc,10,.62,.6);f=m.ruido(co,26,6,.6);m2=m.fin(m.mat(Base_Color=m.rampa(no,(.25,col[0]),(1.05,col[1])),Roughness=m.rango(no,.3,.7,*rug),Normal=m.bump(f,.06,.01)))
    return malla('mesa',[(-40,-14,z),(40,-14,z),(40,40,z),(-40,40,z)],[(0,1,2,3)],m2)
def fondo(ed,y=11,cx=0,cz=1.4,r=5.5,k=1.):
    a,b,c=TONO[ed];m=M('fondo');p=m.sep(m.co());d=m.ma('SQRT',m.ma('ADD',m.ma('POWER',m.ma('SUBTRACT',p[0],cx),2),m.ma('POWER',m.ma('SUBTRACT',p[2],cz),2)));q=m.ruido(m.co(),.35,3)
    col=m.rampa(m.ma('ADD',m.ma('DIVIDE',d,r),m.ma('MULTIPLY',m.ma('SUBTRACT',q,.5),.25)),(0,b),(.28,a),(.95,c));e=m.n('ShaderNodeEmission',{0:col,1:k}).outputs[0]
    return malla('fondo',[(-60,y,-20),(60,y,-20),(60,y,40),(-60,y,40)],[(0,1,2,3)],m.fin(e))
def bokeh(ed,k=26,y=10,sem=5,z=(-.2,4.6),x=5.5,e=5):
    r=np.random.default_rng(sem);m=M('bok');mm=m.fin(m.n('ShaderNodeEmission',{0:TONO[ed][1],1:e}).outputs[0]);o=[]
    for i in range(k):
        s=.05+.07*r.random();bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=s,location=((r.random()*2-1)*x,y-r.random()*3,z[0]+(z[1]-z[0])*r.random()));q=bpy.context.object;q.data.materials.append(mm);q.visible_shadow=False;o.append(q)
    return o
def luces(ed,k=1.,c=(0,0,.95)):
    b=TONO[ed][1];x,y,z=c
    luz('canto_i',(x-3.0,y+1.6,z+.5),c,95*k,.55,'#fff3e2',tam2=4.2);luz('canto_d',(x+3.0,y+1.9,z+.5),c,120*k,.5,b,tam2=4.2)
    luz('frente',(x-2.6,y-4.4,z+2.6),(x,y,z),210*k,1.9,'#fff4e6',tam2=1.9);luz('foil',(x+.9,y-5.5,z+3.9),(x,y,z),150*k,3.2,'#fff1dc',tam2=1.1)
    q=luz('atras',(x,y+2.8,z-.2),(x,y,z),46*k,1.5,b,tam2=1.5);q.visible_transmission=False;q.visible_glossy=False;luz('tapa',(x+.6,y+1.5,z+3.6),(x,y,z+.6),70*k,1.2,'#ffffff')
