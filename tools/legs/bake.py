# the sculpted leg as real shape in Blender, and the soft shade it casts on itself
import bpy,sys
sys.path[:0]=['/home/claude/surf/bl2','/home/claude/surf/bl']
from common2 import *
z=np.load('legs/h.npz');bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=48
b,_,_=rider('jay');p=P(b['p']);fl=z['fl'];u,i=np.unique(fl,return_inverse=True);fi=i.reshape(-1,3);me=bpy.data.meshes.new('leg');me.from_pydata(p[u].tolist(),[],fi.tolist());l=me.uv_layers.new(name='UV');q=z['lu'][u][fi.reshape(-1)];l.data.foreach_set('uv',np.c_[q[:,0],1-q[:,1]].ravel());me.polygons.foreach_set('use_smooth',[True]*len(fi))
o=bpy.data.objects.new('leg',me);sc.collection.objects.link(o);bpy.context.view_layer.objects.active=o;o.select_set(True)
w=o.modifiers.new('w','WELD');w.merge_threshold=1e-5;m=o.modifiers.new('s','SUBSURF');m.levels=m.render_levels=3
H=z['H'];n=H.shape[0];im=bpy.data.images.new('h',n,n,float_buffer=True);im.colorspace_settings.name='Non-Color';a=np.ones((n,n,4),np.float32);a[:,:,:3]=(H[::-1]*100)[:,:,None];im.pixels.foreach_set(a.ravel());tx=bpy.data.textures.new('h','IMAGE');tx.image=im
d=o.modifiers.new('d','DISPLACE');d.texture=tx;d.texture_coords='UV';d.uv_layer='UV';d.mid_level=0;d.strength=.01
for k in('w','s','d'):bpy.ops.object.modifier_apply(modifier=k)
print('points in the sculpt',len(o.data.vertices))
out=bpy.data.images.new('ao',1536,1536,float_buffer=True);out.colorspace_settings.name='Non-Color';mt=bpy.data.materials.new('b');mt.use_nodes=True;nd=mt.node_tree.nodes.new('ShaderNodeTexImage');nd.image=out;mt.node_tree.nodes.active=nd;o.data.materials.append(mt)
wd=bpy.data.worlds.new('w');sc.world=wd;wd.light_settings.distance=.030;bpy.ops.object.bake(type='AO',margin=10,use_clear=True);a=np.empty(1536*1536*4,np.float32);out.pixels.foreach_get(a);np.save('legs/ao.npy',a.reshape(1536,1536,4)[::-1,:,0]);print('baked')
