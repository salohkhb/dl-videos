"""Word timings for the captions: aligns each voice clip to an espeak-ng reading of the same text (MFCC + DTW).
Needs: apt install espeak-ng, pip install librosa. Writes words.js"""
import ctypes,json,re,numpy as np,librosa
from scipy.ndimage import uniform_filter1d
L=ctypes.CDLL('libespeak-ng.so.1')
class EV(ctypes.Structure):
    _fields_=[('type',ctypes.c_int),('uid',ctypes.c_uint),('text_position',ctypes.c_int),('length',ctypes.c_int),('audio_position',ctypes.c_int),('sample',ctypes.c_int),('user',ctypes.c_void_p),('id',ctypes.c_char*8)]
buf=[];evs=[]
@ctypes.CFUNCTYPE(ctypes.c_int,ctypes.POINTER(ctypes.c_short),ctypes.c_int,ctypes.POINTER(EV))
def cb(w,n,e):
    if w and n: buf.append(np.ctypeslib.as_array(w,(n,)).copy())
    i=0
    while e[i].type: 
        if e[i].type==1: evs.append((e[i].text_position,e[i].audio_position/1000))
        i+=1
    return 0
SR=L.espeak_Initialize(1,0,None,0);L.espeak_SetSynthCallback(cb);assert L.espeak_SetVoiceByName(b'fr+f3')==0;L.espeak_SetParameter(1,165,0)
def tts(t):
    buf.clear();evs.clear();b=t.encode();L.espeak_Synth(b,len(b)+1,0,1,0,1,None,None);L.espeak_Synchronize();return np.concatenate(buf)/32768.,list(evs)
def feat(x):
    x=librosa.effects.preemphasis(np.append(x,np.zeros(400)));m=librosa.feature.mfcc(y=x,sr=16000,n_mfcc=20,n_fft=512,hop_length=160,n_mels=40)
    e=m[0]/60;m=m[1:];m=(m-m.mean(1,keepdims=True))/(m.std(1,keepdims=True)+1e-6);d=librosa.feature.delta(m,width=5);d/=d.std()+1e-6
    e=(e-e.max())/ (e.std()+1e-6);return np.vstack([m,d*.6,e[None]*2.5])
def align(wav,text):
    say=text.replace("darlemploi.dz","dar l'emploi point dé zed").replace('Dar L','Dar l').replace('Corporate','Corporète')
    W=text.split();W=[w for w in W];sw=say.split() if len(say.split())==len(W) else None
    s,ev=tts(say);s=librosa.resample(s,orig_sr=SR,target_sr=16000);y,_=librosa.load(wav,sr=16000)
    A,B=feat(s),feat(y);D,p=librosa.sequence.dtw(A,B,metric='euclidean',step_sizes_sigma=np.array([[1,1],[1,2],[2,1],[0,1],[1,0]]),weights_mul=np.array([1,1.4,1.4,1.6,1.6]))
    p=p[::-1];M=lambda t:float(np.interp(t*100,*np.array([(a,p[p[:,0]==a][:,1].mean()) for a in np.unique(p[:,0])]).T))/100
    # char offset of every whitespace token (extra tokens of the spelled-out address are skipped)
    toks=[(m.start()+1,m.group()) for m in re.finditer(r'\S+',say)];out=[];j=0
    for w in W:
        if re.fullmatch(r'[?!:;]',w): out[-1][0]+='\u00a0'+w;j+=1;continue
        pos=toks[j][0];t=min(ev,key=lambda e:(abs(e[0]-pos),e[1]))[1];out.append([w,round(M(t),2)]);j+=5 if 'darlemploi.dz' in w else 1
    for a,b in zip(out,out[1:]): b[1]=max(b[1],a[1]+.05)
    return out
if __name__=='__main__':
    T={x['id']:x['text'] for x in json.load(open('script.json'))};H=json.load(open('hooks.json'));R={}
    for k,h in H.items():
        R['hook:'+k]=align(f'assets/vo/hooks/{k}.wav',h)
        R[k]=align(f'assets/vo/{k}.wav',T[k]) if k!='parametres' else align('assets/vo/hooks/_parametres.wav',"Dans"+T[k][len("Enfin, dans"):])
    for k,h in json.load(open('endings.json')).items(): R['end:'+k]=align(f'assets/vo/endings/{k}.wav',h)
    open('words.js','w').write('window.WORDS='+json.dumps(R,ensure_ascii=False)+';')
    for k,v in R.items(): print(k,' '.join(f'{w}@{t}' for w,t in v))
