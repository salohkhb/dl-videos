# Stitch scrolled frames into one tall content image. content region x>=326,y>=101
import cv2,numpy as np,sys
X,Y=326,101
def L(n): return cv2.imread(f'fr/{n:03d}.jpg')
def off(a,b,lo,hi):
    # b is scrolled further than a by d px: a[y+d]==b[y]
    A=cv2.cvtColor(a[Y:,X:1895],6).astype(np.float32);B=cv2.cvtColor(b[Y:,X:1895],6).astype(np.float32)
    best=None
    for d in range(lo,hi):
        h=A.shape[0]-d
        if h<60:break
        e=np.abs(A[d:,::3]-B[:h,::3]).mean()
        s=A[d:].std()
        v=e/(s+3)
        if best is None or v<best[0]:best=(v,d,e)
    return best
def tall(ns,name,ranges=None):
    ims=[L(n) for n in ns];o=[0]
    for i in range(1,len(ims)):
        v,d,e=off(ims[i-1],ims[i],0 if not ranges else ranges[i-1][0],880 if not ranges else ranges[i-1][1]);print(name,ns[i-1],ns[i],d,round(e,2),round(v,3));o.append(o[-1]+d)
    H=o[-1]+ims[0].shape[0]-Y
    T=np.zeros((H,1904-X,3),np.uint8);c=0
    for im,y in zip(ims,o):
        r=im[Y:,X:1904];T[max(y,0):y+r.shape[0]]=r
    cv2.imwrite(f'tall_{name}.png',T);print(T.shape)
if __name__=='__main__':
    tall([1,20,22],'dash')
    tall([42,49,50],'cand')
    tall([91,96,93,97,99],'post')
    tall([107,104,116],'abo')
    tall([121,132],'profil')
    tall([140,139,141],'rep')
    tall([148,149,150],'base')
    tall([161,163,162],'quiz')
    tall([199,198,200,201],'pre')
