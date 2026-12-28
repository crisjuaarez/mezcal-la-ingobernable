from estudio import *
from natura import foto,mat_madera,mat_roca,roca_base,esparce,mata_pasto,mat_pasto,fbm,terreno,bruma,cielo_grad,sol,maguey,mat_tierra
import sys,os
V=sys.argv[1]=='v';q=float(sys.argv[2]);spp=int(sys.argv[3]);W,H=(900,1600) if V else (1728,1080)
# mesa de madera en una terraza al anochecer, 1 unidad = 10 cm
s=reset(int(W*q),int(H*q),spp,exp=.1,bou=16);r=np.random.default_rng(2)
fi=.62 if q<.6 else 1.
from mathutils import Matrix
D=[('oro',0,0,0),('plata',-1.13 if V else -1.75,1.75 if V else .95,.20),('rosa',1.13 if V else 1.75,1.75 if V else .95,-.20)]
for ed,x,y,a in D:
    b=botella(ed,fino=fi,hojas=2600 if ed=='oro' else 1900,semilla=3+len(ed));b.location=(x,y,0);b.rotation_euler=(0,0,a)
# tablones
for i in range(13):
    y=-7.72+i*1.03;mt=mat_madera('#3a2113','#6e4526',eje='X',rug=.9,foto_='wood_table_worn',tam=13,d=.05,cuanto=.6);o=caja(26,1.005,.35,(r.normal()*.8,y,-.177),mt,.022,3,'tablon')
# caballitos de vidrio con mezcal y hojuelas
from s6fn import caballito
CK=float(os.environ.get('CK','1.3'));caballito(-.62 if V else -.98,-1.05,contra=CK);caballito(.60 if V else 1.02,-1.15,'oro',contra=CK)
# naranja y sal de gusano
def gajo(x,y,rz,inc):
    m=M('nar');co=m.co();p=m.sep(co);a=m.ma('ARCTAN2',p[1],p[0]);d=m.ma('SQRT',m.ma('ADD',m.ma('POWER',p[0],2),m.ma('POWER',p[1],2)));seg=m.ma('ABSOLUTE',m.ma('SINE',m.ma('MULTIPLY',a,5)));mem=m.rango(m.ma('MULTIPLY',seg,d),.0,.035,1,0);cel=m.voro(m.co(esc=(1,1,.3)),26);pul=m.mix(cel,'#ff8a10','#ffb84a');c=m.mix(mem,pul,'#ffe9c0');c=m.mix(m.rango(d,.315,.335),c,'#fff0d4');c=m.mix(m.rango(d,.352,.362),c,'#ee7a10')
    m=m.fin(m.mat(Base_Color=c,Roughness=.22,Subsurface_Weight=.5,Subsurface_Radius=(.12,.05,.01),Subsurface_Scale=.5,Normal=m.bump(m.ma('ADD',cel,m.ruido(co,60,3)),.35,.02),Coat_Weight=.4,Coat_Roughness=.12));o=torno([(0,-.045),(.355,-.045),(.375,-.02),(.375,.02),(.355,.045),(0,.045)],90,m,'naranja');o.location=(x,y,.38*math.sin(inc)*.98+.05*math.cos(inc));o.rotation_euler=(inc,0,rz);return o
sx=.0
# platito de barro con sal de gusano, solo en horizontal: en vertical taparía la botella
if not V:
    mb=M('barro');co=mb.co();col,ru,no_,hh=foto(mb,'clay_floor_001',3.2,'Z',None,'#7a3d22',1.,1.3,d=.03);mb=mb.fin(mb.mat(Base_Color=col,Roughness=.72,Normal=mb.bump(mb.onda(co,9,1.2,3,1.5,'Z'),.15,.01,no_)))
    pl_=torno([(0,.02),(.20,.02),(.24,.0),(.27,.02),(.36,.10),(.405,.155),(.395,.170),(.375,.160),(.33,.115),(.24,.055),(0,.045)],120,mb,'plato');pl_.location=(1.92,-1.50,0)
    ms=M('sal');co=ms.co();az_=ms.n('ShaderNodeAttribute',attribute_name='az').outputs[2];ms=ms.fin(ms.mat(Base_Color=ms.rampa(az_,(0,'#5a1f12'),(.45,'#a8482a'),(.8,'#c98a63'),(1,'#f3e6d8')),Roughness=.55,Subsurface_Weight=.2,Subsurface_Radius=(.02,.01,.006),Subsurface_Scale=1.))
    r3=np.random.default_rng(4);n=5200;a_=r3.random(n)*6.283;q_=.31*np.sqrt(r3.random(n));h_=.115*np.exp(-(q_/.19)**2)+.045;X=1.92+q_*np.cos(a_);Y=-1.50+q_*np.sin(a_);Bs=[roca_base(i,1) for i in range(5)];esparce(Bs,np.stack([X,Y,h_+.006*r3.random(n)],-1),.007+.009*r3.random(n),ms,'sal',2,1.)
    k=70;a_=r3.random(k)*6.283;q_=.42+.35*r3.random(k)**2;esparce(Bs,np.stack([1.92+q_*np.cos(a_),-1.50+q_*np.sin(a_),0*a_+.006],-1),.005+.007*r3.random(k),ms,'sal2',5,1.)
