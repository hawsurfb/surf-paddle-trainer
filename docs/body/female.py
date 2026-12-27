import numpy as np,json,base64,io,re,scipy.sparse as sp,pickle
from PIL import Image
src=open('export.py').read().replace("'m.pkl'","'mf.pkl'")
i=src.index("# shorts");pre=src[:i];exec(pre,globals())
body=out['body'];Bd=B[:,:,0]
j=src.index("# eyes");k=src.index("# hand frame");exec(src[j:k],globals());eyes=out['eyes']
src2=src[k:src.index("out['rig']=")];src2=src2.replace("wr=jp","wr=jp");exec(src2,globals())
touch=out['touch'];rig=dict(jp=jp.round(5).tolist(),hf=fd.round(4).tolist(),hp=pn.round(4).tolist(),hl=round(float(L),4))
# check the vertex order is the shared one
base=json.loads(re.search(r'window\.BODY=(\{.*\});?\s*$',open('../site/body-data.js').read(),re.S).group(1))
print('same faces',base['body']['f']==body['f'],'weights',base['body']['w']==body['w'],base['body']['i']==body['i'])
nm=names.index;bw=lambda*q:WM[:,[nm(z) for z in q]].sum(1)
arm=bw('ua1R','ua2R','la1R','la2R','handR','ua1L','ua2L','la1L','la2L','handL');n=len(V)
E_=np.vstack([Bd[:,[0,1]],Bd[:,[1,2]],Bd[:,[2,0]]]);A=sp.coo_matrix((np.ones(len(E_)*2),(np.r_[E_[:,0],E_[:,1]],np.r_[E_[:,1],E_[:,0]])),(n,n)).tocsr();A.data[:]=1;D=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
JP=dict(zip(names,jp));y,z=V[:,1],V[:,2];ax=np.abs(V[:,0])
# spring suit: short sleeves, legs to mid thigh, scoop neck. Fabric spans the chest instead of clinging.
u0,u1=JP['ua1L'],JP['la1L'];U=u1-u0;Lu=np.linalg.norm(U);U/=Lu;Q=V.copy();Q[:,0]=ax;t=(Q-u0)@U
sl=np.where(arm>.5,.62*Lu-t,.05);hem=y-(JP['th2L'][1]-.155)
top=JP['nk1'][1];neck=(top-.018)-(y+.42*(z-.02));sd=np.minimum(np.minimum(sl,neck),hem);sd[bw('head','nk2')>.5]=-.05;sd[bw('la2L','la2R','handL','handR')>.3]=-.05;sd[~bodyv]=-.05
for _ in range(4):sd=np.where(bodyv,.45*sd+.55*(D@sd),sd)
slv=np.minimum(t-.004,(np.clip(arm,0,1)-.30)*.16)
for _ in range(5):slv=np.where(bodyv,.45*slv+.55*(D@slv),slv)
P=V.copy();ch=np.exp(-((y-JP['sp1'][1]+.075)/.10)**2)*np.clip((z+.0)/.05,0,1)*np.clip((.16-ax)/.05,0,1)
for _ in range(26):P+=(.55*ch)[:,None]*(D@P-P)
P=np.where(((P-V)*N).sum(1)[:,None]<0,V+(P-V)-((P-V)*N).sum(1)[:,None]*N,P)
def nr2(P):
    m=np.zeros_like(P);a=np.cross(P[Bd[:,1]]-P[Bd[:,0]],P[Bd[:,2]]-P[Bd[:,0]]);[np.add.at(m,Bd[:,q],a) for q in range(3)];return m/np.maximum(np.linalg.norm(m,axis=1,keepdims=True),1e-12)
