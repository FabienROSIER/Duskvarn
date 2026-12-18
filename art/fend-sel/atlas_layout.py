"""UV islands for Fend-Sel; top-left atlas coordinates, original pigments."""
SIZE=512
TILES={
 'crown':(7,7,300,267), 'flank':(320,7,185,123), 'claw':(320,144,185,129),
 'leg':(7,289,158,145), 'joint':(180,289,139,112),
 'belly':(333,289,172,111), 'salt':(7,449,158,56),
 'eye':(180,417,72,88), 'moss':(268,417,102,88),'dark':(384,417,121,88)
}
def uv(tile,u,v):
    x,y,w,h=TILES[tile]
    u=min(1.,max(0.,u));v=min(1.,max(0.,v))
    return ((x+1.+u*(w-2.))/SIZE,1.-(y+1.+v*(h-2.))/SIZE)
