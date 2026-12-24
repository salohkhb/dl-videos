"""Original music bed + sound effects + voice mix -> build/mix.wav (all synthesised here, royalty free)."""
import json,wave,os,sys,subprocess,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
# python3 audio.py            -> full video | python3 audio.py <section id> -> its 9:16 clip
AD=sys.argv[1:]==['ad'] # python3 audio.py ad -> fast advertising cut
VID=sys.argv[1] if len(sys.argv)>1 and not AD else None;CUE='build/ad/cues.json' if AD else f'build/v/{VID}.json' if VID else 'cues.json';OUT='build/ad/mix' if AD else f'build/v/{VID}' if VID else 'build/mix'
SR=48000;C=json.load(open(CUE));N=int((C['total']+.1)*SR);rng=np.random.default_rng(7);os.makedirs('build',exist_ok=True)
def lp(x,f,o=2,t='low'): return sosfilt(butter(o,f,t,fs=SR,output='sos'),x)
def add(b,x,t,g=1,pan=0):
    i=int(t*SR)
    if i<0: x=x[-i:];i=0
    n=min(len(x),b.shape[1]-i)
    if n>0:
        b[0,i:i+n]+=x[:n]*g*np.cos((pan+1)*np.pi/4)*1.41;b[1,i:i+n]+=x[:n]*g*np.sin((pan+1)*np.pi/4)*1.41
tt=lambda d:np.arange(int(d*SR))/SR
f=lambda m:440*2**((m-69)/12)
mus=np.zeros((2,N));beat=60/(110 if AD else 106);bar=4*beat;prog=[(50,[62,66,69,73]),(45,[61,64,69,71]),(47,[62,66,71,74]),(43,[62,67,71,74])]
if AD: prog=[(47,[62,66,69,73]),(43,[62,66,67,71]),(50,[62,66,69,76]),(45,[61,64,69,71])] # Bm9 Gmaj7 D9 A : warm, grown-up
if VID: k=[0,2,-2,3,-1][sum(map(ord,VID))%5];prog=[(r+k,[c+k for c in ch]) for r,ch in prog] # each clip in its own key
def pad(ns,d):
    t=tt(d+.5);x=0
    for m in ns:
        for dt in(-.06,0,.07):
            p=f(m+dt)*t+rng.random();x=x+(2*(p%1)-1)
    e=np.minimum(1,t/.5)*np.minimum(1,(d+.5-t)/.5);return lp(x*e,950)*.02
def pluck(m,d=.5):
    t=tt(d);p=f(m)*2*np.pi*t;return (np.sin(p)+.35*np.sin(2*p)*np.exp(-t*10)+.15*np.sin(3*p)*np.exp(-t*18))*np.exp(-t*8)*np.minimum(1,t/.004)