Ns=nr2(P);P=P+Ns*.0035
keep=(sd[Bd]>-.016).any(1)&(sd[Bd]>-.045).all(1);fu=np.unique(Bd[keep]);re_=-np.ones(n,int);re_[fu]=np.arange(len(fu))
q16=lambda P:b64(np.round((P-OFF)*32000).astype(np.int16));wi,ww=top4(WM)
def part(P,Nn,fu,keep,c,rp=True):
    d=dict(n=len(fu),p=q16(P[fu]),nr=b64(np.round(np.clip(Nn[fu],-1,1)*127).astype(np.int8)),i=b64(wi[fu]),w=b64(ww[fu]),f=b64(re_[Bd[keep]].astype(np.uint16)),c=b64(c))
    if rp:d['r']=q16(V[fu])
    return d
c=np.zeros((len(fu),4),np.uint8);c[:,0]=np.round((np.clip(sd[fu]/.03,-1,1)*.5+.5)*255);c[:,1]=np.round((np.clip(slv[fu]/.06,-1,1)*.5+.5)*255);c[:,3]=255
suit=part(P,Ns,fu,keep,c)
uv_=uniq(B)[0][:,0];cov=np.round(np.clip(.5+sd[uv_]/.03,0,1)*255).astype(np.uint8)
# hair: a close cap swept back, then a pony tail that lies down the back
hd=(bw('head','nk2','nk1')>.6)&bodyv;hy=V[hd][:,1].max();hz=V[hd];eye=np.array([V[np.unique(tri(['helper-l-eye'])[:,:,0])].mean(0)])[0];print('head top',hy,'eye',eye.round(3),'front z',hz[:,2].max(),'back z',hz[:,2].min(),'half width',np.abs(hz[:,0]).max())
th=np.arctan2(ax,z-eye[2]+.115);ey=eye[1];
yb=np.interp(th,[0,.35,.62,.85,1.05,1.3,1.5,1.75,2.1,2.5,3.15],[ey+.059,ey+.060,ey+.055,ey+.036,ey+.000,ey-.018,ey+.012,ey+.010,ey-.040,ey-.066,ey-.072]);hs=np.where(hd,y-yb,-.05)
hs[(ax>.068)&(y<ey+.022)&(z<eye[2]-.045)&(z>eye[2]-.125)]=-.03
keep=(hs[Bd]>-.010).any(1)&(hs[Bd]>-.026).all(1);fu=np.unique(Bd[keep]);re_=-np.ones(n,int);re_[fu]=np.arange(len(fu))
lift=.0015+.0105*np.clip((hs-.004)/.035,0,1);Ph=V+N*lift[:,None]
for _ in range(3):hs=np.where(hd,.5*hs+.5*(D@hs),hs)
for _ in range(3):Ph=np.where((hs>.02)[:,None],.5*Ph+.5*(D@Ph),Ph)
c=np.zeros((len(fu),4),np.uint8);c[:,3]=np.round(np.clip(hs[fu]/.016,0,1)*255);hair=part(Ph,nr2(Ph),fu,keep,c)
back=hz[(np.abs(hz[:,0])<.02)&(np.abs(hz[:,1]-(ey+.035))<.012)][:,2].min();print('back of head',back)
K=np.array([[0,ey+.045,back+.012,.013],[0,ey+.050,back-.018,.0165],[0,ey+.022,back-.047,.024],[.001,ey-.030,back-.058,.029],[.004,ey-.090,back-.048,.0315],[.010,ey-.150,back-.030,.031],[.018,ey-.210,back-.020,.027],[.024,ey-.262,back-.022,.018],[.027,ey-.300,back-.028,.005]])
# keep it just off the neck and back
def backz(yy,xx):
    m=bodyv&(np.abs(V[:,1]-yy)<.014)&(np.abs(V[:,0]-xx)<.02)&(arm<.3);return V[m][:,2].min() if m.any() else 9
