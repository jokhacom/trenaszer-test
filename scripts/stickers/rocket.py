# The clay rocket and its flame for the sticker "raketa" (public/landing/img/rocket.webp, flame.webp).
#   pip install numpy scipy pillow, then: python3 rocket.py  (writes into the current folder)
# The clay rocket, its cockpit and its flame. A solid of revolution lit by one large lamp; the fins are puffed-up flat shapes.
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as gf
SS=2; W,H=1420,760; w,h=W*SS,H*SS
Y,X=np.mgrid[0:h,0:w].astype(np.float32); X=X/SS-W/2; Y=H/2-Y/SS
TILT=np.radians(24)
def rot(v):
    c,s=np.cos(-TILT),np.sin(-TILT); return np.array([v[0]*c-v[1]*s,v[0]*s+v[1]*c,v[2]],np.float32)
def unit(v): v=np.array(v,np.float32); return v/np.linalg.norm(v)
KEY=rot(unit([-.45,.78,.62])); SPEC=rot(unit([-.30,.62,.90])); LOW=rot(unit([.35,-.85,.35]))
rgb=lambda s:np.array([int(s[i:i+2],16) for i in(1,3,5)],np.float32)/255
def shade(col,n,gloss=1.):
    d=(n*KEY).sum(-1); lit=np.clip(d*.62+.42,0,1)[...,None]
    deep=col*col*.62+col*np.array([.16,.08,.30],np.float32)
    k=deep*(1-lit)+col*lit
    k=k+(1-k)*(np.clip(d-.45,0,1)[...,None]*.42)
    k=k+np.array([.55,.35,.95],np.float32)*.20*np.clip((n*LOW).sum(-1),0,1)[...,None]
    s=np.clip((n*SPEC).sum(-1),0,1)
    return np.clip(k+(1-k)*((s**26)*.42*gloss+(s**150)*.55*gloss)[...,None],0,1)
def layer(): return np.zeros((h,w,4),np.float32)
def over(b,rgb_,a):
    a=a[...,None]; b[...,:3]=rgb_*a+b[...,:3]*(1-a); b[...,3:]=a+b[...,3:]*(1-a)
def aa(d): return np.clip(d*SS+.5,0,1)
# profile: the tail at -470, the nose at 640
A,B,RM=-470,640,212
def prof(x):
    t=np.clip((x-A)/(B-A),0,1); m=.40
    back=.70+.30*np.sin(np.pi/2*np.clip(t/m,0,1))
    front=np.sqrt(np.clip(1-np.clip((t-m)/(1-m),0,1)**2.25,0,1))
    r=RM*np.where(t<m,back,front); 
    e=np.clip((x-A)/34,0,1); return r*np.sqrt(np.clip(1-(1-e)**2,0,1))**.6
def puffy(mask,wd,k=1.):
    d=gf(edt(mask)/SS,2.5*SS); t=np.clip(d/wd,0,1); z=wd*k*np.sqrt(np.clip(1-(1-t)**2,0,1)); z=gf(z,3*SS)
    gy,gx=np.gradient(z); n=np.stack([-gx*SS,gy*SS,np.ones_like(z)],-1); return n/np.linalg.norm(n,axis=-1,keepdims=True)
def poly(pts,rad=16):
    im=Image.new('L',(w,h)); ImageDraw.Draw(im).polygon([((x+W/2)*SS,(H/2-y)*SS) for x,y in pts],fill=255)
    a=np.asarray(im.filter(ImageFilter.GaussianBlur(rad*SS)),np.float32)/255; return a
def curve(p0,*segs,n=30):
    out=[p0]
    for c1,c2,p in segs:
        a=out[-1]
        for i in range(1,n+1):
            t=i/n;u=1-t;out.append(tuple(u**3*a[j]+3*u*u*t*c1[j]+3*u*t*t*c2[j]+t**3*p[j] for j in(0,1)))
    return out
def solid(b,a,col,wd,gloss=1.,k=1.):
    m=a>.5; n=puffy(m,wd,k); over(b,shade(col,n,gloss),np.clip((a-.5)*SS*9+.5,0,1))
TEAL,CORAL,CREAM,GOLD,PLUM=map(rgb,('#13b8a8','#ff5a5f','#fff3e0','#ffc02e','#5b2db6'))
b=layer()
# fins above and below, behind the body
for s in(1,-1):
    solid(b,poly(curve((-205,s*150),((-250,s*285),(-400,s*350),(-560,s*338)),((-600,s*334),(-600,s*300),(-575,s*265)),((-540,s*215),(-500,s*150),(-470,s*90)))),TEAL,58)
