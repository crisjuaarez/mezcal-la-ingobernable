from estudio import *
import sys,os
def mezcal_claro():
    # el mezcal con oro se ve dorado claro y luminoso: a la refracción se le suma un poco de luz propia
    m=vidrio('liqc',os.environ.get('LQ1','#fff2dc'),1.36,sombra=.97);k=M.__new__(M);k.m=m;k.t=m.node_tree;k.out=[n for n in k.t.nodes if n.type=='OUTPUT_MATERIAL'][0];b=k.out.inputs[0].links[0].from_socket;k.t.links.new(k.n('ShaderNodeAddShader',{0:b,1:k.n('ShaderNodeEmission',{0:os.environ.get('LQ2','#ffbf70'),1:float(os.environ.get('LQ3','.03'))}).outputs[0]}).outputs[0],k.out.inputs[0]);return m
def caballito(x,y,ed='oro',lleno=True,sello=True,contra=0):
    vg=vidrio('cab','#fbfffd',1.5);p=[(0,.0),(.19,.0),(.215,.02),(.225,.05),(.262,.60),(.262,.615),(.252,.62),(.243,.61),(.208,.115),(.19,.095),(0,.09)];o=torno(p,120,vg,'caballito');o.location=(x,y,0);L=[o]
    if lleno:
        n=.46;ra=lambda z:np.interp(z,[.115,.61],[.208,.243]);l=torno([(0,.088),(.192,.093),(.2105,.114)]+[(ra(z)+.002,z) for z in np.linspace(.14,n,8)]+[(ra(n)+.002,n+.01),(ra(n)-.012,n),(0,n)],120,mezcal_claro(),'liqc');l.location=(x,y,0)
        rr=np.random.default_rng(int(x*10+99));h=hojuelas(170,ed,rr,lambda k:np.stack([(lambda a,q_:(q_*np.cos(a),q_*np.sin(a)))(rr.random(k)*6.28,.19*np.sqrt(rr.random(k)))[0],(lambda a,q_:(q_*np.sin(a)))(rr.random(k)*6.28,.19*np.sqrt(rr.random(k))),.11+.33*rr.random(k)],-1),tam=(.006,.04));h.location=(x,y,0)
    if sello:
        m=M('selloc');u=m.n('ShaderNodeTexCoord').outputs[2];t=m.tex('tex/logo.png',u,'Non-Color').outputs[0];f=m.mat(Base_Color=MET[ed][0],Metallic=1,Roughness=.2);sm=m.fin(m.mezs(m.ma('GREATER_THAN',m.sep(t)[0],.5),m.n('ShaderNodeBsdfTransparent').outputs[0],f));g=np.linspace(0,1,24);U,Q=np.meshgrid(g,g,indexing='ij');z=.20+.30*Q;R_=np.interp(z,[.05,.6],[.2255,.2625]);a=(U-.5)*.24/.243-math.pi/2;o=malla('selloc',np.stack([R_*np.cos(a),R_*np.sin(a),z],-1).reshape(-1,3),rejilla(24,24),sm,uv=np.stack([U,Q],-1).reshape(-1,2));o.location=(x,y,0);L.append(o)
    if contra: # contraluz: solo lo ve lo que se refracta por el vaso, como cuando lo levantas hacia una lámpara
        cm=M('contra');u=cm.n('ShaderNodeTexCoord').outputs[2];p=cm.sep(u);d=cm.ma('SQRT',cm.ma('ADD',cm.ma('POWER',cm.ma('SUBTRACT',p[0],.5),2),cm.ma('POWER',cm.ma('SUBTRACT',p[1],.55),2)));k_=cm.rango(p[1],.30,.50,1,.0);cm=cm.fin(cm.mezs(k_,cm.n('ShaderNodeBsdfTransparent').outputs[0],cm.n('ShaderNodeEmission',{0:os.environ.get('C1','#ffd0a0'),1:cm.ma('MULTIPLY',cm.rango(d,.15,.62,1,.30),contra)}).outputs[0]));w=.62
        o=malla('contra',[(x-w,y+.52,.13),(x+w,y+.52,.13),(x+w,y+.52,.80),(x-w,y+.52,.80)],[(0,1,2,3)],cm,False,uv=np.array([(0,0),(1,0),(1,1),(0,1)],float));o.visible_camera=o.visible_diffuse=o.visible_glossy=o.visible_shadow=False
    return L
