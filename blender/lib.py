import bpy,numpy as np,math,os,time
from mathutils import Vector,Matrix
B=os.path.dirname(os.path.abspath(__file__))+'/';HD=bpy.utils.system_resource('DATAFILES',path='studiolights/world')+'/'
rng=np.random.default_rng(7)
def reset(w=800,h=1000,spp=64,exp=0,look='AgX - Medium High Contrast',alfa=False,bou=16):
    bpy.ops.wm.read_factory_settings(use_empty=True);_im.clear();s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles
    c.device='CPU';c.samples=spp;c.use_adaptive_sampling=True;c.adaptive_threshold=.03;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.denoising_input_passes='RGB_ALBEDO_NORMAL'
    c.max_bounces=bou;c.diffuse_bounces=3;c.glossy_bounces=6;c.transmission_bounces=bou;c.transparent_max_bounces=32;c.volume_bounces=0;c.caustics_reflective=False;c.caustics_refractive=False;c.sample_clamp_indirect=6;c.blur_glossy=.6
    r=s.render;r.resolution_x=w;r.resolution_y=h;r.resolution_percentage=100;r.film_transparent=alfa;c.film_transparent_glass=alfa;r.threads_mode='AUTO';r.use_persistent_data=True
    s.view_settings.view_transform='AgX';s.view_settings.look=look;s.view_settings.exposure=exp;return s
def link(o,col=None):(col or bpy.context.scene.collection).objects.link(o);return o
def malla(n,v,f,mat=None,suave=True,uv=None):
    m=bpy.data.meshes.new(n);v=np.asarray(v,np.float32)
    if isinstance(f,np.ndarray):
        k=f.shape[1];m.vertices.add(len(v));m.vertices.foreach_set('co',v.ravel());m.loops.add(f.size);m.loops.foreach_set('vertex_index',f.astype(np.int32).ravel());m.polygons.add(len(f));m.polygons.foreach_set('loop_start',np.arange(0,f.size,k,dtype=np.int32));m.update(calc_edges=True)
    else:m.from_pydata(v.tolist(),[],f)
    if uv is not None:
        l=m.uv_layers.new(name='UV');ix=np.empty(len(m.loops),np.int32);m.loops.foreach_get('vertex_index',ix);l.data.foreach_set('uv',np.asarray(uv,np.float32)[ix].ravel())
    if suave:m.polygons.foreach_set('use_smooth',np.ones(len(m.polygons),bool))
    m.validate();o=bpy.data.objects.new(n,m)
    if mat:m.materials.append(mat)
    return link(o)
def rejilla(nu,nv,cu=False,cv=False,off=0):
    i=np.arange(nu if cu else nu-1);j=np.arange(nv if cv else nv-1);I,J=np.meshgrid(i,j,indexing='ij');I,J=I.ravel(),J.ravel();a=lambda p,q:(p%nu)*nv+(q%nv)+off
    return np.stack([a(I,J),a(I+1,J),a(I+1,J+1),a(I,J+1)],1)
# ── materiales: M('n').p(...) con nodos cortos
_im={}
def img(p,cs='sRGB'):
    if p not in _im:_im[p]=bpy.data.images.load(p if p[0]=='/' else B+p);_im[p].colorspace_settings.name=cs
    return _im[p]
