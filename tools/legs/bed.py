# quiet open water for the background, from public domain recordings (ESC-50, all CC0)
import numpy as np,subprocess,sys
from scipy.io import wavfile
from scipy.signal import butter,sosfiltfilt,welch
def rd(f):
    r,a=wavfile.read(f);a=a.astype(float)/32768;a=a if a.ndim==1 else a.mean(1);return r,a
def env(a,r,w=.3):
    n=int(r*w);m=len(a)//n;return 20*np.log10(np.sqrt((a[:m*n].reshape(m,n)**2).mean(1))+1e-7)
if __name__=='__main__':
    for f in('2-125966-A-11','2-133863-A-11','4-182613-A-11','4-182613-B-11','4-204618-A-11','5-208810-A-11','5-208810-B-11'):
        r,a=rd('/tmp/dl/'+f+'.wav');e=env(a,r);fr,p=welch(a,r,nperseg=4096);c=(fr*p).sum()/p.sum();k=(fr>200)&(fr<2500);flat=np.exp(np.log(p[k]+1e-20).mean())/p[k].mean();nz=(a==0).mean();pk=10*np.log10(p[k]/np.convolve(p[k],np.ones(25)/25,'same')).max()
        print(f,r,'level',e.mean().round(1),'swing',(e.max()-e.min()).round(1),'centre',int(c),'evenness',flat.round(2),'tallest tone over its neighbours dB',pk.round(1),'silent',nz.round(3),e[:16].round().astype(int).tolist())
    R=44100;bp=lambda a,lo,hi:sosfiltfilt(butter(2,[lo,hi],'band',fs=R,output='sos'),a)
    def level(a,amt):
        n=int(.05*R);p=np.sqrt(np.convolve(a*a,np.hanning(int(.7*R))/np.hanning(int(.7*R)).sum(),'same')+1e-9);return a*(np.median(p)/p)**amt
    def join(L,f=.9):
        n=int(f*R);o=L[0]
        for b in L[1:]:w=np.linspace(0,np.pi/2,n);o=np.concatenate([o[:-n],o[-n:]*np.cos(w)+b[:n]*np.sin(w),b[n:]])
        return o
    A,B_,C=(rd('/tmp/dl/'+f+'.wav')[1] for f in('4-182613-A-11','4-182613-B-11','2-125966-A-11'));nm=lambda a:a/np.sqrt((a*a).mean())
    base=join([level(nm(bp(x,140,1100)),.9) for x in(A,B_,A[::1][:int(4*R)])]);lap=join([level(nm(bp(x,200,2000)),.45) for x in(C,C[int(1.1*R):],C[int(.6*R):])]);n=min(len(base),len(lap));o=nm(base[:n])*.55+nm(lap[:n])*.62;o=o/np.abs(o).max()*.8
    wavfile.write('/tmp/bed.wav',R,(o*32767).astype(np.int16));e=env(o,R);print('bed seconds',n/R,'rms',20*np.log10(np.sqrt((o*o).mean())),'swing',np.ptp(e))
    subprocess.run('ffmpeg -y -v error -i /tmp/bed.wav -ac 1 -ar 22050 -c:a libmp3lame -b:a 40k /tmp/bed.mp3',shell=True,check=True);import os,base64,re;print(os.path.getsize('/tmp/bed.mp3'));open('bed.b64','w').write(base64.b64encode(open('/tmp/bed.mp3','rb').read()).decode())
    s=open('site-v1.3p39/sound-data.js').read();g={}
    for k,v in re.findall(r'"(\w+)"\s*:\s*\[([^\]]*)\]',s):
        for i,x in enumerate(re.findall(r'"([^"]+)"',v)):
            open('/tmp/x.mp3','wb').write(base64.b64decode(x));subprocess.run('ffmpeg -y -v error -i /tmp/x.mp3 -ar 44100 -ac 1 /tmp/x.wav',shell=True);a=rd('/tmp/x.wav')[1];lp=sosfiltfilt(butter(2,2400,'low',fs=R,output='sos'),a);f=lambda q:20*np.log10(max(np.sqrt(np.convolve(q*q,np.ones(4410)/4410,'valid').max()),1e-6));m={'in':.46,'out':.4,'pull':.5}[k];print(k,i,'was',round(f(a*m*.30),1),'now',round(f(lp*m*.185),1))
    print('bed at .034:',round(20*np.log10(np.sqrt((o*o).mean())*.034),1))
