# parcel.py <folder with the pictures b-00.png …> <parcel.webp>: the five boxes as one sheet: five columns, above without the lid, below the lid alone. Every box stands on the lower edge of its cell.
import sys,os
from PIL import Image
P,OUT=sys.argv[1]+'/',sys.argv[2]; CW,CH=300,330; S=Image.new('RGBA',(5*CW,2*CH)); T=Image.new('RGB',(5*CW,2*CH),(250,240,226))
for i in range(5):
    a=[Image.open(P+f'b-{i}{j}.png').convert('RGBA') for j in (0,1)]; u=[q.getbbox() for q in a]; x0,y0,x1,y1=min(b[0] for b in u),min(b[1] for b in u),max(b[2] for b in u),max(b[3] for b in u)
    assert x0>4 and y0>4 and x1<756 and y1<756,(i,u); k=min((CW-12)/(x1-x0),(CH-10)/(y1-y0),1.0); k=min(k,(.96 if i==2 else 1)*(CW-12)/(x1-x0)); w,h=round((x1-x0)*k),round((y1-y0)*k)
    for j,q in enumerate(a): c=q.crop((x0,y0,x1,y1)).resize((w,h),Image.LANCZOS); S.paste(c,(i*CW+(CW-w)//2,j*CH+CH-4-h))
    for r in (0,1):
        T.paste(S.crop((i*CW,0,i*CW+CW,CH)),(i*CW,r*CH),S.crop((i*CW,0,i*CW+CW,CH)))
        if r: L=S.crop((i*CW,CH,i*CW+CW,2*CH)); T.paste(L,(i*CW,CH),L)
S.save(OUT,quality=88,method=6,alpha_quality=90); T.save(P+'sheet.png') # the sheet on paper, to look at
print(os.path.getsize(OUT))
