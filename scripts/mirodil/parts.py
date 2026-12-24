# Cuts the family's drawing of Mirodil (source.png, on green) into the pieces
# that lib/puppet.ts moves, and writes them to public/mirodil/.
# Run: python3 scripts/mirodil/parts.py  (needs Pillow and numpy), then node scripts/make-mirodil.mjs
from pathlib import Path
import numpy as np, math
from PIL import Image, ImageDraw, ImageFilter
HERE=Path(__file__).parent; OUT=HERE.parent.parent/'public'/'mirodil'
S=3 # supersampling for new lines
src=Image.open(HERE/'source.png').convert('RGB'); a=np.asarray(src).astype(np.int16)
R,G,B=a[...,0],a[...,1],a[...,2]
ex=G-np.maximum(R,B)
# background: greenish and joined to the border; the chapan's own green is behind the black outline
m=Image.fromarray(np.where(ex>12,255,0).astype('uint8')).copy(); ImageDraw.floodfill(m,(0,0),128)
bg=np.asarray(m)==128
alpha=np.where(bg,1-np.clip(ex/235.0,0,1),1.0); alpha[bg&(ex>200)]=0
rgb=a.copy(); rgb[bg]=0
# a little spill just inside the outline
near=np.asarray(Image.fromarray((bg*255).astype('uint8')).filter(ImageFilter.MaxFilter(5)))>0
sp=near&~bg; rgb[...,1][sp]=np.minimum(rgb[...,1],np.maximum(R,B))[sp]
full=Image.fromarray(np.dstack([rgb,alpha*255]).clip(0,255).astype('uint8'),'RGBA')
W,H=full.size
def layer(draw):
    im=Image.new('RGBA',(W*S,H*S),(0,0,0,0)); draw(ImageDraw.Draw(im)); return im.resize((W,H),Image.LANCZOS)
def mask(poly):
    im=Image.new('L',(W*S,H*S),0); ImageDraw.Draw(im).polygon([(x*S,y*S) for x,y in poly],fill=255); return im.resize((W,H),Image.LANCZOS)
def cut(im,mk,keep=True):
    k=np.asarray(mk)/255.0; k=k if keep else 1-k
    d=np.asarray(im).copy(); d[...,3]=(d[...,3]*k).astype('uint8'); return Image.fromarray(d,'RGBA')
def stroke(d,pts,w,c=(1,1,1,255)):
    r=w*S/2
    for (ax,ay),(bx,by) in zip(pts,pts[1:]):
        n=max(1,int(math.hypot(bx-ax,by-ay)))
        for k in range(n+1):
            x=(ax+(bx-ax)*k/n)*S; y=(ay+(by-ay)*k/n)*S; d.ellipse([x-r,y-r,x+r,y+r],fill=c)
def smooth(p,n=16):
    out=[];q=[p[0]]+p+[p[-1]]
    for i in range(1,len(q)-2):
        for k in range(n):
            t=k/n; out.append(tuple(.5*((2*q[i][j])+(-q[i-1][j]+q[i+1][j])*t+(2*q[i-1][j]-5*q[i][j]+4*q[i+1][j]-q[i+2][j])*t*t+(-q[i-1][j]+3*q[i][j]-3*q[i+1][j]+q[i+2][j])*t**3) for j in(0,1)))
    return out+[p[-1]]
SKIN=(254,201,162,255)
# head: hat, ears and the round face
def hm(g):
    e=[(631+(206+g)*math.cos(t),330+(198+g)*math.sin(t)) for t in [k*math.pi/90 for k in range(91)]]
    e=[(x,y) for x,y in e if y>=424]
    return mask([(1254,0),(1254,424)]+e+[(0,424),(0,0)])
headm=hm(0); wide=hm(5)
head=cut(full,headm)
def face(d):
    e=lambda x,y,rx,ry,c:d.ellipse([(x-rx)*S,(y-ry)*S,(x+rx)*S,(y+ry)*S],fill=c)
    for x in (555,709): e(x,334,33,41,SKIN)
    stroke(d,smooth([(522,275),(536,263),(553,259),(568,262),(581,271)]),32,SKIN)
    stroke(d,smooth([(684,270),(696,262),(712,259),(727,263),(742,275)]),32,SKIN)
    stroke(d,smooth([(564,411),(590,436),(631,447),(673,436),(699,411)]),32,SKIN)
head.alpha_composite(layer(face)); 
# body without the head and without the left arm
body=cut(full,wide,False)
under=layer(lambda d:(d.rectangle([550*S,455*S,712*S,519*S],fill=(1,1,1,255)),d.polygon([(x*S,y*S) for x,y in[(576,450),(686,450),(683,534),(582,534)]],fill=SKIN)))
u=under.copy(); u.alpha_composite(body)
body=u
cont=smooth([(556,511),(538,530),(526,556),(521,585),(522,612),(516,650),(507,690),(499,725),(499,768)])
er=mask([(380,480),(553,480),(553,500)]+cont+[(480,840),(465,902),(452,916),(380,916)])
body=cut(body,er,False)
body.alpha_composite(layer(lambda d:stroke(d,cont,21)))
# what stays in front of the arm: belt, skirt
low=mask([(499,700),(1254,700),(1254,1254),(0,1254),(0,916),(440,916),(452,900),(478,790),(486,765),(488,712)])
front=cut(body,low)
sc=.6
box=(330,30,930,1160)
# the same without the right arm, for the jump
mx=lambda p:[(1262-x,y) for x,y in p]
cont2=mx(cont[:80])+smooth([(740,612),(746,650),(757,690),(769,725),(773,768)])
er2=mask([(882,480),(709,480),(709,500)]+cont2+[(785,840),(799,902),(812,916),(882,916)])
body2=cut(body,er2,False); body2.alpha_composite(layer(lambda d:stroke(d,cont2,21)))
front2=cut(body2,low)
for n,i in dict(head=head,body=body,front=front,body2=body2,front2=front2).items():
    c=i.crop(box); c.resize((round(c.width*sc),round(c.height*sc)),Image.LANCZOS).save(OUT/f'{n}.webp',quality=90,method=6); print(n)
