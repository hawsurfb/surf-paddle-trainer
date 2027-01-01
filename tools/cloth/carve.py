# cut the bones that sit right under the skin out of the muscle map
exec(open('/home/claude/surf/bl2/shapes.py').read())
sys.path.insert(0,'/home/claude/surf/bl2');from joints import bones
im=cv2.imread('bl2/id2.png',0)[::-1].copy();pos=P3('red');ok=~np.isnan(pos[:,:,0]);jp={n[:-1]:np.array(B['rig']['jp'])[i] for i,n in enumerate(names) if n.endswith('R')}
d,c,sf,tn=bones(pos[ok].astype(float),jp,np.array(B['rig']['hp'],float));a=im[ok];a[(d>.0006)&c]=0;im[ok]=a;cv2.imwrite('bl2/id3.png',im[::-1]);D=np.full(ok.shape,-1.,np.float32);D[ok]=d;S=np.zeros(ok.shape,np.float32);S[ok]=sf;Q=np.zeros(ok.shape,np.float32);Q[ok]=tn;np.savez_compressed('bl2/bone.npz',d=D,soft=S,tone=Q);print('bone spots',int((d>0).sum()))