def bass(m,d): t=tt(d);p=2*np.pi*f(m-12)*t;return np.tanh(1.5*(np.sin(p)+.3*np.sin(2*p)))*np.exp(-t*2.2)*np.minimum(1,t/.008)
def kick(): t=tt(.32);return np.sin(2*np.pi*(46*t+38*(1-np.exp(-t*32))/10))*np.exp(-t*11)
def clap(): t=tt(.2);return lp(rng.standard_normal(len(t)),[1100,5200],2,'band')*np.exp(-t*24)
def hat(): t=tt(.06);return lp(rng.standard_normal(len(t)),7500,2,'high')*np.exp(-t*75)
K,CL,H=kick(),clap(),hat();T0=C['vo'][0][1]+3.3 if AD else C['cuts'][0][0];nb=int(C['total']/bar)+1;off=T0-round(T0/bar)*bar
arp=[0,2,1,3,2,1,3,2];endb=C['vo'][-1][1]+((C['total']-C['vo'][-1][1]-1.9) if VID else 5.9 if AD else 6.8)
for b in range(-1,nb):
    t0=off+b*bar;root,ch=prog[b%4];full=t0>=T0-.1 and t0<endb
    add(mus,pad(ch,bar),t0,1.0)
    for i in range(8):
        if full or i%2==0: add(mus,pluck(ch[arp[i]]+12),t0+i*beat/2,.075 if full else .06,(-.45,.45)[i%2])
    if full:
        for i,g in((0,1),(1.5,.7),(2.5,.8)): add(mus,bass(root,beat*1.1),t0+i*beat,.13*g)
        for i in range(4): add(mus,K,t0+i*beat,.30)
        for i in(1,3): add(mus,CL,t0+i*beat,.10)
        if AD: # felt piano chords, round sub pulse, soft shaker: broadcast-style bed
            for i in(0,1.5,2.5): add(mus,sum(pluck(m,1.6)*np.exp(-tt(1.6)*.8) for m in ch),t0+i*beat,.05,-.12)
            for i in range(8): add(mus,bass(root,beat*.42),t0+i*beat/2,.05)
            for i in range(4): add(mus,lp(rng.standard_normal(int(.12*SR)),7000,2,'high')*np.exp(-tt(.12)*30),t0+(i+.5)*beat,.022,-.25)
            if b%4==3: add(mus,pluck(ch[3]+12,2)*np.exp(-tt(2)),t0+3*beat,.07,.3)
        for i in range(8): add(mus,H,t0+(i+.5)*beat/2 if 0 else t0+i*beat/2,.035 if i%2 else .018,.25)
add(mus,sum(pluck(m,2.5)*np.exp(-tt(2.5)*.2) for m in(62,66,69,74)),endb+.05,.12)
ir=rng.standard_normal((2,int(1.6*SR)))*np.exp(-np.arange(int(1.6*SR))/SR*3.4);wet=np.stack([fftconvolve(mus[c],ir[c])[:N] for c in(0,1)]);mus+=wet*.011
fx=np.zeros((2,N))
def whoosh(d=.95,lo=300,hi=5200):
    t=tt(d);n=rng.standard_normal(len(t));o=np.zeros(len(t));B=24;L=len(t)//B
    for i in range(B+1):
        fc=lo*(hi/lo)**np.sin(np.pi*min(1,i/B));w=np.zeros(len(t));c=i*L;idx=np.arange(max(0,c-L),min(len(t),c+L));w[idx]=1-abs(idx-c)/L;o+=lp(n,[fc*.6,min(fc*1.6,20000)],2,'band')*w
    return o*np.sin(np.pi*t/d)**2
def boom(): t=tt(.7);return np.sin(2*np.pi*(42*t+5*(1-np.exp(-t*14))))*np.exp(-t*6)
def click(): t=tt(.05);return lp(rng.standard_normal(len(t)),[1800,6000],2,'band')*np.exp(-t*160)+.4*np.sin(2*np.pi*1500*t)*np.exp(-t*170)
if AD:
    def glassy(d=1.5): t=tt(d);return sum(np.sin(2*np.pi*fq*t+q)*np.exp(-t*(3+q*1.3)) for q,fq in enumerate((1318,2217,2960,4186,5274)))/5
    def swell(d,lo,hi): t=tt(d);return whoosh(d,lo,hi)*(t/d)**1.4
    for i,(t,k) in enumerate(C['cuts']):
        sd=(-.55,.55)[i%2];add(fx,swell(.75,160+30*(i%4),2600+500*(i%3)),t-.72,.5,sd);add(fx,whoosh(.95,2400+300*(i%3),240),t-.12,.42,-sd);add(fx,boom(),t-.02,.34)
        add(fx,glassy()[::-1][-int(.5*SR):],t-.5,.05,sd);add(fx,glassy(),t+.05,.055,-sd);add(fx,click(),t+.56,.16,sd);add(fx,pluck((74,78,81,85)[i%4]+12,1.2),t+.57,.06,sd) # the badge lands
    r=tt(1.5);add(fx,lp(rng.standard_normal(len(r)),2500,2,'high')*(r/1.5)**3,T0-1.52,.10);add(fx,boom(),T0,.55);add(fx,glassy(),T0,.10);add(fx,boom(),.03,.35)
    for j in range(8): add(fx,whoosh(.45,600,4200),.1+j*.25,.09,(-.8,.8)[j%2])
    for m in C.get('mails',[]): add(fx,whoosh(.5,500,3800),m[0],.22,.3);add(fx,whoosh(.45,900,6500),m[1],.24,.5);add(fx,pluck(86 if m[2] else 74,1),m[1]+.05,.10,.2);m[2] and add(fx,pluck(90,1),m[1]+.14,.10,.3)
