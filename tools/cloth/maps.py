import sys;sys.path[:0]=['/home/claude/surf/bl2','/home/claude/surf/bl']
from common2 import *
src=open('bl/maps.py').read();i=src.index("def raster(");j=src.index("enc=lambda p:");import cv2
from scipy.ndimage import gaussian_filter as gf, distance_transform_edt as edt
from scipy.spatial import cKDTree
S_=1024;exec(src[i:j]);res={}
AMT={'top':.95,'shorts':1.05,'suit':.8};BLUR={'top':5.5,'shorts':3.4,'suit':5.5}
for who,g,poses in(('jay','top',('0.1','1.9')),('jay','shorts',('0.1',)),('red','shorts',('0.1',)),('mia','suit',('0.1','1.9'))):
    BD,GM,BN=rider(who);d=GM[g];z=np.load(f'bl2/{who}_{g}_baked.npz');huv=z['hiuv'];tuv=np.concatenate([huv[:,[0,1,2]],huv[:,[0,2,3]]]);Gs=[]
    for ps in poses:
        s=np.load(f'bl2/{who}_{g}_{ps}.npz');hf=s['faces'];tri=np.concatenate([hf[:,[0,1,2]],hf[:,[0,2,3]]]);n=vn(s['base'],tri);h=((s['sim']-s['base'])*n).sum(1);nb=cKDTree(s['rest']).query_ball_point(s['rest'],.045);h=(h-np.array([h[i].mean() for i in nb])).clip(-.007,.007)*(1-np.clip((s['pin']-.1)/.9,0,1)*.6)
        H=raster(tuv,h[tri]);ok=~np.isnan(H);H=gf(fill(np.nan_to_num(H),ok),BLUR[g]);a=fill(nsm(z['ao_'+ps],ok,1.5),ok);Gs.append((np.gradient(H,axis=1),np.gradient(H,axis=0),a,h))
    gm=max(float(np.percentile(np.hypot(x,y)[ok],99.6)) for x,y,_,_ in Gs);ms=[]
    for k,(gx,gy,a,_) in enumerate(Gs):
        im=np.stack([a.clip(0,1)*255,(gy/gm*.5+.5).clip(0,1)*255,(gx/gm*.5+.5).clip(0,1)*255],2).round().astype(np.uint8);im[edt(~ok)>10]=(255,128,128);ms.append(jpg(im,84));cv2.imwrite(f'bl2/{who}_{g}_{k}.png',im)
    f=F(d)[z['ok']];key=np.c_[f.reshape(-1),np.round(z['uv'].reshape(-1,2)*65535)].astype(np.int64);uk,ui=np.unique(key,axis=0,return_inverse=True);ui=ui.reshape(-1);sr=uk[:,0]
    nd={'n':len(uk),'f':base64.b64encode(ui.astype(np.uint16).tobytes()).decode(),'uv':base64.b64encode(uk[:,1:].astype(np.uint16).tobytes()).decode(),'map':ms[0],'g':gm*S_*AMT[g]}
    if len(ms)>1:nd['map2']=ms[1]
    for a_,t_ in(('p',np.int16),('nr',np.int8),('i',np.uint8),('w',np.uint8),('c',np.uint8),('r',np.int16)):
        if a_ in d:r=b64(d[a_],t_);m=len(r)//d['n'];nd[a_]=base64.b64encode(r.reshape(-1,m)[sr].tobytes()).decode()
    res[who+'_'+g]=nd;print(who,g,d['n'],'->',len(uk),'points, triangles',len(f),'fold mm',[round(float(np.percentile(abs(q[3]),99)*1000),1) for q in Gs],'KB',[len(m)//1024 for m in ms])
uv=b64(B['body']['uv'],np.uint16).reshape(-1,2)/65535.;ok=~np.isnan(raster(uv[F(B['body'])],np.ones((len(F(B['body'])),3))))
from scipy.sparse import coo_matrix,diags
bf=F(B['body'])
for who in('jay','red','mia'): # read the shade at each skin point, even it out along the skin, and draw it back
    BD,_,_=rider(who);a=fill(nsm(np.load(f'bl2/{who}_skinao.npy'),ok,2.),ok);X=np.clip(np.round(uv*S_-.5).astype(int),0,S_-1);v=a[X[:,1],X[:,0]];p=P(BD['p']);_,ix,inv=np.unique(np.round(p,5),axis=0,return_index=True,return_inverse=True);inv=inv.reshape(-1);n=len(ix);w=np.bincount(inv,v,n)/np.bincount(inv,minlength=n)
    g=inv[bf];e=np.concatenate([g[:,[0,1]],g[:,[1,2]],g[:,[2,0]]]);e=np.concatenate([e,e[:,::-1]]);A=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)).tocsr();A.data[:]=1;A=diags(1/np.asarray(A.sum(1)).ravel())@A;keep=(p[ix][:,1]>1.47) # the face keeps its detail
    s=w.copy()
    for it in range(7):s=.4*s+.6*(A@s)
    w=np.where(keep,1,s);im=raster(uv[bf],w[inv][bf]);im=gf(fill(np.nan_to_num(im),~np.isnan(im)),1.5);im=(im.clip(0,1)*255).astype(np.uint8);res[who+'_ao']=jpg(cv2.resize(im,(512,512),interpolation=cv2.INTER_AREA),84);print(who,'skin shade KB',len(res[who+'_ao'])//1024)
json.dump(res,open('bl2/test.json','w'))