from scipy.interpolate import CubicSpline
s=np.linspace(0,1,len(K));C=CubicSpline(s,K);M,R_=40,16;pv=[];nv=[];wv=[];uvv=[]
for a in range(M+1):
    q=C(a/M);r=q[3];ctr=q[:3].copy()
    if a>8:ctr[2]=min(ctr[2],backz(ctr[1],ctr[0])-r*.72)
    T_=C(a/M,1)[:3];T_/=np.linalg.norm(T_);X_=np.array([1.,0,0]);X_-=X_@T_*T_;X_/=np.linalg.norm(X_);Y_=np.cross(T_,X_)
    w=np.zeros(len(names));yy=ctr[1];f=np.clip((yy-(JP['nk1'][1]-.02))/(ey-JP['nk1'][1]+.02),0,1);
    if yy>JP['nk1'][1]-.02:w[nm('head')]=f**.7;w[nm('nk1')]=1-w[nm('head')]
    else:g=np.clip((JP['nk1'][1]-.02-yy)/.10,0,1);w[nm('nk1')]=1-g;w[nm('sp1')]=g
    for b_ in range(R_+1):
        an=b_/R_*2*np.pi;rr=r*(1+.05*np.cos(an*5+a*.35)+.035*np.cos(an*9-a*.2));d_=X_*np.cos(an)*1.12+Y_*np.sin(an)*.82
        pv.append(ctr+d_*rr);nv.append(d_/np.linalg.norm(d_));wv.append(w);uvv.append((b_/R_,a/M))
f=[]
for a in range(M):
    for b_ in range(R_):x0=a*(R_+1)+b_;x1=x0+R_+1;f+=[[x0,x1,x0+1],[x0+1,x1,x1+1]]
pv=np.array(pv);f=np.array(f);fn=np.cross(pv[f[:,1]]-pv[f[:,0]],pv[f[:,2]]-pv[f[:,0]])
if (fn*np.array(nv)[f[:,0]]).sum()<0:f=f[:,::-1]
pony=pack(pv,np.array(nv),np.array(wv),f,np.array(uvv))
# skin: warm light tan, rose lips, dark brows
im=np.asarray(Image.open('skin.jpg').convert('RGB')).astype(float)/255;ba=np.median(im.reshape(-1,3),0);rel=im/ba;lum=rel.mean(2,keepdims=True);dark=np.clip((.55-lum)/.25,0,1);lip=np.clip((rel[...,:1]/np.maximum(rel[...,1:2],.05)-1.22)/.25,0,1)
o=np.array([172,121,88])/255.*(1+(rel-1)*.55);o=o*(1-lip)+lip*np.array([150,66,62])/255.;o=o*(1-dark)+dark*np.array([26,17,14])/255.
bf=io.BytesIO();Image.fromarray((np.clip(o,0,1)*255).astype(np.uint8)).save(bf,'JPEG',quality=88)
d=dict(body=dict(p=body['p'],nr=body['nr'],k=b64(cov)),touch=touch,suit=suit,hair=hair,pony=pony,eyes=eyes,rig=rig,skin='data:image/jpeg;base64,'+base64.b64encode(bf.getvalue()).decode())
# soft tissue gives against the board: ignore the fullest points when settling the chest
p=np.array(touch['torso']['p']).reshape(-1,3);bz=p[:,2];m=~((p[:,1]>JP['sp2'][1]-.02)&(p[:,1]<JP['sp1'][1]+.02)&(np.abs(p[:,0])<.16)&(bz>np.quantile(bz,.80)));T0=touch['torso']
touch['torso']=dict(p=p[m].round(4).ravel().tolist(),i=np.array(T0['i']).reshape(-1,4)[m].ravel().tolist(),w=np.array(T0['w']).reshape(-1,4)[m].ravel().tolist())
s="// Second surfer: MakeHuman base mesh (CC0), female shape, 5 ft 7 in, about 120 lb, with her own joints, suit and hair.\nwindow.MIA="+json.dumps(d,separators=(',',':'))+";\n"
open('../mia-data.js','w').write(s);print(len(s)//1024,'KB')
