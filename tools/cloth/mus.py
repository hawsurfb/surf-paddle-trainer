# which muscle lies under each spot of cloth: read off the nearest skin, saved as two small images per garment
import sys;sys.path[:0]=['/home/claude/surf/bl2','/home/claude/surf/bl']
from common2 import *
import cv2
from scipy.ndimage import gaussian_filter as gf, distance_transform_edt as edt
from scipy.spatial import cKDTree
src=open('bl/maps.py').read();S_=1024;exec(src[src.index("def raster("):src.index("def vn(")])
uv=b64(B['body']['uv'],np.uint16).reshape(-1,2)/65535.;bf=F(B['body']);N=640
idm=np.round(cv2.resize(cv2.imread('bl2/id2.png',0)[::-1],(S_,S_),interpolation=cv2.INTER_NEAREST)/4).astype(int);fib=cv2.resize(cv2.imread('bl2/fib2.png',0)[::-1],(S_,S_),interpolation=cv2.INTER_AREA).astype(np.float32);res={}
for who,g,ps in(('jay','top','0.1'),('jay','shorts','0.1'),('red','shorts','0.1'),('mia','suit','0.1')):
    BD,GM,_=rider(who);p=P(BD['p']);pos=np.stack([raster(uv[bf],p[bf][:,:,k]) for k in range(3)],2);ok=~np.isnan(pos[:,:,0]);T=cKDTree(pos[ok]);I=idm[ok];Fb=fib[ok]
    z=np.load(f'bl2/{who}_{g}_baked.npz');s=np.load(f'bl2/{who}_{g}_{ps}.npz');hf=s['faces'];tri=np.concatenate([hf[:,[0,1,2]],hf[:,[0,2,3]]]);h=z['hiuv'];tuv=np.concatenate([h[:,[0,1,2]],h[:,[0,2,3]]]);q=np.stack([raster(tuv,s['rest'][tri][:,:,k],N) for k in range(3)],2);o=~np.isnan(q[:,:,0]);d,i=T.query(q[o])
    a=np.zeros((N,N),int);b=np.zeros((N,N),np.float32);a[o]=I[i];b[o]=Fb[i];a=fill(a,o);a=cv2.medianBlur(a.astype(np.uint8),5).astype(int);b=fill(b,o);b=gf(b,.7)
    png='data:image/png;base64,'+base64.b64encode(cv2.imencode('.png',(a*4).astype(np.uint8),[cv2.IMWRITE_PNG_COMPRESSION,9])[1].tobytes()).decode();res[who+'_'+g]=dict(mid=png,mfib=jpg(b.clip(0,255).astype(np.uint8),72));print(who,g,'farthest cm',round(d.max()*100,1),'muscles',sorted(set((a[o]//2).tolist())),'KB',len(png)//1024,len(res[who+'_'+g]['mfib'])//1024)
json.dump(res,open('bl2/mus2.json','w'))