class M:
    def __init__(s,n):
        s.m=bpy.data.materials.new(n);s.m.use_nodes=True;s.t=s.m.node_tree;s.t.nodes.clear();s.out=s.n('ShaderNodeOutputMaterial')
    def n(s,t,ins=None,**k):
        x=s.t.nodes.new(t)
        for a,b in k.items():setattr(x,a,b)
        for a,b in (ins or {}).items():s.set(x,a,b)
        return x
    def set(s,x,a,b):
        q=x.inputs[a]
        if hasattr(b,'is_output') or hasattr(b,'links') and hasattr(b,'node'):s.t.links.new(b,q)
        else:
            if isinstance(b,str) and b[0]=='#':b=hexa(b)
            q.default_value=b
    def mat(s,**k):return s.n('ShaderNodeBsdfPrincipled',{a.replace('_',' ') if a!='IOR' else a:b for a,b in k.items()}).outputs[0]
    def fin(s,surf,disp=None,vol=None):
        s.t.links.new(surf,s.out.inputs[0])
        if vol is not None:s.t.links.new(vol,s.out.inputs[1])
        if disp is not None:s.t.links.new(disp,s.out.inputs[2]);s.m.displacement_method='BOTH'
        return s.m
    def co(s,k='Object',esc=(1,1,1),rot=(0,0,0),loc=(0,0,0)):
        return s.n('ShaderNodeMapping',{'Vector':s.n('ShaderNodeTexCoord').outputs[k],'Scale':esc,'Rotation':rot,'Location':loc}).outputs[0]
    def ruido(s,v,esc=5,det=6,rug=.55,dis=0,c=False):
        x=s.n('ShaderNodeTexNoise',{'Vector':v,'Scale':esc,'Detail':det,'Roughness':rug,'Distortion':dis});return x.outputs[1 if c else 0]
    def voro(s,v,esc=5,f='F1',o=0,al=1):return s.n('ShaderNodeTexVoronoi',{'Vector':v,'Scale':esc,'Randomness':al},feature=f).outputs[o]
    def onda(s,v,esc=5,dis=0,det=2,ds=1,b='X',ty='BANDS'):
        x=s.n('ShaderNodeTexWave',{'Vector':v,'Scale':esc,'Distortion':dis,'Detail':det,'Detail Scale':ds},wave_type=ty)
        if ty=='BANDS':x.bands_direction=b
        else:x.rings_direction=b
        return x.outputs[1]
    def rampa(s,f,*st,interp='LINEAR'):
        x=s.n('ShaderNodeValToRGB',{0:f});e=x.color_ramp.elements;x.color_ramp.interpolation=interp
        while len(e)<len(st):e.new(.5)
        for q,(p,c) in zip(e,st):q.position=p;q.color=hexa(c) if isinstance(c,str) else (c,c,c,1)
        return x.outputs[0]
    def ma(s,op,a,b=0,c=None):
        x=s.n('ShaderNodeMath',{0:a,1:b},operation=op)
        if c is not None:s.set(x,2,c)
        return x.outputs[0]
    def mix(s,f,a,b,t='MIX'):
        x=s.n('ShaderNodeMix',data_type='RGBA',blend_type=t);s.set(x,0,f);s.set(x,6,a);s.set(x,7,b);return x.outputs[2]
    def rango(s,v,a,b,c=0,d=1,t='SMOOTHSTEP'):return s.n('ShaderNodeMapRange',{0:v,1:a,2:b,3:c,4:d},interpolation_type=t).outputs[0]
    def bump(s,h,f=.3,d=.02,nor=None):
        x=s.n('ShaderNodeBump',{'Height':h,'Strength':f,'Distance':d});
        if nor is not None:s.set(x,'Normal',nor)
        return x.outputs[0]
    def disp(s,h,e=.1,mid=.5):return s.n('ShaderNodeDisplacement',{'Height':h,'Scale':e,'Midlevel':mid}).outputs[0]
    def tex(s,p,v=None,cs='sRGB',ext='CLIP'):
        x=s.n('ShaderNodeTexImage',image=img(p,cs),extension=ext)
        if v is not None:s.set(x,0,v)
        return x
    def geo(s,k):return s.n('ShaderNodeNewGeometry').outputs[k]
    def sep(s,v):return s.n('ShaderNodeSeparateXYZ',{0:v}).outputs
    def azar(s):return s.n('ShaderNodeObjectInfo').outputs['Random']
    def mezs(s,f,a,b):x=s.n('ShaderNodeMixShader',{0:f});s.t.links.new(a,x.inputs[1]);s.t.links.new(b,x.inputs[2]);return x.outputs[0]
def hexa(h):
    v=[int(h[i:i+2],16)/255 for i in (1,3,5)];return tuple(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4 for c in v)+(1,)
def vidrio(n='vidrio',col='#ffffff',ior=1.5,rug=0,sombra=.92,abso=None,den=1):
    m=M(n);g=m.n('ShaderNodeBsdfGlass',{'Color':col,'IOR':ior,'Roughness':rug}).outputs[0];lp=m.n('ShaderNodeLightPath').outputs
    c=hexa(col);t=m.n('ShaderNodeBsdfTransparent',{0:tuple(x*sombra for x in c[:3])+(1,)}).outputs[0]
    sh=m.mezs(m.ma('MAXIMUM',lp['Is Shadow Ray'],lp['Is Diffuse Ray']),g,t);v=None
    if abso:v=m.n('ShaderNodeVolumeAbsorption',{0:abso,'Density':den}).outputs[0]
    return m.fin(sh,vol=v)
def metal(n,col,rug=.25,an=0,bump=0,esc=40):
    m=M(n);k=dict(Base_Color=col,Metallic=1,Roughness=rug,Anisotropic=an)
    if bump:k['Normal']=m.bump(m.ruido(m.co(),esc),bump,.004)
    return m.fin(m.mat(**k))
def luz(n,loc,mira,e,tam,col='#ffffff',forma='RECTANGLE',tam2=None,grupo=None,cam=False):
    d=bpy.data.lights.new(n,'AREA');d.energy=e;d.shape=forma;d.size=tam;d.size_y=tam2 or tam;d.color=hexa(col)[:3];o=link(bpy.data.objects.new(n,d));o.location=loc;apunta(o,mira);o.visible_camera=cam
    if grupo:o.lightgroup=grupo
    return o
