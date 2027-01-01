import bpy,sys,time
sys.path[:0]=['/home/claude/surf/bl2','/home/claude/surf/bl']
from common2 import *
who=sys.argv[8];pose=sys.argv[9];BD,GM,BN=rider(who)
g=sys.argv[1];EXT=float(sys.argv[2]);OUT=sys.argv[3]
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
M=BN[pose];NF=0;HOLD=int(sys.argv[4]);HOLDP=float(sys.argv[5]);BEND=float(sys.argv[6])
def mk(n,p,f,w=None,lev=0):
    # weld, then let Blender subdivide; weights travel as vertex groups
    u,inv=np.unique(np.round(p,5),axis=0,return_inverse=True);inv=inv.reshape(-1);ff=inv[f];ff=ff[(ff[:,0]!=ff[:,1])&(ff[:,1]!=ff[:,2])&(ff[:,0]!=ff[:,2])]
    ix=np.zeros(len(u),int);ix[inv]=np.arange(len(p));me=bpy.data.meshes.new(n);me.from_pydata(u.tolist(),[],ff.tolist());me.update();o=bpy.data.objects.new(n,me);sc.collection.objects.link(o);ww=w[ix]
    if lev:
        for b in range(ww.shape[1]):
            k=np.where(ww[:,b]>0)[0]
            vg=o.vertex_groups.new(name=str(b))
            for i in k:vg.add([int(i)],float(ww[i,b]),'REPLACE')
        m=o.modifiers.new('s','SUBSURF');m.levels=lev;m.subdivision_type='CATMULL_CLARK';dg=bpy.context.evaluated_depsgraph_get();ev=o.evaluated_get(dg);m2=bpy.data.meshes.new_from_object(ev);q=np.array([v.co[:] for v in m2.vertices]);W2=np.zeros((len(q),ww.shape[1]))
        gi=[int(vg.name) for vg in o.vertex_groups]
        for i,v in enumerate(m2.vertices):
            for e in v.groups:W2[i,gi[e.group]]=e.weight
        W2/=np.maximum(W2.sum(1,keepdims=True),1e-9);o.modifiers.clear();o.vertex_groups.clear();o.data=m2;return o,q,W2
    return o,u,ww
def animate(o,q,w): # start already in the paddling pose
    o.shape_key_add(name='b');kb=o.shape_key_add(name='posed');kb.data.foreach_set('co',skin(q,w,M).astype(np.float32).ravel());kb.value=1
bp=P(BD['p']);bw=W(BD);bf=F(B['body']);keep=(bp[bf][:,:,1].max(1)<1.62)&(bp[bf][:,:,1].min(1)>.35)&(abs(bp[bf][:,:,0]).max(1)<.9)
body,bq,bW=mk('body',bp,bf[keep],bw);animate(body,bq,bW);bpy.context.view_layer.objects.active=body
body.modifiers.new('c','COLLISION');body.collision.thickness_outer=.0015;body.collision.thickness_inner=.02;body.collision.cloth_friction=8;body.collision.damping=.6
d=GM[g];cl,cq,cW=mk('cloth',P(d['p']),F(d),W(d),int(sys.argv[7]));animate(cl,cq,cW);print(g,len(cq),'points',flush=True)
# hold the edges: collar, sleeve ends and the waistband
me=cl.data;E=np.array([e.vertices[:] for e in me.edges]);cnt=np.zeros(len(E),int);em={tuple(sorted(e)):i for i,e in enumerate(E.tolist())}
for p_ in me.polygons:
    for k in p_.edge_keys:cnt[em[tuple(sorted(k))]]+=1
bd=np.unique(E[cnt==1]);from scipy.spatial import cKDTree
dist,_=cKDTree(cq[bd]).query(cq);wy=B_=None
pin=np.clip(1-dist/.022,0,1)**.5
y=cq[:,1]
if g=='suit':pin=np.where((y<.72)|(dist<.012),np.maximum(pin,.6),pin)
elif g=='top':pin=np.maximum(pin,np.clip((1.035-y)/.02,0,1)*(abs(cq[:,0])<.25))
else:
    leg=bd[cq[bd][:,1]<.75];pin=np.where(y<.80,0,pin);pin=np.maximum(pin,np.clip((y-.985)/.02,0,1))
pin=np.maximum(pin,HOLDP);vg=cl.vertex_groups.new(name='pin')
for i in np.where(pin>.01)[0]:vg.add([int(i)],float(pin[i]),'REPLACE')
m=cl.modifiers.new('cl','CLOTH');s=m.settings;s.quality=8;s.mass=.18;s.tension_stiffness=25;s.compression_stiffness=25;s.shear_stiffness=8;s.bending_stiffness=BEND;s.tension_damping=8;s.compression_damping=8;s.shear_damping=8;s.bending_damping=.6;s.air_damping=3
s.rest_shape_key=cl.data.shape_keys.key_blocks['b'];s.vertex_group_mass='pin';s.pin_stiffness=1;s.shrink_min=-EXT;s.shrink_max=-EXT;s.quality=10;m.collision_settings.use_collision=True;m.collision_settings.collision_quality=4;m.collision_settings.distance_min=.0012;m.collision_settings.use_self_collision=False
m.point_cache.frame_start=1;m.point_cache.frame_end=NF+HOLD;sc.frame_start=1;sc.frame_end=NF+HOLD;sc.gravity=(0,-9.8,0);t=time.time()
for f in range(1,NF+HOLD+1):
    sc.frame_set(f)
    if f%20==0 or f==NF+HOLD:
        ev=cl.evaluated_get(bpy.context.evaluated_depsgraph_get());q=np.empty(len(cq)*3,np.float32);ev.data.vertices.foreach_get('co',q);q=q.reshape(-1,3);base=skin(cq,cW,M);dd=np.linalg.norm(q-base,axis=1);print(f,round(time.time()-t),'s moved mm median',round(np.median(dd)*1000,1),'99%',round(np.percentile(dd,99)*1000,1),flush=True)
np.savez(OUT,rest=cq,w=cW,sim=q,base=skin(cq,cW,M),faces=np.array([p.vertices[:] for p in me.polygons]),pin=pin)