else:
  for i,(t,k) in enumerate(C['cuts']): add(fx,whoosh(1.7,180+30*(i%4),1700+200*(i%3)),t-.85,.42,(-.25,.25)[i%2]);[add(fx,pluck(m+12,1.4),t-.1+j*.11,.035,(-.4,.4)[j%2]) for j,m in enumerate((74,78,81))]
def blip(m): t=tt(.16);return np.sin(2*np.pi*f(m)*t)*np.exp(-t*30)*np.minimum(1,t/.003)
for t in C['clicks']: add(fx,click(),t,.35)
for i,t in enumerate(C['pops']): add(fx,blip(86+[0,4,7,12][i%4]),t+.05,.07,.2)
for t in C['scan']:
    q=tt(2.2);add(fx,np.sin(2*np.pi*(500*q+260*q*q))*np.sin(np.pi*q/2.2)*.5*(1+np.sin(2*np.pi*14*q)),t,.045)
for t in C['confetti']:
    for i,m in enumerate((74,78,81,86,90)): add(fx,pluck(m+12,.9),t+i*.07,.13,(-.4,.4)[i%2])
v0=C['vo'][0][1]
if AD: pass
elif VID: add(fx,boom(),.02,.3);add(fx,whoosh(.7),-.2,.3)
else: add(fx,boom(),v0+2.7,.18);add(fx,whoosh(.8),v0+2.2,.25)
for i in range(0 if VID or AD else 6): add(fx,whoosh(.35,900,4500),v0+5.1+i*.14,.13,(-.7,.7)[i%2])
vo=np.zeros(N)
for i,t in C['vo']:
    w=wave.open(f'assets/vo/{i}.wav');x=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.;x=lp(x,75,2,'high')
    a=np.abs(x);r=np.sqrt((x[a>.02]**2).mean());x=x*(.125/r);n=int(t*SR);vo[n:n+len(x)]+=x[:N-n]
# gentle compression + presence
env=np.sqrt(sosfilt(butter(1,12,fs=SR,output='sos'),vo**2).clip(1e-9));vo=vo*np.minimum(1,(.14/env))**.35;vo=vo+.12*lp(vo,3500,1,'high')
act=(env>.012).astype(float);k=int(.35*SR);act=np.convolve(act[::48],np.ones(k//48)/(k//48),'same').clip(0,1);duck=1-.58*np.minimum(1,np.interp(np.arange(N),np.arange(len(act))*48,act)*1.6)
m=np.stack([vo,vo])*1.0+mus*.62*duck+fx*.42*(1-(1-duck)*.4)
fo=np.ones(N);n=int((.8 if VID else 1.4)*SR);fo[-n:]=np.linspace(1,0,n)**1.5;m*=fo;m=np.tanh(m*1.05)
def save(p,x):
    w=wave.open(p,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x.T.clip(-1,1)*32767).astype(np.int16).tobytes());w.close()
save(OUT+'_pre.wav',m)
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9);s=act_i=np.interp(np.arange(N),np.arange(len(act))*48,act)>.9
print('under voice: vo %.1f dB, music %.1f dB, fx %.1f'%(rms(vo[s]),rms((mus*.62*duck)[:,s]),rms((fx*.42)[:,s])))
subprocess.run(f'ffmpeg -v error -y -i {OUT}_pre.wav -af loudnorm=I=-14:TP=-1.2:LRA=9,aresample=48000 {OUT}.wav',shell=True,check=True)