# fondo: cerro y cielo al anochecer con luces de la terraza
m=M('fon');co=m.co();p=m.sep(co);n=m.ruido(m.co(esc=(1,1,3)),.12,7,.6);z=m.ma('ADD',p[2],m.ma('MULTIPLY',m.ma('SUBTRACT',n,.5),6));c=m.rampa(m.rango(z,-4,26,0,1,'LINEAR'),(0,'#f3a540'),(.16,'#c96f2c'),(.42,'#6b3a2c'),(1,'#1c1420'));malla('fon',[(-90,44,-20),(90,44,-20),(90,44,60),(-90,44,60)],[(0,1,2,3)],m.fin(m.n('ShaderNodeEmission',{0:c,1:.85}).outputs[0]),False)
im=fbm(1024,8,5,.5,11)
def loma(y,h,z0,c,sem):
    n=400;x=np.linspace(-60,60,n);hh=z0+h*im[sem,(np.linspace(0,1000,n)).astype(int)];m=M('loma');malla('loma',np.vstack([np.stack([x,0*x+y,hh],-1),np.stack([x,0*x+y,0*x-20],-1)]),[(i,i+n,i+n+1,i+1) for i in range(n-1)],m.fin(m.n('ShaderNodeEmission',{0:c,1:1}).outputs[0]),False)
loma(42,11,-4.2,'#6e3a22',100);loma(39,9,-4.6,'#3c2018',420);loma(34,7,-5.0,'#20120e',700)
mundo('interior',.32,1.2)
for i,(ed,x,y,a) in enumerate(D):
    k=1 if i==0 else .8;q_=luz('at'+ed,(x,y+1.6,1.0),(x,y,.7),(34 if i==0 else 26),1.5,TONO[ed][1],tam2=1.4);q_.visible_transmission=False;q_.visible_glossy=False
cl=bpy.data.collections.new('sin_mesa');[cl.objects.link(o) for o in bpy.data.objects if o.type=='MESH' and not o.name.startswith('tablon')]
for q_ in (luz('canto_i',(-4.6,2.0,1.8),(0,0,.8),190,.6,'#ffe9cf',tam2=4.4),luz('canto_d',(4.6,2.2,1.8),(0,0,.8),230,.6,'#ffbf70',tam2=4.4)):q_.light_linking.receiver_collection=cl
luz('frente',(-3.2,-5.6,3.8),(0,0,.8),430,2.2,'#fff2e2');luz('foil',(1.2,-7.0,5.2),(0,0,.9),330,4.4,'#fff1dc',tam2=1.4);luz('tapa',(.6,2.5,5.2),(0,.4,1.6),150,1.6,'#ffffff');luz('mesa',(0,-3.2,3.4),(0,-1.6,0),70,1.6,'#ffd9a8')
if V:c=camara((.0,-9.6,2.05),(0,0,1.02),70,.30,(0,-.3,.8));c.data.lens=74;c.data.shift_y=.055
else:c=camara((.0,-9.2,1.95),(0,0,1.02),70,.30,(0,-.3,.8));c.data.lens=62;c.data.shift_y=.055
if __name__=='__main__':
  _b=[(-.655,.1),(.655,.1),(.655,1.12),(.60,1.30),(-.60,1.30),(-.655,1.12)];_e=[(0,1.42),(.45,1.32),(.52,1.21),(.465,.87),(.55,.51),(.34,.36),(0,.22),(-.34,.36),(-.55,.51),(-.465,.87),(-.52,1.21),(-.45,1.32)]
  for ed,x,y,a in D:
    c_,s_=math.cos(a),math.sin(a);f_=lambda q,d:(x+q[0]*c_-d*s_,y+q[0]*s_+d*c_,q[1]);ET[ed]=[f_(q,-.12) for q in _b];ET['e_'+ed]=[f_(q,-.29) for q in _e];ET['t_'+ed]=(x,y,1.95)
  encuadra([(-.68,-.3,0),(.68,-.3,0),(0,0,2.02),(-.9,-1.75,0),(.9,-1.75,0)] if V else [(-2.6,0,0),(2.6,0,0),(0,0,2.02),(0,-1.5,0)],V,rx=(.15,.85) if V else (.15,.85),ry=(.505,.80) if V else (.37,.83))
