"""Traces the logo into outlines (build/ad/logo.json) and paints the CV textures."""
import cv2,json,numpy as np,os
from PIL import Image,ImageDraw
os.makedirs('build/ad',exist_ok=True)
a=cv2.imread('assets/logo.png',-1);K=6;b=cv2.resize(a,None,fx=K,fy=K,interpolation=cv2.INTER_CUBIC);al=cv2.GaussianBlur(b[:,:,3],(0,0),3);R=b[:,:,2].astype(int);B=b[:,:,0].astype(int);o=(R>B+25)
def tr(m):
    m=cv2.GaussianBlur(m,(0,0),3);m=(m>127).astype(np.uint8);cs,_=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);r=[]
    for c in cs:
        if cv2.contourArea(c)<60:continue
        c=c[:,0].astype(float);n=len(c);k=min(9,n//4*2+1);p=np.stack([np.convolve(np.r_[c[-k:,i],c[:,i],c[:k,i]],np.ones(k)/k,'same')[k:-k] for i in(0,1)],1);q=cv2.approxPolyDP(p.astype(np.float32)[:,None],.8,True)[:,0]
        if len(q)>3:r.append((q/K).round(2).tolist())
    return r
J={'navy':tr(np.where(o,0,al).astype(np.uint8)),'orange':tr(np.where(o,al,0).astype(np.uint8))};json.dump(J,open('build/ad/logo.json','w'));print({k:(len(v),sum(map(len,v))) for k,v in J.items()})
def cv(path,bg,ink,acc,ln):
    W,H=700,990;i=Image.new('RGB',(W,H),bg);d=ImageDraw.Draw(i);R=lambda x,y,w,h,c:d.rounded_rectangle((x,y,x+w,y+h),h/2,fill=c)
    d.rectangle((0,0,W,250),fill=acc);d.ellipse((60,130,280,350),fill=bg);d.ellipse((76,146,264,334),fill=ink);d.ellipse((135,180,205,250),fill=bg);d.pieslice((100,262,240,400),180,360,fill=bg)
    R(310,280,290,34,ink);R(310,334,190,22,ln);y=430
    for t,ws in((200,(580,540,560)),(260,(580,500,570,430)),(180,(560,520))):
        R(60,y,t,28,acc);y+=52
        for w in ws:R(60,y,w,18,ln);y+=36
        y+=22
    i.save(path,quality=95)
cv('build/ad/cv.jpg','#ffffff','#1b3a78','#f28a52','#d3dcec');cv('build/ad/cv2.jpg','#ffffff','#1b3a78','#4a76cc','#d3dcec');cv('build/ad/cvgold.jpg','#ffe9a8','#14264f','#f2b632','#d9b75e')
