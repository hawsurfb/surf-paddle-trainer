# unwrap each garment once, then bake soft shading in each position it was draped in
import bpy,sys
sys.path[:0]=['/home/claude/surf/bl2','/home/claude/surf/bl']
from common2 import *
LEV={'top':1,'suit':1,'shorts':2};JOBS=[('jay','top',('0.1','1.9')),('jay','shorts',('0.1',)),('red','shorts',('0.1',)),('mia','suit',('0.1','1.9'))]
for who,g,poses in JOBS:
    if len(sys.argv)>1 and sys.argv[1]!=who+'_'+g:continue
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=40;BD,GM,BN=rider(who);out={}
    def obj(n,p,f):
        me=bpy.data.meshes.new(n);me.from_pydata(np.asarray(p).tolist(),[],np.asarray(f).tolist());me.update();me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));o=bpy.data.objects.new(n,me);sc.collection.objects.link(o);return o
    def act(o):bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    def uvs(me):a=np.empty(len(me.loops)*2,np.float32);me.uv_layers.active.data.foreach_get('uv',a);return a.reshape(-1,2)
    d=GM[g];p=P(d['p']);f=F(d);u,inv=np.unique(np.round(p,5),axis=0,return_inverse=True);inv=inv.reshape(-1);ff=inv[f];ok=(ff[:,0]!=ff[:,1])&(ff[:,1]!=ff[:,2])&(ff[:,0]!=ff[:,2]);o=obj(g,u,ff[ok]);act(o);o.data.uv_layers.new(name='u')
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.22,island_margin=.012,area_weight=.3);bpy.ops.uv.average_islands_scale();bpy.ops.uv.pack_islands(margin=.008,rotate=True);bpy.ops.object.mode_set(mode='OBJECT')
    out['uv']=uvs(o.data).reshape(-1,3,2);out['ok']=ok;m=o.modifiers.new('s','SUBSURF');m.levels=LEV[g];m.uv_smooth='NONE';me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(o);q=np.array([v.co[:] for v in me.vertices]);out['hiuv']=uvs(me).reshape(-1,4,2)
    for ps in poses:
        z=np.load(f'bl2/{who}_{g}_{ps}.npz');assert len(q)==len(z['rest']) and abs(q-z['rest']).max()<1e-4;m2=me.copy();m2.vertices.foreach_set('co',z['sim'].astype(np.float32).ravel());m2.update();h=bpy.data.objects.new('hi',m2);sc.collection.objects.link(h)
        sk=obj('skin',skin(P(BD['p']),W(BD),BN[ps]),F(B['body']))
        im=bpy.data.images.new('b',1024,1024,float_buffer=True);im.colorspace_settings.name='Non-Color';mt=bpy.data.materials.new('b');mt.use_nodes=True;n=mt.node_tree.nodes.new('ShaderNodeTexImage');n.image=im;mt.node_tree.nodes.active=n;h.data.materials.clear();h.data.materials.append(mt);act(h)
        w=sc.world or bpy.data.worlds.new('w');sc.world=w;w.light_settings.distance=.10;bpy.ops.object.bake(type='AO',margin=12,use_clear=True);a=np.empty(1024*1024*4,np.float32);im.pixels.foreach_get(a);out['ao_'+ps]=a.reshape(1024,1024,4)[:,:,0];bpy.data.objects.remove(h);bpy.data.objects.remove(sk);print(who,g,ps,'shaded',flush=True)
    np.savez(f'bl2/{who}_{g}_baked.npz',**out)