def punto(n,loc,e,r=.1,col='#ff8a3c',grupo=None):
    d=bpy.data.lights.new(n,'POINT');d.energy=e;d.shadow_soft_size=r;d.color=hexa(col)[:3];o=link(bpy.data.objects.new(n,d));o.location=loc;o.visible_camera=False
    if grupo:o.lightgroup=grupo
    return o
def apunta(o,m):o.rotation_euler=(Vector(m)-Vector(o.location)).to_track_quat('-Z','Y').to_euler()
def camara(loc,mira,mm=85,f=None,foco=None,sx=0,sy=0,sens=36):
    d=bpy.data.cameras.new('cam');d.lens=mm;d.sensor_width=sens;d.sensor_fit='AUTO';d.clip_start=.01;d.clip_end=5000;d.shift_x=sx;d.shift_y=sy;o=link(bpy.data.objects.new('cam',d));o.location=loc;apunta(o,mira)
    if f:d.dof.use_dof=True;d.dof.aperture_fstop=f;d.dof.focus_distance=(Vector(foco or mira)-Vector(loc)).length;d.dof.aperture_blades=7;d.dof.aperture_ratio=1
    bpy.context.scene.camera=o;return o
def encuadra(P,V,rx=None,ry=None,kmax=1.6,ancho=0):
    """acomoda lente y descentre para que los puntos P queden en la ventana libre entre el chat y el panel (fracciones desde arriba)"""
    from bpy_extras.object_utils import world_to_camera_view as w2c
    s=bpy.context.scene;c=s.camera;d=c.data;rx=rx or ((.15,.85) if V else (.20,.80));ry=ry or ((.50,.80) if V else (.36,.83));d.shift_x=d.shift_y=0;bpy.context.view_layer.update()
    Q=np.array([w2c(s,c,Vector(p))[:2] for p in P]);Q[:,1]=1-Q[:,1];lo,hi=Q.min(0),Q.max(0);f=min((rx[1]-rx[0])/(hi[0]-lo[0]),(ry[1]-ry[0])/(hi[1]-lo[1]),kmax);d.lens*=f;m=.5+((lo+hi)/2-.5)*f;W,H=s.render.resolution_x,s.render.resolution_y;M_=max(W,H)
    d.shift_x=(m[0]-(rx[0]+rx[1])/2)*W/M_;d.shift_y=-(m[1]-(ry[0]+ry[1])/2)*H/M_;bpy.context.view_layer.update();print('ENCUADRE f=%.2f lente=%.1f'%(f,d.lens))
def mundo(hdr=None,f=1,rot=0,col=None,sat=1,cam=None,grupo=None,tinte=None):
    w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;t=w.node_tree;t.nodes.clear();o=t.nodes.new('ShaderNodeOutputWorld');b=t.nodes.new('ShaderNodeBackground');b.inputs[1].default_value=f;L=t.links.new;L(b.outputs[0],o.inputs[0])
    if hdr:
        e=t.nodes.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(hdr if '/' in hdr else HD+hdr+'.exr');mp=t.nodes.new('ShaderNodeMapping');mp.inputs[2].default_value=(0,0,rot);tc=t.nodes.new('ShaderNodeTexCoord');L(tc.outputs[0],mp.inputs[0]);L(mp.outputs[0],e.inputs[0]);h=t.nodes.new('ShaderNodeHueSaturation');h.inputs['Saturation'].default_value=sat;L(e.outputs[0],h.inputs['Color']);src=h.outputs[0]
        if tinte:mx=t.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;L(src,mx.inputs[6]);mx.inputs[7].default_value=hexa(tinte);src=mx.outputs[2]
        L(src,b.inputs[0])
    elif col:b.inputs[0].default_value=hexa(col)
    if cam:
        b2=t.nodes.new('ShaderNodeBackground');b2.inputs[0].default_value=hexa(cam);lp=t.nodes.new('ShaderNodeLightPath');mx=t.nodes.new('ShaderNodeMixShader');L(lp.outputs[0],mx.inputs[0]);L(b.outputs[0],mx.inputs[1]);L(b2.outputs[0],mx.inputs[2]);L(mx.outputs[0],o.inputs[0])
    if grupo:w.lightgroup=grupo
    return w
ET={}
def proyecta():
    import json
    from bpy_extras.object_utils import world_to_camera_view as w
    s=bpy.context.scene;bpy.context.view_layer.update();f=lambda q:[round(a,4) for a in (lambda c:(c[0],1-c[1]))(w(s,s.camera,Vector(q)))]
    return {k:([f(q) for q in v] if hasattr(v[0],'__len__') else f(v)) for k,v in ET.items()}
