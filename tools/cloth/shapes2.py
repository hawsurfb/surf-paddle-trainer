# muscle shapes, second pass: adds the serratus, pulls the lats back to the armpit fold, widens the side shoulder, clears stray specks
exec(open('/home/claude/surf/bl2/shapes.py').read())
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as gf, median_filter
from scipy.spatial import cKDTree
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
old=np.round(cv2.imread('bl/id.png',0)[::-1]/4).astype(int);fib=cv2.resize(cv2.imread('bl/fib.png',0)[::-1],(S_,S_),interpolation=cv2.INTER_CUBIC).astype(np.float32).clip(0,255)
pos=P3('red');ok=~np.isnan(pos[:,:,0]);p=pos[ok];x,y,z=np.abs(p[:,0]),p[:,1],p[:,2];o=old[ok];M=o//2;par=np.where(p[:,0]>0,np.bincount(o[(M==1)&(p[:,0]>0)]%2).argmax(),np.bincount(o[(M==1)&(p[:,0]<0)]%2).argmax());n=M.copy()
def near(sel,src): # take the muscle of the closest spot in src
    T=cKDTree(p[src]);return M[src][T.query(p[sel])[1]]
# stray specks
s=(M==3)&(x<.222)&(z<-.02);n[s]=near(s,(M==1)|(M==9)|(M==4))
n[(M==10)&(y>1.196)&(x<.012)]=8;n[(M==16)&(y<1.50)]=0
n[(M==7)&(x<.075)&(y>1.465)&(z>-.008)]=0
# lats: front edge runs from the back of the armpit down to the hip
lat=np.interp(y,[1.04,1.08,1.14,1.20,1.26,1.31],[-.034,-.018,.000,.014,.021,.027]);side=(M==1)&(z>lat)
# serratus: four fingers on the ribs, in front of the lats, pointing forward and a little down
slope=.42;c=y+slope*(z-.05);tips=[(1.290,.098,.0165),(1.258,.095,.0165),(1.226,.083,.0160),(1.197,.066,.0135)];ser=np.zeros(len(p),bool)
for cy,zt,hw in tips:
    u=np.clip((zt-z)/.052,0,1);ser|=(np.abs(c-cy)<hw*np.sqrt(u)*1.02)&(z<zt)&((cy>1.2)|(c-cy>-hw*np.sqrt(u)*np.clip((z-.012)/.03,.0,1)))
ser&=(z>lat)&((M==1)|(M==13)|(M==0))&(x>.075)&(x<.20)&(y<1.315)&(y>1.155)
n[side]=13;n[side&(y>1.245)]=0;n[ser]=17
top=side&(y>1.285)&~ser&(z<.05);n[top]=17
# shoulder: three heads that meet low on the arm
d=np.isin(M,(4,5,6));t=np.clip((x-.17)/(.315-.17),0,1);mid=.026;a=mid-(.052*(1-t)+.008);b=mid+(.030*(1-t)+.006);n[d]=np.where(z[d]<a[d],4,np.where(z[d]>b[d],6,5))
new=np.zeros_like(old);new[ok]=np.where(n>0,n*2+par,np.where(M==n,o,0))
# tidy the edges a little, only where something changed
ch=new!=old;ch[~ok]=False;zone=edt(~ch)<14;md=median_filter(new,9);i=edt(~ok,return_distances=False,return_indices=True)
full=new[i[0],i[1]];ids=np.unique(full[zone]);best=np.full(full.shape,-1.,np.float32);lab=full.copy()
for k in ids:
    w=gf((full==k).astype(np.float32),3.2);m=w>best;best[m]=w[m];lab[m]=k
new=np.where(zone,lab,new);new=np.where(ok|(edt(~ok)>10),new,new[i[0],i[1]])
# muscle grain: soft lines along each muscle, dark at its edges
N2=new[ok]//2;O2=M
def border(im):
    e=np.zeros(im.shape,bool)
    for ax in(0,1):
        for sh in(1,-1):
            r=np.roll(im//2,sh,ax);rk=np.roll(ok,sh,ax);e|=(r!=im//2)&ok&rk
    return e[ok]
chg=p[(new!=old)[ok]];near_c=cKDTree(chg[::7]).query(p,distance_upper_bound=.016)[0]<.016
bo=cKDTree(p[border(old)]).query(p,distance_upper_bound=.02)[0];bn=cKDTree(p[border(new)]).query(p,distance_upper_bound=.02)[0]
F0=fib[ok];good=np.zeros(ok.shape,np.float32);g=(F0>60)&((bo>.006)|~near_c)&(O2>1);good[ok]=g;V=np.zeros(ok.shape,np.float32);V[ok]=F0*g
fill_=gf(V,7)/np.maximum(gf(good,7),1e-3);fl=np.where(gf(good,7)>.02,fill_,175)[ok]
base=np.where(near_c&(bo<.007),np.maximum(F0,fl),F0)
base=np.where(N2==17,165+55*np.sin((c-1.29)*2*np.pi/.0085),base);nc=(N2==13)&(O2!=13);base=np.where(nc,160+60*np.sin((y*.64+z*.77)*2*np.pi/.0095),base)
fa=ss(.0004,.0050,bn);Fn=np.where(near_c|(N2==17)|nc,base*fa,F0);Fn[N2==0]=np.where(near_c,0,F0)[N2==0]
out=np.zeros(ok.shape,np.float32);out[ok]=Fn;out=np.where(ok,out,out[i[0],i[1]]);out=np.where(edt(~ok)>10,0,out)
cv2.imwrite('bl2/id2.png',(new*4).astype(np.uint8)[::-1]);cv2.imwrite('bl2/fib2.png',cv2.resize(out.clip(0,255).astype(np.uint8)[::-1],(1536,1536),interpolation=cv2.INTER_AREA))
for k in(1,3,4,5,6,7,9,13,17):print(k,int((old//2==k)[ok].sum()),'->',int((new//2==k)[ok].sum()))
print('left/right serratus',int((new==34).sum()),int((new==35).sum()))