# the nozzle
nz=((X>-548)&(X<-440)); rn=118-24*np.clip((X+548)/108,0,1); e=np.clip((X+548)/16,0,1); rn=rn*np.sqrt(1-(1-e)**2)**.4
z=np.sqrt(np.clip(rn**2-Y**2,1,None)); n=np.stack([np.full_like(X,-.18)*rn/118,Y/rn.clip(1),z/rn.clip(1)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True)
over(b,shade(rgb('#6a3fd0'),n),aa(rn-np.abs(Y))*nz)
# the body
r=prof(X); dr=np.gradient(gf(prof(np.linspace(-W/2,W/2,w)).astype(np.float32),2*SS))*SS; dr=np.clip(np.broadcast_to(dr,X.shape),-6,6)
z=np.sqrt(np.clip(r*r-Y*Y,1e-3,None)); n=np.stack([-r*dr,Y,z],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True)
th=np.arcsin(np.clip(Y/np.maximum(r,1),-1,1)); col=np.broadcast_to(CORAL,X.shape+(3,)).copy()
def paint(m,c): 
    m=m[...,None]; col[:]=col*(1-m)+c*m
bow=X+26*(1-np.cos(th))                     # bands follow the round body
paint(aa(bow-392),TEAL); paint(aa(bow-362)*aa(392-bow),CREAM)
# ikat band near the tail
paint(aa(bow+352)*aa(-196-bow),CREAM)
for lo,hi in((-352,-338),(-210,-196)): paint(aa(bow-lo)*aa(hi-bow),GOLD)
c=(bow+274)/64; q=(th/(np.pi/5)+.5)%1-.5
for sc,cc in((1.,TEAL),(.68,GOLD),(.36,PLUM)):
    step=.06*np.sign(np.sin(q*60)); m=1-(np.abs(c)+np.abs(q)*2.05+step*.6)/sc; paint(np.clip(m*32*sc+.5,0,1),cc)
k=shade(col,n); inside=aa(np.minimum(r-np.abs(Y),np.minimum(X-A,B-X)))
# a soft groove where the nose begins
k*=(1-.16*np.exp(-((bow-362)/7)**2)[...,None])
over(b,k,inside)
# the round window
wx,wy=196,-14; D=np.hypot(X-wx,Y-wy)
over(b,np.broadcast_to(np.array([.35,.03,.2],np.float32),X.shape+(3,)),.45*np.clip(1-(np.hypot(X-wx-4,Y-wy+14)-84)/22,0,1)*inside)
t=np.clip((D-55)/36,0,1); nr=np.cos(np.pi*t); u=np.stack([(X-wx)/np.maximum(D,1),(Y-wy)/np.maximum(D,1)],-1)
nn=np.stack([-u[...,0]*nr*.9,-u[...,1]*nr*.9,np.sin(np.pi*t)+.25],-1); nn/=np.linalg.norm(nn,axis=-1,keepdims=True)
gl=rgb('#2c7fe8')*(1-np.clip((Y-wy+60)/120,0,1))[...,None]+rgb('#9be4ff')*np.clip((Y-wy+60)/120,0,1)[...,None]
over(b,gl,aa(60-D)); over(b,np.ones_like(gl),.75*aa(14-np.hypot((X-wx+22)*.7+(Y-wy-24)*.7,((X-wx+22)*-.7+(Y-wy-24)*.7)*.55)))
over(b,shade(GOLD,-nn*np.array([-1,-1,-1],np.float32)),aa(91-D)*aa(D-55))
# the fin that looks at us
f=poly(curve((-150,-28),((-260,30),(-420,34),(-560,4)),((-592,-6),(-592,-46),(-560,-56)),((-420,-86),(-260,-84),(-150,-28))),9)
sh=gf(np.roll(f,(16*SS,0),(0,1)),12*SS); over(b,np.broadcast_to(np.array([.35,.02,.22],np.float32),X.shape+(3,)),sh*.45*inside)
solid(b,f,TEAL,34)
def save(b,name,box=None,q=92):
    a=b[...,3:]; c=np.where(a>1e-3,b[...,:3]/np.maximum(a,1e-3),0); im=np.concatenate([c,a],-1)
    im=Image.fromarray((np.clip(b,0,1)*255+.5).astype(np.uint8),'RGBA').resize((W,H),Image.BOX); p=np.asarray(im,np.float32); al=p[...,3:]
    p=np.concatenate([np.where(al>0,np.clip(p[...,:3]*255/np.maximum(al,1),0,255),0),al],-1).astype(np.uint8); im=Image.fromarray(p,'RGBA')
    if box: im=im.crop(box)
    im.save(name+'.webp',quality=q,alpha_quality=95,method=6); im.save(name+'.png'); print(name,im.size)
save(b,'rocket')
# the flame: a drop, the tail of it to the left
fl=layer(); L0,R0=-330,150
t=np.clip((X-L0)/(R0-L0),0,1); fr=150*np.clip(t,1e-4,1)**.72*np.sqrt(np.clip(1-np.clip((t-.72)/.28,0,1)**2,0,1))*1.12
z=np.sqrt(np.clip(fr**2-Y**2,1e-3,None)); dx=np.gradient(fr,axis=1)*SS; n=np.stack([-fr*np.clip(dx,-3,3),Y,z],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True)
c=np.broadcast_to(rgb('#ff8a1f'),X.shape+(3,)).copy()
for sc,hx in((.70,'#ffc42e'),(.40,'#fff2b0')):
    tt=np.clip((X-(R0-(R0-L0)*(sc+.12)))/((R0-L0)*(sc+.12)),0,1); rr=150*sc*np.clip(tt,1e-4,1)**.72*1.12; m=np.clip((rr-np.abs(Y))/9+.5,0,1)[...,None]*(tt>0)[...,None]; c=c*(1-m)+rgb(hx)*m
over(fl,shade(c,n,.6)*.55+c*.45,aa(fr-np.abs(Y))*(X>L0)*(X<R0)); save(fl,'flame',(W//2+L0-6,H//2-175,W//2+R0+6,H//2+175))
