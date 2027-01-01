# soft shade on the skin, only right where cloth or skin sits close to it
import bpy,sys
sys.path[:0]=['/home/claude/surf/bl2','/home/claude/surf/bl']
from common2 import *
for who,g in(('jay',('top','shorts')),('red',('shorts',)),('mia',('suit',))):
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=40;BD,GM,BN=rider(who);M=BN['0.1'];f=F(B['body'])
    me=bpy.data.meshes.new('s');me.from_pydata(skin(P(BD['p']),W(BD),M).tolist(),[],f.tolist());me.polygons.foreach_set('use_smooth',[True]*len(f));k=bpy.data.objects.new('s',me);sc.collection.objects.link(k);me.uv_layers.new(name='u');uv=b64(B['body']['uv'],np.uint16).reshape(-1,2)/65535.;me.uv_layers.active.data.foreach_set('uv',uv[f].reshape(-1,2).astype(np.float32).ravel())
    for x in g:
        z=np.load(f'bl2/{who}_{x}_0.1.npz');hf=z['faces'];d=GM[x];p=P(d['p']);c=b64(d['c'],np.uint8).reshape(len(p),-1);cut=c[:,3] if x=='shorts' else c[:,0];from scipy.spatial import cKDTree;_,i=cKDTree(p).query(z['rest']);ok=(cut[i][hf].mean(1)>127);m=bpy.data.meshes.new('c');m.from_pydata(z['sim'].tolist(),[],hf[ok].tolist());o=bpy.data.objects.new('c',m);sc.collection.objects.link(o)
    im=bpy.data.images.new('b',1024,1024,float_buffer=True);im.colorspace_settings.name='Non-Color';mt=bpy.data.materials.new('b');mt.use_nodes=True;n=mt.node_tree.nodes.new('ShaderNodeTexImage');n.image=im;mt.node_tree.nodes.active=n;k.data.materials.append(mt);bpy.ops.object.select_all(action='DESELECT');k.select_set(True);bpy.context.view_layer.objects.active=k
    w=bpy.data.worlds.new('w');sc.world=w;w.light_settings.distance=.045;bpy.ops.object.bake(type='AO',margin=12,use_clear=True);a=np.empty(1024*1024*4,np.float32);im.pixels.foreach_get(a);np.save(f'bl2/{who}_skinao.npy',a.reshape(1024,1024,4)[:,:,0]);print(who,'skin shaded',flush=True)
