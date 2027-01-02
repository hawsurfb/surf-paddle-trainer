# reads the outline of his fin picture. The picture itself is never changed.
from PIL import Image
import numpy as np,json
a=np.asarray(Image.open('/mnt/user-data/uploads/79e71e26-image.png').convert('RGB')).astype(int);H,W=a.shape[:2];on=a.sum(2)>42
y1=int(1618/2008*H);rows=[y for y in range(int(40/2008*H),y1+1) if on[y].sum()>25];y0=rows[0];N=56;out=[]
def span(y):
    r=np.convolve(on[y],np.ones(7),'same')>=6;i=np.where(r)[0];return i[0],i[-1]
for k in range(N+1):
    v=k/N;h=1-(1-v)**1.0;y=y1-(y1-y0-3)*np.sin(v*np.pi/2)**1.0;S=[span(int(np.clip(y+d,y0,y1))) for d in(-3,0,3)];l=np.median([s[0] for s in S]);r=np.median([s[1] for s in S]);out.append([float(l),float(r),float(y)])
o=np.array(out)
for c in(0,1):
    p=np.pad(o[:,c],2,mode='edge');s=np.convolve(p,[.1,.2,.4,.2,.1],'valid');s[:2]=o[:2,c];s[-4:]=o[-4:,c];o[:,c]=s
L0=o[0,0];hh=y1-o[-1,2];print('size',W,H,'seam',y1,'top',y0,'base/height',(o[0,1]-o[0,0])/hh,'rake',(o[-1].tolist()))
json.dump({'pts':[[round((l-L0)/hh,4),round((r-L0)/hh,4),round((y1-y)/hh,4),round((l+5)/W,4),round((r-5)/W,4),round(1-y/H,4)] for l,r,y in o]},open('fin-outline.json','w'));print(o[::8].round())
