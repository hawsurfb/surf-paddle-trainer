# real muscle surface for the clothes: strands, tendon, edges and rounding, read off the skin below
import sys,json,base64;sys.path[:0]=['/home/claude/surf/bl2','/home/claude/surf/bl']
exec(open('/home/claude/surf/bl2/shapes.py').read())
from scipy.ndimage import gaussian_filter as gf, distance_transform_edt as edt
from scipy.spatial import cKDTree
Z=np.load('bl2/strands.npz');Z={k:Z[k].astype(np.float32) for k in Z.files};res=json.load(open('bl2/mus2.json'));N=1024
def fl(a,o):i=edt(~o,return_distances=False,return_indices=True);return a[i[0],i[1]]
W=lambda im,q:'data:image/webp;base64,'+base64.b64encode(cv2.imencode('.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q])[1].tobytes()).decode()
J_=lambda im,q:'data:image/jpeg;base64,'+base64.b64encode(cv2.imencode('.jpg',im,[cv2.IMWRITE_JPEG_QUALITY,q,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])[1].tobytes()).decode()
for who,g,ps in(('jay','top','0.1'),('jay','shorts','0.1'),('red','shorts','0.1'),('mia','suit','0.1')):
    pos=P3(who);ok=~np.isnan(pos[:,:,0]);T=cKDTree(pos[ok]);V={k:Z[k][ok] for k in Z}
    z=np.load(f'bl2/{who}_{g}_baked.npz');s=np.load(f'bl2/{who}_{g}_{ps}.npz');hf=s['faces'];tri=np.concatenate([hf[:,[0,1,2]],hf[:,[0,2,3]]]);h=z['hiuv'];tuv=np.concatenate([h[:,[0,1,2]],h[:,[0,2,3]]]);o_=np.argsort(np.abs(s['rest'][tri][:,:,0]).mean(1),kind='stable')
    q=np.stack([raster(tuv[o_],s['rest'][tri[o_]][:,:,k],N) for k in range(3)],2);o=~np.isnan(q[:,:,0]);i=T.query(q[o])[1];A={}
    for k in V:a=np.zeros((N,N),np.float32);a[o]=V[k][i];A[k]=fl(a,o)
    far=edt(~o)>10
    for k,b in(('ed',0),('st',.5),('tn',0)):A[k][far]=b
    im=(np.stack([A['tn'],A['st'],A['ed']],2).clip(0,1)*255).astype(np.uint8);H=gf(A['h'],3.);gx=np.gradient(H,axis=1);gy=np.gradient(H,axis=0);gm=float(np.percentile(np.hypot(gx,gy)[o],99));sm=np.stack([np.full((N,N),255.),(gy/gm*.5+.5).clip(0,1)*255,(gx/gm*.5+.5).clip(0,1)*255],2).round().astype(np.uint8)
    res[who+'_'+g].update(mfib=J_(im if (who,g)==('mia','suit') else cv2.resize(im,(768,768) if g=='shorts' else (192,192),interpolation=cv2.INTER_AREA),74),mrel=W(cv2.resize(sm,(640,640),interpolation=cv2.INTER_AREA),84),mk=gm*N);print(who,g,'KB',len(res[who+'_'+g]['mfib'])//1024,len(res[who+'_'+g]['mrel'])//1024)
json.dump(res,open('bl2/mus3.json','w'))