# guirnaldas de focos: cuelgan en el espacio de la toma para no cruzar el título
def en(u,v,d):
    c_=s.camera;W_,H_=s.render.resolution_x,s.render.resolution_y;M_=max(W_,H_);k=36/c_.data.lens;x=((u-.5)*W_/M_+c_.data.shift_x)*k*d;y=((.5-v)*H_/M_+c_.data.shift_y)*k*d;return c_.matrix_world@Vector((x,y,-d))
bpy.context.view_layer.update();fo_=M('foco');rz_=fo_.azar();fo_=fo_.fin(fo_.n('ShaderNodeEmission',{0:fo_.mix(rz_,'#ff9a3c','#ffc67a'),1:fo_.rango(rz_,0,1,2.6,7.5)}).outputs[0]);rf=np.random.default_rng(8);ca_=M('cable');ca_=ca_.fin(ca_.mat(Base_Color='#0a0706',Roughness=.6))
G_=[((-.04,.20),(.30,-.06),.07,21,9),((1.04,.17),(.70,-.06),.07,22,9),((-.04,.40),(.24,.30),.05,25,7),((1.04,.38),(.77,.29),.05,26,7)] if not V else [((-.08,.385),(1.08,.350),.050,22,12),((-.08,.480),(1.08,.462),.032,28,14)]
for a_,b_,co_,d_,n_ in G_:
    P_=[en(a_[0]+(b_[0]-a_[0])*t,a_[1]+(b_[1]-a_[1])*t+co_*4*t*(1-t),d_) for t in np.linspace(0,1,40)]
    cu=bpy.data.curves.new('cable','CURVE');cu.dimensions='3D';cu.bevel_depth=.022;sp_=cu.splines.new('POLY');sp_.points.add(39)
    for p_,q_ in zip(sp_.points,P_):p_.co=(*q_,1)
    cu.materials.append(ca_);link(bpy.data.objects.new('cable',cu))
    for t in (np.arange(n_)+.5+.32*(rf.random(n_)-.5))/n_:
        p_=en(a_[0]+(b_[0]-a_[0])*t,a_[1]+(b_[1]-a_[1])*t+co_*4*t*(1-t),d_);bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,radius=.10+.02*rf.random(),location=p_-Vector((0,0,.16)));bpy.context.object.data.materials.append(fo_);bpy.context.object.visible_diffuse=False
if os.environ.get('MASC'):
    # máscara de líquido visible por edición: R plata, G oro, B rosa. Sirve para que las hojuelas animadas nunca salgan de la botella
    k=0
    for m_ in bpy.data.materials:
        if not m_.use_nodes:continue
        t_=m_.node_tree;ou=[n for n in t_.nodes if n.type=='OUTPUT_MATERIAL']
        if not ou:continue
        def sh(c):e=t_.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(*c,1);return e.outputs[0]
        nb=m_.name.split('.')[0];tr=lambda:t_.nodes.new('ShaderNodeBsdfTransparent').outputs[0]
        if nb=='liq':c=[(0,1,0),(1,0,0),(0,0,1)][k];k+=1;t_.links.new(sh(c),ou[0].inputs[0])
        elif nb.startswith('hoja') or nb=='vidrio':t_.links.new(tr(),ou[0].inputs[0])
        elif nb.startswith('etiqueta'):l_=[n for n in t_.nodes if n.type=='MIX_SHADER' and any(q.type=='BSDF_TRANSPARENT' for i_ in n.inputs for q in [x.from_node for x in i_.links])][0];t_.links.new(sh((0,0,0)),l_.inputs[2])
        else:t_.links.new(sh((0,0,0)),ou[0].inputs[0])
    s.world=None;s.camera.data.dof.use_dof=False;s.cycles.samples=8;s.cycles.use_denoising=False;s.cycles.transparent_max_bounces=32;s.view_settings.view_transform='Raw';s.view_settings.look='None';s.view_settings.exposure=0;s.render.filepath=os.environ['MASC'];bpy.ops.render.render(write_still=True);print('RENDER',os.environ['MASC']);sys.exit()
render(sys.argv[4] if len(sys.argv)>4 else f'out/s6_{sys.argv[1]}.png')
