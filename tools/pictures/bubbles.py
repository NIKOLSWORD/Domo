# bubbles.py : one picture for the page "What's new": Domo and soap bubbles, a note in each of the large ones.
# python3 bubbles.py <Domo, cut out.png> <picture.png>   (176 x 176; nothing else is needed than Pillow and numpy)
import sys
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
K=6; N=176*K
def cut(f):
    p=Image.open(f).convert('RGBA'); return p.crop(p.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox())
def fit(p,w,h):
    k=min(w/p.size[0],h/p.size[1]); return p.convert('RGBa').resize((round(p.size[0]*k),round(p.size[1]*k)),Image.LANCZOS).convert('RGBA')
def over(a,b,x,y): t=Image.new('RGBA',a.size); t.paste(b,(int(x),int(y))); return Image.alpha_composite(a,t)
def bubble(r,turn):
    """A soap bubble, r in tile pixels: clear in the middle, all colours of oil at the rim, two window lights."""
    R=r*K; n=int(R*2+8); y,x=np.mgrid[0:n,0:n]; x=(x-n/2+.5)/R; y=(y-n/2+.5)/R; d=np.hypot(x,y); z=np.sqrt(np.clip(1-d*d,0,1)); f=(1-z)
    h=(turn+.17*np.sin(np.arctan2(y,x)+turn*6)+.9*d+.08*np.sin(5*x+3*y))%1; pal=np.array([[255,176,214],[255,214,150],[196,240,190],[150,214,250],[190,176,250],[255,176,214]],float); q=h*5; i=np.floor(q).astype(int).clip(0,4); u=(q-i)[...,None]; c=pal[i]*(1-u)+pal[i+1]*u
    a=.10+.30*f**1.1+.55*np.clip((d-.86)/.12,0,1)**1.6; c=c*(1-.35*np.clip((d-.93)/.07,0,1)[...,None])+np.array([190,120,150])*(.35*np.clip((d-.93)/.07,0,1)[...,None])
    def glow(cx,cy,sx,sy,rot,p): X=(x-cx)*np.cos(rot)+(y-cy)*np.sin(rot); Y=-(x-cx)*np.sin(rot)+(y-cy)*np.cos(rot); return p*np.exp(-((X/sx)**2+(Y/sy)**2)**1.6)
    w=np.clip(glow(-.46,-.5,.27,.13,-.75,.95)+glow(.5,.54,.17,.07,-.75,.55),0,1); a2=w+a*(1-w); c=(255*w[...,None]+c*(a*(1-w))[...,None])/np.maximum(a2,1e-6)[...,None]
    a2=a2*np.clip((1-d)*R/1.5+.5,0,1); return Image.fromarray(np.dstack([c.clip(0,255),a2*255]).astype('uint8'),'RGBA')
def note(h,two,col=(238,127,34)):
    """One or two quavers, soft like clay; h: height in tile pixels."""
    H=int(h*K); W=int(H*1.1); t=Image.new('L',(W,H)); d=ImageDraw.Draw(t); s=H*.085
    def head(cx,cy): e=Image.new('L',(W,H)); ImageDraw.Draw(e).ellipse((cx-H*.17,cy-H*.12,cx+H*.17,cy+H*.12),fill=255); t.paste(255,(0,0),e.rotate(22,center=(cx,cy),resample=Image.BICUBIC))
    if two:
        for cx,cy,top in ((H*.24,H*.84,H*.2),(H*.80,H*.74,H*.1)): head(cx,cy); d.rounded_rectangle((cx+H*.17-s,top,cx+H*.17,cy),s*.4,fill=255)
        d.polygon([(H*.41-s,H*.17),(H*.97,H*.05),(H*.97,H*.22),(H*.41-s,H*.34)],fill=255)
    else: cx,cy=H*.4,H*.84; head(cx,cy); d.rounded_rectangle((cx+H*.17-s,H*.08,cx+H*.17,cy),s*.4,fill=255); d.polygon([(cx+H*.17-s*.4,H*.08),(cx+H*.42,H*.3),(cx+H*.40,H*.5),(cx+H*.30,H*.36),(cx+H*.17-s*.4,H*.3)],fill=255)
    m=np.asarray(t.filter(ImageFilter.GaussianBlur(H*.012))).astype(float)/255; b=np.asarray(t.filter(ImageFilter.GaussianBlur(H*.035))).astype(float)/255; gy,gx=np.gradient(b); l=np.clip((gx+gy)*H*.05,-.35,.5); c=np.array(col,float)*(1+l[...,None]*.55)+255*np.clip(l,0,1)[...,None]*.35
    return Image.fromarray(np.dstack([c.clip(0,255),m*255]).astype('uint8'),'RGBA')
t=Image.new('RGBA',(N,N)); D=fit(cut(sys.argv[1]),104*K,132*K); t=over(t,D,2*K,N-D.size[1]-3*K)
for cx,cy,r,turn,nh,two in ((133,46,38,.1,36,1),(143,113,24,.45,24,0),(86,20,15,.75,0,0),(162,150,9,.2,0,0),(120,146,6,.6,0,0)):
    if nh: q=note(nh,two); t=over(t,q,cx*K-q.size[0]*(.5 if two else .47),cy*K-q.size[1]*.5)
    b=bubble(r,turn); t=over(t,b,cx*K-b.size[0]/2,cy*K-b.size[1]/2)
t.convert('RGBa').resize((176,176),Image.LANCZOS).convert('RGBA').save(sys.argv[2])