def profundidad(p):
    # el pase Z de Cycles, sacado por el compositor con los materiales de la escena; cambiarlos todos por uno (material_override) se acababa la memoria
    import json,cv2
    s=bpy.context.scene;s.view_layers[0].use_pass_z=True;s.cycles.samples=1;s.cycles.use_denoising=False;s.cycles.use_adaptive_sampling=False;s.camera.data.dof.use_dof=False;s.render.use_motion_blur=False;s.render.resolution_percentage=45;s.view_settings.view_transform='Raw';s.view_settings.look='None'
    t=bpy.data.node_groups.new('prof','CompositorNodeTree');t.interface.new_socket('Image',in_out='OUTPUT',socket_type='NodeSocketColor');t.links.new(t.nodes.new('CompositorNodeRLayers').outputs['Depth'],t.nodes.new('NodeGroupOutput').inputs[0]);s.compositing_node_group=t;s.render.use_compositing=True
    i=s.render.image_settings;i.file_format='OPEN_EXR';i.color_depth='32';i.color_mode='RGB';f='/tmp/z_%d.exr'%os.getpid();s.render.filepath=f;bpy.ops.render.render(write_still=True);im=bpy.data.images.load(f,check_existing=False);im.colorspace_settings.name='Non-Color';w_,h_=im.size;a=np.empty(w_*h_*4,np.float32);im.pixels.foreach_get(a);os.remove(f)
    d=a.reshape(h_,w_,4)[::-1,:,0];d=np.where((d<=0)|(d>120),120,d);q=1/d;lo,hi=np.percentile(q,1),np.percentile(q,99.2);q=np.clip((q-lo)/(hi-lo),0,1);q=cv2.dilate(q.astype(np.float32),np.ones((5,5)));q=cv2.GaussianBlur(q,(0,0),2.2);cv2.imwrite(B+p,(q*255).astype(np.uint8));json.dump(proyecta(),open(B+p.replace('.png','.json'),'w'));print('RENDER z',p,flush=True)
def render(p,fmt='PNG',prof=False):
    if os.environ.get('Z'):return profundidad(os.environ['Z'])
    if os.environ.get('BLEND'): # guarda la escena editable, con las texturas adentro
        bpy.context.scene.render.filepath='//render.png';bpy.ops.file.pack_all();return bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(os.environ['BLEND']),compress=True)
    s=bpy.context.scene;s.render.filepath=B+p;i=s.render.image_settings;i.file_format=fmt;i.color_mode='RGBA' if s.render.film_transparent else 'RGB';i.color_depth='8' if fmt=='PNG' else '16'
    t=time.time();bpy.ops.render.render(write_still=True);print('RENDER',p,round(time.time()-t,1),'s',flush=True)
def cilindro(r,h,z=0,seg=96,mat=None,bis=.02,nombre='cil',r2=None):
    r2=r if r2 is None else r2;pr=[(0,z),(r-bis,z),(r-bis*.3,z+bis*.3),(r,z+bis),(r2,z+h-bis),(r2-bis*.3,z+h-bis*.3),(r2-bis,z+h),(0,z+h)];return torno(pr,seg,mat,nombre)
def torno(pr,seg=96,mat=None,nombre='torno',suave=True,uv=False):
    pr=np.array(pr,float);a=np.linspace(0,2*np.pi,seg+1 if uv else seg,endpoint=uv);n=len(pr)
    v=np.stack([np.outer(np.cos(a),pr[:,0]),np.outer(np.sin(a),pr[:,0]),np.tile(pr[:,1],(len(a),1))],-1).reshape(-1,3);U=None
    if uv:
        d=np.r_[0,np.cumsum(np.hypot(*np.diff(pr,axis=0).T))];d/=d[-1];U=np.stack([np.repeat(np.linspace(0,1,len(a)),n),np.tile(d,len(a))],-1)
    return malla(nombre,v,rejilla(len(a),n,cu=not uv),mat,suave,U)
def caja(sx,sy,sz,loc=(0,0,0),mat=None,bis=.02,seg=3,nombre='caja'):
    import bmesh;bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=(sx,sy,sz),verts=bm.verts)
    if bis:bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bis,segments=seg,profile=.5,affect='EDGES')
    m=bpy.data.meshes.new(nombre);bm.to_mesh(m);bm.free();o=link(bpy.data.objects.new(nombre,m));o.location=loc;m.polygons.foreach_set('use_smooth',np.ones(len(m.polygons),bool))
    if mat:m.materials.append(mat)
    return o
def une(objs,nombre='grupo'):
    e=link(bpy.data.objects.new(nombre,None))
    for o in objs:
        if o.parent is None:o.parent=e
    return e
def ss(x,a,b):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
