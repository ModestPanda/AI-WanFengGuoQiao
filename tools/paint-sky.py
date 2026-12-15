"""Generate the original sky atlas. The angular projection is shared with sky.js.
Run from the project directory with Python + NumPy/Pillow, then npm run build.
"""
from pathlib import Path
import numpy as np
from PIL import Image,ImageFilter,ImageDraw
P=Path(__file__).resolve().parent.parent/'assets'
W,H=4096,1152
rng=np.random.default_rng(54321)
grid=rng.standard_normal((512,512),dtype=np.float32)
def n(x,y):
    ix=np.floor(x).astype('int32');iy=np.floor(y).astype('int32'); fx=x-ix;fy=y-iy
    fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);i=ix&511;j=iy&511;ii=(ix+1)&511;jj=(iy+1)&511
    return ((grid[j,i]*(1-fx)+grid[j,ii]*fx)*(1-fy)+(grid[jj,i]*(1-fx)+grid[jj,ii]*fx)*fy).astype('f')
def fbm(x,y,k=7,g=.51):
    f=0
    for i in range(k):
        f=f+n(x,y)*g**i
        x,y=1.74*x+1.07*y+13,1.74*y-1.07*x+37
    return f
def ramp(a,k,v):return np.interp(a,k,v).astype('f')
def sat(x):return np.clip(x,0,1)
def mix(a,b,t):return a+(b-a)*t
def rgb(x,k,v):return np.dstack([ramp(x,k,c) for c in zip(*v)])
# Interrupted edges and lit undersides in two differently projected cloud layers.
image=np.zeros((H,W,3),dtype='uint8');az=np.linspace(-np.pi,np.pi,W,endpoint=False,dtype='f')[None,:]
for row in range(0,H,96):
    alt=(np.pi/2-(np.arange(row,row+96,dtype='f')[:,None]+.5)*1.74/H)
    radius=np.cos(alt)/(np.maximum(np.sin(alt),0)+.235)
    x=radius*np.sin(az);y=radius*np.cos(az)
    u=x*5.7+10;v=y*7.7+21
    bend=fbm(u*.63,v*.63,4)
    haze=fbm(x*2+1,y*3.1+10,7,.57)
    cont=fbm(u+.21*bend,v+.41*bend,8,.54)
    wisps=fbm((x-y*.33)*4+90,(y+x*.84)*12+1.4*bend,7,.58)
    sun=(.5+.5*np.cos(az-.32))**2
    t=alt+.012*haze+.01*wisps+.08*(1-sun)
    sky=rgb(t,[-.1,.015,.12,.225,.38,.59,.89,1.57],[(248,153,158),(255,176,145),(255,189,153),(240,150,183),(150,123,203),(77,84,173),(30,48,124),(9,20,66)])
    sky+=((10*wisps+6*haze)*sat(t*1.9))[:,:,None]*np.array([.8,.76,1.44])
    sky+=((sun*np.exp(-((alt-.125)*7)**2))*22)[:,:,None]*[.45,1,.58]
    # broad ridges have a fine ragged lip and a purple shoulder above it
    field=cont+.22*haze+.09*wisps-.2-.65*sat((.14-alt)*9)-.34*sat((alt-.62)*4)
    cloud=sat(field*2.25+.49)*sat((alt+.04)*9)*sat(1.4-alt*.92)
    tint=rgb(alt+field*.085+.022*bend,[-.02,.13,.235,.31,.4,.54,.74,1.32],[(238,118,128),(255,152,143),(250,105,141),(199,88,143),(138,78,150),(71,64,137),(42,49,117),(18,28,81)])
    rim=sat(1-np.abs(field-.14)*1.17)*sat((.76-alt)*2.7)*sat((alt+.03)*6)
    tint+=rim[:,:,None]*[58,41,23]+(wisps*8)[:,:,None]
    sky=mix(sky,tint,cloud[:,:,None]); sky+=rng.normal(0,.85,sky.shape)
    image[row:row+96]=np.clip(sky,0,255).astype('uint8')
im=Image.fromarray(image);stars=Image.new('RGB',im.size);d=ImageDraw.Draw(stars)
for i in range(6000):
    px,py=rng.integers([0,0],[W,int(H*.73)]);a=np.pi/2-py*1.74/H
    if rng.random()>np.cos(a):continue
    lum=int((.13+.85*rng.random()**3)*min(1,(a-.27)*2.3)*240)
    if lum<6:continue
    col=(lum,int(lum*.97),min(255,int(lum*1.16)))
    d.point((px,py),col)
    if lum>150:d.line((px-1,py,px+1,py),col);d.line((px,py-1,px,py+1),col)
    if lum>218:d.ellipse((px-2,py-2,px+2,py+2),col)
arr=np.asarray(im,dtype='f')+np.asarray(stars)+np.asarray(stars.filter(ImageFilter.GaussianBlur(2)),dtype='f')*1.9
im=Image.fromarray(np.clip(arr,0,255).astype('uint8'));im.save(P/'evening.jpg',quality=95,subsampling=0)



