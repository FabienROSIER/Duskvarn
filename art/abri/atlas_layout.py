"""One original 512² atlas for the independent wooden frame and canvas sheet."""
SIZE=512
TILES={
    'canvas':(8,8,328,286), 'wood':(350,8,154,286),
    'rope':(8,313,328,82), 'endwood':(350,313,154,191),
    'sawn':(8,411,328,93)
}
def uv(k,u,v):
    x,y,w,h=TILES[k]
    u=min(1.,max(0.,u));v=min(1.,max(0.,v))
    return ((x+1.+u*(w-2.))/SIZE,1.-(y+1.+v*(h-2.))/SIZE)
